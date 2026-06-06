import { usePlanner } from '../context/PlannerContext';
import { StepShell } from '../components/StepShell';
import { OCCASION_OPTIONS } from '../data/options';
import { cn } from '../lib/cn';

export function CoupleInfo() {
  const { draft, update, next, back } = usePlanner();

  const isCustomOccasion =
    draft.occasion !== '' && !OCCASION_OPTIONS.includes(draft.occasion);

  const emailValid =
    draft.partnerEmail === '' ||
    /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(draft.partnerEmail);

  const canContinue =
    draft.plannerName.trim() &&
    draft.partnerName.trim() &&
    /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(draft.partnerEmail);

  return (
    <StepShell
      eyebrow="The two of you"
      title="Who's this date for?"
      subtitle="We'll use these details to personalize the plan and the invitation."
      onBack={back}
      onNext={next}
      nextDisabled={!canContinue}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="planner">
            Your name
          </label>
          <input
            id="planner"
            className="field"
            placeholder="e.g. Alex"
            value={draft.plannerName}
            onChange={(e) => update({ plannerName: e.target.value })}
          />
        </div>
        <div>
          <label className="label" htmlFor="partner">
            Partner's name
          </label>
          <input
            id="partner"
            className="field"
            placeholder="e.g. Olivia"
            value={draft.partnerName}
            onChange={(e) => update({ partnerName: e.target.value })}
          />
        </div>
        <div>
          <label className="label" htmlFor="email">
            Partner's email
          </label>
          <input
            id="email"
            type="email"
            className={cn('field', !emailValid && 'border-accent ring-accent/20')}
            placeholder="olivia@example.com"
            value={draft.partnerEmail}
            onChange={(e) => update({ partnerEmail: e.target.value })}
          />
          {!emailValid && (
            <p className="mt-1 text-xs font-medium text-accent">
              That email doesn't look quite right.
            </p>
          )}
        </div>
        <div>
          <label className="label" htmlFor="date">
            Date of the outing
          </label>
          <input
            id="date"
            type="date"
            className="field"
            value={draft.outingDate}
            onChange={(e) => update({ outingDate: e.target.value })}
          />
        </div>
      </div>

      <div className="mt-6">
        <span className="label">Special occasion (optional)</span>
        <div className="flex flex-wrap gap-2">
          {OCCASION_OPTIONS.map((occ) => (
            <button
              key={occ}
              type="button"
              onClick={() =>
                update({ occasion: draft.occasion === occ ? '' : occ })
              }
              className={cn(
                'rounded-full border px-4 py-2 text-sm font-medium transition',
                draft.occasion === occ
                  ? 'border-accent bg-accent text-white'
                  : 'border-line bg-surface text-ink hover:border-accent/50'
              )}
            >
              {occ}
            </button>
          ))}
          <button
            type="button"
            onClick={() => update({ occasion: isCustomOccasion ? '' : ' ' })}
            className={cn(
              'rounded-full border px-4 py-2 text-sm font-medium transition',
              isCustomOccasion
                ? 'border-accent bg-accent text-white'
                : 'border-dashed border-accent/50 bg-surface text-accent hover:bg-accent/5'
            )}
          >
            Other
          </button>
        </div>
        {isCustomOccasion && (
          <input
            autoFocus
            className="field mt-3"
            placeholder="Describe the occasion…"
            value={draft.occasion.trim()}
            onChange={(e) => update({ occasion: e.target.value || ' ' })}
          />
        )}
      </div>
    </StepShell>
  );
}
