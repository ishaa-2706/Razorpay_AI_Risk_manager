#!/bin/bash
set -e

echo "=========================================="
echo "Starting Razorpay AI Risk Manager Backend"
echo "=========================================="

CD_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$CD_DIR/backend"

if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
    ./venv/bin/pip install --upgrade pip
    ./venv/bin/pip install -r requirements.txt
fi

echo "Launching FastAPI Uvicorn Server on http://localhost:8000..."
./venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000 --reload
