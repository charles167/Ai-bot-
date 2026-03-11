
import { ThemedView } from '@/components/themed-view';
import WelcomeScreen from '../welcome';

export default function HomeScreen() {
  return (
    <ThemedView style={{ flex: 1 }}>
      <WelcomeScreen />
    </ThemedView>
  );
}

