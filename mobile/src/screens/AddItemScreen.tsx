import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DEFAULT_QUANTITY, DEFAULT_UNIT, UNITS } from '../constants/units';
import { addItem } from '../services/database';
import { styles } from '../styles/AddItemScreen.styles';
import type { AddItemScreenProps, Unit } from '../types/inventory';
import { parseQuantity } from '../utils/quantity';

export default function AddItemScreen({ onClose, onSaved }: AddItemScreenProps) {
  const db = useSQLiteContext();
  const [name, setName] = useState('');
  const [quantityText, setQuantityText] = useState(DEFAULT_QUANTITY);
  const [unit, setUnit] = useState<Unit>(DEFAULT_UNIT);
  const [category, setCategory] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Blocks a second tap while saving, which would add the quantity twice.
  const [saving, setSaving] = useState(false);

  async function save() {
    const quantity = parseQuantity(quantityText);
    if (!name.trim()) return setErrorMessage('Enter a name.');
    if (quantity === null) return setErrorMessage('Enter a quantity above zero, for example 1,5.');

    setErrorMessage(null);
    setSaving(true);
    try {
      await addItem(db, { name, quantity, unit, category });
      onSaved();
    } catch (error) {
      console.warn(error);
      setErrorMessage('The item could not be saved. Try again.');
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      {/* "handled" lets buttons react while the keyboard is open. */}
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Add an item</Text>

        <Text>Name</Text>
        <TextInput style={styles.input} accessibilityLabel="Name" value={name} onChangeText={setName} />

        <Text>Quantity</Text>
        <TextInput
          style={styles.input}
          accessibilityLabel="Quantity"
          value={quantityText}
          onChangeText={setQuantityText}
          keyboardType="decimal-pad"
          selectTextOnFocus
        />

        <View style={styles.units}>
          {UNITS.map((option) => (
            <Pressable
              key={option}
              style={[styles.unit, option === unit && styles.unitSelected]}
              accessibilityRole="radio"
              accessibilityState={{ checked: option === unit }}
              onPress={() => setUnit(option)}
            >
              <Text style={option === unit && styles.unitSelectedText}>{option}</Text>
            </Pressable>
          ))}
        </View>

        <Text>Category (optional)</Text>
        <TextInput
          style={styles.input}
          accessibilityLabel="Category"
          value={category}
          onChangeText={setCategory}
        />

        {errorMessage && <Text style={styles.error}>{errorMessage}</Text>}

        <Pressable style={styles.button} onPress={save} disabled={saving}>
          <Text style={styles.buttonText}>Save</Text>
        </Pressable>
        <Pressable style={styles.button} onPress={onClose}>
          <Text style={styles.buttonText}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
