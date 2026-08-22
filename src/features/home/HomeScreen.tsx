import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { MapPreview } from '../../components/MapPreview';
import { RestaurantCard } from '../../components/RestaurantCard';
import { deviceLocationService } from '../../services/locationService';
import { restaurantService } from '../../services/restaurantService';
import type { Coordinates, RestaurantCategory, RestaurantWithDistance } from '../../types/restaurant';
import { FilterSheet, type FilterValues } from './FilterSheet';

interface HomeScreenProps { onSelectRestaurant: (restaurant: RestaurantWithDistance) => void; onOpenFavorites: () => void; }

const categories: { id: RestaurantCategory; label: string; icon: string }[] = [
  { id: 'All', label: 'All', icon: '✦' }, { id: 'Malay', label: 'Malay', icon: '🍛' }, { id: 'Chinese', label: 'Chinese', icon: '🥢' },
  { id: 'Indian', label: 'Indian', icon: '🫓' }, { id: 'Cafe', label: 'Cafes', icon: '☕' }, { id: 'Western', label: 'Western', icon: '🍴' },
];

export function HomeScreen({ onSelectRestaurant, onOpenFavorites }: HomeScreenProps) {
  const [location, setLocation] = useState<Coordinates>();
  const [locationLabel, setLocationLabel] = useState('Finding your location…');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<RestaurantCategory>('All');
  const [restaurants, setRestaurants] = useState<RestaurantWithDistance[]>([]);
  const [filters, setFilters] = useState<FilterValues>({ distance: 20 });
  const [isFilterVisible, setFilterVisible] = useState(false);
  const [isLoadingLocation, setLoadingLocation] = useState(true);
  const [isLoadingRestaurants, setLoadingRestaurants] = useState(false);
  const [error, setError] = useState<string>();

  const findLocation = () => {
    setLoadingLocation(true); setError(undefined);
    void deviceLocationService.getCurrentLocation().then(async (currentLocation) => {
      setLocation(currentLocation);
      setLocationLabel(await deviceLocationService.getLocationLabel(currentLocation));
    }).catch((reason: unknown) => {
      setLocationLabel('Location permission required');
      setError(reason instanceof Error ? reason.message : 'Could not determine your location.');
    }).finally(() => setLoadingLocation(false));
  };

  useEffect(findLocation, []);

  useEffect(() => {
    if (!location) return;
    setLoadingRestaurants(true); setError(undefined);
    void restaurantService.searchNearby({ origin: location, category, maxDistanceKm: filters.distance, maxPriceLevel: filters.price }).then((found) => {
      setRestaurants(restaurantService.withDistance(location, found));
    }).catch((reason: unknown) => {
      setRestaurants([]);
      setError(reason instanceof Error ? reason.message : 'Could not load nearby restaurants.');
    }).finally(() => setLoadingRestaurants(false));
  }, [category, filters, location]);

  const visibleRestaurants = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return restaurants;
    return restaurants.filter((restaurant) =>
      `${restaurant.name} ${restaurant.cuisineLabel} ${restaurant.tags.join(' ')}`.toLowerCase().includes(normalizedQuery),
    );
  }, [query, restaurants]);
  const subtitle = useMemo(() => isLoadingRestaurants ? 'Finding places around you…' : visibleRestaurants.length === 0 ? 'Try expanding your filters' : `${visibleRestaurants.length} recommended around you`, [isLoadingRestaurants, visibleRestaurants.length]);
  const topRestaurants = useMemo(() => visibleRestaurants.slice(0, 10), [visibleRestaurants]);

  return <View style={styles.page}>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topRow}><View><Text style={styles.eyebrow}>YOUR CURRENT LOCATION</Text><Pressable onPress={findLocation} disabled={isLoadingLocation} style={styles.location}><Text style={styles.pin}>●</Text><Text numberOfLines={1} style={styles.locationText}>{locationLabel}</Text><Text style={styles.chevron}>{isLoadingLocation ? '…' : '⌄'}</Text></Pressable></View><Pressable onPress={onOpenFavorites} style={styles.avatar}><Text style={styles.avatarText}>♡</Text></Pressable></View>
      <Text style={styles.greeting}>Find a good meal{`\n`}near you</Text>
      <View style={styles.searchRow}><View style={styles.search}><Text style={styles.searchIcon}>⌕</Text><TextInput value={query} onChangeText={setQuery} placeholder="Restaurant, dish or cuisine" placeholderTextColor="#89958D" style={styles.input} returnKeyType="search" /></View><Pressable onPress={() => setFilterVisible(true)} style={styles.filter}><Text style={styles.filterIcon}>☷</Text></Pressable></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>{categories.map((item) => <Pressable key={item.id} onPress={() => setCategory(item.id)} style={[styles.chip, category === item.id && styles.chipSelected]}><Text>{item.icon}</Text><Text style={[styles.chipText, category === item.id && styles.chipSelectedText]}>{item.label}</Text></Pressable>)}</ScrollView>
      <View style={styles.sectionHeading}><View><Text style={styles.sectionTitle}>Explore nearby</Text><Text style={styles.sectionCaption}>{subtitle}</Text></View><Pressable onPress={() => setFilterVisible(true)}><Text style={styles.filterLink}>Filters {filters.distance} km</Text></Pressable></View>
      {error && <View style={styles.error}><Text style={styles.errorText}>{error}</Text><Pressable onPress={location ? () => setLocation({ ...location }) : findLocation}><Text style={styles.errorAction}>{location ? 'Try again' : 'Enable location'}</Text></Pressable></View>}
      {location ? <MapPreview restaurants={visibleRestaurants} onSelect={onSelectRestaurant} /> : <View style={styles.mapLoading}><ActivityIndicator color="#177C50" /><Text style={styles.mapLoadingText}>Waiting for your location</Text></View>}
      <View style={[styles.sectionHeading, styles.listHeading]}><View><Text style={styles.sectionTitle}>Nearby Top 10</Text><Text style={styles.sectionCaption}>Picked for your next meal</Text></View><Text style={styles.resultCount}>{topRestaurants.length} places</Text></View>
      {isLoadingRestaurants ? <View style={styles.loading}><ActivityIndicator color="#177C50" /></View> : topRestaurants.map((restaurant, index) => <RestaurantCard key={restaurant.id} restaurant={restaurant} rank={index + 1} onPress={() => onSelectRestaurant(restaurant)} />)}
      {!isLoadingRestaurants && location && visibleRestaurants.length === 0 && <View style={styles.empty}><Text style={styles.emptyEmoji}>🍽️</Text><Text style={styles.emptyTitle}>No matches just yet</Text><Text style={styles.emptyText}>Try a wider range or a different cuisine.</Text></View>}
    </ScrollView>
    <View style={styles.bottomNav}><View style={styles.navItem}><Text style={styles.navIconActive}>⌖</Text><Text style={styles.navTextActive}>Discover</Text></View><Pressable onPress={onOpenFavorites} style={styles.navItem}><Text style={styles.navIcon}>♡</Text><Text style={styles.navText}>Saved</Text></Pressable><View style={styles.navItem}><Text style={styles.navIcon}>◷</Text><Text style={styles.navText}>History</Text></View><View style={styles.navItem}><Text style={styles.navIcon}>☻</Text><Text style={styles.navText}>Profile</Text></View></View>
    <FilterSheet visible={isFilterVisible} values={filters} onChange={setFilters} onClose={() => setFilterVisible(false)} />
  </View>;
}

