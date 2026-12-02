import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { styles } from './styles/App.styles';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Vorrato</Text>
      <Text>What's at home</Text>
      <StatusBar style="auto" />
    </View>
  );
}
