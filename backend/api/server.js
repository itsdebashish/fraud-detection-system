/**
 * Express Server - Main entry point for Ethereum Fraud Detection Backend
 * Handles routing, middleware, and server initialization
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const logger = require('./utils/logger');
require('express-async-errors');

// Load environment variables
dotenv.config();

// Import routes
const riskRoutes = require('./routes/risk.routes');

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path}`);
    next();
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        service: 'Ethereum Fraud Detection Backend API',
        version: '1.0.0',
        endpoints: [
            'GET /health',
            'GET /api/risk-score?address=0x...',
            'POST /api/risk-score (with body)',
            'GET /api/wallet/:address',
            'POST /api/transaction',
            'GET /api/docs'
        ]
    });
});

// Routes
app.use('/api', riskRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        path: req.path,
        method: req.method
    });
});

// Global error handler
app.use((err, req, res, next) => {
    logger.error(`Error: ${err.message}`, err);
    
    res.status(err.status || 500).json({
        error: err.message || 'Internal Server Error',
        status: err.status || 500,
        timestamp: new Date().toISOString()
    });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    logger.info(`✓ Server running on port ${PORT}`);
    logger.info(`✓ ML Service URL: ${process.env.ML_SERVICE_URL || 'http://localhost:8000'}`);
    logger.info(`✓ Database: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}`);
});

module.exports = app;
