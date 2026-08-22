import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { MapPreview } from '../../components/MapPreview';
import { RestaurantCard } from '../../components/RestaurantCard';
import { deviceLocationService } from '../../services/locationService';
import { restaurantService } from '../../services/restaurantService';
import type { Coordinates, RestaurantCategory, RestaurantWithDistance } from '../../types/restaurant';
import { FilterSheet, type FilterValues } from './FilterSheet';

interface HomeScreenProps {
  onSelectRestaurant: (restaurant: RestaurantWithDistance) => void;
  onOpenFavorites: () => void;
}

const categories: { id: RestaurantCategory; label: string; icon: string }[] = [
  { id: 'All', label: 'All', icon: '✦' },
  { id: 'Malay', label: 'Malay', icon: '🍛' },
  { id: 'Chinese', label: 'Chinese', icon: '🥢' },
  { id: 'Indian', label: 'Indian', icon: '🫓' },
  { id: 'Cafe', label: 'Cafes', icon: '☕' },
  { id: 'Western', label: 'Western', icon: '🍴' },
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
    setLoadingLocation(true);
    setError(undefined);
    void deviceLocationService
      .getCurrentLocation()
      .then(async (currentLocation) => {
        setLocation(currentLocation);
        setLocationLabel(await deviceLocationService.getLocationLabel(currentLocation));
      })
      .catch((reason: unknown) => {
        setLocationLabel('Location permission required');
        setError(reason instanceof Error ? reason.message : 'Could not determine your location.');
      })
      .finally(() => setLoadingLocation(false));
  };

  useEffect(findLocation, []);

  useEffect(() => {
    if (!location) return;
    setLoadingRestaurants(true);
    setError(undefined);
    void restaurantService
      .searchNearby({
        origin: location,
        category,
        maxDistanceKm: filters.distance,
        maxPriceLevel: filters.price,
      })
      .then((found) => {
        setRestaurants(restaurantService.withDistance(location, found));
      })
      .catch((reason: unknown) => {
        setRestaurants([]);
        setError(reason instanceof Error ? reason.message : 'Could not load nearby restaurants.');
      })
      .finally(() => setLoadingRestaurants(false));
  }, [category, filters, location]);

  const visibleRestaurants = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return restaurants;
    return restaurants.filter((restaurant) =>
      `${restaurant.name} ${restaurant.cuisineLabel} ${restaurant.tags.join(' ')}`
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [query, restaurants]);
  const subtitle = useMemo(
    () =>
      isLoadingRestaurants
        ? 'Finding places around you…'
        : visibleRestaurants.length === 0
          ? 'Try expanding your filters'
          : `${visibleRestaurants.length} recommended around you`,
    [isLoadingRestaurants, visibleRestaurants.length],
  );
  const topRestaurants = useMemo(() => visibleRestaurants.slice(0, 10), [visibleRestaurants]);

  return (
    <View className="flex-1 bg-canvas">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="px-[18px] pb-[100px] pt-[62px]">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-[10px] font-extrabold tracking-[0.7px] text-[#8A968E]">
                YOUR CURRENT LOCATION
              </Text>
              <Pressable
                className="mt-[5px] max-w-[278px] flex-row items-center gap-1.5"
                disabled={isLoadingLocation}
                onPress={findLocation}
              >
                <Text className="text-xs text-[#188254]">●</Text>
                <Text className="text-sm font-bold text-[#2D3B32]" numberOfLines={1}>
                  {locationLabel}
                </Text>
                <Text className="-mt-1 text-lg text-[#597064]">{isLoadingLocation ? '…' : '⌄'}</Text>
              </Pressable>
            </View>
            <Pressable
              className="size-10 items-center justify-center rounded-full bg-[#D7F0E1]"
              onPress={onOpenFavorites}
            >
              <Text className="text-[15px] font-extrabold text-[#176F49]">♡</Text>
            </Pressable>
          </View>

          <Text className="mb-[21px] mt-6 text-[30px] font-extrabold leading-[35px] tracking-[-0.7px] text-[#1D2A22]">
            Find a good meal{`\n`}near you
          </Text>

          <View className="flex-row gap-2.5">
            <View className="h-[54px] flex-1 flex-row items-center rounded-[15px] border border-[#E1EAE3] bg-white px-[15px]">
              <Text className="mr-[9px] text-[25px] text-[#64746A]">⌕</Text>
              <TextInput
                className="h-full flex-1 text-sm text-[#27362C]"
                onChangeText={setQuery}
                placeholder="Restaurant, dish or cuisine"
                placeholderTextColor="#89958D"
                returnKeyType="search"
                value={query}
              />
            </View>
            <Pressable
              className="size-[54px] items-center justify-center rounded-[15px] bg-primary"
              onPress={() => setFilterVisible(true)}
            >
              <Text className="rotate-90 text-[23px] text-white">☷</Text>
            </Pressable>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-[9px] py-5">
              {categories.map((item) => {
                const isSelected = category === item.id;
                return (
                  <Pressable
                    className={`flex-row items-center gap-[5px] rounded-[18px] border px-[13px] py-2.5 ${
                      isSelected ? 'border-[#A6DABD] bg-[#E0F3E7]' : 'border-[#E4EBE5] bg-white'
                    }`}
                    key={item.id}
                    onPress={() => setCategory(item.id)}
                  >
                    <Text>{item.icon}</Text>
                    <Text
                      className={`text-[13px] font-bold ${isSelected ? 'text-[#137648]' : 'text-[#68766D]'}`}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          <View className="mb-3 flex-row items-end justify-between">
            <View>
              <Text className="text-[19px] font-extrabold text-[#243127]">Explore nearby</Text>
              <Text className="mt-[3px] text-xs text-[#7C8981]">{subtitle}</Text>
            </View>
            <Pressable onPress={() => setFilterVisible(true)}>
              <Text className="text-xs font-extrabold text-[#197B51]">Filters {filters.distance} km</Text>
            </Pressable>
          </View>

          {error && (
            <View className="mb-3 rounded-[14px] border border-[#F1D5D0] bg-[#FFF1EF] p-3">
              <Text className="text-xs leading-[17px] text-[#A4493F]">{error}</Text>
              <Pressable onPress={location ? () => setLocation({ ...location }) : findLocation}>
                <Text className="mt-[7px] text-xs font-extrabold text-primary">
                  {location ? 'Try again' : 'Enable location'}
                </Text>
              </Pressable>
            </View>
          )}

          {location ? (
            <MapPreview restaurants={visibleRestaurants} onSelect={onSelectRestaurant} />
          ) : (
            <View className="h-[274px] items-center justify-center rounded-3xl bg-[#EAF1E8]">
              <ActivityIndicator color="#177C50" />
              <Text className="mt-2.5 text-[13px] text-[#65746A]">Waiting for your location</Text>
            </View>
          )}

          <View className="mb-3 mt-[27px] flex-row items-end justify-between">
            <View>
              <Text className="text-[19px] font-extrabold text-[#243127]">Nearby Top 10</Text>
              <Text className="mt-[3px] text-xs text-[#7C8981]">Picked for your next meal</Text>
            </View>
            <Text className="text-xs font-bold text-[#87938C]">{topRestaurants.length} places</Text>
          </View>

          {isLoadingRestaurants ? (
            <View className="items-center p-[30px]">
              <ActivityIndicator color="#177C50" />
            </View>
          ) : (
            topRestaurants.map((restaurant, index) => (
              <RestaurantCard
                key={restaurant.id}
                onPress={() => onSelectRestaurant(restaurant)}
                rank={index + 1}
                restaurant={restaurant}
              />
            ))
          )}

          {!isLoadingRestaurants && location && visibleRestaurants.length === 0 && (
            <View className="items-center rounded-[20px] bg-white p-8">
              <Text className="text-[35px]">🍽️</Text>
              <Text className="mt-2.5 text-base font-extrabold text-[#28362D]">No matches just yet</Text>
              <Text className="mt-[5px] text-[13px] text-[#7B887F]">
                Try a wider range or a different cuisine.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View className="absolute inset-x-0 bottom-0 h-[76px] flex-row items-center justify-around border-t border-[#E7ECE8] bg-white pb-[11px] pt-[9px]">
        <View className="min-w-[54px] items-center gap-[3px]">
          <Text className="text-xl text-primary">⌖</Text>
          <Text className="text-[10px] font-extrabold text-primary">Discover</Text>
        </View>
        <Pressable className="min-w-[54px] items-center gap-[3px]" onPress={onOpenFavorites}>
          <Text className="text-xl text-[#A0AAA3]">♡</Text>
          <Text className="text-[10px] font-bold text-[#96A199]">Saved</Text>
        </Pressable>
        <View className="min-w-[54px] items-center gap-[3px]">
          <Text className="text-xl text-[#A0AAA3]">◷</Text>
          <Text className="text-[10px] font-bold text-[#96A199]">History</Text>
        </View>
        <View className="min-w-[54px] items-center gap-[3px]">
          <Text className="text-xl text-[#A0AAA3]">☻</Text>
          <Text className="text-[10px] font-bold text-[#96A199]">Profile</Text>
        </View>
      </View>

      <FilterSheet
        onChange={setFilters}
        onClose={() => setFilterVisible(false)}
        values={filters}
        visible={isFilterVisible}
      />
    </View>
  );
}
