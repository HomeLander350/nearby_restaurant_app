import { Pressable, Text, View } from 'react-native';

import type { RestaurantWithDistance } from '../types/restaurant';
import { Rating } from './Rating';
import { RestaurantVisual } from './RestaurantVisual';

interface RestaurantCardProps { restaurant: RestaurantWithDistance; rank: number; onPress: () => void; }

export function RestaurantCard({ restaurant, rank, onPress }: RestaurantCardProps) {
  return (
    <Pressable
      className="mb-3 flex-row items-center gap-[11px] rounded-[20px] border border-[#EAF0EB] bg-white p-[11px] shadow-sm"
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <View className="absolute left-[5px] top-[5px] z-10 size-[22px] items-center justify-center rounded-[11px] bg-[#E4F4E9]">
        <Text className="text-[11px] font-extrabold text-primary">{rank}</Text>
      </View>
      <RestaurantVisual accent={restaurant.accent} emoji={restaurant.emoji} />
      <View className="flex-1 gap-1">
        <View className="flex-row items-center gap-[7px]">
          <Text className="flex-1 text-[15px] font-extrabold text-[#1E2B23]" numberOfLines={1}>{restaurant.name}</Text>
          <Text className="text-[11px] font-bold text-[#198354]">{restaurant.isOpen ? 'Open' : 'Closed'}</Text>
        </View>
        <Text className="text-xs text-muted">{restaurant.cuisineLabel}</Text>
        <Rating rating={restaurant.rating} reviewCount={restaurant.reviewCount} />
        <View className="mt-px flex-row gap-[5px]">
          <Text className="text-xs text-[#68766D]">{restaurant.distanceKm.toFixed(1)} km</Text>
          <Text className="text-[#A3ADA6]">•</Text>
          <Text className="text-xs text-[#68766D]">{restaurant.priceLevel}</Text>
          <Text className="text-[#A3ADA6]">•</Text>
          <Text className="text-xs text-[#68766D]">{restaurant.etaMinutes} min</Text>
        </View>
      </View>
      <Text className="text-[28px] font-light text-[#8B978F]">›</Text>
    </Pressable>
  );
}
