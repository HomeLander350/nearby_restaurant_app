import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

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

  return (
    <View className="flex-1 bg-canvas">
      <View className="flex-row items-center gap-3 px-[18px] pt-[68px]">
        <Pressable className="size-10 items-center justify-center rounded-full bg-white" onPress={onBack}>
          <Text className="-mt-1 text-[34px] font-light text-[#233128]">‹</Text>
        </Pressable>
        <View>
          <Text className="text-[22px] font-extrabold text-ink">Saved places</Text>
          <Text className="mt-0.5 text-xs text-[#7A877F]">Your favourites, all in one place</Text>
        </View>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center p-6">
          <ActivityIndicator color="#177C50" />
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-center text-[#B94B3F]">{error}</Text>
          <Pressable className="mt-3 rounded-xl bg-primary px-4 py-2.5" onPress={load}>
            <Text className="font-extrabold text-white">Try again</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView>
          <View className="p-[18px] pb-10">
            {restaurants.map((restaurant, index) => (
              <RestaurantCard
                key={restaurant.id}
                onPress={() => onSelectRestaurant(restaurant)}
                rank={index + 1}
                restaurant={restaurant}
              />
            ))}
            {restaurants.length === 0 && (
              <View className="mt-[30px] items-center rounded-[20px] bg-white p-[30px]">
                <Text className="text-base font-extrabold text-[#28362D]">Nothing saved yet</Text>
                <Text className="mt-[7px] text-center text-[13px] text-muted">
                  Tap the heart on a restaurant to add it here.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
