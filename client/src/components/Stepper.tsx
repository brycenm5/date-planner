import { motion } from 'framer-motion';
import { STEP_ORDER, usePlanner } from '../context/PlannerContext';

const LABELS: Record<string, string> = {
  couple: 'Couple',
  food: 'Food',
  mood: 'Vibe',
  location: 'Place',
  restaurants: 'Pick',
  plan: 'Plan',
  share: 'Send',
};

export function Stepper() {
  const { step } = usePlanner();
  // Hide on the welcome screen.
  if (step === 'welcome') return null;

  const flow = STEP_ORDER.filter((s) => s !== 'welcome');
  const currentIndex = flow.indexOf(step);
  const progress = ((currentIndex + 1) / flow.length) * 100;

  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          {LABELS[step]}
        </span>
        <span className="text-xs font-medium text-muted">
          Step {currentIndex + 1} of {flow.length}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-accent to-gold"
          initial={false}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  );
}
