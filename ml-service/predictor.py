"""
Predictor module - wrapper for model predictions
"""

from model_loader import ModelLoader
import numpy as np

class Predictor:
    """Wrapper for model predictions"""
    
    def __init__(self, model_path: str = None):
        self.model_loader = ModelLoader(model_path)
    
    def predict(self, features: list) -> dict:
        """Make prediction"""
        if not self.model_loader.is_ready():
            return {
                "error": "Models not loaded",
                "status": "error"
            }
        
        features_array = np.array(features, dtype=np.float32)
        return self.model_loader.predict_combined_score(features_array)
