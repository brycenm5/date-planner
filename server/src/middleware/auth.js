import { verifyToken } from '../auth.js';

/**
 * Protects API routes behind the access gate. Reads a Bearer token from the
 * Authorization header (set by the client after a successful /api/auth/login).
 */
export function requireAuth(req, res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!verifyToken(token)) {
    return res.status(401).json({ error: 'Unauthorized. Please sign in.' });
  }
  next();
}
