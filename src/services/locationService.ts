import * as Location from 'expo-location';

import type { Coordinates } from '../types/restaurant';

export class LocationPermissionError extends Error {
  constructor() { super('Location permission is needed to find restaurants near you.'); this.name = 'LocationPermissionError'; }
}

export const deviceLocationService = {
  async getCurrentLocation(): Promise<Coordinates> {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== Location.PermissionStatus.GRANTED) throw new LocationPermissionError();
    const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { latitude: position.coords.latitude, longitude: position.coords.longitude };
  },
  async getLocationLabel(coordinates: Coordinates): Promise<string> {
    const places = await Location.reverseGeocodeAsync(coordinates).catch(() => []);
    const place = places[0];
    return [place?.district, place?.city, place?.region].filter(Boolean).join(', ') || 'Your current location';
  },
};
