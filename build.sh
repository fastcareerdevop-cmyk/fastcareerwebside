#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

echo "Building backend..."
# The backend postinstall script generates Prisma Client and compiles TypeScript.
npm ci --prefix backend --include=dev --legacy-peer-deps

echo "Building frontend..."
npm ci --prefix frontend --include=dev
npm run build --prefix frontend

echo "Copying frontend build to backend/public..."
mkdir -p backend/public
cp -a frontend/dist/. backend/public/

echo "Build complete!"
