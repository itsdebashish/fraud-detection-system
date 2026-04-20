"""
Generate Dataset for ML Model Training
Creates CSV dataset from blockchain data
"""

import pandas as pd
import csv
import os
from datetime import datetime

class DatasetGenerator:
    """Generate and manage fraud detection datasets"""
    
    def __init__(self, output_path):
        self.output_path = output_path
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    def generate_sample_dataset(self, num_samples=100):
        """Generate sample dataset for testing"""
        import random
        import numpy as np
        
        data = []
        for i in range(num_samples):
            fraud = random.randint(0, 1)
            
            # Generate features
            record = {
                'blockNumber': random.randint(15000000, 20000000),
                'confirmations': random.randint(1000, 1000000),
                'Month': random.randint(1, 12),
                'Day': random.randint(1, 28),
                'Hour': random.randint(0, 23),
                'mean_value_received': random.uniform(0, 100) if fraud else random.uniform(0, 10),
                'variance_value_received': random.uniform(0, 200) if fraud else random.uniform(0, 50),
                'total_received': random.uniform(0, 5000) if fraud else random.uniform(0, 500),
                'time_diff_first_last_received': random.uniform(0, 3000),
                'total_tx_sent': random.randint(100, 1000) if fraud else random.randint(1, 100),
                'total_tx_sent_malicious': random.randint(1, 20) if fraud else 0,
                'total_tx_sent_unique': random.randint(50, 500) if fraud else random.randint(1, 100),
                'total_tx_sent_malicious_unique': random.randint(1, 10) if fraud else 0,
                'total_tx_received_malicious_unique': random.randint(1, 5) if fraud else 0,
                'Fraud': fraud
            }
            data.append(record)
        
        df = pd.DataFrame(data)
        return df
    
    def load_existing_dataset(self, source_path):
        """Load existing dataset from file"""
        if source_path.endswith('.csv'):
            return pd.read_csv(source_path)
        elif source_path.endswith('.txt'):
            return pd.read_csv(source_path, sep='\t')
        else:
            raise ValueError(f"Unsupported file format: {source_path}")
    
    def save_dataset(self, df, format='csv'):
        """Save dataset to file"""
        if format == 'csv':
            df.to_csv(self.output_path, index=False)
            print(f"Dataset saved to {self.output_path}")
        elif format == 'txt':
            df.to_csv(self.output_path, sep='\t', index=False)
            print(f"Dataset saved to {self.output_path}")
    
    def get_dataset_info(self, df):
        """Get dataset statistics"""
        return {
            'total_records': len(df),
            'features': df.columns.tolist(),
            'fraud_count': df['Fraud'].sum(),
            'legitimate_count': len(df) - df['Fraud'].sum(),
            'fraud_percentage': (df['Fraud'].sum() / len(df)) * 100,
            'columns': len(df.columns)
        }

if __name__ == "__main__":
    # Example usage
    generator = DatasetGenerator("../../dataset/processed/sample_data.csv")
    
    # Generate sample dataset
    df = generator.generate_sample_dataset(1000)
    info = generator.get_dataset_info(df)
    
    print("Dataset Information:")
    print(f"Total Records: {info['total_records']}")
    print(f"Features: {info['columns']}")
    print(f"Fraud Cases: {info['fraud_count']} ({info['fraud_percentage']:.2f}%)")
    print(f"Legitimate Cases: {info['legitimate_count']}")
    
    # Save dataset
    generator.save_dataset(df)
