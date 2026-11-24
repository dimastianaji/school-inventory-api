const { body, param, validationResult } = require('express-validator');
const AppError = require('../util/AppError');

// Validasi ID peminjaman
const validateLoanId = [
    param('id')
        .isMongoId()
        .withMessage('ID peminjaman tidak valid')
];

// Validasi pembuatan peminjaman
const validateCreateLoan = [
    body('item')
        .notEmpty()
        .withMessage('Barang wajib diisi')
        .bail()
        .isMongoId()
        .withMessage('ID barang tidak valid'),

    body('quantity')
        .notEmpty()
        .withMessage('Jumlah peminjaman wajib diisi')
        .bail()
        .isInt({ min: 1 })
        .withMessage('Jumlah peminjaman minimal 1 dan harus berupa bilangan bulat')
        .toInt(),

    body('due_date')
        .notEmpty()
        .withMessage('Tanggal pengembalian wajib diisi')
        .bail()
        .isISO8601({ strict: true, strictSeparator: true })
        .withMessage('Format tanggal pengembalian tidak valid'),

    body('notes')
        .optional()
        .isString()
        .withMessage('Catatan harus berupa teks')
        .bail()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Catatan maksimal 500 karakter')
];

// Validasi pengajuan pengembalian oleh user
const validateRequestReturn = [
    body('notes')
        .optional()
        .isString()
        .withMessage('Catatan pengembalian harus berupa teks')
        .bail()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Catatan pengembalian maksimal 500 karakter')
];

// Validasi alasan penolakan pengembalian oleh admin
const validateRejectReturn = [
    body('reason')
        .optional()
        .isString()
        .withMessage('Alasan penolakan harus berupa teks')
        .bail()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Alasan penolakan maksimal 500 karakter')
];

// Middleware untuk memeriksa hasil validasi
const validateRequest = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return next(
            new AppError(
                errors.array().map(error => error.msg).join(', '),
                400
            )
        );
    }

    next();
};

module.exports = {
    validateLoanId,
    validateCreateLoan,
    validateRequestReturn,
    validateRejectReturn,
    validateRequest
};