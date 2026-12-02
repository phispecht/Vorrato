import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { SectionList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getItems } from '../services/database';
import { styles } from '../styles/InventoryScreen.styles';
import type { InventoryItem, InventorySection } from '../types/inventory';

function groupByCategory(items: InventoryItem[]): InventorySection[] {
  const categories = [...new Set(items.map((item) => item.category))].sort();
  return categories.map((category) => ({
    title: category,
    data: items.filter((item) => item.category === category),
  }));
}

export default function InventoryScreen() {
  const db = useSQLiteContext();
  const [items, setItems] = useState<InventoryItem[]>([]);

  useEffect(() => {
    // Set by the cleanup below, so a query that is no longer wanted is ignored.
    let outdated = false;

    getItems(db)
      .then((result) => {
        if (!outdated) setItems(result);
      })
      .catch((error) => {
        if (!outdated) console.error(error);
      });

    return () => {
      outdated = true;
    };
  }, [db]);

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
