const AppError = require('../util/AppError');

const apiKeyAuth = (req, res, next) => {
    const apiKey = req.headers['x-api-key'];
    const validApiKey = process.env.EXTERNAL_API_KEY;

    if (!validApiKey) {
        return next(
            new AppError(
                'Konfigurasi API Key belum tersedia pada server.',
                500
            )
        );
    }

    if (!apiKey || apiKey !== validApiKey) {
        return next(
            new AppError(
                'API Key tidak valid atau tidak ditemukan.',
                401
            )
        );
    }

    next();
};

module.exports = apiKeyAuth;