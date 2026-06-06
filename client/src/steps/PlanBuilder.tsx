import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, GripVertical, Clock } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { StepShell } from '../components/StepShell';
import type { ItineraryItem } from '../types';

const uid = () => Math.random().toString(36).slice(2, 9);

/** Builds a sensible starter itinerary from the chosen restaurant + moods. */
function generateItinerary(
  restaurantName: string | undefined,
  moods: string[]
): ItineraryItem[] {
  const items: ItineraryItem[] = [];
  items.push({
    id: uid(),
    time: '6:00 PM',
    title: restaurantName ? `Dinner at ${restaurantName}` : 'Dinner',
    detail: 'Arrive a few minutes early to settle in.',
  });

  const outdoorsy = moods.some((m) =>
    ['Outdoor', 'Adventurous', 'Romantic'].includes(m)
  );
  if (outdoorsy) {
    items.push({
      id: uid(),
      time: '7:45 PM',
      title: 'An evening walk',
      detail: 'Find a park, riverfront, or lit-up street to wander.',
    });
  }

  items.push({
    id: uid(),
    time: '8:30 PM',
    title: 'Dessert & coffee',
    detail: 'End somewhere sweet and unhurried.',
  });

  return items;
}

export function PlanBuilder() {
  const { draft, update, next, back } = usePlanner();

  useEffect(() => {
    if (draft.itinerary.length === 0) {
      update({
        itinerary: generateItinerary(draft.restaurant?.name, draft.moods),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setItem = (id: string, patch: Partial<ItineraryItem>) => {
    update({
      itinerary: draft.itinerary.map((it) =>
        it.id === id ? { ...it, ...patch } : it
      ),
    });
  };

  const removeItem = (id: string) => {
    update({ itinerary: draft.itinerary.filter((it) => it.id !== id) });
  };

  const addItem = () => {
    update({
      itinerary: [
        ...draft.itinerary,
        { id: uid(), time: '9:30 PM', title: '', detail: '' },
      ],
    });
  };

  const move = (index: number, dir: -1 | 1) => {
    const next = [...draft.itinerary];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    update({ itinerary: next });
  };

  return (
    <StepShell
      eyebrow="The itinerary"
      title="Shape the evening"
      subtitle="We drafted a plan — adjust the times, edit the stops, or add your own."
      onBack={back}
      onNext={next}
      nextLabel="Review & send"
      nextDisabled={draft.itinerary.length === 0}
    >
      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {draft.itinerary.map((item, i) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25 }}
              className="group rounded-2xl border border-line bg-surface p-4 shadow-soft"
            >
              <div className="flex gap-3">
                <div className="flex flex-col items-center pt-1.5">
                  <button
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    className="text-muted/50 transition hover:text-accent disabled:opacity-20"
                    aria-label="Move up"
                  >
                    <GripVertical size={16} />
                  </button>
                </div>

                <div className="flex-1 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Clock size={15} className="shrink-0 text-accent" />
                    <input
                      value={item.time}
                      onChange={(e) => setItem(item.id, { time: e.target.value })}
                      placeholder="6:00 PM"
                      className="w-28 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-sm font-semibold text-accent outline-none focus:border-accent"
                    />
                    <input
                      value={item.title}
                      onChange={(e) =>
                        setItem(item.id, { title: e.target.value })
                      }
                      placeholder="What's happening?"
                      className="flex-1 rounded-lg border border-transparent bg-transparent px-1 py-1.5 font-display text-lg font-semibold text-ink outline-none focus:border-line focus:bg-surface-2"
                    />
                    <button
                      onClick={() => removeItem(item.id)}
                      className="shrink-0 rounded-lg p-1.5 text-muted/50 transition hover:bg-accent/10 hover:text-accent"
                      aria-label="Remove"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <input
                    value={item.detail ?? ''}
                    onChange={(e) =>
                      setItem(item.id, { detail: e.target.value })
                    }
                    placeholder="Add a note (optional)"
                    className="w-full rounded-lg border border-transparent bg-transparent px-1 py-1 text-sm text-muted outline-none focus:border-line focus:bg-surface-2"
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        <button
          onClick={addItem}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line py-4 text-sm font-semibold text-muted transition hover:border-accent hover:text-accent"
        >
          <Plus size={16} /> Add a stop
        </button>
      </div>

      <div className="mt-6">
        <label className="label" htmlFor="notes">
          A personal note (optional)
        </label>
        <textarea
          id="notes"
          rows={3}
          className="field resize-none"
          placeholder="Something just for them…"
          value={draft.notes}
          onChange={(e) => update({ notes: e.target.value })}
        />
      </div>
    </StepShell>
  );
}
