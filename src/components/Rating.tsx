import { Text, View } from 'react-native';

interface RatingProps { rating?: number; reviewCount?: number; }

export function Rating({ rating, reviewCount }: RatingProps) {
  if (rating === undefined) {
    return <View className="flex-row items-center gap-[3px]"><Text className="text-xs text-[#7A877F]">Rating unavailable</Text></View>;
  }

  return (
    <View className="flex-row items-center gap-[3px]">
      <Text className="text-[15px] text-[#F5AA27]">★</Text>
      <Text className="text-[13px] font-bold text-[#26332B]">{rating.toFixed(1)}</Text>
      {reviewCount !== undefined && <Text className="text-xs text-[#7A877F]">({reviewCount.toLocaleString()})</Text>}
    </View>
  );
}
