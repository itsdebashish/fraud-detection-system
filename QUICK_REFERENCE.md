# QUICK REFERENCE GUIDE
# Ethereum Fraud Detection System

## 📋 PROJECT OVERVIEW
- **Type**: Full-stack ML fraud detection system
- **Components**: ML models, FastAPI service, Express API, JavaScript SDK
- **Dataset**: 14 features from Ethereum transaction data
- **Status**: ✓ Complete and ready to deploy

## 🚀 QUICK START (3 STEPS)

### Step 1: Install Dependencies
```bash
# Run setup script
chmod +x setup.sh        # (Mac/Linux)
./setup.sh               # or setup.bat (Windows)
```

### Step 2: Train Models
```bash
cd ml/training
python train.py
```

### Step 3: Start Services
```bash
# Terminal 1: ML Service
cd ml-service
uvicorn app:app --reload

# Terminal 2: Backend API
cd backend
npm start

# Terminal 3: Test
node quick-start.js
```

## 📁 PROJECT STRUCTURE

```
fraud-detection-system/
├── ml/                           # ML Models
│   ├── training/train.py        # Model training (Isolation Forest + Random Forest)
│   ├── features/                # Feature engineering
│   ├── model_loader.py          # Load trained models
│   └── models/                  # Trained models saved here
├── ml-service/                  # FastAPI microservice
│   ├── app.py                  # ML prediction API
│   └── predictor.py            # Prediction wrapper
├── backend/                     # Express.js REST API
│   ├── api/server.js           # Main server
│   ├── routes/                 # API routes
│   ├── controllers/            # Request handlers
│   ├── services/               # Business logic
│   │   ├── risk.service.js     # Risk scoring
│   │   ├── rules.service.js    # Rule engine
│   │   └── ml.service.js       # ML integration
│   └── utils/                  # Database, logging
├── blockchain/                 # Ethereum integration
│   ├── fetch_transactions.js  # Data fetching
│   └── providers.js           # Provider setup
├── sdk/js-client/index.js     # JavaScript SDK
├── database/schema.sql        # PostgreSQL schema
├── scripts/                   # Data collection
├── config.py                  # Configuration
├── requirements.txt           # Python dependencies
├── docker-compose.yml         # Docker setup
└── README.md                  # Full documentation
```

## 🔌 API ENDPOINTS

### Backend (Port 3000)
```
GET    /health                    # Health check
GET    /api/risk-score?address=0x...    # Get risk score
POST   /api/risk-score            # Analyze features
GET    /api/wallet/:address       # Wallet info
POST   /api/transaction           # Log transaction
GET    /api/stats                 # Statistics
```

### ML Service (Port 8000)
```
GET    /health                    # Health check
GET    /features                  # Feature info
POST   /predict                   # Make prediction
POST   /batch-predict             # Batch predictions
```

## 🧮 RISK SCORING

**Final Score = (ML Score × 0.6) + (Rule Score × 0.4)**

- **ML Score**: Trained models (Anomaly + Classification)
- **Rule Score**: 7 pattern-based rules
- **Range**: 0-100
- **Levels**: LOW (0-25), MEDIUM (25-50), HIGH (50-75), CRITICAL (75-100)

## 📊 FEATURES (14 INPUT)

1. blockNumber        - Latest block number
2. confirmations      - Transaction confirmations
3. Month             - Calendar month (1-12)
4. Day               - Calendar day (1-28)
5. Hour              - Hour of day (0-23)
6. mean_value_received    - Average value
7. variance_value_received - Variance in values
8. total_received        - Total ETH received
9. time_diff_first_last_received - Activity span
10. total_tx_sent         - Total transactions
11. total_tx_sent_malicious     - Malicious txs
12. total_tx_sent_unique        - Unique addresses
13. total_tx_sent_malicious_unique     - Unique malicious
14. total_tx_received_malicious_unique - Malicious sources

## 📜 IMPLEMENTED RULES

