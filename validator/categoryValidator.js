const { body, param, validationResult } = require('express-validator');
const AppError = require('../util/AppError');

// Validasi pembuatan kategori
const validateCreateCategory = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Nama kategori wajib diisi')
        .isLength({ max: 100 })
        .withMessage('Nama kategori maksimal 100 karakter'),

    body('description')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Deskripsi maksimal 500 karakter')
];

// Validasi pembaruan kategori
const validateUpdateCategory = [
    body('name')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Nama kategori tidak boleh kosong')
        .isLength({ max: 100 })
        .withMessage('Nama kategori maksimal 100 karakter'),

    body('description')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Deskripsi maksimal 500 karakter')
];

// Validasi ID kategori
const validateCategoryId = [
    param('id')
        .isMongoId()
        .withMessage('ID kategori tidak valid')
];

// Memeriksa hasil validasi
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
    validateCreateCategory,
    validateUpdateCategory,
    validateCategoryId,
    validateRequest
};
