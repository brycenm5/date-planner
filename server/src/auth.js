import crypto from 'node:crypto';
import { config } from './config.js';

/**
 * Tiny stateless token implementation using HMAC-SHA256. No external JWT
 * dependency needed. Format: base64url(payload).base64url(signature)
 *
 * This is intentionally simple: the app is a private, single-gate tool. The
 * password never ships to the browser — only this signed token does.
 */

function b64url(buf) {
  return Buffer.from(buf)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function sign(data) {
  return b64url(
    crypto.createHmac('sha256', config.authSecret).update(data).digest()
  );
}

export function issueToken() {
  const payload = {
    sub: 'gate',
    iat: Date.now(),
    exp: Date.now() + config.tokenTtlHours * 3600 * 1000,
  };
  const encoded = b64url(JSON.stringify(payload));
  return `${encoded}.${sign(encoded)}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return false;
  const [encoded, signature] = token.split('.');
  const expected = sign(encoded);
  // Constant-time comparison.
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
    return payload.exp > Date.now();
  } catch {
    return false;
  }
}

export function checkPassword(candidate) {
  if (typeof candidate !== 'string') return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(config.gatePassword);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
