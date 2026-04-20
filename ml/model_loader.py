"""
Model Loader for Fraud Detection
Loads and manages trained ML models
"""

import pickle
import numpy as np
import os
from typing import Dict, Tuple, Optional

class ModelLoader:
    """
    Handles loading and inference with trained models
    """
    
    def __init__(self, model_path: str = None):
        """
        Initialize model loader
        
        Args:
            model_path: Path to trained model pickle file
        """
        self.model_path = model_path
        self.isolation_forest = None
        self.random_forest = None
        self.scaler = None
        self.feature_names = None
        self.models_loaded = False
        
        if model_path and os.path.exists(model_path):
            self.load_models()
    
    def load_models(self) -> bool:
        """
        Load trained models from pickle file
        
        Returns:
            True if successfully loaded, False otherwise
        """
        if not self.model_path or not os.path.exists(self.model_path):
            print(f"Model file not found: {self.model_path}")
            return False
        
        try:
            with open(self.model_path, 'rb') as f:
                models_data = pickle.load(f)
            
            self.isolation_forest = models_data.get('isolation_forest')
            self.random_forest = models_data.get('random_forest')
            self.scaler = models_data.get('scaler')
            self.feature_names = models_data.get('feature_names')
            
            self.models_loaded = True
            print(f"Models loaded successfully from {self.model_path}")
            return True
        
        except Exception as e:
            print(f"Error loading models: {e}")
            return False
    
    def predict_anomaly_score(self, features: np.ndarray) -> float:
        """
        Predict anomaly score using Isolation Forest
        
        Args:
            features: Input features array
            
        Returns:
            Anomaly score (0-100, higher = more anomalous)
        """
        if not self.models_loaded or self.isolation_forest is None:
            raise RuntimeError("Models not loaded. Call load_models() first.")
        
        # Reshape if single sample
        if len(features.shape) == 1:
            features = features.reshape(1, -1)
        
        # Scale features
        if self.scaler is not None:
            features = self.scaler.transform(features)
        
        # Get anomaly scores
        scores = self.isolation_forest.score_samples(features)
        # Convert to 0-100 scale
        anomaly_scores = np.clip((1 - scores) * 50, 0, 100)
        
        return float(anomaly_scores[0])
    
    def predict_fraud_probability(self, features: np.ndarray) -> float:
        """
        Predict fraud probability using Random Forest
        
        Args:
            features: Input features array
            
        Returns:
            Fraud probability (0-100)
        """
        if not self.models_loaded or self.random_forest is None:
            raise RuntimeError("Models not loaded. Call load_models() first.")
        
        # Reshape if single sample
        if len(features.shape) == 1:
            features = features.reshape(1, -1)
        
        # Scale features
        if self.scaler is not None:
            features = self.scaler.transform(features)
        
        # Get fraud probability
        probs = self.random_forest.predict_proba(features)
        fraud_prob = probs[0][1] * 100  # Probability of class 1 (fraud)
        
        return float(fraud_prob)
    
    def predict_combined_score(self, features: np.ndarray) -> Dict:
        """
        Predict using both models and combine scores
        
        Args:
            features: Input features array
            
        Returns:
            Dictionary with both scores and combined score
        """
        if not self.models_loaded:
            raise RuntimeError("Models not loaded. Call load_models() first.")
        
        anomaly_score = self.predict_anomaly_score(features)
        fraud_prob = self.predict_fraud_probability(features)
        
        # Combine scores: average with slight weight on fraud probability
        combined_score = (anomaly_score * 0.4 + fraud_prob * 0.6)
        
        return {
            'anomaly_score': round(anomaly_score, 2),
            'fraud_probability': round(fraud_prob, 2),
            'combined_score': round(combined_score, 2)
        }
    
    def get_feature_names(self) -> list:
        """Get the list of feature names used by the model"""
        return self.feature_names if self.feature_names else []
    
    def is_ready(self) -> bool:
        """Check if models are loaded and ready"""
        return self.models_loaded and self.isolation_forest is not None and self.random_forest is not None
