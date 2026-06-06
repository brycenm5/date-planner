import { Router } from 'express';
import { checkPassword, issueToken, verifyToken } from '../auth.js';

const router = Router();

// POST /api/auth/login  { password }
router.post('/login', (req, res) => {
  const { password } = req.body || {};
  if (!checkPassword(password)) {
    return res.status(401).json({ error: 'Incorrect password.' });
  }
  return res.json({ token: issueToken() });
});

// GET /api/auth/check  (Authorization: Bearer <token>)
router.get('/check', (req, res) => {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  return res.json({ valid: verifyToken(token) });
});

export default router;
