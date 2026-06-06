export interface Restaurant {
  id: string;
  name: string;
  category: string;
  cuisine: string[];
  latitude: number;
  longitude: number;
  address: string;
  website: string | null;
  phone: string | null;
  openingHours: string | null;
  rating: number | null;
  priceLevel: number | null;
  distanceMiles: number;
  matchesPreferences: boolean;
}

export interface ItineraryItem {
  id: string;
  time: string;
  title: string;
  detail?: string;
}

export interface GeocodeResult {
  query: string;
  label: string;
  latitude: number;
  longitude: number;
}

export interface PlanDraft {
  id?: string;
  plannerName: string;
  partnerName: string;
  partnerEmail: string;
  outingDate: string;
  occasion: string;
  foodPreferences: string[];
  moods: string[];
  city: string;
  state: string;
  latitude: number | null;
  longitude: number | null;
  restaurant: Restaurant | null;
  itinerary: ItineraryItem[];
  notes: string;
}

export type StepId =
  | 'welcome'
  | 'couple'
  | 'food'
  | 'mood'
  | 'location'
  | 'restaurants'
  | 'plan'
  | 'share';