1. **High Frequency** (+25): > 200 transactions
2. **High Value** (+20): > 500 ETH received
3. **New + Active** (+30): < 500 hours + > 50 txs
4. **Malicious** (+35): > 5 txs with malicious addresses
5. **Mixing** (+25): > 200 unique addresses
6. **Variance** (+15): Unusual patterns
7. **Received from Malicious** (+20): Fraud source funds

## 🧠 ML MODELS

**Isolation Forest**
- Purpose: Anomaly detection
- Config: contamination=0.1, n_estimators=100
- Output: 0-100 score

**Random Forest**
- Purpose: Classification
- Config: 100 trees, max_depth=15
- Output: Fraud probability 0-100

## 📦 DEPENDENCIES

### Python
```
scikit-learn>=1.3.0
fastapi>=0.100.0
uvicorn>=0.23.0
pandas>=2.0.0
numpy>=1.24.0
```

### Node.js
```
express@^4.18.2
axios@^1.4.0
ethers@^6.4.0
pg@^8.10.0
```

## 🐳 DOCKER DEPLOYMENT

```bash
# Build and run all services
docker-compose up -d

# Check logs
docker-compose logs -f

# Stop all services
docker-compose down
```

Services will be at:
- Backend: http://localhost:3000
- ML Service: http://localhost:8000
- Database: localhost:5432

## 💡 USAGE EXAMPLES

### Using REST API
```bash
# Get risk score
curl "http://localhost:3000/api/risk-score?address=0x0000...0000"

# Analyze features
curl -X POST http://localhost:3000/api/risk-score \
  -H "Content-Type: application/json" \
  -d '{"features": [19664511, 201879, 4, ...]}'
```

### Using JavaScript SDK
```javascript
const SDK = require('./sdk/js-client/index.js');
const sdk = new SDK('http://localhost:3000');

// Check address
const result = await sdk.checkAddress('0x...');
console.log(result.data.riskScore);

// Analyze features
const features = [...14 numbers...];
const analysis = await sdk.analyzeFeatures(features);
```

### Using Python
```python
from ml.model_loader import ModelLoader
import numpy as np

loader = ModelLoader('ml/models/fraud_detection_model.pkl')
features = np.array([...14 numbers...])
scores = loader.predict_combined_score(features)
print(scores)
```

## 🔧 CONFIGURATION

### Backend .env
```
NODE_ENV=development
PORT=3000
ML_SERVICE_URL=http://localhost:8000
DB_HOST=localhost
DB_NAME=fraud_detection
```

### ML Service .env
```
HOST=0.0.0.0
PORT=8000
MODEL_PATH=ml/models/fraud_detection_model.pkl
```

## ✅ VERIFICATION

Run structure validator:
```bash
node validate-structure.js
```

Run quick tests:
```bash
node quick-start.js
```

## 📚 DOCUMENTATION

- **README.md**: Full system documentation
- **INTEGRATION_GUIDE.md**: Integration examples
- **COMPLETION_SUMMARY.md**: Detailed file listing
- **This file**: Quick reference

## 🐛 TROUBLESHOOTING

| Issue | Solution |
|-------|----------|
| ML service not found | Run: `cd ml-service && uvicorn app:app --reload` |
| Model not found | Run: `cd ml/training && python train.py` |
| Database error | Install PostgreSQL, create fraud_detection DB |
| Invalid address | Use 42-char format starting with 0x |
| CORS errors | Check ML_SERVICE_URL in backend .env |

## 🎯 NEXT STEPS

1. **Configure**: Update .env files with your API keys
2. **Train**: Run model training with your data
3. **Deploy**: Use docker-compose or manual deployment
4. **Monitor**: Check logs and system stats
5. **Integrate**: Use SDK or REST API in your app

## 📞 SUPPORT

- Check README.md for detailed docs
- Review INTEGRATION_GUIDE.md for examples
- Run test-system.js for diagnostics
- Check logs in backend/ directory

---
**System**: Ethereum Fraud Detection v1.0.0
**Status**: ✓ Production Ready
**Last Updated**: April 21, 2024
