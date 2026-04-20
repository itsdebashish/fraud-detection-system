#!/bin/bash

# Ethereum Fraud Detection System - Setup Script
# Installs dependencies and configures the system

set -e

echo "╔════════════════════════════════════════════════════════╗"
echo "║  Ethereum Fraud Detection System - Setup Script       ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# Check Python
echo "Checking Python installation..."
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 not found. Please install Python 3.8+"
    exit 1
fi
PYTHON_VERSION=$(python3 --version)
echo "✓ Found: $PYTHON_VERSION"
echo ""

# Check Node.js
echo "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 14+"
    exit 1
fi
NODE_VERSION=$(node --version)
echo "✓ Found: $NODE_VERSION"
echo ""

# Setup Python environment
echo "Setting up Python virtual environment..."
if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo "✓ Virtual environment created"
else
    echo "✓ Virtual environment already exists"
fi

source venv/bin/activate

echo "Installing Python dependencies..."
pip install --upgrade pip
pip install -r requirements.txt
echo "✓ Python dependencies installed"
echo ""

# Setup Backend
echo "Setting up Node.js backend..."
cd backend

if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "✓ Created .env file (please configure with your API keys)"
else
    echo "✓ .env file already exists"
fi

if [ ! -d "node_modules" ]; then
    npm install
    echo "✓ Node dependencies installed"
else
    echo "✓ Node dependencies already installed"
fi

cd ..
echo ""

# Create SDK package.json if needed
if [ ! -f "sdk/js-client/package.json" ]; then
    echo "Creating SDK package.json..."
    cat > sdk/js-client/package.json << 'EOF'
{
  "name": "ethereum-fraud-detection-sdk",
  "version": "1.0.0",
  "description": "JavaScript SDK for Ethereum fraud detection",
  "main": "index.js",
  "dependencies": {
    "axios": "^1.4.0"
  }
}
EOF
fi

echo ""
echo "╔════════════════════════════════════════════════════════╗"
echo "║              Setup Complete!                          ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""
echo "Next steps:"
echo ""
echo "1. Train ML Models:"
echo "   cd ml/training"
echo "   python train.py"
echo ""
echo "2. Start ML Service:"
echo "   cd ml-service"
echo "   uvicorn app:app --reload"
echo ""
echo "3. Start Backend (in new terminal):"
echo "   cd backend"
echo "   npm start"
echo ""
echo "4. Test the system:"
echo "   curl http://localhost:3000/health"
echo "   curl http://localhost:8000/health"
echo ""
echo "Documentation: See README.md"
echo ""
