#!/bin/bash
set -e

echo "=========================================="
echo "Starting Razorpay AI Risk Manager Frontend"
echo "=========================================="

CD_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$CD_DIR/frontend"

if [ ! -d "node_modules" ]; then
    echo "Installing Frontend Dependencies..."
    npm install
fi

echo "Launching Vite Dev Server on http://localhost:5180..."
npm run dev
