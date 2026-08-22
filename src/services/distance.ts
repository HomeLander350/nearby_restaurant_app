import type { Coordinates } from '../types/restaurant';

const earthRadiusKm = 6371;

const radians = (value: number) => (value * Math.PI) / 180;

/** Kept client-side so a changing device location can update list distances cheaply. */
export function calculateDistanceKm(from: Coordinates, to: Coordinates): number {
  const deltaLatitude = radians(to.latitude - from.latitude);
  const deltaLongitude = radians(to.longitude - from.longitude);
  const latitudeA = radians(from.latitude);
  const latitudeB = radians(to.latitude);
  const haversine =
    Math.sin(deltaLatitude / 2) ** 2 +
    Math.cos(latitudeA) * Math.cos(latitudeB) * Math.sin(deltaLongitude / 2) ** 2;

  return Number((earthRadiusKm * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))).toFixed(1));
}
