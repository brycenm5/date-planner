import { useState } from 'react';
import { MapPin, Loader2 } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { StepShell } from '../components/StepShell';
import { api } from '../lib/api';

const STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
  'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
  'VA','WA','WV','WI','WY','DC',
];

export function LocationSearch() {
  const { draft, update, next, back } = usePlanner();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const search = async () => {
    if (!draft.city.trim()) return;
    setError('');
    setLoading(true);
    try {
      const r = await api.geocode(draft.city.trim(), draft.state);
      update({ latitude: r.latitude, longitude: r.longitude });
      next();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lookup failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <StepShell
      eyebrow="Where to"
      title="Which city are you in?"
      subtitle="We'll search for restaurants nearby using OpenStreetMap."
      onBack={back}
    >
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-soft">
        <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
          <div>
            <label className="label" htmlFor="city">
              City
            </label>
            <input
              id="city"
              className="field"
              placeholder="Greenville"
              value={draft.city}
              onChange={(e) => update({ city: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && search()}
            />
          </div>
          <div>
            <label className="label" htmlFor="state">
              State
            </label>
            <select
              id="state"
              className="field"
              value={draft.state}
              onChange={(e) => update({ state: e.target.value })}
            >
              <option value="">—</option>
              {STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <p className="mt-4 text-sm font-medium text-accent">{error}</p>
        )}

        <button
          onClick={search}
          disabled={loading || !draft.city.trim()}
          className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-accent text-base font-semibold text-white shadow-soft transition hover:brightness-110 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={18} /> Finding restaurants…
            </>
          ) : (
            <>
              <MapPin size={18} /> Find restaurants
            </>
          )}
        </button>
      </div>
    </StepShell>
  );
}
