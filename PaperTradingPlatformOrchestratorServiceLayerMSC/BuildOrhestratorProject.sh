
#!/bin/bash

set -e

PROJECT_NAME="PaperTradingPlatformOrchestratorServiceLayerMSC"
BUILD_DIR="OrchestratorBuilds"

echo "======================================"
echo " Building $PROJECT_NAME"
echo "======================================"

# Configure CMake
echo "[1/3] Configuring project..."

cmake -S . -B "$BUILD_DIR"

# Compile project
echo "[2/3] Compiling project..."

cmake --build "$BUILD_DIR" -j"$(sysctl -n hw.ncpu)"

# Run application
echo "[3/3] Starting application..."

echo "======================================"

"$BUILD_DIR/$PROJECT_NAME"

