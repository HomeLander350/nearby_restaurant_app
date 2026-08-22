import { env } from '../config/env';
import { mockRestaurants } from '../data/restaurants';
import type { ApiRestaurant, ApiRoute } from '../types/api';
import type { Coordinates, PriceLevel, Restaurant, RestaurantCategory, RestaurantSearchInput, RoutePreview } from '../types/restaurant';
import { apiRequest } from './apiClient';
import { calculateDistanceKm } from './distance';

const categoryToApi: Record<Exclude<RestaurantCategory, 'All'>, string> = {
  Malay: 'malaysian_restaurant',
  Chinese: 'chinese_restaurant',
  Indian: 'indian_restaurant',
  Cafe: 'cafe',
  Western: 'western_restaurant',
};

const apiToCategory: Record<string, Exclude<RestaurantCategory, 'All'>> = {
  malaysian_restaurant: 'Malay', chinese_restaurant: 'Chinese', indian_restaurant: 'Indian',
  cafe: 'Cafe', western_restaurant: 'Western',
};

const priceLevels: Record<PriceLevel, string> = {
  '$': 'PRICE_LEVEL_FREE,PRICE_LEVEL_INEXPENSIVE',
  '$$': 'PRICE_LEVEL_FREE,PRICE_LEVEL_INEXPENSIVE,PRICE_LEVEL_MODERATE',
  '$$$': 'PRICE_LEVEL_FREE,PRICE_LEVEL_INEXPENSIVE,PRICE_LEVEL_MODERATE,PRICE_LEVEL_EXPENSIVE,PRICE_LEVEL_VERY_EXPENSIVE',
};

const accents = ['#DFF4E7', '#FFE6CD', '#FCE4D0', '#E6E0FB', '#F5D9D9', '#EEE5D5'];
const emojis: Record<Exclude<RestaurantCategory, 'All'>, string> = { Malay: '🍛', Chinese: '🥢', Indian: '🫓', Cafe: '☕', Western: '🍴' };

function deriveCategory(source: ApiRestaurant): Exclude<RestaurantCategory, 'All'> {
  const type = source.category ?? source.types?.find((value) => value in apiToCategory) ?? '';
  return apiToCategory[type] ?? 'Western';
}

function derivePrice(priceLevel?: string): PriceLevel {
  if (priceLevel === 'PRICE_LEVEL_INEXPENSIVE' || priceLevel === 'PRICE_LEVEL_FREE') return '$';
  if (priceLevel === 'PRICE_LEVEL_MODERATE') return '$$';
  return '$$$';
}

function hash(value: string) {
  return [...value].reduce((result, char) => result + char.charCodeAt(0), 0);
}

export function mapApiRestaurant(source: ApiRestaurant): Restaurant {
  const category = deriveCategory(source);
  const openNow = source.openingHours?.openNow;
  return {
    id: source.placeId,
    name: source.name,
    category,
    cuisineLabel: category,
    rating: source.rating,
    reviewCount: source.userRatingCount,
    priceLevel: derivePrice(source.priceLevel),
    // Favourites originate from persisted provider data; tolerate a legacy/missing location response.
    coordinates: source.location ?? { latitude: 0, longitude: 0 },
    isOpen: openNow,
    closesAt: openNow === undefined ? 'Hours unavailable' : openNow ? 'Open now' : 'Closed now',
    address: source.address,
    description: `${source.name} nearby. Open the details for live opening hours and directions.`,
    etaMinutes: 0,
    accent: accents[hash(source.placeId) % accents.length],
    emoji: emojis[category],
    tags: source.types?.slice(0, 3).map((type) => type.replace(/_/g, ' ')) ?? [category],
  };
}

function sortAndFilterMock(input: RestaurantSearchInput): Restaurant[] {
  const query = input.query?.trim().toLowerCase() ?? '';
  return mockRestaurants.filter((restaurant) => {
    const matches = `${restaurant.name} ${restaurant.cuisineLabel} ${restaurant.tags.join(' ')}`.toLowerCase();
    return (input.category === 'All' || !input.category || restaurant.category === input.category) && (!query || matches.includes(query));
  });
}

export const restaurantService = {
  async searchNearby(input: RestaurantSearchInput) {
    const params = new URLSearchParams({
      latitude: String(input.origin.latitude), longitude: String(input.origin.longitude),
      radiusMeters: String(Math.round((input.maxDistanceKm ?? 20) * 1000)), limit: '20',
    });
    if (input.category && input.category !== 'All') params.set('category', categoryToApi[input.category]);
    if (input.maxPriceLevel) params.set('priceLevels', priceLevels[input.maxPriceLevel]);
    try {
      const response = await apiRequest<{ restaurants: ApiRestaurant[] }>(`/restaurants/nearby?${params.toString()}`);
      const query = input.query?.trim().toLowerCase();
      return response.restaurants.map(mapApiRestaurant).filter((restaurant) => !query || `${restaurant.name} ${restaurant.cuisineLabel} ${restaurant.tags.join(' ')}`.toLowerCase().includes(query));
    } catch (error) {
      if (!env.allowMockFallback) throw error;
      return sortAndFilterMock(input);
    }
  },
  async getById(placeId: string) {
    const response = await apiRequest<ApiRestaurant>(`/restaurants/${encodeURIComponent(placeId)}`);
    return mapApiRestaurant(response);
  },
  withDistance(origin: Coordinates, restaurants: Restaurant[]) {
    return restaurants.map((restaurant) => ({ ...restaurant, distanceKm: calculateDistanceKm(origin, restaurant.coordinates), etaMinutes: Math.max(3, Math.round(calculateDistanceKm(origin, restaurant.coordinates) * 5)) })).sort((a, b) => a.distanceKm - b.distanceKm);
  },
};

export const routeService = {
  async previewRoute(origin: Coordinates, destinationPlaceId: string): Promise<RoutePreview> {
    const params = new URLSearchParams({ originLatitude: String(origin.latitude), originLongitude: String(origin.longitude), destinationPlaceId, travelMode: 'DRIVE' });
    const route = await apiRequest<ApiRoute>(`/routes?${params.toString()}`);
    const seconds = typeof route.duration === 'number' ? route.duration : Number.parseInt(route.duration, 10);
    return { distanceKm: route.distanceMeters / 1000, durationMinutes: Math.max(1, Math.round(seconds / 60)), summary: route.travelMode.toLowerCase() };
  },
};

export const favoriteService = {
  async getAll(accessToken: string) {
    const response = await apiRequest<{ favorites: ApiRestaurant[] }>('/favorites', { accessToken });
    return response.favorites.map(mapApiRestaurant);
  },
  add: (placeId: string, accessToken: string) => apiRequest<{ favorite: ApiRestaurant }>('/favorites', { method: 'POST', accessToken, body: JSON.stringify({ placeId }) }),
  remove: (placeId: string, accessToken: string) => apiRequest<void>(`/favorites/${encodeURIComponent(placeId)}`, { method: 'DELETE', accessToken }),
};
