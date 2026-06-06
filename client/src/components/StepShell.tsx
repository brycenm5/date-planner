import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from './Button';

interface Props {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  hideBack?: boolean;
  footer?: ReactNode;
}

export function StepShell({
  eyebrow,
  title,
  subtitle,
  children,
  onBack,
  onNext,
  nextLabel = 'Continue',
  nextDisabled,
  hideBack,
  footer,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto w-full max-w-2xl"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-display text-3xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-4xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
          {subtitle}
        </p>
      )}

      <div className="mt-8">{children}</div>

      <div className="mt-10 flex items-center justify-between">
        {!hideBack ? (
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft size={16} /> Back
          </Button>
        ) : (
          <span />
        )}
        {onNext && (
          <Button onClick={onNext} disabled={nextDisabled} size="lg">
            {nextLabel} <ArrowRight size={16} />
          </Button>
        )}
      </div>
      {footer && <div className="mt-4">{footer}</div>}
    </motion.div>
  );
}
