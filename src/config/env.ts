const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, '');

export const env = {
  apiBaseUrl,
  google: {
    expoClientId: process.env.EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  },
  // A fallback is deliberately limited to development and announced in the UI.
  allowMockFallback: __DEV__ && process.env.EXPO_PUBLIC_ENABLE_MOCK_FALLBACK === 'true',
};

export const hasGoogleOAuthConfiguration = Boolean(
  env.google.expoClientId || env.google.iosClientId || env.google.androidClientId || env.google.webClientId,
);
