"""
Feature Extractor for Ethereum Fraud Detection
Extracts and transforms features for ML model prediction
"""

import numpy as np
import pandas as pd
from typing import Dict, List, Union

class FeatureExtractor:
    """
    Extracts features from raw transaction and wallet data
    """
    
    def __init__(self):
        """Initialize feature extractor"""
        self.required_features = [
            'blockNumber', 'confirmations', 'Month', 'Day', 'Hour',
            'mean_value_received', 'variance_value_received', 'total_received',
            'time_diff_first_last_received', 'total_tx_sent', 'total_tx_sent_malicious',
            'total_tx_sent_unique', 'total_tx_sent_malicious_unique',
            'total_tx_received_malicious_unique'
        ]
    
    def extract_features_from_dict(self, data: Dict) -> np.ndarray:
        """
        Extract features from a dictionary of transaction/wallet data
        
        Args:
            data: Dictionary containing transaction data
            
        Returns:
            numpy array of features
        """
        features = []
        
        for feature_name in self.required_features:
            value = data.get(feature_name, 0)
            # Handle missing values
            if value is None or (isinstance(value, float) and np.isnan(value)):
                value = 0
            features.append(float(value))
        
        return np.array(features)
    
    def extract_features_from_dataframe(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Extract features from a DataFrame
        
        Args:
            df: DataFrame with raw transaction data
            
        Returns:
            DataFrame with extracted features
        """
        df_features = df[self.required_features].copy()
        
        # Handle missing values
        df_features = df_features.fillna(0)
        
        return df_features
    
    def validate_features(self, features: Union[np.ndarray, Dict]) -> bool:
        """
        Validate that features are complete and properly formatted
        
        Args:
            features: Array or dict of features
            
        Returns:
            True if valid, False otherwise
        """
        if isinstance(features, dict):
            return all(key in features for key in self.required_features)
        elif isinstance(features, np.ndarray):
            return len(features) == len(self.required_features)
        return False
    
    def normalize_features(self, features: np.ndarray, mean: np.ndarray = None, 
                          std: np.ndarray = None) -> np.ndarray:
        """
        Normalize features using z-score normalization
        
        Args:
            features: Feature array
            mean: Mean values for normalization (if None, computed from features)
            std: Std dev values for normalization (if None, computed from features)
            
        Returns:
            Normalized features
        """
        if mean is None:
            mean = np.mean(features, axis=0)
        if std is None:
            std = np.std(features, axis=0)
        
        # Avoid division by zero
        std = np.where(std == 0, 1, std)
        
        return (features - mean) / std
    
    def aggregate_wallet_transactions(self, transactions: List[Dict]) -> Dict:
        """
        Aggregate transaction data for a wallet
        
        Args:
            transactions: List of transaction dictionaries
            
        Returns:
            Dictionary with aggregated features
        """
        if not transactions:
            return {feature: 0 for feature in self.required_features}
        
        df = pd.DataFrame(transactions)
        
        aggregated = {
            'blockNumber': df['blockNumber'].iloc[-1] if 'blockNumber' in df else 0,
            'confirmations': df['confirmations'].mean() if 'confirmations' in df else 0,
            'Month': df['Month'].mode()[0] if 'Month' in df and len(df) > 0 else 0,
            'Day': df['Day'].mode()[0] if 'Day' in df and len(df) > 0 else 0,
            'Hour': df['Hour'].mode()[0] if 'Hour' in df and len(df) > 0 else 0,
            'mean_value_received': df['mean_value_received'].mean() if 'mean_value_received' in df else 0,
            'variance_value_received': df['variance_value_received'].mean() if 'variance_value_received' in df else 0,
            'total_received': df['total_received'].sum() if 'total_received' in df else 0,
            'time_diff_first_last_received': df['time_diff_first_last_received'].max() if 'time_diff_first_last_received' in df else 0,
            'total_tx_sent': df['total_tx_sent'].sum() if 'total_tx_sent' in df else 0,
            'total_tx_sent_malicious': df['total_tx_sent_malicious'].sum() if 'total_tx_sent_malicious' in df else 0,
            'total_tx_sent_unique': df['total_tx_sent_unique'].sum() if 'total_tx_sent_unique' in df else 0,
            'total_tx_sent_malicious_unique': df['total_tx_sent_malicious_unique'].sum() if 'total_tx_sent_malicious_unique' in df else 0,
            'total_tx_received_malicious_unique': df['total_tx_received_malicious_unique'].sum() if 'total_tx_received_malicious_unique' in df else 0,
        }
        
        return aggregated
    
    @property
    def feature_count(self) -> int:
        """Get the number of features"""
        return len(self.required_features)
    
    @property
    def feature_list(self) -> List[str]:
        """Get the list of feature names"""
        return self.required_features.copy()
