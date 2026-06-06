import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Loader2,
  Star,
  MapPin,
  Globe,
  Phone,
  Navigation,
  Check,
  RefreshCw,
} from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { StepShell } from '../components/StepShell';
import { RestaurantMap } from '../components/RestaurantMap';
import { api } from '../lib/api';
import type { Restaurant } from '../types';
import { cn } from '../lib/cn';

function priceLabel(level: number | null) {
  if (!level) return null;
  return '$'.repeat(level);
}

export function RestaurantResults() {
  const { draft, update, next, back } = usePlanner();
  const [all, setAll] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // filters
  const [cuisine, setCuisine] = useState<string>('all');
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(4);

  const load = async () => {
    if (draft.latitude == null || draft.longitude == null) return;
    setLoading(true);
    setError('');
    try {
      const { restaurants } = await api.restaurants({
        latitude: draft.latitude,
        longitude: draft.longitude,
        preferences: draft.foodPreferences,
      });
      setAll(restaurants);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.latitude, draft.longitude]);

  const cuisines = useMemo(() => {
    const set = new Set<string>();
    all.forEach((r) => r.cuisine.forEach((c) => set.add(c)));
    return Array.from(set).sort();
  }, [all]);

  const filtered = useMemo(
    () =>
      all.filter((r) => {
        if (cuisine !== 'all' && !r.cuisine.includes(cuisine)) return false;
        if (minRating > 0 && (r.rating ?? 0) < minRating) return false;
        if (r.priceLevel != null && r.priceLevel > maxPrice) return false;
        return true;
      }),
    [all, cuisine, minRating, maxPrice]
  );

  const choose = (r: Restaurant) => update({ restaurant: r });

  if (draft.latitude == null) {
    return (
      <StepShell eyebrow="Restaurants" title="No location yet" onBack={back}>
        <p className="text-muted">Go back a step and search for your city.</p>
      </StepShell>
    );
  }

  return (
    <StepShell
      eyebrow="Restaurants"
      title="Pick your spot"
      subtitle={`Showing places near ${draft.city || 'you'}. Tap a card or a pin to choose.`}
      onBack={back}
      onNext={next}
      nextLabel="Build the plan"
      nextDisabled={!draft.restaurant}
    >
      {/* Filters */}
      {!loading && all.length > 0 && (
        <div className="mb-5 flex flex-wrap items-end gap-4 rounded-2xl border border-line bg-surface p-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted">
              Cuisine
            </label>
            <select
              className="field h-10 py-1 text-sm"
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
            >
              <option value="all">All cuisines</option>
              {cuisines.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted">
              Min rating
            </label>
            <select
              className="field h-10 py-1 text-sm"
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
            >
              <option value={0}>Any</option>
              <option value={3}>3★+</option>
              <option value={4}>4★+</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted">
              Max price
            </label>
            <select
              className="field h-10 py-1 text-sm"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            >
              <option value={4}>Any</option>
              <option value={1}>$</option>
              <option value={2}>$$</option>
              <option value={3}>$$$</option>
            </select>
          </div>
          <button
            onClick={load}
            className="ml-auto flex h-10 items-center gap-1.5 rounded-xl border border-line px-3 text-sm font-medium text-muted transition hover:text-accent"
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        {/* List */}
        <div className="order-2 max-h-[560px] space-y-3 overflow-y-auto pr-1 lg:order-1">
          {loading && (
            <div className="flex h-40 flex-col items-center justify-center gap-3 text-muted">
              <Loader2 className="animate-spin" size={26} />
              <p className="text-sm">Searching OpenStreetMap…</p>
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-accent/30 bg-accent/5 p-4 text-sm text-accent">
              {error}{' '}
              <button onClick={load} className="font-semibold underline">
                Try again
              </button>
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <p className="rounded-2xl border border-line bg-surface p-5 text-sm text-muted">
              No restaurants matched these filters. Try widening them or pick a
              different city.
            </p>
          )}

          {filtered.map((r, i) => {
            const isSel = draft.restaurant?.id === r.id;
            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(i * 0.02, 0.3) }}
                onClick={() => choose(r)}
                className={cn(
                  'cursor-pointer rounded-2xl border p-4 transition-all',
                  isSel
                    ? 'border-accent bg-accent-soft/30 shadow-soft'
                    : 'border-line bg-surface hover:border-accent/40 hover:shadow-soft'
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-display text-lg font-semibold text-ink">
                        {r.name}
                      </h3>
                      {r.matchesPreferences && (
                        <span className="shrink-0 rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gold">
                          Match
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={12} /> {r.distanceMiles} mi
                      </span>
                      {r.rating && (
                        <span className="inline-flex items-center gap-1 text-gold">
                          <Star size={12} fill="currentColor" /> {r.rating}
                        </span>
                      )}
                      {priceLabel(r.priceLevel) && (
                        <span className="font-semibold">
                          {priceLabel(r.priceLevel)}
                        </span>
                      )}
                      {r.cuisine[0] && (
                        <span className="capitalize">
                          {r.cuisine[0].replace(/_/g, ' ')}
                        </span>
                      )}
                    </div>
                    {r.address && (
                      <p className="mt-1.5 truncate text-xs text-muted">
                        {r.address}
                      </p>
                    )}
                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
                      <a
                        href={`https://www.openstreetmap.org/directions?to=${r.latitude},${r.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                      >
                        <Navigation size={12} /> Directions
                      </a>
                      {r.website && (
                        <a
                          href={r.website}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-medium text-muted hover:text-accent"
                        >
                          <Globe size={12} /> Website
                        </a>
                      )}
                      {r.phone && (
                        <a
                          href={`tel:${r.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-medium text-muted hover:text-accent"
                        >
                          <Phone size={12} /> Call
                        </a>
                      )}
                    </div>
                  </div>
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition',
                      isSel
                        ? 'border-accent bg-accent text-white'
                        : 'border-line text-transparent'
                    )}
                  >
                    <Check size={15} strokeWidth={3} />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Map */}
        <div className="order-1 h-[300px] overflow-hidden rounded-2xl border border-line shadow-soft lg:order-2 lg:sticky lg:top-24 lg:h-[560px]">
          <RestaurantMap
            center={{ latitude: draft.latitude, longitude: draft.longitude! }}
            restaurants={filtered}
            selectedId={draft.restaurant?.id ?? null}
            onSelect={choose}
          />
        </div>
      </div>

      {/* Ratings/photos availability note */}
      <p className="mt-4 text-xs leading-relaxed text-muted">
        Restaurant data comes from OpenStreetMap. Ratings, photos and price are
        shown when contributors have added them; many places won't have all
        fields. See the README for swapping in Google Places for richer data.
      </p>
    </StepShell>
  );
}
