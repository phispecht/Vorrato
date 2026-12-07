import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Modal, Pressable, SectionList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getItems } from '../services/database';
import { styles } from '../styles/InventoryScreen.styles';
import type { InventoryItem } from '../types/inventory';
import { groupByCategory } from '../utils/groupByCategory';
import AddItemScreen from './AddItemScreen';
import PhotoScreen from './PhotoScreen';

export default function InventoryScreen() {
  const db = useSQLiteContext();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  // Increased after saving, so the effect below loads the items again.
  const [savedCount, setSavedCount] = useState(0);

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
  }, [db, savedCount]);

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
      <View style={styles.actions}>
        <Pressable style={styles.addButton} onPress={() => setPhotoOpen(true)}>
          <Text style={styles.addButtonText}>Add groceries</Text>
        </Pressable>
        <Pressable style={styles.addButton} onPress={() => setAddOpen(true)}>
          <Text style={styles.addButtonText}>Add manually</Text>
        </Pressable>
      </View>
      {/* onRequestClose is the Android back button. Closing discards the photo. */}
      <Modal visible={photoOpen} animationType="slide" onRequestClose={() => setPhotoOpen(false)}>
        <PhotoScreen onClose={() => setPhotoOpen(false)} />
      </Modal>
      <Modal visible={addOpen} animationType="slide" onRequestClose={() => setAddOpen(false)}>
        <AddItemScreen
          onClose={() => setAddOpen(false)}
          onSaved={() => {
            setAddOpen(false);
            setSavedCount((count) => count + 1);
          }}
        />
      </Modal>
    </SafeAreaView>
  );
}
