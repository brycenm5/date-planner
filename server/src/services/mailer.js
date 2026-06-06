import nodemailer from 'nodemailer';
import { config, smtpConfigured } from '../config.js';
import { renderPlanEmail } from '../email/template.js';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!smtpConfigured()) return null;

  transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: { user: config.smtp.user, pass: config.smtp.pass },
  });
  return transporter;
}

/**
 * Sends the date plan to the partner. Returns { sent, previewHtml }.
 * If SMTP is not configured we still render the email and return the HTML so
 * the front end can show a preview (useful in development).
 */
export async function sendPlanEmail(plan) {
  const { html, text } = renderPlanEmail(plan);
  const tx = getTransporter();

  if (!tx) {
    return {
      sent: false,
      reason: 'SMTP is not configured on the server.',
      previewHtml: html,
    };
  }

  const subjectOccasion = plan.occasion ? `${plan.occasion}: ` : '';
  await tx.sendMail({
    from: config.smtp.from,
    to: plan.partnerEmail,
    replyTo: plan.replyTo || undefined,
    subject: `${subjectOccasion}A date for ${plan.partnerName} 💌`,
    text,
    html,
  });

  return { sent: true, previewHtml: html };
}

export async function verifyMailer() {
  const tx = getTransporter();
  if (!tx) return { ok: false, reason: 'SMTP not configured' };
  try {
    await tx.verify();
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err.message };
  }
}
