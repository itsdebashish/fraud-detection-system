@echo off
REM Ethereum Fraud Detection System - Setup Script for Windows

echo.
echo ════════════════════════════════════════════════════════
echo   Ethereum Fraud Detection System - Setup Script
echo ════════════════════════════════════════════════════════
echo.

REM Check Python
echo Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python not found. Please install Python 3.8+
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('python --version') do set PYTHON_VERSION=%%i
echo OK - Found: %PYTHON_VERSION%
echo.

REM Check Node.js
echo Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo Error: Node.js not found. Please install Node.js 14+
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo OK - Found: %NODE_VERSION%
echo.

REM Setup Python environment
echo Setting up Python virtual environment...
if not exist "venv" (
    python -m venv venv
    echo OK - Virtual environment created
) else (
    echo OK - Virtual environment already exists
)

call venv\Scripts\activate.bat

echo Installing Python dependencies...
python -m pip install --upgrade pip
pip install -r requirements.txt
echo OK - Python dependencies installed
echo.

REM Setup Backend
echo Setting up Node.js backend...
cd backend

if not exist ".env" (
    copy .env.example .env
    echo OK - Created .env file (please configure with your API keys)
) else (
    echo OK - .env file already exists
)

if not exist "node_modules" (
    call npm install
    echo OK - Node dependencies installed
) else (
    echo OK - Node dependencies already installed
)

cd ..
echo.

echo ════════════════════════════════════════════════════════
echo              Setup Complete!
echo ════════════════════════════════════════════════════════
echo.
echo Next steps:
echo.
echo 1. Train ML Models:
echo    cd ml\training
echo    python train.py
echo.
echo 2. Start ML Service (Terminal 1):
echo    cd ml-service
echo    uvicorn app:app --reload
echo.
echo 3. Start Backend (Terminal 2):
echo    cd backend
echo    npm start
echo.
echo 4. Test the system:
echo    curl http://localhost:3000/health
echo    curl http://localhost:8000/health
echo.
echo Documentation: See README.md
echo.
pause
