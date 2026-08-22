import { Linking } from 'react-native';

import { mockRestaurants } from '../data/restaurants';
import { calculateDistanceKm } from './distance';
import type { LocationService, PlacesService, RoutesService } from '../types/providers';
import type { Coordinates, PriceLevel, Restaurant, RestaurantSearchInput } from '../types/restaurant';

const mockLocation: Coordinates = { latitude: 3.139, longitude: 101.6869 };
const priceRank: Record<PriceLevel, number> = { $: 1, $$: 2, $$$: 3 };

export const locationService: LocationService = {
  async getCurrentLocation() {
    return mockLocation;
  },
  async getLocationLabel() {
    return 'Bukit Bintang, Kuala Lumpur';
  },
};

export const placesService: PlacesService = {
  async searchNearby(input: RestaurantSearchInput): Promise<Restaurant[]> {
    const query = input.query?.trim().toLowerCase() ?? '';
    const category = input.category ?? 'All';
    const maxDistance = input.maxDistanceKm ?? Infinity;
    const maxPrice = input.maxPriceLevel ? priceRank[input.maxPriceLevel] : Infinity;

    return mockRestaurants.filter((restaurant) => {
      const matchingText = `${restaurant.name} ${restaurant.cuisineLabel} ${restaurant.tags.join(' ')}`.toLowerCase();
      return (
        (category === 'All' || restaurant.category === category) &&
        (!query || matchingText.includes(query)) &&
        calculateDistanceKm(input.origin, restaurant.coordinates) <= maxDistance &&
        priceRank[restaurant.priceLevel] <= maxPrice
      );
    });
  },
  async getById(id) {
    return mockRestaurants.find((restaurant) => restaurant.id === id);
  },
};

export const routesService: RoutesService = {
  async previewRoute(origin, destination) {
    const distanceKm = calculateDistanceKm(origin, destination);
    return {
      distanceKm,
      durationMinutes: Math.max(4, Math.round(distanceKm * 5.4)),
      summary: 'Fastest route via city streets',
    };
  },
  async openExternalNavigation(destination) {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${destination.latitude},${destination.longitude}&travelmode=driving`;
    await Linking.openURL(url);
  },
};
