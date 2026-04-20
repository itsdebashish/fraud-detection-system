"""
ML Model Training Script
Trains Isolation Forest and Random Forest models on Ethereum fraud detection dataset
"""

import pandas as pd
import numpy as np
import pickle
import os
import sys
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from features.feature_extractor import FeatureExtractor

class FraudModelTrainer:
    """
    Trains ML models for fraud detection
    """
    
    def __init__(self, data_path, models_dir='models'):
        """
        Initialize trainer
        
        Args:
            data_path: Path to CSV dataset
            models_dir: Directory to save trained models
        """
        self.data_path = data_path
        self.models_dir = models_dir
        self.feature_extractor = FeatureExtractor()
        
        # Create models directory if it doesn't exist
        os.makedirs(self.models_dir, exist_ok=True)
        
        self.isolation_forest = None
        self.random_forest = None
        self.scaler = None
        self.feature_names = None
        
    def load_data(self):
        """Load and prepare data"""
        print(f"Loading data from {self.data_path}...")
        df = pd.read_csv(self.data_path, sep='\t')
        print(f"Loaded {len(df)} records")
        print(f"Columns: {df.columns.tolist()}")
        return df
    
    def prepare_features(self, df):
        """Prepare features and labels"""
        # Separate features and target
        X = df.drop('Fraud', axis=1)
        y = df['Fraud']
        
        self.feature_names = X.columns.tolist()
        print(f"Features: {self.feature_names}")
        print(f"Target distribution: {y.value_counts().to_dict()}")
        
        return X, y
    
    def train_isolation_forest(self, X_train, X_test):
        """
        Train Isolation Forest for anomaly detection
        Returns anomaly scores (0-100 scale)
        """
        print("\n" + "="*50)
        print("Training Isolation Forest...")
        print("="*50)
        
        # Isolation Forest training
        self.isolation_forest = IsolationForest(
            contamination=0.1,  # Assuming 10% fraud rate
            random_state=42,
            n_estimators=100
        )
        
        self.isolation_forest.fit(X_train)
        
        # Get anomaly scores (range: -1 to 1, where -1 is most anomalous)
        train_scores = self.isolation_forest.score_samples(X_train)
        test_scores = self.isolation_forest.score_samples(X_test)
        
        # Convert to 0-100 scale (higher = more anomalous = higher risk)
        train_anomaly_scores = np.clip((1 - train_scores) * 50, 0, 100)
        test_anomaly_scores = np.clip((1 - test_scores) * 50, 0, 100)
        
        print(f"Training anomaly scores: mean={train_anomaly_scores.mean():.2f}, "
              f"std={train_anomaly_scores.std():.2f}")
        print(f"Test anomaly scores: mean={test_anomaly_scores.mean():.2f}, "
              f"std={test_anomaly_scores.std():.2f}")
        
        return train_anomaly_scores, test_anomaly_scores
    
    def train_random_forest(self, X_train, y_train, X_test, y_test):
        """
        Train Random Forest for classification
        """
        print("\n" + "="*50)
        print("Training Random Forest...")
        print("="*50)
        
        self.random_forest = RandomForestClassifier(
            n_estimators=100,
            max_depth=15,
            min_samples_split=10,
            min_samples_leaf=4,
            random_state=42,
            n_jobs=-1,
            class_weight='balanced'
        )
        
        self.random_forest.fit(X_train, y_train)
        
        # Get probability scores (fraud probability)
        train_probs = self.random_forest.predict_proba(X_train)[:, 1] * 100
        test_probs = self.random_forest.predict_proba(X_test)[:, 1] * 100
        
        # Predictions
        y_pred = self.random_forest.predict(X_test)
        y_pred_proba = self.random_forest.predict_proba(X_test)[:, 1]
        
        print(f"Training fraud probability: mean={train_probs.mean():.2f}, "
              f"std={train_probs.std():.2f}")
        print(f"Test fraud probability: mean={test_probs.mean():.2f}, "
              f"std={test_probs.std():.2f}")
        
        print("\nClassification Report:")
        print(classification_report(y_test, y_pred))
        
        print("\nConfusion Matrix:")
        print(confusion_matrix(y_test, y_pred))
        
        print(f"\nROC-AUC Score: {roc_auc_score(y_test, y_pred_proba):.4f}")
        
        # Feature importance
        importances = self.random_forest.feature_importances_
        feature_importance_dict = dict(zip(self.feature_names, importances))
        sorted_features = sorted(feature_importance_dict.items(), 
                                key=lambda x: x[1], reverse=True)
        
        print("\nTop 10 Important Features:")
        for i, (feature, importance) in enumerate(sorted_features[:10], 1):
            print(f"{i}. {feature}: {importance:.4f}")
        
        return train_probs, test_probs
    
    def scale_features(self, X_train, X_test=None):
        """Scale features using StandardScaler"""
        self.scaler = StandardScaler()
        X_train_scaled = self.scaler.fit_transform(X_train)
        
        if X_test is not None:
            X_test_scaled = self.scaler.transform(X_test)
            return X_train_scaled, X_test_scaled
        return X_train_scaled
    
    def save_models(self):
        """Save trained models to disk"""
        print("\n" + "="*50)
        print("Saving models...")
        print("="*50)
        
        models_data = {
            'isolation_forest': self.isolation_forest,
            'random_forest': self.random_forest,
            'scaler': self.scaler,
            'feature_names': self.feature_names
        }
        
        model_path = os.path.join(self.models_dir, 'fraud_detection_model.pkl')
        with open(model_path, 'wb') as f:
            pickle.dump(models_data, f)
        
        print(f"Models saved to {model_path}")
        return model_path
    
    def train(self):
        """Complete training pipeline"""
        # Load data
        df = self.load_data()
        
        # Prepare features
        X, y = self.prepare_features(df)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        print(f"\nTrain set size: {len(X_train)}")
        print(f"Test set size: {len(X_test)}")
        
        # Scale features
        X_train_scaled, X_test_scaled = self.scale_features(X_train, X_test)
        
        # Train models
        train_iso_scores, test_iso_scores = self.train_isolation_forest(
            X_train_scaled, X_test_scaled
        )
        train_rf_probs, test_rf_probs = self.train_random_forest(
            X_train_scaled, y_train, X_test_scaled, y_test
        )
        
        # Save models
        model_path = self.save_models()
        
        # Summary
        print("\n" + "="*50)
        print("TRAINING COMPLETE")
        print("="*50)
        print(f"Model saved at: {model_path}")
        print(f"Feature names: {self.feature_names}")
        
        return model_path


if __name__ == "__main__":
    # Path to dataset
    data_path = "../../dataset/processed/DATA.csv"
    
    # Check if data file exists
    if not os.path.exists(data_path):
        print(f"Error: Data file not found at {data_path}")
        print("Current working directory:", os.getcwd())
        print("Available files:", os.listdir('.'))
        sys.exit(1)
    
    # Train models
    trainer = FraudModelTrainer(data_path)
    trainer.train()
