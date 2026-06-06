import { Router } from 'express';
import { db } from '../db.js';
import { deserialize, getStmt } from './plans.js';
import { sendPlanEmail } from '../services/mailer.js';
import { renderPlanEmail } from '../email/template.js';

const router = Router();

const markSentStmt = db.prepare(
  "UPDATE date_plans SET status='sent', sent_at=datetime('now') WHERE id=?"
);

// POST /api/share/:id/email  -> send the saved plan to the partner
router.post('/:id/email', async (req, res, next) => {
  try {
    const plan = deserialize(getStmt.get(req.params.id));
    if (!plan) return res.status(404).json({ error: 'Plan not found.' });

    const result = await sendPlanEmail(plan);
    if (result.sent) {
      markSentStmt.run(plan.id);
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/share/preview  -> render the HTML email from an unsaved draft
router.post('/preview', (req, res) => {
  const { html } = renderPlanEmail(req.body || {});
  res.json({ html });
});

export default router;
