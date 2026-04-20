# Ethereum Fraud Detection System - Full Setup & Documentation

## Overview

A comprehensive full-stack machine learning system for detecting fraudulent Ethereum addresses and transactions. The system combines:

- **ML Models**: Isolation Forest + Random Forest for fraud detection
- **Rule Engine**: Pattern-based rules for identifying suspicious activity
- **REST API**: Express.js backend for querying risk scores
- **ML Service**: FastAPI microservice for predictions
- **SDK**: JavaScript client for easy integration
- **Blockchain Integration**: Ethers.js for on-chain data fetching

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   JavaScript SDK                         │
│              (Browser/Node.js Client)                    │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│              Express Backend (Node.js)                   │
│        ┌──────────────────────────────────────┐         │
│        │  Risk Assessment & Rules Engine     │         │
│        │  Wallet & Transaction Management    │         │
│        └──────────────────────────────────────┘         │
└──────┬──────────────────────────────────────────┬───────┘
       │                                          │
       ▼                                          ▼
┌──────────────────────┐           ┌──────────────────────┐
│   ML Service         │           │   PostgreSQL DB      │
│   (FastAPI)          │           │  (Wallets,Txs,      │
│ - Predictions        │           │   Assessments)       │
│ - Scoring            │           │                      │
└──────────────────────┘           └──────────────────────┘
       │
       ▼
┌──────────────────────┐
│  ML Models           │
│ - RandomForest       │
│ - IsolationForest    │
│ - Feature Scaler     │
└──────────────────────┘
```

## Project Structure

```
fraud-detection-system/
├── blockchain/                      # Blockchain interaction
│   ├── fetch_transactions.js        # Fetch tx from Ethereum
│   └── providers.js                 # Provider configuration
├── backend/                         # Express API
│   ├── api/
│   │   └── server.js               # Main Express app
│   ├── routes/
│   │   └── risk.routes.js          # API endpoints
│   ├── controllers/
│   │   └── risk.controller.js      # Route handlers
│   ├── services/
│   │   ├── risk.service.js         # Risk scoring logic
│   │   ├── rules.service.js        # Rule-based detection
│   │   └── ml.service.js           # ML service integration
│   ├── middleware/
│   │   └── validators.js           # Input validation
│   ├── utils/
│   │   ├── logger.js               # Logging utility
│   │   └── database.js             # DB connection
│   ├── package.json
│   ├── .env.example
│   └── .gitignore
├── ml-service/                     # FastAPI ML microservice
│   ├── app.py                      # FastAPI server
│   ├── predictor.py                # Prediction wrapper
│   └── model_loader.py             # Model loading
├── ml/                             # ML training & features
│   ├── features/
│   │   └── feature_extractor.py   # Feature engineering
│   ├── training/
│   │   └── train.py               # Model training
│   └── models/
│       └── fraud_detection_model.pkl
├── database/
│   └── schema.sql                  # Database schema
├── scripts/
│   ├── collect_data.js             # Blockchain data collection
│   └── generate_dataset.py         # Dataset generation
├── sdk/js-client/
│   └── index.js                    # JavaScript SDK
├── requirements.txt                # Python dependencies
└── README.md
```

## Installation & Setup

### Prerequisites

- Node.js 14+
- Python 3.8+
- PostgreSQL 12+
- Git

### 1. Clone and Navigate

```bash
cd fraud-detection-system
```

### 2. Python Environment Setup

```bash
# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Train ML Models

```bash
cd ml/training
python train.py
```

This will:
- Load the preprocessed dataset from `../../dataset/processed/DATA.csv`
- Train Isolation Forest and Random Forest models
- Save the trained model to `../models/fraud_detection_model.pkl`

### 4. Start ML Service (FastAPI)

```bash
cd ml-service

# Run with uvicorn
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

The ML service will be available at `http://localhost:8000`
- API docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health`

### 5. Node.js Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Edit .env with your configuration

# Install PostgreSQL and create database (optional)
createdb fraud_detection

# Start backend server
npm start
```

The backend will be available at `http://localhost:3000`

### 6. Database Setup (Optional)

```bash
# Connect to PostgreSQL
psql fraud_detection

# Run schema
\i ../database/schema.sql
```

## Usage

### Using the REST API

#### Get Risk Score for an Address

```bash
curl "http://localhost:3000/api/risk-score?address=0x1234567890123456789012345678901234567890"
```

Response:
```json
{
  "address": "0x1234567890123456789012345678901234567890",
  "riskScore": 65,
  "level": "HIGH",
  "reasons": [
    "Anomalous transaction pattern detected",
    "High transaction frequency",
    "High transaction value"
  ],
  "components": {
    "mlScore": 70,
    "ruleScore": 55
  },
  "timestamp": "2024-04-21T10:30:00.000Z"
}
```

#### Analyze Features Directly

```bash
curl -X POST http://localhost:3000/api/risk-score \
  -H "Content-Type: application/json" \
  -d '{
    "features": [19664511, 201879, 4, 16, 0, 0.1751904075, 0.0519971092909851, 
                 0.7007616300000001, 246.45916666666668, 43.0, 0.0, 6.0, 0.0, 0.0]
  }'
```

#### Get Wallet Information

```bash
curl "http://localhost:3000/api/wallet/0x1234567890123456789012345678901234567890"
```

