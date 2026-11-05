const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let status = err.status || 'error';
    let message = err.message || 'Terjadi kesalahan pada server';

    // Log error untuk kebutuhan debugging
    if (statusCode >= 500) {
        console.error(err);
    }

    const response = {
        status,
        message
    };

    // Stack trace hanya ditampilkan saat development
    if (process.env.NODE_ENV === 'development') {
        response.stack = err.stack;
    }

    res.status(statusCode).json(response);
};

module.exports = errorHandler;
