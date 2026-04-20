"""
Model loader initialization module
"""

import sys
import os
from pathlib import Path

# Add parent directory to path
current_dir = Path(__file__).resolve().parent
parent_dir = current_dir.parent
sys.path.insert(0, str(parent_dir))

from model_loader import ModelLoader

__all__ = ['ModelLoader']
