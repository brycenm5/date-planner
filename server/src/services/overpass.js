import { config } from '../config.js';
import { cacheGet, cacheSet } from '../db.js';

const SIX_HOURS = 6 * 3600 * 1000;

/**
 * Maps the app's food-preference categories to OSM `cuisine` tag values.
 * OSM cuisine tags are free-form and semicolon-separated, so we match loosely.
 */
const CUISINE_KEYWORDS = {
  Steak: ['steak', 'steak_house', 'american', 'grill'],
  Chicken: ['chicken', 'fried_chicken', 'wings'],
  Shrimp: ['seafood', 'shrimp'],
  Seafood: ['seafood', 'fish'],
  Italian: ['italian', 'pizza', 'pasta'],
  Mexican: ['mexican', 'tex-mex', 'tacos', 'burrito'],
  Sushi: ['sushi', 'japanese'],
  American: ['american', 'burger', 'diner', 'bbq'],
  BBQ: ['barbecue', 'bbq', 'smokehouse'],
  Chinese: ['chinese', 'dim_sum', 'cantonese', 'szechuan'],
  Thai: ['thai'],
  Mediterranean: ['mediterranean', 'greek', 'lebanese', 'turkish'],
  Vegetarian: ['vegetarian'],
  Vegan: ['vegan'],
  Desserts: ['dessert', 'ice_cream', 'bakery', 'pastry', 'cake'],
  'Coffee Shops': ['coffee_shop', 'coffee', 'cafe'],
};

const haversine = (lat1, lon1, lat2, lon2) => {
  const R = 3958.8; // miles
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

function buildAddress(tags) {
  const parts = [
    [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' '),
    tags['addr:city'],
    tags['addr:state'],
    tags['addr:postcode'],
  ].filter(Boolean);
  return parts.join(', ');
}

/** Best-effort price level (0–4) from the OSM `price_range`/`price` tag. */
function priceLevel(tags) {
  const raw = tags.price_range || tags.price || tags['payment:level'];
  if (!raw) return null;
  const dollars = (raw.match(/\$/g) || []).length;
  if (dollars) return Math.min(dollars, 4);
  return null;
}

/** Best-effort rating from `stars` (hotels/restaurants sometimes carry this). */
function rating(tags) {
  const v = Number(tags.stars);
  return Number.isFinite(v) && v > 0 ? v : null;
}

function matchesCuisines(tags, wanted) {
  if (!wanted || wanted.length === 0) return true;
  const cuisine = (tags.cuisine || '').toLowerCase();
  const amenity = (tags.amenity || '').toLowerCase();
  return wanted.some((w) => {
    const keys = CUISINE_KEYWORDS[w] || [w.toLowerCase()];
    return keys.some(
      (k) => cuisine.includes(k) || amenity.includes(k.replace(/_/g, ''))
    );
  });
}

/**
 * Find restaurants near a coordinate. `preferences` is the list of selected
 * food categories (used to pre-rank results; filtering happens client-side
 * too so users can adjust without another network round-trip).
 */
export async function findRestaurants({
  latitude,
  longitude,
  radiusMeters = 6000,
  preferences = [],
}) {
  const cacheKey = `osm:${latitude.toFixed(3)},${longitude.toFixed(
    3
  )}:${radiusMeters}`;
  let elements = cacheGet(cacheKey);

  if (!elements) {
    // Restaurants, cafes and fast-food within the radius. nwr = nodes/ways/relations.
    const query = `
      [out:json][timeout:25];
      (
        nwr["amenity"="restaurant"](around:${radiusMeters},${latitude},${longitude});
        nwr["amenity"="cafe"](around:${radiusMeters},${latitude},${longitude});
        nwr["amenity"="fast_food"](around:${radiusMeters},${latitude},${longitude});
      );
      out center tags 80;
    `;

    const res = await fetch(config.overpassUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': config.osmUserAgent,
      },
      body: 'data=' + encodeURIComponent(query),
    });

    if (!res.ok) {
      const err = new Error('Restaurant search is busy. Please retry shortly.');
      err.status = 502;
      throw err;
    }

    const json = await res.json();
    elements = json.elements || [];
    cacheSet(cacheKey, elements, SIX_HOURS);
  }

  const results = elements
    .map((el) => {
      const tags = el.tags || {};
      const lat = el.lat ?? el.center?.lat;
      const lon = el.lon ?? el.center?.lon;
      if (!tags.name || lat == null || lon == null) return null;

      return {
        id: `${el.type}/${el.id}`,
        name: tags.name,
        category: tags.amenity,
        cuisine: tags.cuisine ? tags.cuisine.split(';') : [],
        latitude: lat,
        longitude: lon,
        address: buildAddress(tags),
        website: tags.website || tags['contact:website'] || null,
        phone: tags.phone || tags['contact:phone'] || null,
        openingHours: tags.opening_hours || null,
        rating: rating(tags),
        priceLevel: priceLevel(tags),
        distanceMiles: Number(
          haversine(latitude, longitude, lat, lon).toFixed(2)
        ),
        matchesPreferences: matchesCuisines(tags, preferences),
      };
    })
    .filter(Boolean)
    // Preferred matches first, then closest.
    .sort((a, b) => {
      if (a.matchesPreferences !== b.matchesPreferences) {
        return a.matchesPreferences ? -1 : 1;
      }
      return a.distanceMiles - b.distanceMiles;
    });

  return results;
}
