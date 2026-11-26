const { query, validationResult } = require('express-validator');
const AppError = require('../util/AppError');

const validateActivityLogQuery = [
    query('action')
        .optional()
        .isIn([
            'register',
            'login',
            'logout',
            'create',
            'update',
            'delete',
            'approve',
            'reject',
            'return',
            'verify'
        ])
        .withMessage('Jenis aktivitas tidak valid'),

    query('resource')
        .optional()
        .isIn([
            'User',
            'Category',
            'Item',
            'Loan',
            'Return'
        ])
        .withMessage('Jenis resource tidak valid'),

    query('user')
        .optional()
        .isMongoId()
        .withMessage('ID pengguna tidak valid'),

    query('start_date')
        .optional()
        .isISO8601({ strict: true, strictSeparator: true })
        .withMessage('Format tanggal mulai tidak valid'),

    query('end_date')
        .optional()
        .isISO8601({ strict: true, strictSeparator: true })
        .withMessage('Format tanggal akhir tidak valid')
        .custom((value, { req }) => {
            if (
                req.query.start_date &&
                new Date(value) < new Date(req.query.start_date)
            ) {
                throw new Error(
                    'Tanggal akhir tidak boleh sebelum tanggal mulai'
                );
            }

            return true;
        }),

    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page harus berupa angka minimal 1')
        .toInt(),

    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit harus berupa angka antara 1 sampai 100')
        .toInt(),

    query('sort')
        .optional()
        .matches(/^-?(created_at|action|resource)$/)
        .withMessage('Parameter sort tidak valid')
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
    validateActivityLogQuery,
    validateRequest
};