const styles = StyleSheet.create({
  page: { backgroundColor: '#F7FAF6', flex: 1 }, content: { paddingBottom: 100, paddingHorizontal: 18, paddingTop: 62 },
  topRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }, eyebrow: { color: '#8A968E', fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  location: { alignItems: 'center', flexDirection: 'row', gap: 6, marginTop: 5, maxWidth: 278 }, pin: { color: '#188254', fontSize: 12 }, locationText: { color: '#2D3B32', fontSize: 14, fontWeight: '700' }, chevron: { color: '#597064', fontSize: 18, marginTop: -4 },
  avatar: { alignItems: 'center', backgroundColor: '#D7F0E1', borderRadius: 20, height: 40, justifyContent: 'center', width: 40 }, avatarText: { color: '#176F49', fontSize: 15, fontWeight: '800' },
  greeting: { color: '#1D2A22', fontSize: 30, fontWeight: '800', letterSpacing: -0.7, lineHeight: 35, marginBottom: 21, marginTop: 24 },
  searchRow: { flexDirection: 'row', gap: 10 }, search: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#E1EAE3', borderRadius: 15, borderWidth: 1, flex: 1, flexDirection: 'row', height: 54, paddingHorizontal: 15 }, searchIcon: { color: '#64746A', fontSize: 25, marginRight: 9 }, input: { color: '#27362C', flex: 1, fontSize: 14, height: '100%' }, filter: { alignItems: 'center', backgroundColor: '#177C50', borderRadius: 15, height: 54, justifyContent: 'center', width: 54 }, filterIcon: { color: '#FFFFFF', fontSize: 23, transform: [{ rotate: '90deg' }] },
  categoryList: { gap: 9, paddingVertical: 20 }, chip: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#E4EBE5', borderRadius: 18, borderWidth: 1, flexDirection: 'row', gap: 5, paddingHorizontal: 13, paddingVertical: 10 }, chipSelected: { backgroundColor: '#E0F3E7', borderColor: '#A6DABD' }, chipText: { color: '#68766D', fontSize: 13, fontWeight: '700' }, chipSelectedText: { color: '#137648' },
  sectionHeading: { alignItems: 'flex-end', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }, sectionTitle: { color: '#243127', fontSize: 19, fontWeight: '800' }, sectionCaption: { color: '#7C8981', fontSize: 12, marginTop: 3 }, filterLink: { color: '#197B51', fontSize: 12, fontWeight: '800' }, listHeading: { marginTop: 27 }, resultCount: { color: '#87938C', fontSize: 12, fontWeight: '700' },
  empty: { alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 32 }, emptyEmoji: { fontSize: 35 }, emptyTitle: { color: '#28362D', fontSize: 16, fontWeight: '800', marginTop: 10 }, emptyText: { color: '#7B887F', fontSize: 13, marginTop: 5 },
  loading: { alignItems: 'center', padding: 30 }, mapLoading: { alignItems: 'center', backgroundColor: '#EAF1E8', borderRadius: 24, height: 274, justifyContent: 'center' }, mapLoadingText: { color: '#65746A', fontSize: 13, marginTop: 10 }, error: { backgroundColor: '#FFF1EF', borderColor: '#F1D5D0', borderRadius: 14, borderWidth: 1, marginBottom: 12, padding: 12 }, errorText: { color: '#A4493F', fontSize: 12, lineHeight: 17 }, errorAction: { color: '#177C50', fontSize: 12, fontWeight: '800', marginTop: 7 },
  bottomNav: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#E7ECE8', borderTopWidth: 1, bottom: 0, flexDirection: 'row', height: 76, justifyContent: 'space-around', left: 0, paddingBottom: 11, paddingTop: 9, position: 'absolute', right: 0 }, navItem: { alignItems: 'center', gap: 3, minWidth: 54 }, navIcon: { color: '#A0AAA3', fontSize: 20 }, navIconActive: { color: '#177C50', fontSize: 20 }, navText: { color: '#96A199', fontSize: 10, fontWeight: '700' }, navTextActive: { color: '#177C50', fontSize: 10, fontWeight: '800' },
});
