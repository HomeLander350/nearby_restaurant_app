import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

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

export function FilterSheet({ visible, values, onChange, onClose }: FilterSheetProps) {
  return <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
    <Pressable style={styles.backdrop} onPress={onClose} />
    <View style={styles.sheet}>
      <View style={styles.handle} />
      <View style={styles.header}><Text style={styles.title}>Filters</Text><Pressable onPress={onClose}><Text style={styles.done}>Done</Text></Pressable></View>
      <Text style={styles.label}>Distance</Text>
      <View style={styles.options}>{distances.map((distance) => <Pressable key={distance} onPress={() => onChange({ ...values, distance })} style={[styles.option, values.distance === distance && styles.selected]}><Text style={[styles.optionText, values.distance === distance && styles.selectedText]}>Within {distance} km</Text></Pressable>)}</View>
      <Text style={styles.label}>Price range</Text>
      <View style={styles.options}>{prices.map((price) => { const label = price ?? 'Any'; return <Pressable key={label} onPress={() => onChange({ ...values, price })} style={[styles.option, values.price === price && styles.selected]}><Text style={[styles.optionText, values.price === price && styles.selectedText]}>{label}</Text></Pressable>; })}</View>
      <Pressable onPress={() => onChange({ distance: 20, price: undefined })} style={styles.reset}><Text style={styles.resetText}>Reset filters</Text></Pressable>
    </View>
  </Modal>;
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: '#16251B66', bottom: 0, left: 0, position: 'absolute', right: 0, top: 0 },
  sheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, bottom: 0, padding: 20, paddingBottom: 38, position: 'absolute', width: '100%' },
  handle: { alignSelf: 'center', backgroundColor: '#D6DED8', borderRadius: 4, height: 5, marginBottom: 17, width: 42 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
  title: { color: '#1E2B23', fontSize: 21, fontWeight: '800' }, done: { color: '#177C50', fontSize: 15, fontWeight: '800' },
  label: { color: '#526057', fontSize: 13, fontWeight: '800', marginBottom: 10, textTransform: 'uppercase' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 25 },
  option: { backgroundColor: '#F4F7F4', borderColor: '#E1E8E2', borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10 },
  selected: { backgroundColor: '#177C50', borderColor: '#177C50' }, optionText: { color: '#56645B', fontSize: 13, fontWeight: '700' }, selectedText: { color: '#FFFFFF' },
  reset: { alignItems: 'center', borderColor: '#D8E5DB', borderRadius: 13, borderWidth: 1, paddingVertical: 13 }, resetText: { color: '#177C50', fontWeight: '800' },
});
