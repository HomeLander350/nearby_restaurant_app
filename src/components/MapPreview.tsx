import { Pressable, Text, View, type ViewStyle } from 'react-native';

import type { RestaurantWithDistance } from '../types/restaurant';

interface MapPreviewProps {
  restaurants: RestaurantWithDistance[];
  onSelect: (restaurant: RestaurantWithDistance) => void;
}

const markerPositions: ViewStyle[] = [
  { top: '17%', left: '14%' }, { top: '48%', left: '58%' }, { top: '25%', left: '62%' },
  { top: '66%', left: '25%' }, { top: '69%', left: '63%' }, { top: '40%', left: '33%' },
];

export function MapPreview({ restaurants, onSelect }: MapPreviewProps) {
  return (
    <View className="relative h-[274px] overflow-hidden rounded-3xl bg-[#EAF1E8]">
      <View className="absolute -left-5 top-[120px] h-[33px] w-[125%] -rotate-[17deg] rounded-[18px] border border-[#D8DFD7] bg-[#FDFCF7]" />
      <View className="absolute -top-[30px] left-[95px] h-[25px] w-[120%] rotate-[54deg] rounded-[18px] border border-[#D8DFD7] bg-[#FDFCF7]" />
      <View className="absolute -left-[45px] top-[62px] h-[21px] w-[110%] rotate-[26deg] rounded-[18px] border border-[#D8DFD7] bg-[#FDFCF7]" />
      <View className="absolute left-[45%] top-[43%] size-9 items-center justify-center rounded-full bg-[#D8F2E2]">
        <View className="size-5 rounded-[10px] border-[3px] border-white bg-[#178B58]" />
      </View>
      <Text className="absolute left-5 top-[18px] text-xs font-bold text-[#819083]">Bukit Bintang</Text>
      {restaurants.slice(0, 6).map((restaurant, index) => (
        <Pressable
          key={restaurant.id}
          className="absolute max-w-28 items-center"
          onPress={() => onSelect(restaurant)}
          style={markerPositions[index]}
        >
          <View className="size-9 items-center justify-center rounded-full border-2 border-white bg-primary shadow-sm">
            <Text className="text-[17px]">{restaurant.emoji}</Text>
          </View>
          <View className="mt-[3px] max-w-28 rounded-[7px] bg-white px-[6px] py-[3px] shadow-sm">
            <Text className="text-center text-[10px] font-bold text-[#23342A]" numberOfLines={1}>{restaurant.name}</Text>
          </View>
        </Pressable>
      ))}
      <View className="absolute bottom-[13px] right-[13px] rounded-xl bg-white/90 px-[11px] py-[7px]">
        <Text className="text-[11px] font-semibold text-[#637168]">Tap a name to view</Text>
      </View>
    </View>
  );
}
