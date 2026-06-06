import { Router } from 'express';
import crypto from 'node:crypto';
import { db } from '../db.js';

const router = Router();

const insertStmt = db.prepare(`
  INSERT INTO date_plans (
    id, planner_name, partner_name, partner_email, outing_date, occasion,
    food_preferences, moods, city, state, latitude, longitude,
    restaurant, itinerary, notes, status
  ) VALUES (
    @id, @planner_name, @partner_name, @partner_email, @outing_date, @occasion,
    @food_preferences, @moods, @city, @state, @latitude, @longitude,
    @restaurant, @itinerary, @notes, @status
  )
`);

const updateStmt = db.prepare(`
  UPDATE date_plans SET
    planner_name=@planner_name, partner_name=@partner_name,
    partner_email=@partner_email, outing_date=@outing_date, occasion=@occasion,
    food_preferences=@food_preferences, moods=@moods, city=@city, state=@state,
    latitude=@latitude, longitude=@longitude, restaurant=@restaurant,
    itinerary=@itinerary, notes=@notes,
    updated_at=datetime('now')
  WHERE id=@id
`);

const getStmt = db.prepare('SELECT * FROM date_plans WHERE id = ?');

function serialize(body) {
  return {
    planner_name: String(body.plannerName || '').trim(),
    partner_name: String(body.partnerName || '').trim(),
    partner_email: String(body.partnerEmail || '').trim(),
    outing_date: body.outingDate || null,
    occasion: body.occasion || null,
    food_preferences: JSON.stringify(body.foodPreferences || []),
    moods: JSON.stringify(body.moods || []),
    city: body.city || null,
    state: body.state || null,
    latitude: typeof body.latitude === 'number' ? body.latitude : null,
    longitude: typeof body.longitude === 'number' ? body.longitude : null,
    restaurant: body.restaurant ? JSON.stringify(body.restaurant) : null,
    itinerary: JSON.stringify(body.itinerary || []),
    notes: body.notes || null,
  };
}

function deserialize(row) {
  if (!row) return null;
  return {
    id: row.id,
    plannerName: row.planner_name,
    partnerName: row.partner_name,
    partnerEmail: row.partner_email,
    outingDate: row.outing_date,
    occasion: row.occasion,
    foodPreferences: JSON.parse(row.food_preferences || '[]'),
    moods: JSON.parse(row.moods || '[]'),
    city: row.city,
    state: row.state,
    latitude: row.latitude,
    longitude: row.longitude,
    restaurant: row.restaurant ? JSON.parse(row.restaurant) : null,
    itinerary: JSON.parse(row.itinerary || '[]'),
    notes: row.notes,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    sentAt: row.sent_at,
  };
}

function validate(data) {
  const errors = [];
  if (!data.planner_name) errors.push('Planner name is required.');
  if (!data.partner_name) errors.push('Partner name is required.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.partner_email)) {
    errors.push('A valid partner email is required.');
  }
  return errors;
}

// POST /api/plans  -> create
router.post('/', (req, res) => {
  const data = serialize(req.body || {});
  const errors = validate(data);
  if (errors.length) return res.status(400).json({ errors });

  const id = crypto.randomUUID();
  insertStmt.run({ ...data, id, status: 'draft' });
  res.status(201).json(deserialize(getStmt.get(id)));
});

// GET /api/plans/:id
router.get('/:id', (req, res) => {
  const plan = deserialize(getStmt.get(req.params.id));
  if (!plan) return res.status(404).json({ error: 'Plan not found.' });
  res.json(plan);
});

// PUT /api/plans/:id -> update
router.put('/:id', (req, res) => {
  const existing = getStmt.get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Plan not found.' });

  const data = serialize(req.body || {});
  const errors = validate(data);
  if (errors.length) return res.status(400).json({ errors });

  updateStmt.run({ ...data, id: req.params.id });
  res.json(deserialize(getStmt.get(req.params.id)));
});

export default router;
export { deserialize, getStmt };
