import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { config } from './config.js';

// Ensure the data directory exists before opening the database.
fs.mkdirSync(path.dirname(config.databaseFile), { recursive: true });

export const db = new Database(config.databaseFile);

// Pragmas tuned for a small single-writer app on a Raspberry Pi.
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.pragma('synchronous = NORMAL');

/**
 * Schema.
 *
 * `date_plans` stores everything needed to reconstruct or re-send a plan.
 * Flexible / list-like fields (food preferences, mood, itinerary, the chosen
 * restaurant) are stored as JSON text so the schema stays simple while the
 * app evolves. This keeps the door open for the future features described in
 * the spec (saved plans, accounts, shared profiles) without migrations.
 */
db.exec(`
  CREATE TABLE IF NOT EXISTS date_plans (
    id                TEXT PRIMARY KEY,
    planner_name      TEXT NOT NULL,
    partner_name      TEXT NOT NULL,
    partner_email     TEXT NOT NULL,
    outing_date       TEXT,
    occasion          TEXT,
    food_preferences  TEXT NOT NULL DEFAULT '[]',  -- JSON array of strings
    moods             TEXT NOT NULL DEFAULT '[]',  -- JSON array of strings
    city              TEXT,
    state             TEXT,
    latitude          REAL,
    longitude         REAL,
    restaurant        TEXT,                         -- JSON object or NULL
    itinerary         TEXT NOT NULL DEFAULT '[]',  -- JSON array of {time,title,detail}
    notes             TEXT,
    status            TEXT NOT NULL DEFAULT 'draft', -- draft | sent
    created_at        TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at        TEXT NOT NULL DEFAULT (datetime('now')),
    sent_at           TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_date_plans_created_at
    ON date_plans (created_at DESC);

  -- Lightweight cache so we are kind to the free OSM endpoints and fast on
  -- repeat searches. Rows expire via the expires_at column.
  CREATE TABLE IF NOT EXISTS geo_cache (
    cache_key   TEXT PRIMARY KEY,
    payload     TEXT NOT NULL,
    expires_at  INTEGER NOT NULL
  );
`);

// ---- Cache helpers ---------------------------------------------------------

const getCacheStmt = db.prepare(
  'SELECT payload, expires_at FROM geo_cache WHERE cache_key = ?'
);
const setCacheStmt = db.prepare(`
  INSERT INTO geo_cache (cache_key, payload, expires_at)
  VALUES (@cache_key, @payload, @expires_at)
  ON CONFLICT(cache_key) DO UPDATE SET
    payload = excluded.payload,
    expires_at = excluded.expires_at
`);

export function cacheGet(key) {
  const row = getCacheStmt.get(key);
  if (!row) return null;
  if (row.expires_at < Date.now()) return null;
  try {
    return JSON.parse(row.payload);
  } catch {
    return null;
  }
}

export function cacheSet(key, value, ttlMs) {
  setCacheStmt.run({
    cache_key: key,
    payload: JSON.stringify(value),
    expires_at: Date.now() + ttlMs,
  });
}
