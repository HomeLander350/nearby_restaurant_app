import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { RestaurantWithDistance } from '../types/restaurant';

interface MapPreviewProps {
  restaurants: RestaurantWithDistance[];
  onSelect: (restaurant: RestaurantWithDistance) => void;
}

const markerPositions = [
  { top: '17%', left: '14%' }, { top: '48%', left: '58%' }, { top: '25%', left: '62%' },
  { top: '66%', left: '25%' }, { top: '69%', left: '63%' }, { top: '40%', left: '33%' },
];

export function MapPreview({ restaurants, onSelect }: MapPreviewProps) {
  return (
    <View style={styles.map}>
      <View style={[styles.road, styles.roadOne]} />
      <View style={[styles.road, styles.roadTwo]} />
      <View style={[styles.road, styles.roadThree]} />
      <View style={styles.userDot}><View style={styles.userInner} /></View>
      <Text style={styles.mapLabel}>Bukit Bintang</Text>
      {restaurants.slice(0, 6).map((restaurant, index) => (
        <Pressable key={restaurant.id} onPress={() => onSelect(restaurant)} style={[styles.markerWrap, markerPositions[index]]}>
          <View style={styles.marker}><Text style={styles.markerEmoji}>{restaurant.emoji}</Text></View>
          <View style={styles.markerLabel}><Text numberOfLines={1} style={styles.markerText}>{restaurant.name}</Text></View>
        </Pressable>
      ))}
      <View style={styles.mapBadge}><Text style={styles.mapBadgeText}>Tap a name to view</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { backgroundColor: '#EAF1E8', borderRadius: 24, height: 274, overflow: 'hidden', position: 'relative' },
  road: { backgroundColor: '#FDFCF7', borderColor: '#D8DFD7', borderWidth: 1, borderRadius: 18, position: 'absolute' },
  roadOne: { height: 33, left: -20, top: 120, transform: [{ rotate: '-17deg' }], width: '125%' },
  roadTwo: { height: 25, left: 95, top: -30, transform: [{ rotate: '54deg' }], width: '120%' },
  roadThree: { height: 21, left: -45, top: 62, transform: [{ rotate: '26deg' }], width: '110%' },
  userDot: { alignItems: 'center', backgroundColor: '#D8F2E2', borderRadius: 18, height: 36, justifyContent: 'center', left: '45%', position: 'absolute', top: '43%', width: 36 },
  userInner: { backgroundColor: '#178B58', borderColor: 'white', borderRadius: 10, borderWidth: 3, height: 20, width: 20 },
  mapLabel: { color: '#819083', fontSize: 12, fontWeight: '700', left: 20, position: 'absolute', top: 18 },
  markerWrap: { alignItems: 'center', maxWidth: 112, position: 'absolute' },
  marker: { alignItems: 'center', backgroundColor: '#177C50', borderColor: 'white', borderRadius: 20, borderWidth: 2, elevation: 2, height: 36, justifyContent: 'center', shadowColor: '#365042', shadowOpacity: 0.15, shadowRadius: 5, width: 36 },
  markerEmoji: { fontSize: 17 },
  markerLabel: { backgroundColor: '#FFFFFF', borderRadius: 7, marginTop: 3, maxWidth: 112, paddingHorizontal: 6, paddingVertical: 3, shadowColor: '#365042', shadowOpacity: 0.12, shadowRadius: 4 },
  markerText: { color: '#23342A', fontSize: 10, fontWeight: '700', textAlign: 'center' },
  mapBadge: { backgroundColor: '#FFFFFFE8', borderRadius: 12, bottom: 13, paddingHorizontal: 11, paddingVertical: 7, position: 'absolute', right: 13 },
  mapBadgeText: { color: '#637168', fontSize: 11, fontWeight: '600' },
});
