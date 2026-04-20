/**
 * Input Validators
 * Middleware for validating API inputs
 */

const Joi = require('joi');
const logger = require('./logger');

/**
 * Validate Ethereum address
 */
const validateAddress = (req, res, next) => {
    const { address } = req.query || req.params;
    
    if (!address) {
        return res.status(400).json({
            error: 'Address is required',
            example: '0x1234567890123456789012345678901234567890'
        });
    }
    
    // Check if valid Ethereum address
    if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
        return res.status(400).json({
            error: 'Invalid Ethereum address format',
            received: address
        });
    }
    
    next();
};

/**
 * Validate feature array
 */
const validateFeatures = (req, res, next) => {
    const { features } = req.body;
    
    if (!features) {
        return res.status(400).json({
            error: 'Features array is required'
        });
    }
    
    if (!Array.isArray(features)) {
        return res.status(400).json({
            error: 'Features must be an array'
        });
    }
    
    if (features.length !== 14) {
        return res.status(400).json({
            error: `Expected 14 features, got ${features.length}`
        });
    }
    
    // Check all are numbers
    if (!features.every(f => typeof f === 'number')) {
        return res.status(400).json({
            error: 'All features must be numbers'
        });
    }
    
    next();
};

module.exports = {
    validateAddress,
    validateFeatures
};
