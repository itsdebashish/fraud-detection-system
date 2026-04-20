"""
Configuration module for ML service and backend
"""

import os
from pathlib import Path

# Paths
BASE_DIR = Path(__file__).resolve().parent
ML_DIR = BASE_DIR / 'ml'
MODELS_DIR = ML_DIR / 'models'
DATA_DIR = BASE_DIR / 'data'

# Ensure directories exist
MODELS_DIR.mkdir(parents=True, exist_ok=True)
DATA_DIR.mkdir(parents=True, exist_ok=True)

# Model paths
MODEL_PATH = MODELS_DIR / 'fraud_detection_model.pkl'
DATASET_PATH = BASE_DIR.parent / 'dataset' / 'processed' / 'DATA.csv'

# Feature configuration
FEATURES = [
    'blockNumber', 'confirmations', 'Month', 'Day', 'Hour',
    'mean_value_received', 'variance_value_received', 'total_received',
    'time_diff_first_last_received', 'total_tx_sent', 'total_tx_sent_malicious',
    'total_tx_sent_unique', 'total_tx_sent_malicious_unique',
    'total_tx_received_malicious_unique'
]

# ML Model Configuration
ML_CONFIG = {
    'test_size': 0.2,
    'random_state': 42,
    'isolation_forest': {
        'contamination': 0.1,
        'n_estimators': 100,
        'random_state': 42
    },
    'random_forest': {
        'n_estimators': 100,
        'max_depth': 15,
        'min_samples_split': 10,
        'min_samples_leaf': 4,
        'random_state': 42,
        'n_jobs': -1,
        'class_weight': 'balanced'
    }
}

# Risk Levels
RISK_LEVELS = {
    'LOW': (0, 25),
    'MEDIUM': (25, 50),
    'HIGH': (50, 75),
    'CRITICAL': (75, 100)
}

# API Configuration
API_CONFIG = {
    'backend_port': int(os.getenv('PORT', 3000)),
    'ml_service_port': 8000,
    'ml_service_url': os.getenv('ML_SERVICE_URL', 'http://localhost:8000')
}

# Database Configuration
DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'port': int(os.getenv('DB_PORT', 5432)),
    'user': os.getenv('DB_USER', 'postgres'),
    'password': os.getenv('DB_PASSWORD', 'password'),
    'database': os.getenv('DB_NAME', 'fraud_detection')
}
