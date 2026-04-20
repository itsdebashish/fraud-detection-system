/**
 * Database Utility
 * PostgreSQL connection and query management
 */

const { Pool } = require('pg');
const logger = require('./logger');

// Database configuration
const dbConfig = {
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'fraud_detection'
};

class Database {
    
    constructor() {
        this.pool = null;
        this.isConnected = false;
    }
    
    /**
     * Initialize database connection pool
     */
    async connect() {
        try {
            this.pool = new Pool(dbConfig);
            
            // Test connection
            const client = await this.pool.connect();
            logger.info('✓ Database connected successfully');
            client.release();
            
            this.isConnected = true;
            return true;
        
        } catch (error) {
            logger.error('Database connection failed: ' + error.message);
            logger.warn('Continuing without database...');
            this.isConnected = false;
            return false;
        }
    }
    
    /**
     * Execute a query
     */
    async query(text, values = []) {
        if (!this.isConnected || !this.pool) {
            logger.warn('Database not connected, skipping query');
            return { rows: [] };
        }
        
        try {
            const result = await this.pool.query(text, values);
            return result;
        
        } catch (error) {
            logger.error('Database query error: ' + error.message);
            throw error;
        }
    }
    
    /**
     * Close database connections
     */
    async close() {
        if (this.pool) {
            await this.pool.end();
            logger.info('Database connection closed');
            this.isConnected = false;
        }
    }
}

module.exports = new Database();
