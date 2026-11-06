const jwt = require('jsonwebtoken');

const User = require('../model/User');
const AppError = require('../util/AppError');
const catchAsync = require('../util/catchAsync');

exports.protect = catchAsync(async (req, res, next) => {
    // 1. Ambil token dari Authorization Header
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer ')
    ) {
        token = req.headers.authorization.split(' ')[1];
    }

    // 2. Periksa keberadaan token
    if (!token) {
        return next(
            new AppError(
                'Anda belum login. Silakan login terlebih dahulu.',
                401
            )
        );
    }

    // 3. Verifikasi JWT
    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        const message =
            error.name === 'TokenExpiredError'
                ? 'Token sudah kedaluwarsa. Silakan login kembali.'
                : 'Token tidak valid. Silakan login kembali.';

        return next(new AppError(message, 401));
    }

    // 4. Periksa keberadaan user
    const currentUser = await User.findOne({
        _id: decoded.id,
        archived: false
    });

    if (!currentUser) {
        return next(
            new AppError(
                'User dengan token ini tidak ditemukan atau sudah tidak aktif.',
                401
            )
        );
    }

    // 5. Simpan user ke request
    req.user = currentUser;

    next();
});

// Restrict Access Based on User Role
exports.restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return next(
                new AppError(
                    'Anda tidak memiliki izin untuk melakukan tindakan ini.',
                    403
                )
            );
        }

        next();
    };
};