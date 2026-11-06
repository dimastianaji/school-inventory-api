const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./route/authRoutes');
const categoryRoutes = require('./route/categoryRoutes');

// Initialize Express application
const app = express();

// Security middleware
app.use(helmet());
app.use(cors());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger
app.use(logger);

// Basic route
app.get('/', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'Welcome to School Inventory API',
        version: '1.0.0'
    });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// Category routes
app.use('/api/categories', categoryRoutes);

// Handle unknown routes
app.use(notFound);

// Global error handler (must be last)
app.use(errorHandler);

module.exports = app;
