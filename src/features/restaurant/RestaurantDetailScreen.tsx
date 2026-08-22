import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Rating } from '../../components/Rating';
import { RestaurantVisual } from '../../components/RestaurantVisual';
import { deviceLocationService } from '../../services/locationService';
import { favoriteService, restaurantService, routeService } from '../../services/restaurantService';
import type { RestaurantWithDistance, RoutePreview } from '../../types/restaurant';
import { useAuth } from '../auth/AuthContext';

interface Props { restaurant: RestaurantWithDistance; onBack: () => void; onRequireAuth: (intent: 'favorite') => boolean; }

export function RestaurantDetailScreen({ restaurant, onBack, onRequireAuth }: Props) {
  const { session } = useAuth();
  const [detail, setDetail] = useState(restaurant);
  const [route, setRoute] = useState<RoutePreview>();
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDetail(restaurant); setRoute(undefined); setError(undefined); setSaved(false);
    void restaurantService.getById(restaurant.id).then((found) => setDetail({ ...found, distanceKm: restaurant.distanceKm })).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Could not refresh restaurant details.'));
    void deviceLocationService.getCurrentLocation().then((origin) => routeService.previewRoute(origin, restaurant.id)).then(setRoute).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Could not prepare route.'));
  }, [restaurant]);

  const toggleFavorite = () => {
    if (!session) { onRequireAuth('favorite'); return; }
    setSaving(true);
    const request = saved ? favoriteService.remove(detail.id, session.accessToken) : favoriteService.add(detail.id, session.accessToken);
    void request.then(() => setSaved((value) => !value)).catch((reason: unknown) => Alert.alert('Could not update favourite', reason instanceof Error ? reason.message : 'Please try again.')).finally(() => setSaving(false));
  };
  const openNavigation = () => void Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${detail.coordinates.latitude},${detail.coordinates.longitude}&travelmode=driving`).catch(() => Alert.alert('Could not open maps', 'Please try again after installing a maps app.'));

  return <View style={styles.page}><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
    <View style={styles.visualWrap}><RestaurantVisual accent={detail.accent} emoji={detail.emoji} size="large" /><Pressable onPress={onBack} style={styles.circle}><Text style={styles.backText}>‹</Text></Pressable><Pressable disabled={saving} onPress={toggleFavorite} style={[styles.circle, styles.heart]}>{saving ? <ActivityIndicator color="#177C50" /> : <Text style={[styles.heartText, saved && styles.saved]}>{saved ? '♥' : '♡'}</Text>}</Pressable></View>
    <View style={styles.body}><View style={styles.titleRow}><View style={styles.titleArea}><Text style={styles.name}>{detail.name}</Text><Text style={styles.cuisine}>{detail.cuisineLabel}</Text></View><View style={styles.price}><Text style={styles.priceText}>{detail.priceLevel}</Text></View></View>
      <View style={styles.ratingLine}><Rating rating={detail.rating} reviewCount={detail.reviewCount} /><View style={styles.divider} /><Text style={[styles.open, detail.isOpen === false && styles.closed]}>{detail.closesAt}</Text></View>
      {error && <Text style={styles.error}>{error}</Text>}<Text style={styles.description}>{detail.description}</Text><View style={styles.tagRow}>{detail.tags.map((tag) => <View key={tag} style={styles.tag}><Text style={styles.tagText}>{tag}</Text></View>)}</View>
      <View style={styles.infoCard}><Text style={styles.infoTitle}>Getting there</Text><View style={styles.routeMap}><View style={styles.routeLine} /><View style={styles.start}><Text style={styles.startText}>You</Text></View><View style={styles.end}><Text>{detail.emoji}</Text></View><View style={styles.routeLabel}><Text style={styles.routeTitle}>{route ? `${route.durationMinutes} min drive` : 'Loading route…'}</Text><Text style={styles.routeSub}>{route ? `${route.distanceKm.toFixed(1)} km · ${route.summary}` : 'Preparing your route preview'}</Text></View></View><View style={styles.address}><Text style={styles.addressIcon}>⌖</Text><Text style={styles.addressText}>{detail.address}</Text></View></View>
    </View>
  </ScrollView><View style={styles.actionBar}><Pressable style={styles.menuButton} onPress={() => Alert.alert('Menu preview', 'Menu details will be connected in a future phase.')}><Text style={styles.menuText}>View menu</Text></Pressable><Pressable style={styles.routeButton} onPress={openNavigation}><Text style={styles.routeText}>➜  Start route</Text></Pressable></View></View>;
}

const styles = StyleSheet.create({
  page: { backgroundColor: '#F7FAF6', flex: 1 }, content: { paddingBottom: 104 }, visualWrap: { margin: 16, marginBottom: 0, position: 'relative' }, circle: { alignItems: 'center', backgroundColor: '#FFFFFFE8', borderRadius: 19, height: 38, justifyContent: 'center', left: 14, position: 'absolute', top: 14, width: 38 }, heart: { left: undefined, right: 14 }, backText: { color: '#233128', fontSize: 34, fontWeight: '300', marginTop: -4 }, heartText: { color: '#233128', fontSize: 25 }, saved: { color: '#177C50' },
  body: { paddingHorizontal: 21, paddingTop: 22 }, titleRow: { alignItems: 'flex-start', flexDirection: 'row', justifyContent: 'space-between' }, titleArea: { flex: 1 }, name: { color: '#1C2A21', fontSize: 25, fontWeight: '800' }, cuisine: { color: '#77847C', fontSize: 14, marginTop: 5 }, price: { backgroundColor: '#E3F3E8', borderRadius: 11, paddingHorizontal: 10, paddingVertical: 6 }, priceText: { color: '#177C50', fontSize: 13, fontWeight: '800' }, ratingLine: { alignItems: 'center', flexDirection: 'row', gap: 9, marginTop: 14 }, divider: { backgroundColor: '#DDE4DE', height: 15, width: 1 }, open: { color: '#168151', fontSize: 12, fontWeight: '700' }, closed: { color: '#C15B4C' }, error: { color: '#B94B3F', fontSize: 12, marginTop: 12 }, description: { color: '#56635B', fontSize: 14, lineHeight: 21, marginTop: 17 }, tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 15 }, tag: { backgroundColor: '#EFF5F0', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 }, tagText: { color: '#516159', fontSize: 12, fontWeight: '700' },
  infoCard: { backgroundColor: '#FFFFFF', borderColor: '#E4ECE5', borderRadius: 20, borderWidth: 1, marginTop: 24, padding: 15 }, infoTitle: { color: '#2B382F', fontSize: 16, fontWeight: '800', marginBottom: 14 }, routeMap: { backgroundColor: '#EAF1E8', borderRadius: 14, height: 124, overflow: 'hidden', position: 'relative' }, routeLine: { backgroundColor: '#FFFFFF', borderRadius: 16, height: 12, left: 24, position: 'absolute', top: 59, transform: [{ rotate: '-14deg' }], width: '68%' }, start: { alignItems: 'center', backgroundColor: '#177C50', borderColor: '#FFFFFF', borderRadius: 13, borderWidth: 3, height: 26, justifyContent: 'center', left: 20, position: 'absolute', top: 69, width: 26 }, startText: { color: '#FFFFFF', fontSize: 7, fontWeight: '800' }, end: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#177C50', borderRadius: 14, borderWidth: 3, height: 29, justifyContent: 'center', position: 'absolute', right: 24, top: 30, width: 29 }, routeLabel: { backgroundColor: '#FFFFFFE8', borderRadius: 9, bottom: 10, left: 10, paddingHorizontal: 9, paddingVertical: 5, position: 'absolute' }, routeTitle: { color: '#203027', fontSize: 11, fontWeight: '800' }, routeSub: { color: '#748077', fontSize: 9, marginTop: 2 }, address: { alignItems: 'center', flexDirection: 'row', gap: 8, marginTop: 13 }, addressIcon: { color: '#188254', fontSize: 19 }, addressText: { color: '#617067', flex: 1, fontSize: 12 },
  actionBar: { backgroundColor: '#FFFFFF', borderColor: '#E6ECE7', borderTopWidth: 1, bottom: 0, flexDirection: 'row', gap: 10, left: 0, padding: 14, paddingBottom: 25, position: 'absolute', right: 0 }, menuButton: { alignItems: 'center', borderColor: '#C9D9CE', borderRadius: 14, borderWidth: 1, flex: 1, justifyContent: 'center', paddingVertical: 15 }, menuText: { color: '#177C50', fontSize: 14, fontWeight: '800' }, routeButton: { alignItems: 'center', backgroundColor: '#177C50', borderRadius: 14, flex: 1.35, justifyContent: 'center', paddingVertical: 15 }, routeText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
