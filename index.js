require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/database');

const startServer = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

        // Start Express server
        const PORT = process.env.PORT || 3000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(
                `Environment: ${process.env.NODE_ENV || 'development'}`
            );
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

startServer();
