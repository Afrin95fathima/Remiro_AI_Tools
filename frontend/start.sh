#!/bin/bash
# Startup Script for Remiro AI Frontend (Linux/Mac)
# Run this script to start the React development server

echo -e "\033[0;32mStarting Remiro AI Frontend Server...\033[0m"
echo "===================================="

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "\033[0;33mDependencies not found. Installing...\033[0m"
    npm install
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo -e "\033[0;33mCreating .env file from .env.example...\033[0m"
    if [ -f ".env.example" ]; then
        cp .env.example .env
    fi
fi

echo ""
echo -e "\033[0;32mStarting Vite development server...\033[0m"
echo -e "\033[0;36mFrontend will be available at: http://localhost:3000\033[0m"
echo ""
echo -e "\033[0;33mPress Ctrl+C to stop the server\033[0m"
echo ""

npm run dev
