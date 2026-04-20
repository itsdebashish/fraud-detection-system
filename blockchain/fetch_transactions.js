/**
 * Fetch Transactions from Ethereum Blockchain
 * Uses Ethers.js to interact with Ethereum nodes
 */

const { ethers } = require('ethers');
require('dotenv').config();

const logger = require('../utils/logger');

class BlockchainFetcher {
    
    constructor(providerUrl = null) {
        // Use provider URL from env or default to Infura
        const provider = providerUrl || process.env.ETHEREUM_PROVIDER_URL || 
                        'https://mainnet.infura.io/v3/YOUR_INFURA_KEY';
        
        this.provider = new ethers.JsonRpcProvider(provider);
        this.logger = logger;
    }
    
    /**
     * Fetch transactions for a wallet address
     */
    async fetchTransactions(address, startBlock = 0, endBlock = 'latest') {
        try {
            this.logger.info(`Fetching transactions for address: ${address}`);
            
            // Validate address
            if (!ethers.isAddress(address)) {
                throw new Error('Invalid Ethereum address');
            }
            
            address = ethers.getAddress(address); // Checksum address
            
            // Get block range
            if (endBlock === 'latest') {
                endBlock = await this.provider.getBlockNumber();
            }
            
            this.logger.info(`Block range: ${startBlock} to ${endBlock}`);
            
            // Fetch logs (events) for this address
            const logs = await this.provider.getLogs({
                address: address,
                fromBlock: startBlock,
                toBlock: endBlock
            });
            
            this.logger.info(`Found ${logs.length} transactions/logs`);
            
            return logs;
        
        } catch (error) {
            this.logger.error(`Error fetching transactions: ${error.message}`);
            throw error;
        }
    }
    
    /**
     * Get wallet balance
     */
    async getBalance(address) {
        try {
            const balance = await this.provider.getBalance(address);
            return ethers.formatEther(balance);
        
        } catch (error) {
            this.logger.error(`Error getting balance: ${error.message}`);
            throw error;
        }
    }
    
    /**
     * Get wallet transaction count
     */
    async getTransactionCount(address) {
        try {
            const count = await this.provider.getTransactionCount(address);
            return count;
        
        } catch (error) {
            this.logger.error(`Error getting transaction count: ${error.message}`);
            throw error;
        }
    }
    
    /**
     * Get transaction details
     */
    async getTransaction(txHash) {
        try {
            const tx = await this.provider.getTransaction(txHash);
            return tx;
        
        } catch (error) {
            this.logger.error(`Error getting transaction: ${error.message}`);
            throw error;
        }
    }
    
    /**
     * Get latest block info
     */
    async getLatestBlock() {
        try {
            const block = await this.provider.getBlock('latest');
            return {
                number: block.number,
                timestamp: block.timestamp,
                miner: block.miner,
                gasUsed: block.gasUsed.toString(),
                transactions: block.transactions.length
            };
        
        } catch (error) {
            this.logger.error(`Error getting latest block: ${error.message}`);
            throw error;
        }
    }
    
    /**
     * Check if address exists on blockchain
     */
    async addressExists(address) {
        try {
            const code = await this.provider.getCode(address);
            // Contract address will have code, EOA won't
            return code !== '0x';
        
        } catch (error) {
            this.logger.error(`Error checking address: ${error.message}`);
            return false;
        }
    }
}

module.exports = BlockchainFetcher;
