"""
Quick Integration Guide
How to integrate the fraud detection system into your application
"""

# Python Integration

```python
from ml.model_loader import ModelLoader
from ml.features.feature_extractor import FeatureExtractor
import numpy as np

# Load model
model_loader = ModelLoader('ml/models/fraud_detection_model.pkl')

# Extract features
feature_extractor = FeatureExtractor()
features = [19664511, 201879, 4, 16, 0, 0.1751904075, ...]

# Predict
scores = model_loader.predict_combined_score(np.array(features))
print(f"Risk Score: {scores['combined_score']}")
```

# Node.js Integration

```javascript
const FraudDetectionSDK = require('./sdk/js-client/index.js');

const sdk = new FraudDetectionSDK('http://localhost:3000');

// Check address
const result = await sdk.checkAddress('0x...');
console.log('Risk Score:', result.data.riskScore);
```

# REST API Integration

```bash
# Get risk score
curl "http://localhost:3000/api/risk-score?address=0x..."

# Analyze features
curl -X POST http://localhost:3000/api/risk-score \
  -H "Content-Type: application/json" \
  -d '{"features": [...]}'
```

# Docker Deployment

```bash
# Build and run
docker-compose up -d

# Check logs
docker-compose logs -f

# Stop
docker-compose down
```
