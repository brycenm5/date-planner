import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Loader2, Check, Heart, Eye } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { StepShell } from '../components/StepShell';
import { Button } from '../components/Button';
import { api } from '../lib/api';

type State = 'idle' | 'sending' | 'sent' | 'error';

function formatDate(iso: string) {
  if (!iso) return '';
  try {
    return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function Share() {
  const { draft, back, reset } = usePlanner();
  const [state, setState] = useState<State>('idle');
  const [message, setMessage] = useState('');
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const send = async () => {
    setState('sending');
    setMessage('');
    try {
      // Persist (create) then email.
      const saved = await api.createPlan(draft);
      const result = await api.sendEmail(saved.id!);
      if (result.sent) {
        setState('sent');
      } else {
        setState('error');
        setMessage(
          result.reason ||
            'The plan was saved, but email is not configured on the server yet.'
        );
        if (result.previewHtml) setPreviewHtml(result.previewHtml);
      }
    } catch (err) {
      setState('error');
      setMessage(err instanceof Error ? err.message : 'Could not send.');
    }
  };

  const preview = async () => {
    try {
      const { html } = await api.previewEmail(draft);
      setPreviewHtml(html);
      setShowPreview(true);
    } catch {
      /* ignore */
    }
  };

  if (state === 'sent') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-lg text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-accent to-gold text-white shadow-lift"
        >
          <Check size={40} strokeWidth={2.5} />
        </motion.div>
        <h2 className="mt-7 font-display text-4xl font-semibold tracking-tight text-ink">
          It's on its way.
        </h2>
        <p className="mt-3 text-lg text-muted">
          {draft.partnerName} just received the plan for{' '}
          {formatDate(draft.outingDate) || 'your date'}. Enjoy every minute of
          it.
        </p>
        <Button onClick={reset} variant="outline" className="mt-8" size="lg">
          <Heart size={16} /> Plan another
        </Button>
      </motion.div>
    );
  }

  return (
    <StepShell
      eyebrow="Almost there"
      title="Send it to your partner"
      subtitle="Here's the summary. Send a beautifully formatted invitation to their inbox."
      onBack={back}
    >
      {/* Summary card */}
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
        <div className="bg-gradient-to-br from-accent to-gold px-6 py-7 text-white">
          {draft.occasion?.trim() && (
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
              {draft.occasion.trim()}
            </p>
          )}
          <p className="mt-1 font-display text-3xl font-semibold">
            {draft.plannerName} &amp; {draft.partnerName}
          </p>
          <p className="mt-1 text-sm text-white/90">
            {[formatDate(draft.outingDate), [draft.city, draft.state].filter(Boolean).join(', ')]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>

        <div className="space-y-4 p-6">
          {draft.restaurant && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                Reservation
              </p>
              <p className="font-display text-xl font-semibold text-ink">
                {draft.restaurant.name}
              </p>
              {draft.restaurant.address && (
                <p className="text-sm text-muted">
                  {draft.restaurant.address}
                </p>
              )}
            </div>
          )}

          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent">
              The evening
            </p>
            <div className="space-y-2">
              {draft.itinerary.map((it) => (
                <div key={it.id} className="flex gap-3 text-sm">
                  <span className="w-20 shrink-0 font-semibold text-accent">
                    {it.time}
                  </span>
                  <span className="text-ink">
                    {it.title}
                    {it.detail && (
                      <span className="block text-muted">{it.detail}</span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {draft.notes && (
            <p className="border-l-2 border-gold pl-3 font-display text-base italic text-muted">
              {draft.notes}
            </p>
          )}

          <p className="text-sm text-muted">
            Sending to{' '}
            <span className="font-semibold text-ink">
              {draft.partnerEmail}
            </span>
          </p>
        </div>
      </div>

      {message && (
        <div className="mt-4 rounded-xl border border-accent/30 bg-accent/5 p-4 text-sm text-accent">
          {message}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button variant="outline" onClick={preview} className="sm:flex-1" size="lg">
          <Eye size={16} /> Preview email
        </Button>
        <button
          onClick={send}
          disabled={state === 'sending'}
          className="flex h-14 items-center justify-center gap-2 rounded-xl bg-accent px-8 text-base font-semibold text-white shadow-soft transition hover:brightness-110 disabled:opacity-50 sm:flex-1"
        >
          {state === 'sending' ? (
            <>
              <Loader2 className="animate-spin" size={18} /> Sending…
            </>
          ) : (
            <>
              <Send size={18} /> Send to {draft.partnerName || 'partner'}
            </>
          )}
        </button>
      </div>

      {/* Email preview modal */}
      {showPreview && previewHtml && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setShowPreview(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-lift"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line/50 px-4 py-3">
              <span className="text-sm font-semibold text-ink">
                Email preview
              </span>
              <button
                onClick={() => setShowPreview(false)}
                className="rounded-lg px-3 py-1 text-sm text-muted hover:bg-surface-2"
              >
                Close
              </button>
            </div>
            <iframe
              title="Email preview"
              srcDoc={previewHtml}
              className="h-[70vh] w-full border-0 bg-white"
            />
          </div>
        </div>
      )}
    </StepShell>
  );
}
