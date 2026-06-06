import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env from the server root (../.env relative to src/)
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

function bool(v, fallback = false) {
  if (v === undefined) return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(v).toLowerCase());
}

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  host: process.env.HOST || '127.0.0.1',

  // Comma-separated list of allowed origins for CORS. In production behind
  // Nginx (same origin) this can stay as the site URL.
  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),

  // Where the SQLite file lives.
  databaseFile:
    process.env.DATABASE_FILE ||
    path.resolve(__dirname, '..', 'data', 'dating-planner.db'),

  // --- Access gate -------------------------------------------------------
  gatePassword: process.env.GATE_PASSWORD || 'olivia0924',
  authSecret:
    process.env.AUTH_SECRET ||
    'change-me-in-production-please-set-AUTH_SECRET',
  tokenTtlHours: Number(process.env.TOKEN_TTL_HOURS || 24 * 7),

  // --- Outbound services -------------------------------------------------
  // OpenStreetMap requires a descriptive User-Agent / contact.
  osmUserAgent:
    process.env.OSM_USER_AGENT ||
    'DatingPlanner/1.0 (dates.perfectprojects.us)',
  nominatimUrl:
    process.env.NOMINATIM_URL || 'https://nominatim.openstreetmap.org',
  overpassUrl:
    process.env.OVERPASS_URL || 'https://overpass-api.de/api/interpreter',

  // --- Email (Nodemailer / SMTP) ----------------------------------------
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: bool(process.env.SMTP_SECURE, false), // true for 465
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from:
      process.env.MAIL_FROM ||
      'Dating Planner <no-reply@perfectprojects.us>',
  },

  siteUrl: process.env.SITE_URL || 'https://dates.perfectprojects.us',
};

export function smtpConfigured() {
  return Boolean(config.smtp.host && config.smtp.user && config.smtp.pass);
}
