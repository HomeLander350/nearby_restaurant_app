export type RestaurantCategory =
  | 'All'
  | 'Malay'
  | 'Chinese'
  | 'Indian'
  | 'Cafe'
  | 'Western';

export type PriceLevel = '$' | '$$' | '$$$';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Restaurant {
  id: string;
  name: string;
  category: Exclude<RestaurantCategory, 'All'>;
  cuisineLabel: string;
  /** Google rating is live provider data and is absent for saved restaurants. */
  rating?: number;
  reviewCount?: number;
  priceLevel: PriceLevel;
  coordinates: Coordinates;
  isOpen?: boolean;
  closesAt: string;
  address: string;
  description: string;
  etaMinutes: number;
  accent: string;
  emoji: string;
  tags: string[];
}

export interface RestaurantWithDistance extends Restaurant {
  distanceKm: number;
}

export interface RestaurantSearchInput {
  query?: string;
  category?: RestaurantCategory;
  maxDistanceKm?: number;
  maxPriceLevel?: PriceLevel;
  origin: Coordinates;
}

export interface RoutePreview {
  distanceKm: number;
  durationMinutes: number;
  summary: string;
}
