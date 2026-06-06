import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../lib/cn';

interface Props {
  label: string;
  icon?: LucideIcon;
  selected: boolean;
  onToggle: () => void;
  index?: number;
}

export function SelectableCard({
  label,
  icon: Icon,
  selected,
  onToggle,
  index = 0,
}: Props) {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.03, 0.4) }}
      whileTap={{ scale: 0.97 }}
      aria-pressed={selected}
      className={cn(
        'group relative flex flex-col items-center justify-center gap-3 rounded-2xl border p-5 text-center transition-all duration-200',
        selected
          ? 'border-accent bg-accent-soft/40 shadow-soft'
          : 'border-line bg-surface hover:border-accent/50 hover:shadow-soft'
      )}
    >
      <span
        className={cn(
          'absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full transition-all',
          selected ? 'scale-100 bg-accent text-white' : 'scale-0'
        )}
      >
        <Check size={13} strokeWidth={3} />
      </span>
      {Icon && (
        <Icon
          size={28}
          strokeWidth={1.6}
          className={cn(
            'transition-colors',
            selected
              ? 'text-accent'
              : 'text-muted group-hover:text-accent'
          )}
        />
      )}
      <span
        className={cn(
          'text-sm font-semibold leading-tight tracking-tight',
          selected ? 'text-ink' : 'text-ink/90'
        )}
      >
        {label}
      </span>
    </motion.button>
  );
}
