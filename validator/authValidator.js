const { body, validationResult } = require('express-validator');
const AppError = require('../util/AppError');

const validateRegister = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Nama wajib diisi')
        .isLength({ max: 100 })
        .withMessage('Nama maksimal 100 karakter'),

    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email wajib diisi')
        .isEmail()
        .withMessage('Format email tidak valid')
        .normalizeEmail(),

    body('password')
        .notEmpty()
        .withMessage('Password wajib diisi')
        .isLength({ min: 8 })
        .withMessage('Password minimal 8 karakter')
];

const validateLogin = [
    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email wajib diisi')
        .isEmail()
        .withMessage('Format email tidak valid')
        .normalizeEmail(),

    body('password')
        .notEmpty()
        .withMessage('Password wajib diisi')
        .withMessage('Password wajib diisi')
];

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
    validateRegister,
    validateLogin,
    validateRequest
};