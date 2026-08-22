import { Text, View } from 'react-native';

interface RestaurantVisualProps {
  emoji: string;
  accent: string;
  size?: 'small' | 'large';
}

export function RestaurantVisual({ emoji, accent, size = 'small' }: RestaurantVisualProps) {
  const isLarge = size === 'large';

  return (
    <View
      className={`items-center justify-center overflow-hidden ${isLarge ? 'h-56 w-full rounded-3xl' : 'size-[76px] rounded-2xl'}`}
      style={{ backgroundColor: accent }}
    >
      <Text className={`text-center ${isLarge ? 'text-[104px]' : 'text-[38px]'}`}>{emoji}</Text>
    </View>
  );
}
