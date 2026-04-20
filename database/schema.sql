-- Ethereum Fraud Detection System Database Schema
-- PostgreSQL database setup

-- Create database
-- CREATE DATABASE fraud_detection;

-- Create wallets table
CREATE TABLE IF NOT EXISTS wallets (
    id SERIAL PRIMARY KEY,
    address VARCHAR(42) UNIQUE NOT NULL,
    blockNumber BIGINT,
    confirmations BIGINT,
    month INT,
    day INT,
    hour INT,
    mean_value_received DECIMAL(20, 10),
    variance_value_received DECIMAL(20, 10),
    total_received DECIMAL(20, 10),
    time_diff_first_last_received DECIMAL(20, 10),
    total_tx_sent INT,
    total_tx_sent_malicious INT,
    total_tx_sent_unique INT,
    total_tx_sent_malicious_unique INT,
    total_tx_received_malicious_unique INT,
    risk_score DECIMAL(5, 2),
    risk_level VARCHAR(20),
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    address VARCHAR(42) NOT NULL,
    tx_hash VARCHAR(66) UNIQUE,
    from_address VARCHAR(42),
    to_address VARCHAR(42),
    value DECIMAL(20, 10),
    gas_price DECIMAL(20, 10),
    gas_used BIGINT,
    block_number BIGINT,
    timestamp TIMESTAMP,
    is_fraud BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (address) REFERENCES wallets(address)
);

-- Create risk assessments table
CREATE TABLE IF NOT EXISTS risk_assessments (
    id SERIAL PRIMARY KEY,
    wallet_address VARCHAR(42) NOT NULL,
    ml_score DECIMAL(5, 2),
    rule_score DECIMAL(5, 2),
    final_score DECIMAL(5, 2),
    risk_level VARCHAR(20),
    reasons TEXT[],
    assessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (wallet_address) REFERENCES wallets(address)
);

-- Create flagged addresses table
CREATE TABLE IF NOT EXISTS flagged_addresses (
    id SERIAL PRIMARY KEY,
    address VARCHAR(42) UNIQUE NOT NULL,
    reason TEXT,
    severity VARCHAR(20),
    flagged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved BOOLEAN DEFAULT FALSE,
    resolved_at TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX idx_wallets_address ON wallets(address);
CREATE INDEX idx_wallets_risk_score ON wallets(risk_score DESC);
CREATE INDEX idx_transactions_address ON transactions(address);
CREATE INDEX idx_transactions_tx_hash ON transactions(tx_hash);
CREATE INDEX idx_transactions_timestamp ON transactions(timestamp);
CREATE INDEX idx_risk_assessments_address ON risk_assessments(wallet_address);
CREATE INDEX idx_risk_assessments_timestamp ON risk_assessments(assessed_at);
CREATE INDEX idx_flagged_addresses_address ON flagged_addresses(address);

-- Create views for analytics
CREATE VIEW IF NOT EXISTS high_risk_wallets AS
SELECT 
    id,
    address,
    risk_score,
    risk_level,
    total_tx_sent,
    total_received,
    last_updated
FROM wallets
WHERE risk_score > 70
ORDER BY risk_score DESC;

CREATE VIEW IF NOT EXISTS wallet_statistics AS
SELECT 
    COUNT(*) as total_wallets,
    AVG(risk_score) as avg_risk_score,
    SUM(CASE WHEN risk_level = 'CRITICAL' THEN 1 ELSE 0 END) as critical_count,
    SUM(CASE WHEN risk_level = 'HIGH' THEN 1 ELSE 0 END) as high_count,
    SUM(CASE WHEN risk_level = 'MEDIUM' THEN 1 ELSE 0 END) as medium_count,
    SUM(CASE WHEN risk_level = 'LOW' THEN 1 ELSE 0 END) as low_count
FROM wallets;
