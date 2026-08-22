import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, Text, View } from 'react-native';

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

  return (
    <View className="flex-1 bg-canvas">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="pb-[104px]">
          <View className="relative m-4 mb-0">
            <RestaurantVisual accent={detail.accent} emoji={detail.emoji} size="large" />
            <Pressable
              className="absolute left-[14px] top-[14px] size-[38px] items-center justify-center rounded-full bg-[#FFFFFFE8]"
              onPress={onBack}
            >
              <Text className="-mt-1 text-[34px] font-light text-[#233128]">‹</Text>
            </Pressable>
            <Pressable
              className="absolute right-[14px] top-[14px] size-[38px] items-center justify-center rounded-full bg-[#FFFFFFE8]"
              disabled={saving}
              onPress={toggleFavorite}
            >
              {saving ? (
                <ActivityIndicator color="#177C50" />
              ) : (
                <Text className={`text-[25px] ${saved ? 'text-primary' : 'text-[#233128]'}`}>
                  {saved ? '♥' : '♡'}
                </Text>
              )}
            </Pressable>
          </View>

          <View className="px-[21px] pt-[22px]">
            <View className="flex-row items-start justify-between">
              <View className="flex-1">
                <Text className="text-[25px] font-extrabold text-ink">{detail.name}</Text>
                <Text className="mt-[5px] text-sm text-muted">{detail.cuisineLabel}</Text>
              </View>
              <View className="rounded-[11px] bg-[#E3F3E8] px-2.5 py-1.5">
                <Text className="text-[13px] font-extrabold text-primary">{detail.priceLevel}</Text>
              </View>
            </View>

            <View className="mt-[14px] flex-row items-center gap-[9px]">
              <Rating rating={detail.rating} reviewCount={detail.reviewCount} />
              <View className="h-[15px] w-px bg-[#DDE4DE]" />
              <Text
                className={`text-xs font-bold ${detail.isOpen === false ? 'text-[#C15B4C]' : 'text-[#168151]'}`}
              >
                {detail.closesAt}
              </Text>
            </View>

            {error && <Text className="mt-3 text-xs text-[#B94B3F]">{error}</Text>}
            <Text className="mt-[17px] text-sm leading-[21px] text-[#56635B]">{detail.description}</Text>
            <View className="mt-[15px] flex-row flex-wrap gap-[7px]">
              {detail.tags.map((tag) => (
                <View className="rounded-[10px] bg-[#EFF5F0] px-2.5 py-1.5" key={tag}>
                  <Text className="text-xs font-bold text-[#516159]">{tag}</Text>
                </View>
              ))}
            </View>

            <View className="mt-6 rounded-[20px] border border-[#E4ECE5] bg-white p-[15px]">
              <Text className="mb-[14px] text-base font-extrabold text-[#2B382F]">Getting there</Text>
              <View className="relative h-[124px] overflow-hidden rounded-[14px] bg-[#EAF1E8]">
                <View className="absolute left-6 top-[59px] h-3 w-[68%] -rotate-[14deg] rounded-2xl bg-white" />
                <View className="absolute left-5 top-[69px] size-[26px] items-center justify-center rounded-full border-[3px] border-white bg-primary">
                  <Text className="text-[7px] font-extrabold text-white">You</Text>
                </View>
                <View className="absolute right-6 top-[30px] size-[29px] items-center justify-center rounded-full border-[3px] border-primary bg-white">
                  <Text>{detail.emoji}</Text>
                </View>
                <View className="absolute bottom-2.5 left-2.5 rounded-[9px] bg-[#FFFFFFE8] px-[9px] py-[5px]">
                  <Text className="text-[11px] font-extrabold text-[#203027]">
                    {route ? `${route.durationMinutes} min drive` : 'Loading route…'}
                  </Text>
                  <Text className="mt-0.5 text-[9px] text-[#748077]">
                    {route
                      ? `${route.distanceKm.toFixed(1)} km · ${route.summary}`
                      : 'Preparing your route preview'}
                  </Text>
                </View>
              </View>
              <View className="mt-[13px] flex-row items-center gap-2">
                <Text className="text-[19px] text-[#188254]">⌖</Text>
                <Text className="flex-1 text-xs text-[#617067]">{detail.address}</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      <View className="absolute inset-x-0 bottom-0 flex-row gap-2.5 border-t border-[#E6ECE7] bg-white p-[14px] pb-[25px]">
        <Pressable
          className="flex-1 items-center justify-center rounded-[14px] border border-[#C9D9CE] py-[15px]"
          onPress={() => Alert.alert('Menu preview', 'Menu details will be connected in a future phase.')}
        >
          <Text className="text-sm font-extrabold text-primary">View menu</Text>
        </Pressable>
        <Pressable
          className="flex-[1.35] items-center justify-center rounded-[14px] bg-primary py-[15px]"
          onPress={openNavigation}
        >
          <Text className="text-sm font-extrabold text-white">➜ Start route</Text>
        </Pressable>
      </View>
    </View>
  );
}
