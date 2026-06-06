# Deployment — dates.perfectprojects.us

This guide takes you from a fresh copy of the project to a live, HTTPS site on
your Raspberry Pi, running behind your existing Nginx without disturbing other
subdomains.

The app is a single Node process. In production it serves both the API (under
`/api`) and the built React client (everything else) on `127.0.0.1:4000`. Nginx
sits in front of it and terminates TLS.

---

## 0. Prerequisites

- A Raspberry Pi already serving other sites via Nginx.
- Node.js 18+ and npm. Check with `node -v`. If you need it:
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
  ```
- Your domain `perfectprojects.us` with DNS you can edit.

---

## 1. DNS — point the subdomain at your Pi

Add an **A record** (and optionally AAAA for IPv6) for the subdomain. Use the
**same public IP** your other subdomains already use:

| Type | Host / Name | Value                | TTL  |
|------|-------------|----------------------|------|
| A    | `dates`     | `<your public IP>`   | 3600 |

If your other sites use a CNAME to a dynamic-DNS hostname, mirror that instead:

| Type  | Host / Name | Value                       |
|-------|-------------|-----------------------------|
| CNAME | `dates`     | `your-host.example-ddns.net`|

Verify it resolves (DNS can take a few minutes to propagate):

```bash
dig +short dates.perfectprojects.us
```

Because Nginx routes by `server_name`, adding this subdomain has no effect on
your existing subdomains.

---

## 2. Get the code onto the Pi

Copy the project folder to the Pi (e.g. via `scp`, `git clone`, or a USB
drive). A common location:

```bash
mkdir -p /home/pi/apps
# copy/clone so you end up with /home/pi/apps/dating-planner
cd /home/pi/apps/dating-planner
```

---

## 3. One-command setup (recommended)

```bash
bash deploy/setup-pi.sh
```

This installs dependencies, creates `server/.env` with a freshly generated
`AUTH_SECRET`, builds the client, and starts the app under PM2.

Then open `server/.env` and fill in your SMTP credentials (see §5).

> Prefer to do it by hand? Follow §4. Otherwise skip to §6.

---

## 4. Manual setup

```bash
# Server deps (production only)
cd server && npm install --omit=dev && cd ..

# Client deps + build
cd client && npm install && npm run build && cd ..

# Configure the server
cp server/.env.example server/.env
# Generate a strong secret:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
# Paste it as AUTH_SECRET in server/.env, then set SMTP_* values.
```

Start it (see §6 for keeping it running):

```bash
cd server && npm start
# → Dating Planner API listening on http://127.0.0.1:4000 (production)
```

---

## 5. Email (SMTP) configuration

Edit `server/.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-address@gmail.com
SMTP_PASS=your-16-char-app-password
MAIL_FROM=Dating Planner <your-address@gmail.com>
```

For Gmail you must create an **App Password** (Google Account → Security →
2-Step Verification → App passwords) — your normal password will not work.

If SMTP is left blank the app still runs and the "Preview email" button works;
the "Send" action will report that email isn't configured yet rather than fail
silently.

---

## 6. Keep it running with PM2

```bash
sudo npm install -g pm2          # if not already installed
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup                      # run the command it prints, once, to enable boot-start
```

Useful later: `pm2 status`, `pm2 logs dating-planner`, `pm2 restart dating-planner`.

---

## 7. Nginx reverse proxy

Install the provided server block:

```bash
sudo cp deploy/nginx/dates.perfectprojects.us.conf \
        /etc/nginx/sites-available/dates.perfectprojects.us
sudo ln -s /etc/nginx/sites-available/dates.perfectprojects.us \
           /etc/nginx/sites-enabled/
sudo nginx -t          # test config
sudo systemctl reload nginx
```

At this point `http://dates.perfectprojects.us` should load the app.

---

## 8. HTTPS with Let's Encrypt

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d dates.perfectprojects.us
```

Certbot edits the Nginx file in place to add the 443 block, the certificate
paths, and an HTTP→HTTPS redirect. Choose the redirect option when prompted.

Renewal is automatic via a systemd timer. Test it with:

```bash
sudo certbot renew --dry-run
```

---

## 9. Verify

- Visit `https://dates.perfectprojects.us` — you should see the password gate.
- Enter the passphrase (`olivia0924` by default, or whatever you set in
  `GATE_PASSWORD`).
- Health check: `curl https://dates.perfectprojects.us/api/health` → `{"ok":true}`.

---

## 10. Updating later

```bash
cd /home/pi/apps/dating-planner
git pull                      # or copy new files over
cd server && npm install --omit=dev && cd ..
cd client && npm install && npm run build && cd ..
pm2 restart dating-planner
```

Nginx and the certificate do not need to change for app updates.

---

## Troubleshooting

- **502 Bad Gateway** → the Node app isn't running. `pm2 status` / `pm2 logs`.
- **Gate rejects the password** → confirm `GATE_PASSWORD` in `server/.env` and
  `pm2 restart dating-planner` after changes.
- **No restaurants found** → the city may be sparse in OpenStreetMap, or the
  Overpass API was briefly rate-limited; press Refresh. Try a nearby larger city.
- **Email not sending** → re-check SMTP values; for Gmail confirm you used an
  App Password. `pm2 logs dating-planner` shows the SMTP error.
- **better-sqlite3 build errors** → ensure build tools exist:
  `sudo apt-get install -y python3 make g++`. Prebuilt ARM binaries usually
  download automatically.
