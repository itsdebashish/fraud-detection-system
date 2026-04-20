/**
 * Collect Blockchain Data Script
 * Fetches transaction data from Ethereum and stores in database
 */

const BlockchainFetcher = require('../blockchain/fetch_transactions');
const database = require('../backend/utils/database');
const logger = require('../backend/utils/logger');
require('dotenv').config();

class DataCollector {
    
    constructor(providerUrl = null) {
        this.fetcher = new BlockchainFetcher(providerUrl);
        this.logger = logger;
    }
    
    /**
     * Collect data for a list of addresses
     */
    async collectAddressData(addresses) {
        try {
            this.logger.info(`Collecting data for ${addresses.length} addresses...`);
            
            const results = [];
            
            for (const address of addresses) {
                try {
                    const data = await this.collectSingleAddress(address);
                    results.push(data);
                    
                    // Rate limiting
                    await this.sleep(1000);
                
                } catch (error) {
                    this.logger.error(`Failed to collect data for ${address}: ${error.message}`);
                }
            }
            
            return results;
        
        } catch (error) {
            this.logger.error(`Error in collectAddressData: ${error.message}`);
            throw error;
        }
    }
    
    /**
     * Collect data for a single address
     */
    async collectSingleAddress(address) {
        try {
            this.logger.info(`Collecting data for address: ${address}`);
            
            // Fetch transactions
            const txCount = await this.fetcher.getTransactionCount(address);
            const balance = await this.fetcher.getBalance(address);
            
            const data = {
                address,
                transaction_count: txCount,
                balance: balance,
                collected_at: new Date(),
                data_ready: true
            };
            
            // Store in database
            await database.query(
                `INSERT INTO wallets (address, total_tx_sent, total_received) 
                 VALUES ($1, $2, $3) 
                 ON CONFLICT (address) DO UPDATE 
                 SET total_tx_sent = EXCLUDED.total_tx_sent`,
                [address, txCount, parseFloat(balance)]
            ).catch(() => {});
            
            this.logger.info(`Data collected for ${address}`);
            return data;
        
        } catch (error) {
            this.logger.error(`Error collecting single address: ${error.message}`);
            throw error;
        }
    }
    
    /**
     * Collect latest transactions
     */
    async collectLatestTransactions(limit = 100) {
        try {
            this.logger.info(`Collecting latest ${limit} transactions...`);
            
            // This would integrate with blockchain API to get recent transactions
            // For now, returning mock data
            
            return {
                transactions: [],
                count: 0,
                timestamp: new Date()
            };
        
        } catch (error) {
            this.logger.error(`Error collecting transactions: ${error.message}`);
            throw error;
        }
    }
    
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Example usage
if (require.main === module) {
    (async () => {
        const collector = new DataCollector();
        
        // Sample addresses to collect
        const sampleAddresses = [
            '0x0000000000000000000000000000000000000000',
            '0xd8dA6BF26964aF9D7eEd9e03E53415D37AA96045' // vitalik.eth
        ];
        
        try {
            await database.connect();
            const results = await collector.collectAddressData(sampleAddresses);
            console.log('Collection complete:', results);
            await database.close();
        
        } catch (error) {
            logger.error('Collection error:', error);
        }
    })();
}

module.exports = DataCollector;
