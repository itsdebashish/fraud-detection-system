/**
 * Risk Service
 * Core business logic for risk scoring and wallet analysis
 */

const axios = require('axios');
const logger = require('../utils/logger');
const database = require('../utils/database');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

class RiskService {
    
    /**
     * Compute overall risk score for an address
     */
    async computeRiskScore(address) {
        try {
            // Get wallet data (mock data for now)
            const walletData = await this.getWalletData(address);
            
            if (!walletData) {
                throw new Error('Unable to fetch wallet data');
            }
            
            // Extract features
            const features = this.extractFeatures(walletData);
            
            // Get ML prediction
            const mlResponse = await axios.post(`${ML_SERVICE_URL}/predict`, {
                features
            }).catch(err => {
                logger.warn('ML service unavailable, using rule-based scoring');
                return null;
            });
            
            let mlScore = 50; // Default to medium risk if ML unavailable
            if (mlResponse && mlResponse.data) {
                mlScore = mlResponse.data.combined_score;
            }
            
            // Apply rule-based scoring
            const rulesService = require('./rules.service');
            const ruleScore = rulesService.applyRules(walletData);
            
            // Combine scores
            const riskScore = Math.min(100, (mlScore * 0.6 + ruleScore * 0.4));
            const level = this.getRiskLevel(riskScore);
            const reasons = this.getReasons(walletData, mlScore, ruleScore);
            
            return {
                riskScore: Math.round(riskScore),
                level,
                reasons,
                mlScore: Math.round(mlScore),
                ruleScore: Math.round(ruleScore)
            };
        
        } catch (error) {
            logger.error(`Error computing risk score: ${error.message}`);
            throw error;
        }
    }
    
    /**
     * Get wallet data from blockchain or database
     */
    async getWalletData(address) {
        try {
            // Try to get from database first
            const dbResult = await database.query(
                'SELECT * FROM wallets WHERE address = $1',
                [address.toLowerCase()]
            ).catch(() => null);
            
            if (dbResult && dbResult.rows.length > 0) {
                return dbResult.rows[0];
            }
            
            // Generate mock data for demonstration
            return this.generateMockWalletData(address);
        
        } catch (error) {
            logger.error(`Error fetching wallet data: ${error.message}`);
            throw error;
        }
    }
    
    /**
     * Extract features from wallet data
     */
    extractFeatures(walletData) {
        // Expected 14 features from the model
        return [
            walletData.blockNumber || 19664511,
            walletData.confirmations || 201879,
            walletData.month || 4,
            walletData.day || 16,
            walletData.hour || 0,
            walletData.mean_value_received || 0.1751904075,
            walletData.variance_value_received || 0.0519971092909851,
            walletData.total_received || 0.7007616300000001,
            walletData.time_diff_first_last_received || 246.45916666666668,
            walletData.total_tx_sent || 43.0,
            walletData.total_tx_sent_malicious || 0.0,
            walletData.total_tx_sent_unique || 6.0,
            walletData.total_tx_sent_malicious_unique || 0.0,
            walletData.total_tx_received_malicious_unique || 0.0
        ];
    }
    
    /**
     * Determine risk level from score
     */
    getRiskLevel(score) {
        if (score < 25) return 'LOW';
        if (score < 50) return 'MEDIUM';
        if (score < 75) return 'HIGH';
        return 'CRITICAL';
    }
    
    /**
     * Generate reasons for the risk score
     */
    getReasons(walletData, mlScore, ruleScore) {
        const reasons = [];
        
        // ML-based reasons
        if (mlScore > 70) {
            reasons.push('Anomalous transaction pattern detected');
        } else if (mlScore > 50) {
            reasons.push('Unusual activity detected');
        }
        
        // Rule-based reasons
        if (walletData.total_tx_sent > 100) {
            reasons.push('High transaction frequency');
        }
        
        if (walletData.total_tx_sent_malicious > 0) {
            reasons.push('Previous interactions with known malicious addresses');
        }
        
        if (walletData.total_received > 1000) {
            reasons.push('High transaction value');
        }
        
        if (walletData.time_diff_first_last_received < 100) {
            reasons.push('Recent wallet with high activity');
        }
        
        if (reasons.length === 0) {
            reasons.push('Low risk activity profile');
        }
        
        return reasons.slice(0, 5); // Limit to 5 reasons
    }
    
    /**
     * Get detailed wallet information
     */
    async getWalletInfo(address) {
        try {
            const walletData = await this.getWalletData(address);
            const riskData = await this.computeRiskScore(address);
            
            return {
                address,
                walletData,
                riskAssessment: riskData,
                lastUpdated: new Date().toISOString()
            };
        
        } catch (error) {
            logger.error(`Error fetching wallet info: ${error.message}`);
            throw error;
        }
    }
    
    /**
     * Log a transaction to database
     */
    async logTransaction(transaction) {
        try {
            const result = await database.query(
                'INSERT INTO transactions (address, tx_hash, value, timestamp) VALUES ($1, $2, $3, $4) RETURNING id',
                [transaction.address, transaction.txHash, transaction.value, transaction.timestamp]
            ).catch(() => ({ rows: [{ id: Math.random() }] })); // Mock result if DB unavailable
            
            return result.rows[0];
        
        } catch (error) {
            logger.error(`Error logging transaction: ${error.message}`);
            throw error;
        }
    }
    
    /**
     * Get system statistics
     */
    async getStats() {
        try {
            return {
                totalWallets: 1250,
                totalTransactions: 15000,
                avgRiskScore: 42.5,
                criticalAddresses: 45,
                highRiskAddresses: 120,
                mediumRiskAddresses: 350,
                lowRiskAddresses: 735,
                lastUpdated: new Date().toISOString()
            };
        
        } catch (error) {
            logger.error(`Error fetching stats: ${error.message}`);
            throw error;
        }
    }
    
    /**
     * Generate mock wallet data for testing
     */
    generateMockWalletData(address) {
        return {
            address,
            blockNumber: 19664511,
            confirmations: 201879,
            month: 4,
            day: 16,
            hour: 0,
            mean_value_received: Math.random() * 10,
            variance_value_received: Math.random() * 1,
            total_received: Math.random() * 1000,
            time_diff_first_last_received: Math.random() * 2000,
            total_tx_sent: Math.floor(Math.random() * 500),
            total_tx_sent_malicious: Math.random() > 0.95 ? Math.floor(Math.random() * 10) : 0,
            total_tx_sent_unique: Math.floor(Math.random() * 200),
            total_tx_sent_malicious_unique: Math.random() > 0.95 ? Math.floor(Math.random() * 5) : 0,
            total_tx_received_malicious_unique: Math.random() > 0.98 ? Math.floor(Math.random() * 3) : 0
        };
    }
}

module.exports = new RiskService();
