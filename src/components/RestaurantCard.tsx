import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { RestaurantWithDistance } from '../types/restaurant';
import { Rating } from './Rating';
import { RestaurantVisual } from './RestaurantVisual';

interface RestaurantCardProps { restaurant: RestaurantWithDistance; rank: number; onPress: () => void; }

export function RestaurantCard({ restaurant, rank, onPress }: RestaurantCardProps) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
    <View style={styles.rank}><Text style={styles.rankText}>{rank}</Text></View>
    <RestaurantVisual accent={restaurant.accent} emoji={restaurant.emoji} />
    <View style={styles.content}>
      <View style={styles.titleRow}><Text numberOfLines={1} style={styles.name}>{restaurant.name}</Text><Text style={styles.status}>{restaurant.isOpen ? 'Open' : 'Closed'}</Text></View>
      <Text style={styles.cuisine}>{restaurant.cuisineLabel}</Text>
      <Rating rating={restaurant.rating} reviewCount={restaurant.reviewCount} />
      <View style={styles.meta}><Text style={styles.metaText}>{restaurant.distanceKm.toFixed(1)} km</Text><Text style={styles.dot}>•</Text><Text style={styles.metaText}>{restaurant.priceLevel}</Text><Text style={styles.dot}>•</Text><Text style={styles.metaText}>{restaurant.etaMinutes} min</Text></View>
    </View>
    <Text style={styles.arrow}>›</Text>
  </Pressable>;
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#EAF0EB', borderRadius: 20, borderWidth: 1, flexDirection: 'row', gap: 11, marginBottom: 12, padding: 11, shadowColor: '#1E3C2A', shadowOffset: { height: 3, width: 0 }, shadowOpacity: 0.04, shadowRadius: 8 },
  pressed: { opacity: 0.7 },
  rank: { alignItems: 'center', backgroundColor: '#E4F4E9', borderRadius: 11, height: 22, justifyContent: 'center', left: 5, position: 'absolute', top: 5, width: 22, zIndex: 1 },
  rankText: { color: '#177C50', fontSize: 11, fontWeight: '800' },
  content: { flex: 1, gap: 4 },
  titleRow: { alignItems: 'center', flexDirection: 'row', gap: 7 },
  name: { color: '#1E2B23', flex: 1, fontSize: 15, fontWeight: '800' },
  status: { color: '#198354', fontSize: 11, fontWeight: '700' },
  cuisine: { color: '#77847C', fontSize: 12 },
  meta: { flexDirection: 'row', gap: 5, marginTop: 1 },
  metaText: { color: '#68766D', fontSize: 12 },
  dot: { color: '#A3ADA6' },
  arrow: { color: '#8B978F', fontSize: 28, fontWeight: '300' },
});
