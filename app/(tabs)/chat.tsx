import { ThemedView } from '@/components/themed-view';
import Chat from '../chat';

export default function ChatTabScreen() {
  return (
    <ThemedView style={{ flex: 1 }}>
      <Chat />
    </ThemedView>
  );
}
