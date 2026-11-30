const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');

const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./route/authRoutes');
const categoryRoutes = require('./route/categoryRoutes');
const itemRoutes = require('./route/itemRoutes');
const loanRoutes = require('./route/loanRoutes');
const externalActivityRoutes = require('./route/externalActivityRoutes');
const activityLogRoutes = require('./route/activityLogRoutes');
const swaggerSpec = require('./config/swagger');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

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

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/external', externalActivityRoutes);
app.use('/api/activity-logs', activityLogRoutes);

// Handle unknown routes
app.use(notFound);

// Global error handler
app.use(errorHandler);

module.exports = app;
