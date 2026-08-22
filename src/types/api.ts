export type ApiPriceLevel =
  | 'PRICE_LEVEL_FREE'
  | 'PRICE_LEVEL_INEXPENSIVE'
  | 'PRICE_LEVEL_MODERATE'
  | 'PRICE_LEVEL_EXPENSIVE'
  | 'PRICE_LEVEL_VERY_EXPENSIVE';

export interface ApiRestaurant {
  placeId: string;
  name: string;
  address: string;
  location?: { latitude: number; longitude: number } | null;
  category?: string;
  types?: string[];
  priceLevel?: ApiPriceLevel;
  openingHours?: { openNow?: boolean; weekdayDescriptions?: string[] };
  photoMetadata?: unknown;
  rating?: number;
  userRatingCount?: number;
  createdAt?: string;
}

export interface ApiRoute {
  distanceMeters: number;
  duration: string | number;
  polyline?: string;
  travelMode: string;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
}

export interface AuthSession {
  accessToken: string;
  user: AuthUser;
}
