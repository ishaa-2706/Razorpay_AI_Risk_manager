#!/bin/bash
set -e

echo "=========================================================="
echo "      RAZORPAY AI RISK MANAGER PLATFORM LAUNCHER          "
echo "=========================================================="

CD_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

chmod +x "$CD_DIR/start_backend.sh"
chmod +x "$CD_DIR/start_frontend.sh"

echo "[1/2] Starting Backend in Background..."
"$CD_DIR/start_backend.sh" &
BACKEND_PID=$!

sleep 3

echo "[2/2] Starting Frontend..."
"$CD_DIR/start_frontend.sh"

trap "kill $BACKEND_PID" EXIT
