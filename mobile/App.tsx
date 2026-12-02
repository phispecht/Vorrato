import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import InventoryScreen from './src/screens/InventoryScreen';
import { testItems } from './src/data/testItems';

export default function App() {
  return (
    <SafeAreaProvider>
      <InventoryScreen items={testItems} />
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
