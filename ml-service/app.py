"""
ML Service - FastAPI server for fraud detection predictions
Handles model inference and returns risk scores
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from pydantic import BaseModel, Field
from typing import List, Dict, Optional
import numpy as np
import os
import sys
from pathlib import Path

# Add parent directories to path for imports
current_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(current_dir.parent))

from model_loader import ModelLoader
from ml.features.feature_extractor import FeatureExtractor

# Initialize FastAPI app
app = FastAPI(
    title="Ethereum Fraud Detection ML Service",
    description="ML-based predictions for Ethereum wallet fraud detection",
    version="1.0.0"
)

# Initialize model loader and feature extractor
model_loader = None
feature_extractor = FeatureExtractor()

# Pydantic models for request/response
class PredictionRequest(BaseModel):
    """Request model for predictions"""
    features: List[float] = Field(..., description="Array of 14 features")
    
    class Config:
        json_schema_extra = {
            "example": {
                "features": [19664511, 201879, 4, 16, 0, 0.1751904075, 0.0519971092909851, 
                           0.7007616300000001, 246.45916666666668, 43.0, 0.0, 6.0, 0.0, 0.0]
            }
        }

class PredictionResponse(BaseModel):
    """Response model for predictions"""
    anomaly_score: float = Field(..., description="Anomaly score (0-100)")
    fraud_probability: float = Field(..., description="Fraud probability (0-100)")
    combined_score: float = Field(..., description="Combined risk score (0-100)")
    risk_level: str = Field(..., description="Risk level: LOW, MEDIUM, HIGH, CRITICAL")

class HealthResponse(BaseModel):
    """Health check response"""
    status: str
    models_loaded: bool
    message: str

# Utility functions
def get_risk_level(score: float) -> str:
    """
    Determine risk level from score
    
    Args:
        score: Risk score (0-100)
        
    Returns:
        Risk level string
    """
    if score < 25:
        return "LOW"
    elif score < 50:
        return "MEDIUM"
    elif score < 75:
        return "HIGH"
    else:
        return "CRITICAL"

def initialize_models():
    """Initialize ML models on startup"""
    global model_loader
    
    try:
        # Find model file
        model_paths = [
            "ml/models/fraud_detection_model.pkl",
            "../ml/models/fraud_detection_model.pkl",
            "../../ml/models/fraud_detection_model.pkl",
            "/app/ml/models/fraud_detection_model.pkl",
        ]
        
        model_path = None
        for path in model_paths:
            if os.path.exists(path):
                model_path = path
                break
        
        if model_path:
            model_loader = ModelLoader(model_path)
            if model_loader.is_ready():
                print(f"✓ Models loaded successfully from {model_path}")
            else:
                print(f"⚠ Failed to load models from {model_path}")
        else:
            print("⚠ Model file not found. Predictions will not work until model is trained.")
            model_loader = ModelLoader()
    
    except Exception as e:
        print(f"✗ Error initializing models: {e}")
        model_loader = ModelLoader()

# API Endpoints

@app.on_event("startup")
async def startup_event():
    """Initialize models on startup"""
    initialize_models()
    print("ML Service started successfully")

@app.get("/", tags=["Health"])
async def root():
    """Root endpoint"""
    return {
        "service": "Ethereum Fraud Detection ML Service",
        "version": "1.0.0",
        "endpoints": [
            "/health",
            "/predict",
            "/docs"
        ]
    }

@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    """Health check endpoint"""
    if model_loader and model_loader.is_ready():
        return HealthResponse(
            status="healthy",
            models_loaded=True,
            message="ML service is running with loaded models"
        )
    else:
        return HealthResponse(
            status="degraded",
            models_loaded=False,
            message="ML service is running but models not loaded"
        )

@app.post("/predict", response_model=PredictionResponse, tags=["Predictions"])
async def predict(request: PredictionRequest):
    """
    Make fraud prediction for given features
    
    Args:
        request: PredictionRequest with feature array
        
    Returns:
        PredictionResponse with scores and risk level
    """
    try:
        if not model_loader or not model_loader.is_ready():
            raise HTTPException(
                status_code=503,
                detail="Models not loaded. Please ensure model file exists and is trained."
            )
        
        # Validate feature count
        if len(request.features) != 14:
            raise HTTPException(
                status_code=400,
                detail=f"Expected 14 features, got {len(request.features)}"
            )
        
        # Convert to numpy array
        features_array = np.array(request.features, dtype=np.float32)
        
        # Get predictions from model loader
        predictions = model_loader.predict_combined_score(features_array)
        
        # Determine risk level
        risk_level = get_risk_level(predictions['combined_score'])
        
        return PredictionResponse(
            anomaly_score=predictions['anomaly_score'],
            fraud_probability=predictions['fraud_probability'],
            combined_score=predictions['combined_score'],
            risk_level=risk_level
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction error: {str(e)}"
        )

@app.get("/features", tags=["Model Info"])
async def get_features():
    """Get list of expected features"""
    if model_loader and model_loader.is_ready():
        features = model_loader.get_feature_names()
        return {
            "feature_count": len(features),
            "features": features
        }
    else:
        return {
            "feature_count": feature_extractor.feature_count,
            "features": feature_extractor.feature_list
        }

@app.post("/batch-predict", tags=["Predictions"])
async def batch_predict(requests: List[PredictionRequest]):
    """
    Make predictions for multiple feature arrays (batch processing)
    
    Args:
        requests: List of PredictionRequest objects
        
    Returns:
        List of PredictionResponse objects
    """
    try:
        if not model_loader or not model_loader.is_ready():
            raise HTTPException(
                status_code=503,
                detail="Models not loaded"
            )
        
        results = []
        for request in requests:
            if len(request.features) != 14:
                raise HTTPException(
                    status_code=400,
                    detail=f"Expected 14 features, got {len(request.features)}"
                )
            
            features_array = np.array(request.features, dtype=np.float32)
            predictions = model_loader.predict_combined_score(features_array)
            risk_level = get_risk_level(predictions['combined_score'])
            
            results.append(PredictionResponse(
                anomaly_score=predictions['anomaly_score'],
                fraud_probability=predictions['fraud_probability'],
                combined_score=predictions['combined_score'],
                risk_level=risk_level
            ))
        
        return results
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Batch prediction error: {str(e)}"
        )

# Error handlers
@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """Global exception handler"""
    return {
        "error": str(exc),
        "type": type(exc).__name__
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
