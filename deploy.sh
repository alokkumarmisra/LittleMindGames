#!/usr/bin/env bash
# Redeploy Little Mind Games on the production server.
# Usage: cd /var/www/littlemindgame && ./deploy.sh
set -euo pipefail

cd "$(dirname "$0")"

echo "==> Pulling latest code..."
git pull --ff-only

# The app has no runtime dependencies; jsdom is only a devDependency used
# by the tests. Install it if node_modules is missing (e.g. fresh server).
if [ ! -d node_modules ]; then
  echo "==> node_modules missing; installing dev dependencies for tests..."
  npm install --no-audit --no-fund
fi

echo "==> Running tests..."
npm test

echo "==> Restarting service..."
sudo systemctl restart littlemindgame

echo "==> Health check..."
sleep 1
curl -fsS http://127.0.0.1:8000/api/health
echo
echo "Deploy complete."