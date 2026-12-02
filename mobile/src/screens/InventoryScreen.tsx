import { SectionList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from '../styles/InventoryScreen.styles';
import type { InventoryItem, InventoryScreenProps, InventorySection } from '../types/inventory';

function groupByCategory(items: InventoryItem[]): InventorySection[] {
  const categories = [...new Set(items.map((item) => item.category))].sort();
  return categories.map((category) => ({
    title: category,
    data: items.filter((item) => item.category === category),
  }));
}

export default function InventoryScreen({ items }: InventoryScreenProps) {
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>What's at home</Text>
      <SectionList
        sections={groupByCategory(items)}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionHeader}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.quantity}>
              {item.quantity} {item.unit}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
