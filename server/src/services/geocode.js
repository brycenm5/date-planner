import { config } from '../config.js';
import { cacheGet, cacheSet } from '../db.js';

const ONE_WEEK = 7 * 24 * 3600 * 1000;

/**
 * Turn a city / state (or any free-text query) into coordinates using the
 * OpenStreetMap Nominatim service. Results are cached for a week.
 */
export async function geocode({ city, state, country = 'United States' }) {
  const q = [city, state, country].filter(Boolean).join(', ');
  if (!q.trim()) {
    const err = new Error('A city is required to search.');
    err.status = 400;
    throw err;
  }

  const cacheKey = `geo:${q.toLowerCase()}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  const url = new URL('/search', config.nominatimUrl);
  url.searchParams.set('q', q);
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('limit', '1');
  url.searchParams.set('addressdetails', '1');

  const res = await fetch(url, {
    headers: {
      'User-Agent': config.osmUserAgent,
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    const err = new Error('Location lookup failed. Please try again.');
    err.status = 502;
    throw err;
  }

  const data = await res.json();
  if (!Array.isArray(data) || data.length === 0) {
    const err = new Error(`We couldn't find "${q}". Try another spelling.`);
    err.status = 404;
    throw err;
  }

  const hit = data[0];
  const result = {
    query: q,
    label: hit.display_name,
    latitude: Number(hit.lat),
    longitude: Number(hit.lon),
  };

  cacheSet(cacheKey, result, ONE_WEEK);
  return result;
}
