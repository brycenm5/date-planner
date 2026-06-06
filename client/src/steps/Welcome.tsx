import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Sparkles, Mail } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';

const features = [
  { icon: MapPin, label: 'Find the spot', text: 'Real restaurants near you, mapped.' },
  { icon: Sparkles, label: 'Build the night', text: 'A timed itinerary, your way.' },
  { icon: Mail, label: 'Send the invite', text: 'A beautiful email to your partner.' },
];

export function Welcome() {
  const { next } = usePlanner();

  return (
    <div className="relative">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-3xl text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Date night, designed
        </span>

        <h1 className="mt-7 font-display text-5xl font-semibold leading-[1.02] tracking-tight text-ink sm:text-7xl">
          Plan the perfect
          <br />
          date in{' '}
          <span className="relative whitespace-nowrap text-accent">
            minutes
            <svg
              className="absolute -bottom-2 left-0 w-full text-gold"
              viewBox="0 0 200 12"
              fill="none"
              preserveAspectRatio="none"
            >
              <motion.path
                d="M2 9C40 3 160 3 198 7"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, delay: 0.5 }}
              />
            </svg>
          </span>
          .
        </h1>

        <p className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-muted">
          Discover restaurants, activities, and memorable experiences together —
          then send the whole evening to the one you love.
        </p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-10 flex justify-center"
        >
          <button
            onClick={next}
            className="group inline-flex h-16 items-center gap-3 rounded-2xl bg-accent px-10 text-lg font-semibold text-white shadow-lift transition-all hover:brightness-110 active:scale-[0.98]"
          >
            Start Planning
            <ArrowRight
              size={20}
              className="transition-transform group-hover:translate-x-1"
            />
          </button>
        </motion.div>
      </motion.div>

      <div className="mx-auto mt-20 grid max-w-3xl gap-4 sm:grid-cols-3">
        {features.map((f, i) => (
          <motion.div
            key={f.label}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 + i * 0.12 }}
            className="rounded-2xl border border-line bg-surface p-6 text-left shadow-soft"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft/50 text-accent">
              <f.icon size={20} strokeWidth={1.8} />
            </div>
            <p className="mt-4 font-display text-lg font-semibold text-ink">
              {f.label}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{f.text}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
