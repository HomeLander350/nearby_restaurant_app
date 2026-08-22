# Makan Nearby

Expo + TypeScript client for nearby restaurant recommendations. Guests can use location, nearby search, filters, restaurant details, and directions. Favourites require Google sign-in. UI styling uses NativeWind with Tailwind CSS utilities.

## Run

```bash
npm install
cp .env.example .env
npm start
```

Set `EXPO_PUBLIC_API_BASE_URL` to the backend root (there is no `/api` prefix). Android emulators normally require `http://10.0.2.2:<port>` instead of `localhost`.

Google sign-in stays disabled until the account/project client IDs are supplied in `.env`; no credentials are committed in this project. The received Google ID token is exchanged with `POST /auth/google`, and the returned JWT is stored using Expo SecureStore.

The map remains a lightweight visual preview. Directions are requested through the backend first, then opened in the device maps application.

## Backend contract

- `GET /restaurants/nearby?latitude&longitude&radiusMeters&category&priceLevels&limit`
- `GET /restaurants/:placeId`
- `GET /routes?originLatitude&originLongitude&destinationPlaceId&travelMode`
- `GET|POST|DELETE /favorites` with a Bearer JWT

Mock restaurant data is now an explicitly opt-in development fallback only (`EXPO_PUBLIC_ENABLE_MOCK_FALLBACK=true`). Production displays network/configuration errors instead of silently falling back.

## Structure

- `src/config`: public Expo environment configuration
- `src/services`: backend client, device location, auth/session, routes and favourites
- `src/data`: development-only mock fallback data
- `src/features`: discover, restaurant detail, sign-in and saved-place screens
- `src/components`: reusable presentational controls
- `tailwind.config.js`: shared NativeWind theme tokens and source paths

Google Places data remains behind the backend API. OAuth client IDs are public client configuration but must still be platform restricted; no service/API secret belongs in this app.
