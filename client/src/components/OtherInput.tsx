import { useState, type KeyboardEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  /** Currently selected custom values (already merged into the parent list). */
  values: string[];
  /** Whether the "Other" card is toggled on. */
  active: boolean;
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
  placeholder?: string;
}

/**
 * Reveals a free-text entry when the "Other" card is selected, letting the
 * user add one or more custom tags (e.g. a cuisine or vibe not in the list).
 */
export function OtherInput({
  values,
  active,
  onAdd,
  onRemove,
  placeholder = 'Add your own…',
}: Props) {
  const [text, setText] = useState('');

  const commit = () => {
    const v = text.trim();
    if (!v) return;
    onAdd(v);
    setText('');
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commit();
    }
  };

  return (
    <AnimatePresence initial={false}>
      {active && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          <div className="mt-4 rounded-2xl border border-dashed border-accent/40 bg-surface-2/60 p-4">
            <div className="flex gap-2">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={onKey}
                placeholder={placeholder}
                className="field"
              />
              <button
                type="button"
                onClick={commit}
                className="flex h-[46px] shrink-0 items-center gap-1 rounded-xl bg-accent px-4 text-sm font-semibold text-white transition hover:brightness-110"
              >
                <Plus size={16} /> Add
              </button>
            </div>
            {values.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {values.map((v) => (
                  <span
                    key={v}
                    className="inline-flex items-center gap-1.5 rounded-full bg-accent/12 px-3 py-1 text-sm font-medium text-accent"
                  >
                    {v}
                    <button
                      type="button"
                      onClick={() => onRemove(v)}
                      aria-label={`Remove ${v}`}
                      className="rounded-full p-0.5 hover:bg-accent/20"
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
