#!/bin/bash

# Build backend
echo "Building backend..."
cd backend
npm install
# Backend doesn't need build, just dependencies

# Build frontend
echo "Building frontend..."
cd ../frontend
npm install
npm run build

# Copy frontend dist to backend/public (for serving)
echo "Copying frontend build to backend/public..."
mkdir -p ../backend/public
cp -r dist/* ../backend/public/

echo "Build complete!"
