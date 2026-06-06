import { useState } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { StepShell } from '../components/StepShell';
import { SelectableCard } from '../components/SelectableCard';
import { OtherInput } from '../components/OtherInput';
import { MOOD_OPTIONS } from '../data/options';
import { Plus } from 'lucide-react';
import { cn } from '../lib/cn';

const PRESET = MOOD_OPTIONS.map((o) => o.label);

export function MoodSelection() {
  const { draft, update, next, back } = usePlanner();
  const selected = draft.moods;
  const customValues = selected.filter((s) => !PRESET.includes(s));
  const [showOther, setShowOther] = useState(customValues.length > 0);

  const toggle = (label: string) => {
    update({
      moods: selected.includes(label)
        ? selected.filter((s) => s !== label)
        : [...selected, label],
    });
  };

  const addCustom = (value: string) => {
    if (selected.includes(value)) return;
    update({ moods: [...selected, value] });
  };

  const removeCustom = (value: string) => {
    update({ moods: selected.filter((s) => s !== value) });
  };

  return (
    <StepShell
      eyebrow="The vibe"
      title="What kind of night is this?"
      subtitle="Choose the feeling you're going for. This shapes the itinerary we build."
      onBack={back}
      onNext={next}
      nextDisabled={selected.length === 0}
      footer={
        <p className="text-center text-sm text-muted">
          {selected.length} selected
        </p>
      }
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {MOOD_OPTIONS.map((opt, i) => (
          <SelectableCard
            key={opt.label}
            label={opt.label}
            icon={opt.icon}
            selected={selected.includes(opt.label)}
            onToggle={() => toggle(opt.label)}
            index={i}
          />
        ))}

        <button
          type="button"
          onClick={() => setShowOther((v) => !v)}
          className={cn(
            'flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-5 text-center transition-all',
            showOther
              ? 'border-accent bg-accent-soft/40'
              : 'border-accent/40 bg-surface hover:bg-accent/5'
          )}
        >
          <Plus size={28} strokeWidth={1.6} className="text-accent" />
          <span className="text-sm font-semibold text-ink">Other</span>
        </button>
      </div>

      <OtherInput
        active={showOther}
        values={customValues}
        onAdd={addCustom}
        onRemove={removeCustom}
        placeholder="Nostalgic, spontaneous, low-key…"
      />
    </StepShell>
  );
}
