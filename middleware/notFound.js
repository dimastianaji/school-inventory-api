const AppError = require('../util/AppError');

const notFound = (req, res, next) => {
    next(
        new AppError(
            `Endpoint ${req.originalUrl} tidak ditemukan`,
            404
        )
    );
};

module.exports = notFound;
