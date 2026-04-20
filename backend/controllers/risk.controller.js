/**
 * Risk Controller
 * Handles business logic for risk assessment endpoints
 */

const riskService = require('../services/risk.service');
const rulesService = require('../services/rules.service');
const mlService = require('../services/ml.service');
const logger = require('../utils/logger');

/**
 * Get risk score for an address
 * Fetches wallet transactions and computes risk score
 */
exports.getRiskScore = async (req, res) => {
    try {
        const { address } = req.query;
        
        logger.info(`Computing risk score for address: ${address}`);
        
        // Get risk score
        const riskData = await riskService.computeRiskScore(address);
        
        res.json({
            address,
            riskScore: riskData.riskScore,
            level: riskData.level,
            reasons: riskData.reasons,
            components: {
                mlScore: riskData.mlScore,
                ruleScore: riskData.ruleScore
            },
            timestamp: new Date().toISOString()
        });
    
    } catch (error) {
        logger.error(`Error computing risk score: ${error.message}`);
        res.status(500).json({
            error: error.message,
            address: req.query.address
        });
    }
};

/**
 * Analyze features directly
 * Accepts feature array in request body
 */
exports.analyzeFeatures = async (req, res) => {
    try {
        const { features } = req.body;
        
        logger.info('Analyzing features directly');
        
        // Get ML prediction
        const mlScore = await mlService.predictFraudRisk(features);
        
        // Apply rules
        const ruleScore = rulesService.applyRules(features);
        
        // Combine scores
        const finalScore = Math.min(100, (mlScore * 0.6 + ruleScore * 0.4));
        const level = riskService.getRiskLevel(finalScore);
        
        // Get reasons
        const reasons = riskService.getReasons(features, mlScore, ruleScore);
        
        res.json({
            riskScore: Math.round(finalScore),
            level,
            reasons,
            components: {
                mlScore: Math.round(mlScore),
                ruleScore: Math.round(ruleScore)
            },
            timestamp: new Date().toISOString()
        });
    
    } catch (error) {
        logger.error(`Error analyzing features: ${error.message}`);
        res.status(500).json({
            error: error.message
        });
    }
};

/**
 * Get wallet information
 */
exports.getWalletInfo = async (req, res) => {
    try {
        const { address } = req.params;
        
        logger.info(`Fetching wallet info for: ${address}`);
        
        const walletInfo = await riskService.getWalletInfo(address);
        
        res.json(walletInfo);
    
    } catch (error) {
        logger.error(`Error fetching wallet info: ${error.message}`);
        res.status(500).json({
            error: error.message,
            address: req.params.address
        });
    }
};

/**
 * Log a transaction
 */
exports.logTransaction = async (req, res) => {
    try {
        const { address, txHash, value, timestamp } = req.body;
        
        logger.info(`Logging transaction for address: ${address}`);
        
        const result = await riskService.logTransaction({
            address,
            txHash,
            value,
            timestamp: timestamp || new Date()
        });
        
        res.json({
            status: 'logged',
            transactionId: result.id,
            message: 'Transaction logged successfully'
        });
    
    } catch (error) {
        logger.error(`Error logging transaction: ${error.message}`);
        res.status(500).json({
            error: error.message
        });
    }
};

/**
 * Get system statistics
 */
exports.getStats = async (req, res) => {
    try {
        logger.info('Fetching system statistics');
        
        const stats = await riskService.getStats();
        
        res.json(stats);
    
    } catch (error) {
        logger.error(`Error fetching stats: ${error.message}`);
        res.status(500).json({
            error: error.message
        });
    }
};
