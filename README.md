# Dating Planner

Plan an entire date night in a few minutes — pick food preferences and a vibe,
discover real restaurants on an interactive map, build an editable itinerary,
and email a beautifully formatted plan to your partner.

Built to run at **dates.perfectprojects.us** on a Raspberry Pi behind Nginx.

- **Frontend:** React + TypeScript + Tailwind CSS + Vite, mobile-first, dark mode
- **Backend:** Node + Express + SQLite (better-sqlite3)
- **Maps & places:** Leaflet + OpenStreetMap (Nominatim geocoding, Overpass search)
- **Email:** Nodemailer (SMTP)
- **Access:** the whole app sits behind a password gate

---

## The flow

1. **Welcome** — hero landing with a single call to action.
2. **Couple info** — names, partner email, date, optional occasion (with an
   *Other* free-text option).
3. **Food preferences** — selectable cards + an *Other* field to type your own.
4. **Vibe** — mood cards + an *Other* field.
5. **Location** — city + state, geocoded via OpenStreetMap.
6. **Restaurants** — results on a map and in a filterable list (cuisine, rating,
   price, distance), each with directions/website/phone where available.
7. **Plan builder** — an auto-drafted, fully editable itinerary plus a personal note.
8. **Share** — preview and email the plan to your partner.

---

## The password gate

The entire app is hidden behind a passphrase. The default is:

```
olivia0924
```

How it works, and what to know about it:

- The password is checked **on the server** and never ships to the browser. It
  lives in `server/.env` as `GATE_PASSWORD`. A successful entry returns a signed
  token; every API call (geocoding, restaurant search, saving, email) requires it.
- To change it, edit `GATE_PASSWORD` in `server/.env` and restart the app.
- **Honest caveat:** a single shared password typed into a public website is a
  light gate, not strong security. It keeps casual visitors out, but anyone with
  the link and the word is in, and the front-end code is publicly downloadable
  (the *data and actions* behind it are not). If you want a harder lock, add
  Nginx HTTP Basic Auth in front of everything — see "Stronger locking" below.

### Stronger locking (optional)

```bash
sudo apt-get install -y apache2-utils
sudo htpasswd -c /etc/nginx/.htpasswd-dates olivia
# then inside the server block in deploy/nginx/dates.perfectprojects.us.conf:
#   auth_basic "Private";
#   auth_basic_user_file /etc/nginx/.htpasswd-dates;
sudo systemctl reload nginx
```

That prompts for credentials before any file is served at all.

---

## Project structure

```
dating-planner/
├── README.md
├── package.json                 # convenience scripts (install/build/start)
├── ecosystem.config.cjs         # PM2 process definition
├── .gitignore
├── deploy/
│   ├── DEPLOYMENT.md            # full Pi + Nginx + SSL walkthrough
│   ├── setup-pi.sh              # one-command first-time setup
│   └── nginx/
│       └── dates.perfectprojects.us.conf
├── server/                      # Express API + serves built client
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── index.js             # app wiring, static hosting, error handling
│       ├── config.js            # env loading
│       ├── db.js                # SQLite schema + cache helpers
│       ├── auth.js              # password check + signed tokens
│       ├── middleware/auth.js   # gate for protected routes
│       ├── routes/              # auth, places, plans, share
│       ├── services/            # geocode (Nominatim), overpass, mailer
│       └── email/template.js    # romantic HTML email
└── client/                      # React + TS + Tailwind (Vite)
    ├── index.html
    ├── vite.config.ts
    ├── tailwind.config.js
    └── src/
        ├── main.tsx, App.tsx
        ├── context/             # Auth, Theme, Planner state
        ├── components/          # AuthGate, Stepper, map, cards, inputs…
        ├── steps/               # the 8 screens
        ├── data/options.ts      # food & mood options
        ├── lib/                 # api client, utils
        └── types.ts
```

---

## Local development

Two terminals:

```bash
# 1) API on :4000
cd server
cp .env.example .env        # set GATE_PASSWORD / SMTP as desired
npm install
npm run dev

# 2) Client on :5173 (proxies /api to :4000)
cd client
npm install
npm run dev
```

Open http://localhost:5173.

Without SMTP configured, "Send" reports that email isn't set up, but everything
else — including the email **preview** — works for development.

---

## Configuration

All server configuration is via `server/.env` (copy from `.env.example`):

| Variable | Purpose |
|---|---|
| `GATE_PASSWORD` | The app passphrase (default `olivia0924`). |
| `AUTH_SECRET` | Secret used to sign session tokens — **set a long random value**. |
| `TOKEN_TTL_HOURS` | How long a sign-in lasts (default 168 = 7 days). |
| `PORT` / `HOST` | Where the API listens (default `127.0.0.1:4000`). |
| `ALLOWED_ORIGINS` | CORS allow-list (same-origin in production). |
| `DATABASE_FILE` | SQLite path (defaults to `server/data/dating-planner.db`). |
| `OSM_USER_AGENT` | Descriptive UA required by OpenStreetMap. |
| `NOMINATIM_URL` / `OVERPASS_URL` | OSM endpoints (swap for self-hosted if desired). |
| `SMTP_*`, `MAIL_FROM` | Email delivery. |

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

---

## About the restaurant data

Places come from **OpenStreetMap** via the Overpass API — free, no API key,
community-maintained. That means coverage is excellent for names, locations,
addresses, websites and phone numbers, but **ratings, photos and price levels
are sparse** because most OSM entries don't include them. The UI shows those
fields only when they exist and is honest about it.

If you want Yelp/Google-grade ratings and photos, the search is isolated in one
file — `server/src/services/overpass.js` — exposing a `findRestaurants()`
function that returns a normalized shape (`{ id, name, latitude, longitude,
address, rating, priceLevel, distanceMiles, ... }`). Drop in a Google Places or
Foursquare implementation that returns the same shape and the rest of the app is
unchanged. Add the provider's API key to `server/.env` and update the service.

---

## Deployment

See **[deploy/DEPLOYMENT.md](deploy/DEPLOYMENT.md)** for the complete Raspberry
Pi walkthrough: DNS, the one-command setup script, PM2, the Nginx server block,
and HTTPS via Let's Encrypt. The short version:

```bash
bash deploy/setup-pi.sh          # install, build, run under PM2
# then: point DNS, install the Nginx site, run certbot
```

---

## Designed for what's next

The data model and code are structured so the roadmap features slot in cleanly:

- **Saved plans / history** — plans already persist in SQLite with a UUID; add a
  list endpoint and a "my plans" screen.
- **User accounts & shared couple profiles** — the auth layer is isolated in
  `server/src/auth.js`; swap the single gate for per-user accounts without
  touching the planner flow.
- **Weather, movie suggestions, AI date ideas, activities** — the planner draft
  is a single typed object (`client/src/types.ts: PlanDraft`) and the itinerary
  is a flexible list, so new step screens can read/write it and add itinerary
  items. Add matching backend services beside the existing ones.
- **Richer places** — see "About the restaurant data" above.

---

## Notes

- Built mobile-first; works well from phone to desktop, with light and dark themes.
- The SQLite database and `.env` are git-ignored. Back up `server/data/` if you
  start relying on saved plans.
