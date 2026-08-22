import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { RestaurantCard } from '../../components/RestaurantCard';
import { favoriteService } from '../../services/restaurantService';
import type { RestaurantWithDistance } from '../../types/restaurant';
import { useAuth } from '../auth/AuthContext';

interface FavoritesScreenProps { onBack: () => void; onSelectRestaurant: (restaurant: RestaurantWithDistance) => void; }

export function FavoritesScreen({ onBack, onSelectRestaurant }: FavoritesScreenProps) {
  const { session } = useAuth();
  const [restaurants, setRestaurants] = useState<RestaurantWithDistance[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const load = useCallback(() => {
    if (!session) return;
    setLoading(true); setError(undefined);
    void favoriteService.getAll(session.accessToken).then((items) => setRestaurants(items.map((restaurant) => ({ ...restaurant, distanceKm: 0 })))).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Could not load saved places.')).finally(() => setLoading(false));
  }, [session]);
  useEffect(load, [load]);

  return <View style={styles.page}><View style={styles.header}><Pressable onPress={onBack} style={styles.back}><Text style={styles.backText}>‹</Text></Pressable><View><Text style={styles.title}>Saved places</Text><Text style={styles.subtitle}>Your favourites, all in one place</Text></View></View>
    {loading ? <View style={styles.center}><ActivityIndicator color="#177C50" /></View> : error ? <View style={styles.center}><Text style={styles.error}>{error}</Text><Pressable onPress={load} style={styles.retry}><Text style={styles.retryText}>Try again</Text></Pressable></View> : <ScrollView contentContainerStyle={styles.content}>{restaurants.map((restaurant, index) => <RestaurantCard key={restaurant.id} restaurant={restaurant} rank={index + 1} onPress={() => onSelectRestaurant(restaurant)} />)}{restaurants.length === 0 && <View style={styles.empty}><Text style={styles.emptyTitle}>Nothing saved yet</Text><Text style={styles.emptyCopy}>Tap the heart on a restaurant to add it here.</Text></View>}</ScrollView>}
  </View>;
}

const styles = StyleSheet.create({ page: { backgroundColor: '#F7FAF6', flex: 1 }, header: { alignItems: 'center', flexDirection: 'row', gap: 12, paddingHorizontal: 18, paddingTop: 68 }, back: { alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 20, height: 40, justifyContent: 'center', width: 40 }, backText: { color: '#233128', fontSize: 34, fontWeight: '300', marginTop: -4 }, title: { color: '#1C2A21', fontSize: 22, fontWeight: '800' }, subtitle: { color: '#7A877F', fontSize: 12, marginTop: 2 }, content: { padding: 18, paddingBottom: 40 }, center: { alignItems: 'center', flex: 1, justifyContent: 'center', padding: 24 }, error: { color: '#B94B3F', textAlign: 'center' }, retry: { backgroundColor: '#177C50', borderRadius: 12, marginTop: 12, paddingHorizontal: 16, paddingVertical: 10 }, retryText: { color: '#FFFFFF', fontWeight: '800' }, empty: { alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 20, marginTop: 30, padding: 30 }, emptyTitle: { color: '#28362D', fontSize: 16, fontWeight: '800' }, emptyCopy: { color: '#77847C', fontSize: 13, marginTop: 7, textAlign: 'center' } });
