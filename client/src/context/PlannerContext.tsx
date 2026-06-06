import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { PlanDraft, StepId } from '../types';

export const STEP_ORDER: StepId[] = [
  'welcome',
  'couple',
  'food',
  'mood',
  'location',
  'restaurants',
  'plan',
  'share',
];

const emptyDraft: PlanDraft = {
  plannerName: '',
  partnerName: '',
  partnerEmail: '',
  outingDate: '',
  occasion: '',
  foodPreferences: [],
  moods: [],
  city: '',
  state: '',
  latitude: null,
  longitude: null,
  restaurant: null,
  itinerary: [],
  notes: '',
};

interface PlannerCtx {
  draft: PlanDraft;
  step: StepId;
  stepIndex: number;
  update: (patch: Partial<PlanDraft>) => void;
  goTo: (step: StepId) => void;
  next: () => void;
  back: () => void;
  reset: () => void;
}

const Ctx = createContext<PlannerCtx | null>(null);

export function PlannerProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<PlanDraft>(emptyDraft);
  const [step, setStep] = useState<StepId>('welcome');

  const stepIndex = STEP_ORDER.indexOf(step);

  const update = useCallback((patch: Partial<PlanDraft>) => {
    setDraft((d) => ({ ...d, ...patch }));
  }, []);

  const goTo = useCallback((s: StepId) => {
    setStep(s);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const next = useCallback(() => {
    setStep((s) => {
      const i = STEP_ORDER.indexOf(s);
      const n = STEP_ORDER[Math.min(i + 1, STEP_ORDER.length - 1)];
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return n;
    });
  }, []);

  const back = useCallback(() => {
    setStep((s) => {
      const i = STEP_ORDER.indexOf(s);
      const p = STEP_ORDER[Math.max(i - 1, 0)];
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return p;
    });
  }, []);

  const reset = useCallback(() => {
    setDraft(emptyDraft);
    setStep('welcome');
  }, []);

  const value = useMemo(
    () => ({ draft, step, stepIndex, update, goTo, next, back, reset }),
    [draft, step, stepIndex, update, goTo, next, back, reset]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePlanner() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('usePlanner must be used within PlannerProvider');
  return ctx;
}
