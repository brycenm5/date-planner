import { AnimatePresence } from 'framer-motion';
import { Heart, LogOut } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { PlannerProvider, usePlanner } from './context/PlannerContext';
import { AuthGate } from './components/AuthGate';
import { Stepper } from './components/Stepper';
import { ThemeToggle } from './components/ThemeToggle';

import { Welcome } from './steps/Welcome';
import { CoupleInfo } from './steps/CoupleInfo';
import { FoodPreferences } from './steps/FoodPreferences';
import { MoodSelection } from './steps/MoodSelection';
import { LocationSearch } from './steps/LocationSearch';
import { RestaurantResults } from './steps/RestaurantResults';
import { PlanBuilder } from './steps/PlanBuilder';
import { Share } from './steps/Share';

function StepRouter() {
  const { step } = usePlanner();
  switch (step) {
    case 'welcome':
      return <Welcome key="welcome" />;
    case 'couple':
      return <CoupleInfo key="couple" />;
    case 'food':
      return <FoodPreferences key="food" />;
    case 'mood':
      return <MoodSelection key="mood" />;
    case 'location':
      return <LocationSearch key="location" />;
    case 'restaurants':
      return <RestaurantResults key="restaurants" />;
    case 'plan':
      return <PlanBuilder key="plan" />;
    case 'share':
      return <Share key="share" />;
    default:
      return <Welcome key="welcome" />;
  }
}

function Header() {
  const { logout } = useAuth();
  const { reset } = usePlanner();

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-canvas/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3.5">
        <button
          onClick={reset}
          className="flex items-center gap-2 text-ink transition hover:opacity-80"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-gold text-white">
            <Heart size={16} fill="currentColor" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            Dating Planner
          </span>
        </button>

        <div className="hidden flex-1 px-8 sm:block">
          <Stepper />
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={logout}
            aria-label="Lock"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-muted transition hover:border-accent hover:text-accent"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>

      {/* Mobile stepper below header */}
      <div className="px-5 pb-3 sm:hidden">
        <Stepper />
      </div>
    </header>
  );
}

function PlannerApp() {
  return (
    <PlannerProvider>
      <div className="bg-grain flex min-h-screen flex-col">
        <Header />
        <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:py-16">
          <AnimatePresence mode="wait">
            <StepRouter />
          </AnimatePresence>
        </main>
        <footer className="border-t border-line/60 py-6 text-center text-xs text-muted">
          Made with care · dates.perfectprojects.us
        </footer>
      </div>
    </PlannerProvider>
  );
}

// Small guard component: shows the gate until authenticated.
function Gate() {
  const { authed, ready } = useAuth();

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-accent" />
      </div>
    );
  }

  if (!authed) return <AuthGate />;
  return <PlannerApp />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Gate />
      </AuthProvider>
    </ThemeProvider>
  );
}
