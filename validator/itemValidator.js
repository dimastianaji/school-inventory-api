const { body, param, query, validationResult } = require('express-validator');
const AppError = require('../util/AppError');

// Validate Create Item
const validateCreateItem = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Nama item wajib diisi')
        .isLength({ max: 150 })
        .withMessage('Nama item maksimal 150 karakter'),

    body('description')
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Deskripsi maksimal 1000 karakter'),

    body('category')
        .notEmpty()
        .withMessage('Kategori wajib dipilih')
        .isMongoId()
        .withMessage('ID kategori tidak valid'),

    body('quantity')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Jumlah item harus berupa bilangan bulat minimal 0'),

    body('condition')
        .optional()
        .isIn(['good', 'damaged', 'under_maintenance'])
        .withMessage('Kondisi item tidak valid'),

    body('location')
        .optional()
        .trim()
        .isLength({ max: 200 })
        .withMessage('Lokasi maksimal 200 karakter')
];

// Validate Update Item
const validateUpdateItem = [
    body('name')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Nama item tidak boleh kosong')
        .isLength({ max: 150 })
        .withMessage('Nama item maksimal 150 karakter'),

    body('description')
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Deskripsi maksimal 1000 karakter'),

    body('category')
        .optional()
        .isMongoId()
        .withMessage('ID kategori tidak valid'),

    body('quantity')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Jumlah item harus berupa bilangan bulat minimal 0'),

    body('condition')
        .optional()
        .isIn(['good', 'damaged', 'under_maintenance'])
        .withMessage('Kondisi item tidak valid'),

    body('location')
        .optional()
        .trim()
        .isLength({ max: 200 })
        .withMessage('Lokasi maksimal 200 karakter')
];

// Validate Item ID
const validateItemId = [
    param('id')
        .isMongoId()
        .withMessage('ID item tidak valid')
];

// Validate Query Parameters
const validateItemQuery = [
    query('category')
        .optional()
        .isMongoId()
        .withMessage('ID kategori tidak valid'),

    query('condition')
        .optional()
        .isIn(['good', 'damaged', 'under_maintenance'])
        .withMessage('Kondisi item tidak valid'),

    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page harus berupa angka minimal 1'),

    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit harus berupa angka antara 1 sampai 100'),

    query('sort')
        .optional()
        .matches(/^-?(name|created_at|updated_at|quantity|condition)$/)
        .withMessage('Parameter sort tidak valid'),

    query('search')
        .optional()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Pencarian maksimal 100 karakter')
];

// Validate Request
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
    validateCreateItem,
    validateUpdateItem,
    validateItemId,
    validateItemQuery,
    validateRequest
};