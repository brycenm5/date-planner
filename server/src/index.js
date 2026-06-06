import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { config } from './config.js';
import { requireAuth } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import placesRoutes from './routes/places.js';
import plansRoutes from './routes/plans.js';
import shareRoutes from './routes/share.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set('trust proxy', 1); // we sit behind Nginx
app.use(helmet({ contentSecurityPolicy: false })); // CSP managed at Nginx layer
app.use(compression());
app.use(express.json({ limit: '256kb' }));
if (config.env !== 'test') app.use(morgan('tiny'));

app.use(
  cors({
    origin(origin, cb) {
      // Same-origin / curl / server-to-server requests have no Origin header.
      if (!origin || config.allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error('Not allowed by CORS'));
    },
  })
);

// Gentle rate limiting on the outbound-heavy + auth endpoints.
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

// --- Public ----------------------------------------------------------------
app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', apiLimiter, authRoutes);

// --- Protected (behind the access gate) ------------------------------------
app.use('/api/places', apiLimiter, requireAuth, placesRoutes);
app.use('/api/plans', requireAuth, plansRoutes);
app.use('/api/share', apiLimiter, requireAuth, shareRoutes);

// --- Serve the built client in production -----------------------------------
const clientDist = path.resolve(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // SPA fallback for any non-API route.
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// --- Error handler ----------------------------------------------------------
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: err.message || 'Something went wrong.' });
});

app.listen(config.port, config.host, () => {
  console.log(
    `Dating Planner API listening on http://${config.host}:${config.port} (${config.env})`
  );
});
