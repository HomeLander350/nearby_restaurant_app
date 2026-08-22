import { useCallback, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, SafeAreaView, StyleSheet, View } from 'react-native';

import { AuthProvider, useAuth } from './src/features/auth/AuthContext';
import { LoginScreen } from './src/features/auth/LoginScreen';
import { FavoritesScreen } from './src/features/favorites/FavoritesScreen';
import { HomeScreen } from './src/features/home/HomeScreen';
import { RestaurantDetailScreen } from './src/features/restaurant/RestaurantDetailScreen';
import type { RestaurantWithDistance } from './src/types/restaurant';

export default function App() {
  return <AuthProvider><AppNavigator /></AuthProvider>;
}

type Screen = 'home' | 'detail' | 'favorites' | 'login';

function AppNavigator() {
  const { isRestoring, session } = useAuth();
  const [selectedRestaurant, setSelectedRestaurant] = useState<RestaurantWithDistance>();
  const [screen, setScreen] = useState<Screen>('home');
  const [afterLogin, setAfterLogin] = useState<'favorites' | 'favorite' | undefined>();

  const selectRestaurant = useCallback((restaurant: RestaurantWithDistance) => { setSelectedRestaurant(restaurant); setScreen('detail'); }, []);
  const requireAuth = useCallback((intent: 'favorites' | 'favorite') => {
    if (session) return true;
    setAfterLogin(intent); setScreen('login'); return false;
  }, [session]);
  const onLoginComplete = useCallback(() => {
    setScreen(afterLogin === 'favorites' ? 'favorites' : 'detail');
    setAfterLogin(undefined);
  }, [afterLogin]);

  if (isRestoring) {
    return <View style={styles.restoring}><ActivityIndicator color="#177C50" /></View>;
  }

  return <SafeAreaView style={styles.safeArea}>
    <StatusBar style="dark" />
    {screen === 'login' ? <LoginScreen onBack={() => setScreen(selectedRestaurant ? 'detail' : 'home')} onComplete={onLoginComplete} /> : null}
    {screen === 'favorites' ? <FavoritesScreen onBack={() => setScreen('home')} onSelectRestaurant={selectRestaurant} /> : null}
    {screen === 'detail' && selectedRestaurant ? <RestaurantDetailScreen restaurant={selectedRestaurant} onBack={() => setScreen('home')} onRequireAuth={requireAuth} /> : null}
    {screen === 'home' ? <HomeScreen onSelectRestaurant={selectRestaurant} onOpenFavorites={() => { if (requireAuth('favorites')) setScreen('favorites'); }} /> : null}
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: '#F7FAF6', flex: 1 },
  restoring: { alignItems: 'center', backgroundColor: '#F7FAF6', flex: 1, justifyContent: 'center' },
});
