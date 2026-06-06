import {
  Beef,
  Drumstick,
  Fish,
  Shell,
  Pizza,
  Soup,
  Coffee,
  CakeSlice,
  Sandwich,
  Flame,
  Wheat,
  Leaf,
  Sprout,
  UtensilsCrossed,
  Carrot,
  Heart,
  Sparkles,
  Sofa,
  Mountain,
  Wallet,
  Gem,
  PartyPopper,
  Trees,
  Wand2,
  Shuffle,
  type LucideIcon,
} from 'lucide-react';

export interface Option {
  label: string;
  icon: LucideIcon;
}

export const FOOD_OPTIONS: Option[] = [
  { label: 'Steak', icon: Beef },
  { label: 'Chicken', icon: Drumstick },
  { label: 'Shrimp', icon: Shell },
  { label: 'Seafood', icon: Fish },
  { label: 'Italian', icon: Pizza },
  { label: 'Mexican', icon: Soup },
  { label: 'Sushi', icon: Fish },
  { label: 'American', icon: Sandwich },
  { label: 'BBQ', icon: Flame },
  { label: 'Chinese', icon: UtensilsCrossed },
  { label: 'Thai', icon: Soup },
  { label: 'Mediterranean', icon: Wheat },
  { label: 'Vegetarian', icon: Carrot },
  { label: 'Vegan', icon: Sprout },
  { label: 'Desserts', icon: CakeSlice },
  { label: 'Coffee Shops', icon: Coffee },
];

export const MOOD_OPTIONS: Option[] = [
  { label: 'Romantic', icon: Heart },
  { label: 'Fancy', icon: Sparkles },
  { label: 'Casual', icon: Sofa },
  { label: 'Adventurous', icon: Mountain },
  { label: 'Budget-Friendly', icon: Wallet },
  { label: 'Luxury', icon: Gem },
  { label: 'Cozy', icon: Leaf },
  { label: 'Fun', icon: PartyPopper },
  { label: 'Outdoor', icon: Trees },
  { label: 'Unique', icon: Wand2 },
  { label: 'Surprise Me', icon: Shuffle },
];

export const OCCASION_OPTIONS = [
  'First Date',
  'Anniversary',
  'Birthday',
  "Valentine's Day",
  'Just Because',
];

// Sentinel value the UI uses to reveal a free-text field.
export const OTHER = 'Other';
