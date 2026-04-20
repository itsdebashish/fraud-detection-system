/**
 * Ethereum Fraud Detection JavaScript SDK
 * Client library for checking wallet fraud risk
 */

const axios = require('axios');

class FraudDetectionSDK {
    
    /**
     * Initialize SDK with backend URL
     */
    constructor(backendUrl = 'http://localhost:3000') {
        this.backendUrl = backendUrl;
        this.apiClient = axios.create({
            baseURL: backendUrl,
            timeout: 10000
        });
    }
    
    /**
     * Check address for fraud risk
     * 
     * @param {string} address - Ethereum address to check
     * @returns {Promise<Object>} Risk assessment object
     */
    async checkAddress(address) {
        try {
            if (!address || typeof address !== 'string') {
                throw new Error('Invalid address parameter');
            }
            
            // Normalize address
            address = address.toLowerCase();
            
            const response = await this.apiClient.get('/api/risk-score', {
                params: { address }
            });
            
            return {
                success: true,
                data: response.data
            };
        
        } catch (error) {
            return {
                success: false,
                error: error.message,
                data: null
            };
        }
    }
    
    /**
     * Get detailed wallet information
     * 
     * @param {string} address - Ethereum address
     * @returns {Promise<Object>} Wallet information object
     */
    async getWalletInfo(address) {
        try {
            const response = await this.apiClient.get(`/api/wallet/${address}`);
            
            return {
                success: true,
                data: response.data
            };
        
        } catch (error) {
            return {
                success: false,
                error: error.message,
                data: null
            };
        }
    }
    
    /**
     * Analyze features directly
     * 
     * @param {Array<number>} features - Array of 14 features
     * @returns {Promise<Object>} Risk analysis result
     */
    async analyzeFeatures(features) {
        try {
            if (!Array.isArray(features) || features.length !== 14) {
                throw new Error('Features must be an array of 14 numbers');
            }
            
            const response = await this.apiClient.post('/api/risk-score', { features });
            
            return {
                success: true,
                data: response.data
            };
        
        } catch (error) {
            return {
                success: false,
                error: error.message,
                data: null
            };
        }
    }
    
    /**
     * Log a transaction
     * 
     * @param {Object} transaction - Transaction object
     * @returns {Promise<Object>} Result
     */
    async logTransaction(transaction) {
        try {
            const response = await this.apiClient.post('/api/transaction', transaction);
            
            return {
                success: true,
                data: response.data
            };
        
        } catch (error) {
            return {
                success: false,
                error: error.message,
                data: null
            };
        }
    }
    
    /**
     * Get system statistics
     * 
     * @returns {Promise<Object>} System stats
     */
    async getStats() {
        try {
            const response = await this.apiClient.get('/api/stats');
            
            return {
                success: true,
                data: response.data
            };
        
        } catch (error) {
            return {
                success: false,
                error: error.message,
                data: null
            };
        }
    }
    
    /**
     * Check backend health
     * 
     * @returns {Promise<Boolean>} Health status
     */
    async checkHealth() {
        try {
            const response = await this.apiClient.get('/health');
            return response.data.status === 'healthy';
        
        } catch (error) {
            return false;
        }
    }
    
    /**
     * Set custom backend URL
     * 
     * @param {string} url - New backend URL
     */
    setBackendUrl(url) {
        this.backendUrl = url;
        this.apiClient.defaults.baseURL = url;
    }
}

// Export SDK
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FraudDetectionSDK;
}

// Example usage
if (typeof window === 'undefined' && require.main === module) {
    (async () => {
        const sdk = new FraudDetectionSDK('http://localhost:3000');
        
        try {
            // Check health
            const healthy = await sdk.checkHealth();
            console.log('Backend health:', healthy);
            
            // Check an address
            const result = await sdk.checkAddress('0x0000000000000000000000000000000000000000');
            console.log('Risk assessment:', result);
        
        } catch (error) {
            console.error('SDK error:', error);
        }
    })();
}
