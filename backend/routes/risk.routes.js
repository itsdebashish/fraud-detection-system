/**
 * Risk Score Routes
 * Handles endpoints for risk assessment and fraud detection
 */

const express = require('express');
const riskController = require('../controllers/risk.controller');
const { validateAddress, validateFeatures } = require('../middleware/validators');

const router = express.Router();

/**
 * GET /risk-score?address=0x...
 * Get risk score for an Ethereum address
 */
router.get('/risk-score', validateAddress, riskController.getRiskScore);

/**
 * POST /risk-score
 * Get risk score with features in request body
 */
router.post('/risk-score', validateFeatures, riskController.analyzeFeatures);

/**
 * GET /wallet/:address
 * Get wallet information
 */
router.get('/wallet/:address', validateAddress, riskController.getWalletInfo);

/**
 * POST /transaction
 * Log a transaction to the database
 */
router.post('/transaction', riskController.logTransaction);

/**
 * GET /stats
 * Get system statistics
 */
router.get('/stats', riskController.getStats);

module.exports = router;
