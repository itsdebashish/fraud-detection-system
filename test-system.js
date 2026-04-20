/**
 * Quick Start Guide - Testing the System
 * Run this after all services are started
 */

const axios = require('axios');

const BACKEND_URL = 'http://localhost:3000';
const ML_SERVICE_URL = 'http://localhost:8000';

async function testBackend() {
    console.log('\n=== Testing Backend ===\n');
    
    try {
        // Health check
        console.log('1. Checking backend health...');
        const health = await axios.get(`${BACKEND_URL}/health`);
        console.log('✓ Backend healthy:', health.data.status);
        
        // Risk score query
        console.log('\n2. Testing risk score endpoint...');
        const riskResponse = await axios.get(`${BACKEND_URL}/api/risk-score`, {
            params: { address: '0x0000000000000000000000000000000000000000' }
        });
        console.log('✓ Risk score:', riskResponse.data.riskScore);
        console.log('  Level:', riskResponse.data.level);
        console.log('  Reasons:', riskResponse.data.reasons.slice(0, 2));
        
        // Feature analysis
        console.log('\n3. Testing feature analysis...');
        const features = [19664511, 201879, 4, 16, 0, 0.1751904075, 0.0519971092909851, 
                         0.7007616300000001, 246.45916666666668, 43.0, 0.0, 6.0, 0.0, 0.0];
        const analysisResponse = await axios.post(`${BACKEND_URL}/api/risk-score`, {
            features
        });
        console.log('✓ Analysis score:', analysisResponse.data.riskScore);
        console.log('  ML Score:', analysisResponse.data.components.mlScore);
        console.log('  Rule Score:', analysisResponse.data.components.ruleScore);
        
        // Statistics
        console.log('\n4. Getting statistics...');
        const statsResponse = await axios.get(`${BACKEND_URL}/api/stats`);
        console.log('✓ System Statistics:');
        console.log('  Total Wallets:', statsResponse.data.totalWallets);
        console.log('  Average Risk:', statsResponse.data.avgRiskScore);
        console.log('  Critical Addresses:', statsResponse.data.criticalAddresses);
        
    } catch (error) {
        console.error('❌ Backend test failed:', error.message);
        if (error.response) {
            console.error('Response:', error.response.data);
        }
    }
}

async function testMLService() {
    console.log('\n=== Testing ML Service ===\n');
    
    try {
        // Health check
        console.log('1. Checking ML service health...');
        const health = await axios.get(`${ML_SERVICE_URL}/health`);
        console.log('✓ ML service healthy:', health.data.status);
        console.log('  Models loaded:', health.data.models_loaded);
        
        // Feature info
        console.log('\n2. Getting feature information...');
        const featuresResponse = await axios.get(`${ML_SERVICE_URL}/features`);
        console.log('✓ Feature count:', featuresResponse.data.feature_count);
        console.log('  Features:', featuresResponse.data.features.slice(0, 5), '...');
        
        // Prediction
        console.log('\n3. Testing prediction endpoint...');
        const features = [19664511, 201879, 4, 16, 0, 0.1751904075, 0.0519971092909851, 
                         0.7007616300000001, 246.45916666666668, 43.0, 0.0, 6.0, 0.0, 0.0];
        const predictionResponse = await axios.post(`${ML_SERVICE_URL}/predict`, {
            features
        });
        console.log('✓ Prediction successful:');
        console.log('  Anomaly Score:', predictionResponse.data.anomaly_score);
        console.log('  Fraud Probability:', predictionResponse.data.fraud_probability);
        console.log('  Combined Score:', predictionResponse.data.combined_score);
        console.log('  Risk Level:', predictionResponse.data.risk_level);
        
    } catch (error) {
        console.error('❌ ML service test failed:', error.message);
        if (error.response) {
            console.error('Response:', error.response.data);
        }
    }
}

async function testSDK() {
    console.log('\n=== Testing SDK ===\n');
    
    try {
        const FraudDetectionSDK = require('../sdk/js-client/index.js');
        const sdk = new FraudDetectionSDK(BACKEND_URL);
        
        console.log('1. Testing SDK health check...');
        const isHealthy = await sdk.checkHealth();
        console.log('✓ Backend accessible:', isHealthy);
        
        console.log('\n2. Testing address check...');
        const result = await sdk.checkAddress('0x0000000000000000000000000000000000000000');
        console.log('✓ SDK response:', {
            success: result.success,
            riskScore: result.data?.riskScore,
            level: result.data?.level
        });
        
    } catch (error) {
        console.error('❌ SDK test failed:', error.message);
    }
}

async function runAllTests() {
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║     Ethereum Fraud Detection System - Test Suite       ║');
    console.log('╚════════════════════════════════════════════════════════╝');
    
    await testBackend();
    await testMLService();
    await testSDK();
    
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║               Tests Complete!                          ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');
}

// Run tests
if (require.main === module) {
    runAllTests().catch(console.error);
}

module.exports = { testBackend, testMLService, testSDK };
