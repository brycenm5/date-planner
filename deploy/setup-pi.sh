#!/usr/bin/env bash
#
# setup-pi.sh — first-time setup for Dating Planner on a Raspberry Pi.
# Run from the project root:  bash deploy/setup-pi.sh
#
# It is safe to re-run; it skips steps that are already done.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "▶ Dating Planner setup — project root: $ROOT"

# 1. Node check ---------------------------------------------------------------
if ! command -v node >/dev/null 2>&1; then
  echo "✖ Node.js not found. Install Node 18+ first, e.g.:"
  echo "    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -"
  echo "    sudo apt-get install -y nodejs"
  exit 1
fi
echo "✔ Node $(node -v)"

# 2. Install dependencies -----------------------------------------------------
echo "▶ Installing server dependencies…"
( cd server && npm install --omit=dev )

echo "▶ Installing client dependencies…"
( cd client && npm install )

# 3. Environment --------------------------------------------------------------
if [ ! -f server/.env ]; then
  cp server/.env.example server/.env
  # Generate a strong AUTH_SECRET automatically.
  SECRET="$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")"
  # Replace the placeholder secret (portable sed for Linux).
  sed -i "s|^AUTH_SECRET=.*|AUTH_SECRET=${SECRET}|" server/.env
  echo "✔ Created server/.env with a generated AUTH_SECRET."
  echo "  → Edit server/.env to set your SMTP credentials before sending email."
else
  echo "✔ server/.env already exists (left untouched)."
fi

# 4. Build the client ---------------------------------------------------------
echo "▶ Building the client…"
( cd client && npm run build )
echo "✔ Client built to client/dist"

# 5. PM2 ----------------------------------------------------------------------
if ! command -v pm2 >/dev/null 2>&1; then
  echo "▶ Installing PM2 globally…"
  sudo npm install -g pm2
fi

echo "▶ Starting the app with PM2…"
pm2 start ecosystem.config.cjs || pm2 restart dating-planner
pm2 save

echo ""
echo "──────────────────────────────────────────────────────────────"
echo " Dating Planner is running on http://127.0.0.1:4000"
echo " Next:"
echo "  1. Point DNS:  dates.perfectprojects.us  A  ->  your server IP"
echo "  2. Install the Nginx site (see deploy/DEPLOYMENT.md)"
echo "  3. Run certbot for HTTPS"
echo "  4. Run 'pm2 startup' once so the app survives reboots"
echo "──────────────────────────────────────────────────────────────"
