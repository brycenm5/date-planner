import { Router } from 'express';
import { geocode } from '../services/geocode.js';
import { findRestaurants } from '../services/overpass.js';

const router = Router();

// GET /api/places/geocode?city=Greenville&state=SC
router.get('/geocode', async (req, res, next) => {
  try {
    const { city, state, country } = req.query;
    const result = await geocode({ city, state, country });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/places/restaurants
// { latitude, longitude, radiusMeters?, preferences? }
router.post('/restaurants', async (req, res, next) => {
  try {
    const { latitude, longitude, radiusMeters, preferences } = req.body || {};
    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return res
        .status(400)
        .json({ error: 'latitude and longitude are required numbers.' });
    }
    const radius = Math.min(Math.max(Number(radiusMeters) || 6000, 500), 20000);
    const restaurants = await findRestaurants({
      latitude,
      longitude,
      radiusMeters: radius,
      preferences: Array.isArray(preferences) ? preferences : [],
    });
    res.json({ count: restaurants.length, restaurants });
  } catch (err) {
    next(err);
  }
});

export default router;
