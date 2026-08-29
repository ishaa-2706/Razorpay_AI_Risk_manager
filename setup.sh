#!/bin/bash
set -e

echo "=========================================================="
echo "          RAZORPAY AI RISK MANAGER SETUP                  "
echo "=========================================================="

CD_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo "[1/2] Setting up Backend Virtual Environment & Dependencies..."
cd "$CD_DIR/backend"
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
./venv/bin/pip install --upgrade pip
./venv/bin/pip install -r requirements.txt

echo "[2/2] Installing Frontend Node Packages..."
cd "$CD_DIR/frontend"
npm install

echo "=========================================================="
echo "Setup Complete! Run ./start.sh to launch the application."
echo "=========================================================="
