import { StyleSheet, Text, View } from 'react-native';

interface RestaurantVisualProps {
  emoji: string;
  accent: string;
  size?: 'small' | 'large';
}

export function RestaurantVisual({ emoji, accent, size = 'small' }: RestaurantVisualProps) {
  const isLarge = size === 'large';
  return (
    <View style={[styles.container, { backgroundColor: accent }, isLarge ? styles.large : styles.small]}>
      <Text style={[styles.emoji, isLarge ? styles.largeEmoji : styles.smallEmoji]}>{emoji}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  small: { borderRadius: 16, height: 76, width: 76 },
  large: { borderRadius: 24, height: 224, width: '100%' },
  emoji: { textAlign: 'center' },
  smallEmoji: { fontSize: 38 },
  largeEmoji: { fontSize: 104 },
});