#### Get System Statistics

```bash
curl "http://localhost:3000/api/stats"
```

### Using the JavaScript SDK

```javascript
const FraudDetectionSDK = require('./sdk/js-client/index.js');

const sdk = new FraudDetectionSDK('http://localhost:3000');

// Check address
const result = await sdk.checkAddress('0x1234567890123456789012345678901234567890');

if (result.success) {
  console.log('Risk Score:', result.data.riskScore);
  console.log('Level:', result.data.level);
  console.log('Reasons:', result.data.reasons);
} else {
  console.error('Error:', result.error);
}

// Analyze features
const features = [19664511, 201879, 4, 16, 0, 0.1751904075, 0.0519971092909851, 
                  0.7007616300000001, 246.45916666666668, 43.0, 0.0, 6.0, 0.0, 0.0];
const analysis = await sdk.analyzeFeatures(features);

// Get statistics
const stats = await sdk.getStats();
```

### Using the ML Service Directly

```bash
# Make a prediction
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "features": [19664511, 201879, 4, 16, 0, 0.1751904075, 0.0519971092909851, 
                 0.7007616300000001, 246.45916666666668, 43.0, 0.0, 6.0, 0.0, 0.0]
  }'
```

Response:
```json
{
  "anomaly_score": 45.32,
  "fraud_probability": 68.75,
  "combined_score": 61.54,
  "risk_level": "HIGH"
}
```

## Features

### 14 Input Features

1. **blockNumber** - Block number of transaction
2. **confirmations** - Number of confirmations
3. **Month** - Transaction month (1-12)
4. **Day** - Transaction day (1-28)
5. **Hour** - Transaction hour (0-23)
6. **mean_value_received** - Average value received
7. **variance_value_received** - Variance in received values
8. **total_received** - Total ETH received
9. **time_diff_first_last_received** - Time span of transactions
10. **total_tx_sent** - Number of transactions sent
11. **total_tx_sent_malicious** - Transactions with malicious addresses
12. **total_tx_sent_unique** - Unique addresses interacted with
13. **total_tx_sent_malicious_unique** - Unique malicious addresses
14. **total_tx_received_malicious_unique** - Malicious sources

### Risk Scoring

**Final Score = (ML Score × 0.6) + (Rule Score × 0.4)**

- **ML Score**: Trained model predictions (0-100)
- **Rule Score**: Pattern-based scoring (0-100)

### Risk Levels

- **LOW**: 0-25
- **MEDIUM**: 25-50
- **HIGH**: 50-75
- **CRITICAL**: 75-100

## Rule Engine

Rules applied for fraud detection:

1. **High Transaction Frequency** (+25) - > 200 transactions
2. **High Transaction Value** (+20) - > 500 ETH received
3. **New Wallet with High Activity** (+30) - < 500 hours with > 50 txs
4. **Malicious Interactions** (+35) - > 5 txs with known malicious addresses
5. **High Unique Interactions** (+25) - > 200 unique addresses
6. **High Variance** (+15) - Unusual transaction patterns
7. **Received from Malicious** (+20) - Funds from known fraudsters

## Database Schema

### Tables

- **wallets** - Wallet data and features
- **transactions** - Individual transactions
- **risk_assessments** - Risk assessment history
- **flagged_addresses** - Known malicious addresses

See `database/schema.sql` for full schema.

## Environment Variables

Backend (.env):
```
NODE_ENV=development
PORT=3000
ML_SERVICE_URL=http://localhost:8000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_NAME=fraud_detection
ETHEREUM_PROVIDER_URL=https://mainnet.infura.io/v3/YOUR_KEY
```

## API Documentation

### Endpoints Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/risk-score?address=0x...` | Get risk score |
| POST | `/api/risk-score` | Analyze features |
| GET | `/api/wallet/:address` | Get wallet info |
| POST | `/api/transaction` | Log transaction |
| GET | `/api/stats` | System statistics |

## Performance

- **Backend Response Time**: < 500ms
- **ML Prediction Time**: < 100ms
- **Database Query Time**: < 50ms

## Security Considerations

1. Validate all inputs
2. Use environment variables for secrets
3. Implement rate limiting
4. Use HTTPS in production
5. Implement authentication for sensitive endpoints
6. Regular model updates
7. Audit logging

## Troubleshooting

### ML Service not found
- Ensure ML service is running: `uvicorn app:app --host 0.0.0.0 --port 8000`
- Check `ML_SERVICE_URL` in .env

### Model not found error
- Run training: `cd ml/training && python train.py`
- Check model path exists: `ml/models/fraud_detection_model.pkl`

### Database connection failed
- Ensure PostgreSQL is running
- Check DB credentials in .env
- Run schema: `psql fraud_detection < database/schema.sql`

### 404 Not Found errors
- Verify address format (must be 42 chars, start with 0x)
- Check API endpoint spelling

## Contributing

1. Create a new branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## License

MIT License

## Support

For issues or questions, please create an issue in the repository.

## Roadmap

- [ ] WebSocket support for real-time monitoring
- [ ] Advanced visualization dashboard
- [ ] Batch processing improvements
- [ ] Redis caching layer
- [ ] GraphQL API
- [ ] Model interpretability features
- [ ] Integration with DeFi protocols

---

**Last Updated**: April 21, 2024
**Version**: 1.0.0
