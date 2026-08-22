import { Modal, Pressable, Text, View } from 'react-native';

import type { PriceLevel } from '../../types/restaurant';

export interface FilterValues { distance: number; price?: PriceLevel; }

interface FilterSheetProps {
  visible: boolean;
  values: FilterValues;
  onChange: (values: FilterValues) => void;
  onClose: () => void;
}

const distances = [2, 5, 10, 20];
const prices: (PriceLevel | undefined)[] = [undefined, '$', '$$', '$$$'];

const optionClass = (selected: boolean) =>
  `rounded-xl border px-[14px] py-[10px] ${selected ? 'border-primary bg-primary' : 'border-[#E1E8E2] bg-[#F4F7F4]'}`;

export function FilterSheet({ visible, values, onChange, onClose }: FilterSheetProps) {
  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <Pressable className="absolute inset-0 bg-[#16251B]/40" onPress={onClose} />
      <View className="absolute bottom-0 w-full rounded-t-[28px] bg-white px-5 pb-[38px] pt-5">
        <View className="mb-[17px] h-[5px] w-[42px] self-center rounded bg-[#D6DED8]" />
        <View className="mb-[25px] flex-row items-center justify-between">
          <Text className="text-[21px] font-extrabold text-[#1E2B23]">Filters</Text>
          <Pressable onPress={onClose}><Text className="text-[15px] font-extrabold text-primary">Done</Text></Pressable>
        </View>
        <Text className="mb-[10px] text-[13px] font-extrabold uppercase text-[#526057]">Distance</Text>
        <View className="mb-[25px] flex-row flex-wrap gap-[9px]">
          {distances.map((distance) => {
            const selected = values.distance === distance;
            return (
              <Pressable key={distance} className={optionClass(selected)} onPress={() => onChange({ ...values, distance })}>
                <Text className={`text-[13px] font-bold ${selected ? 'text-white' : 'text-[#56645B]'}`}>Within {distance} km</Text>
              </Pressable>
            );
          })}
        </View>
        <Text className="mb-[10px] text-[13px] font-extrabold uppercase text-[#526057]">Price range</Text>
        <View className="mb-[25px] flex-row flex-wrap gap-[9px]">
          {prices.map((price) => {
            const label = price ?? 'Any';
            const selected = values.price === price;
            return (
              <Pressable key={label} className={optionClass(selected)} onPress={() => onChange({ ...values, price })}>
                <Text className={`text-[13px] font-bold ${selected ? 'text-white' : 'text-[#56645B]'}`}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Pressable className="items-center rounded-[13px] border border-[#D8E5DB] py-[13px]" onPress={() => onChange({ distance: 20, price: undefined })}>
          <Text className="font-extrabold text-primary">Reset filters</Text>
        </Pressable>
      </View>
    </Modal>
  );
}
