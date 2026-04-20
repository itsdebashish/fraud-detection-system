/**
 * Rules Service
 * Implements rule-based fraud detection logic
 */

const logger = require('../utils/logger');

class RulesService {
    
    /**
     * Apply rule-based scoring to wallet data
     * Returns score 0-100
     */
    applyRules(walletData) {
        let ruleScore = 0;
        const appliedRules = [];
        
        // Rule 1: High transaction frequency
        if (walletData.total_tx_sent > 200) {
            ruleScore += 25;
            appliedRules.push('High transaction frequency (+25)');
        } else if (walletData.total_tx_sent > 100) {
            ruleScore += 15;
            appliedRules.push('Medium transaction frequency (+15)');
        }
        
        // Rule 2: High transaction value
        if (walletData.total_received > 500) {
            ruleScore += 20;
            appliedRules.push('High transaction value (+20)');
        } else if (walletData.total_received > 100) {
            ruleScore += 10;
            appliedRules.push('Medium transaction value (+10)');
        }
        
        // Rule 3: New wallet with high activity
        if (walletData.time_diff_first_last_received < 500 && walletData.total_tx_sent > 50) {
            ruleScore += 30;
            appliedRules.push('New wallet with high activity (+30)');
        } else if (walletData.time_diff_first_last_received < 1000 && walletData.total_tx_sent > 100) {
            ruleScore += 20;
            appliedRules.push('Relatively new wallet with high activity (+20)');
        }
        
        // Rule 4: Interactions with malicious addresses
        if (walletData.total_tx_sent_malicious > 5) {
            ruleScore += 35;
            appliedRules.push('Multiple transactions with malicious addresses (+35)');
        } else if (walletData.total_tx_sent_malicious > 0) {
            ruleScore += 20;
            appliedRules.push('Transaction with malicious address (+20)');
        }
        
        // Rule 5: High unique address interactions (potential mixing service)
        if (walletData.total_tx_sent_unique > 200) {
            ruleScore += 25;
            appliedRules.push('High number of unique address interactions (+25)');
        }
        
        // Rule 6: Variance in received values (suspicious patterns)
        if (walletData.variance_value_received > 50) {
            ruleScore += 15;
            appliedRules.push('High variance in transaction values (+15)');
        }
        
        // Rule 7: Received from malicious addresses
        if (walletData.total_tx_received_malicious_unique > 0) {
            ruleScore += 20;
            appliedRules.push('Received funds from malicious addresses (+20)');
        }
        
        // Cap at 100
        ruleScore = Math.min(100, ruleScore);
        
        logger.debug(`Rules applied: ${appliedRules.join(', ')}`);
        
        return ruleScore;
    }
    
    /**
     * Get detailed rule breakdown
     */
    getRuleBreakdown(walletData) {
        return {
            transactionFrequency: this.checkTransactionFrequency(walletData),
            transactionValue: this.checkTransactionValue(walletData),
            walletAge: this.checkWalletAge(walletData),
            maliciousInteraction: this.checkMaliciousInteraction(walletData),
            uniqueAddresses: this.checkUniqueAddresses(walletData),
            variance: this.checkVariance(walletData)
        };
    }
    
    /**
     * Check transaction frequency rule
     */
    checkTransactionFrequency(walletData) {
        if (walletData.total_tx_sent > 200) {
            return { risk: 'HIGH', score: 25, description: 'Very high transaction frequency' };
        } else if (walletData.total_tx_sent > 100) {
            return { risk: 'MEDIUM', score: 15, description: 'High transaction frequency' };
        } else if (walletData.total_tx_sent > 50) {
            return { risk: 'LOW', score: 5, description: 'Normal transaction frequency' };
        }
        return { risk: 'NONE', score: 0, description: 'Low transaction frequency' };
    }
    
    /**
     * Check transaction value rule
     */
    checkTransactionValue(walletData) {
        if (walletData.total_received > 500) {
            return { risk: 'HIGH', score: 20, description: 'Very high transaction value' };
        } else if (walletData.total_received > 100) {
            return { risk: 'MEDIUM', score: 10, description: 'High transaction value' };
        }
        return { risk: 'LOW', score: 0, description: 'Normal transaction value' };
    }
    
    /**
     * Check wallet age rule
     */
    checkWalletAge(walletData) {
        const age = walletData.time_diff_first_last_received;
        
        if (age < 500 && walletData.total_tx_sent > 50) {
            return { risk: 'HIGH', score: 30, description: 'New wallet with high activity' };
        } else if (age < 1000 && walletData.total_tx_sent > 100) {
            return { risk: 'MEDIUM', score: 20, description: 'Relatively new wallet with high activity' };
        }
        return { risk: 'LOW', score: 0, description: 'Established wallet' };
    }
    
    /**
     * Check malicious interaction rule
     */
    checkMaliciousInteraction(walletData) {
        if (walletData.total_tx_sent_malicious > 5) {
            return { risk: 'CRITICAL', score: 35, description: 'Multiple malicious interactions' };
        } else if (walletData.total_tx_sent_malicious > 0) {
            return { risk: 'HIGH', score: 20, description: 'Interaction with malicious address' };
        }
        return { risk: 'NONE', score: 0, description: 'No malicious interactions' };
    }
    
    /**
     * Check unique addresses rule
     */
    checkUniqueAddresses(walletData) {
        if (walletData.total_tx_sent_unique > 200) {
            return { risk: 'HIGH', score: 25, description: 'Potential mixing service' };
        }
        return { risk: 'LOW', score: 0, description: 'Normal address interactions' };
    }
    
    /**
     * Check variance rule
     */
    checkVariance(walletData) {
        if (walletData.variance_value_received > 50) {
            return { risk: 'MEDIUM', score: 15, description: 'Suspicious transaction variance' };
        }
        return { risk: 'LOW', score: 0, description: 'Normal transaction variance' };
    }
}

module.exports = new RulesService();
