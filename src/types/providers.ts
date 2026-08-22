import type {
  Coordinates,
  Restaurant,
  RestaurantSearchInput,
  RoutePreview,
} from './restaurant';

/** Provider boundary: replace with Google Places through a server endpoint later. */
export interface PlacesService {
  searchNearby(input: RestaurantSearchInput): Promise<Restaurant[]>;
  getById(id: string): Promise<Restaurant | undefined>;
}

/** Provider boundary: the live version should request device permission. */
export interface LocationService {
  getCurrentLocation(): Promise<Coordinates>;
  getLocationLabel(): Promise<string>;
}

/** Provider boundary: live routes are fetched only after a restaurant is opened. */
export interface RoutesService {
  previewRoute(origin: Coordinates, destination: Coordinates): Promise<RoutePreview>;
  openExternalNavigation(destination: Coordinates, label: string): Promise<void>;
}
