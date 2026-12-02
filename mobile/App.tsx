import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import InventoryScreen from './src/screens/InventoryScreen';
import { setUpDatabase } from './src/services/database';

export default function App() {
  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName="vorrato.db" onInit={setUpDatabase}>
        <InventoryScreen />
      </SQLiteProvider>
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
