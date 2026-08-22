import { StyleSheet, Text, View } from 'react-native';

interface RatingProps { rating?: number; reviewCount?: number; }

export function Rating({ rating, reviewCount }: RatingProps) {
  if (rating === undefined) return <View style={styles.row}><Text style={styles.count}>Rating unavailable</Text></View>;
  return <View style={styles.row}><Text style={styles.star}>★</Text><Text style={styles.rating}>{rating.toFixed(1)}</Text>{reviewCount !== undefined && <Text style={styles.count}>({reviewCount.toLocaleString()})</Text>}</View>;
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row', gap: 3 },
  star: { color: '#F5AA27', fontSize: 15 },
  rating: { color: '#26332B', fontSize: 13, fontWeight: '700' },
  count: { color: '#7A877F', fontSize: 12 },
});
