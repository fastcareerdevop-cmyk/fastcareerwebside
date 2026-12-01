#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

echo "Building backend..."
# The backend postinstall script generates Prisma Client and compiles TypeScript.
npm ci --prefix backend --include=dev --legacy-peer-deps
