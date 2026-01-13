#!/bin/bash
# Startup Script for Remiro AI Backend (Linux/Mac)
# Run this script to start the FastAPI backend server

echo -e "\033[0;32mStarting Remiro AI Backend Server...\033[0m"
echo "================================="

# Check if virtual environment exists
if [ -d "venv" ]; then
    echo -e "\033[0;33mActivating virtual environment...\033[0m"
    source venv/bin/activate
else
    echo -e "\033[0;33mVirtual environment not found. Creating one...\033[0m"
    python3 -m venv venv
    source venv/bin/activate
    echo -e "\033[0;33mInstalling dependencies...\033[0m"
    pip install -r requirements.txt
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo -e "\033[0;31mWARNING: .env file not found. Creating from .env.example...\033[0m"
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo -e "\033[0;33mPlease edit .env file and add your API keys before running again.\033[0m"
        exit 1
    fi
fi

echo ""
echo -e "\033[0;32mStarting FastAPI server...\033[0m"
echo -e "\033[0;36mAPI will be available at: http://localhost:8000\033[0m"
echo -e "\033[0;36mAPI Documentation: http://localhost:8000/docs\033[0m"
echo ""
echo -e "\033[0;33mPress Ctrl+C to stop the server\033[0m"
echo ""

python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
