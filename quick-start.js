#!/usr/bin/env node

/**
 * Quick Start - Full System Test
 * Usage: node quick-start.js
 */

const axios = require('axios');
const path = require('path');
const fs = require('fs');

const BACKEND_URL = 'http://localhost:3000';
const ML_SERVICE_URL = 'http://localhost:8000';

const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m'
};

function log(type, message) {
    const timestamp = new Date().toLocaleTimeString();
    switch(type) {
        case 'info':
            console.log(`${colors.blue}[INFO]${colors.reset} ${timestamp} ${message}`);
            break;
        case 'success':
            console.log(`${colors.green}[✓]${colors.reset} ${timestamp} ${message}`);
            break;
        case 'error':
            console.log(`${colors.red}[✗]${colors.reset} ${timestamp} ${message}`);
            break;
        case 'warn':
            console.log(`${colors.yellow}[!]${colors.reset} ${timestamp} ${message}`);
            break;
    }
}

async function checkService(url, name) {
    try {
        const response = await axios.get(`${url}/health`, { timeout: 3000 });
        log('success', `${name} is running`);
        return true;
    } catch (error) {
        log('error', `${name} is not responding at ${url}`);
        return false;
    }
}

async function testModel() {
    log('info', 'Testing ML model...');
    
    try {
        // Check if model file exists
        const modelPath = './ml/models/fraud_detection_model.pkl';
        if (!fs.existsSync(modelPath)) {
            log('warn', 'Model file not found. Run: cd ml/training && python train.py');
            return false;
        }
        
        log('success', 'Model file found');
        return true;
    } catch (error) {
        log('error', `Model check failed: ${error.message}`);
        return false;
    }
}

async function testAPIEndpoint() {
    log('info', 'Testing API endpoint...');
    
    try {
        const response = await axios.get(`${BACKEND_URL}/api/risk-score?address=0x0000000000000000000000000000000000000000`);
        log('success', `Risk score: ${response.data.riskScore}, Level: ${response.data.level}`);
        return true;
    } catch (error) {
        log('error', `API test failed: ${error.message}`);
        return false;
    }
}

async function testPrediction() {
    log('info', 'Testing ML prediction...');
    
    try {
        const features = [19664511, 201879, 4, 16, 0, 0.1751904075, 0.0519971092909851, 
                         0.7007616300000001, 246.45916666666668, 43.0, 0.0, 6.0, 0.0, 0.0];
        const response = await axios.post(`${ML_SERVICE_URL}/predict`, { features });
        log('success', `Prediction: ${response.data.combined_score} (${response.data.risk_level})`);
        return true;
    } catch (error) {
        log('error', `Prediction test failed: ${error.message}`);
        return false;
    }
}

async function runQuickStart() {
    console.log(`
╔════════════════════════════════════════════════════════╗
║ Ethereum Fraud Detection System - Quick Start         ║
╚════════════════════════════════════════════════════════╝
`);
    
    let allPassed = true;
    
    // Test Backend
    log('info', 'Checking Backend...');
    if (!(await checkService(BACKEND_URL, 'Backend'))) {
        log('error', 'Backend not running. Start with: cd backend && npm start');
        allPassed = false;
    }
    
    console.log('');
    
    // Test ML Service
    log('info', 'Checking ML Service...');
    if (!(await checkService(ML_SERVICE_URL, 'ML Service'))) {
        log('error', 'ML Service not running. Start with: cd ml-service && uvicorn app:app --reload');
        allPassed = false;
    }
    
    console.log('');
    
    // Test Model
    if (!(await testModel())) {
        allPassed = false;
    }
    
    console.log('');
    
    // Test Endpoints if services are running
    if (allPassed) {
        if (!(await testAPIEndpoint())) {
            allPassed = false;
        }
        
        console.log('');
        
        if (!(await testPrediction())) {
            allPassed = false;
        }
    }
    
    console.log(`
╔════════════════════════════════════════════════════════╗`);
    if (allPassed) {
        console.log(`║ ✓ All systems ready!                              ║`);
    } else {
        console.log(`║ ✗ Some issues detected. See above.                ║`);
    }
    console.log(`╚════════════════════════════════════════════════════════╝
`);
    
    if (allPassed) {
        log('info', 'Visit: http://localhost:3000 for the API');
        log('info', 'Visit: http://localhost:8000/docs for ML docs');
    }
}

if (require.main === module) {
    runQuickStart().catch(error => {
        log('error', `Fatal error: ${error.message}`);
        process.exit(1);
    });
}

module.exports = { runQuickStart };
