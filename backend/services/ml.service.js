/**
 * ML Service
 * Handles communication with ML service for predictions
 */

const axios = require('axios');
const logger = require('../utils/logger');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

class MLService {
    
    /**
     * Predict fraud risk using ML service
     */
    async predictFraudRisk(features) {
        try {
            const response = await axios.post(`${ML_SERVICE_URL}/predict`, {
                features
            }, {
                timeout: 5000
            });
            
            return response.data.combined_score;
        
        } catch (error) {
            logger.error(`ML Service error: ${error.message}`);
            
            // Fallback: return middle-ground risk score
            logger.warn('Using fallback risk score (50)');
            return 50;
        }
    }
    
    /**
     * Get detailed prediction from ML service
     */
    async getPredictedScores(features) {
        try {
            const response = await axios.post(`${ML_SERVICE_URL}/predict`, {
                features
            }, {
                timeout: 5000
            });
            
            return {
                anomalyScore: response.data.anomaly_score,
                fraudProbability: response.data.fraud_probability,
                combinedScore: response.data.combined_score,
                riskLevel: response.data.risk_level
            };
        
        } catch (error) {
            logger.error(`ML Service error: ${error.message}`);
            return null;
        }
    }
    
    /**
     * Check ML service health
     */
    async checkHealth() {
        try {
            const response = await axios.get(`${ML_SERVICE_URL}/health`, {
                timeout: 3000
            });
            
            return response.data.status === 'healthy';
        
        } catch (error) {
            logger.error(`ML Service health check failed: ${error.message}`);
            return false;
        }
    }
    
    /**
     * Get feature information from ML service
     */
    async getFeatureInfo() {
        try {
            const response = await axios.get(`${ML_SERVICE_URL}/features`, {
                timeout: 3000
            });
            
            return response.data;
        
        } catch (error) {
            logger.error(`Failed to get feature info: ${error.message}`);
            return null;
        }
    }
}

module.exports = new MLService();
