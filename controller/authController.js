const jwt = require('jsonwebtoken');

const User = require('../model/User');
const AppError = require('../util/AppError');
const catchAsync = require('../util/catchAsync');
const createActivityLog = require('../service/activityLogService');

const signToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '7d'
        }
    );
};

// Register
exports.register = catchAsync(async (req, res, next) => {
    const { name, email, password } = req.body;

    // Periksa apakah email sudah digunakan
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        return next(
            new AppError('Email sudah terdaftar', 409)
        );
    }

    // Role selalu user untuk registrasi publik
    const user = await User.create({
        name,
        email,
        password,
        role: 'user'
    });

    // Catat aktivitas registrasi
    await createActivityLog({
        user: user._id,
        action: 'register',
        resource: 'User',
        resource_id: user._id,
        description: `User ${user.name} berhasil melakukan registrasi`,
        ip_address: req.ip
    });

    // Buat JWT
    const token = signToken(user._id);

    res.status(201).json({
        status: 'success',
        message: 'Registrasi berhasil',
        token,
        data: {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        }
    });
});

// Login
exports.login = catchAsync(async (req, res, next) => {
    const { email, password } = req.body;

    // Cari user berdasarkan email dan ambil password hash
    const user = await User.findOne({
        email,
        archived: false
    }).select('+password');

    // Periksa email dan password
    if (!user || !(await user.comparePassword(password))) {
        return next(
            new AppError('Email atau password salah', 401)
        );
    }

    // Catat aktivitas login
    await createActivityLog({
        user: user._id,
        action: 'login',
        resource: 'User',
        resource_id: user._id,
        description: `User ${user.name} berhasil melakukan login`,
        ip_address: req.ip
    });

    // Generate JWT
    const token = signToken(user._id);

    res.status(200).json({
        status: 'success',
        message: 'Login berhasil',
        token,
        data: {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        }
    });
});

// Get Current User
exports.me = catchAsync(async (req, res, next) => {
    res.status(200).json({
        status: 'success',
        message: 'Data user berhasil ditemukan',
        data: {
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                role: req.user.role
            }
        }
    });
});
