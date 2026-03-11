import { useAudioRecorder, useAudioPlayer } from 'expo-audio';
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import React, { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Animated, FlatList, Image, KeyboardAvoidingView, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ThemedTextInput } from '../components/themed-text-input';
import { IconSymbol } from '../components/ui/icon-symbol';
import { Colors } from '../constants/theme';
import { useColorScheme } from '../hooks/use-color-scheme';

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'bot';
};

export default function Chat() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const [recording, setRecording] = useState<boolean>(false);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [audioResponse, setAudioResponse] = useState<string | null>(null);

  // Audio recorder and player
  const audioRecorder = useAudioRecorder({
    extension: '.m4a',
    sampleRate: 44100,
    numberOfChannels: 1,
    bitRate: 128000,
    android: {
      extension: '.m4a',
      outputFormat: 'mpeg4',
      audioEncoder: 'aac',
    },
    ios: {
      extension: '.m4a',
      audioQuality: 0x00, // minimum quality
      outputFormat: 'kAudioFormatMPEG4AAC',
    },
    web: {
      mimeType: 'audio/webm',
      bitsPerSecond: 128000,
    },
  });
  const audioPlayer = useAudioPlayer();

  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Pulse animation for recording indicator
  React.useEffect(() => {
    if (recording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.3,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [recording]);

  // Fade in animation for new messages
  React.useEffect(() => {
    if (messages.length > 0) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [messages.length]);

  const sendMessage = async () => {
    if (!input.trim() && !imageUrl) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      text: input || (imageUrl ? '[Image attached]' : ''),
      sender: 'user',
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const token = process.env.EXPO_PUBLIC_GITHUB_TOKEN;
      const endpoint = 'https://models.github.ai/inference';
      const model = 'openai/gpt-4.1';

      // Build content array for user message
      const userContent: any[] = [];
      if (input.trim()) {
        userContent.push({ type: 'text', text: input });
      }
      if (imageUrl) {
        userContent.push({ type: 'image_url', image_url: { url: imageUrl } });
      }

      const body: any = {
        messages: [
          { role: 'system', content: '' },
          { role: 'user', content: userContent },
        ],
        temperature: 1,
        top_p: 1,
        model: model,
      };

      const response = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        throw new Error('API error');
      }
      const data = await response.json();
      const botText = data.choices?.[0]?.message?.content || 'No reply';
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: botText,
        sender: 'bot',
      };
      setMessages((prev) => [...prev, botMsg]);      // Generate audio response if user sent audio
      if (recording || input.includes('transcribed:')) {
        const audioUri = await generateAudioResponse(botText);
        if (audioUri) {
          setAudioResponse(audioUri);
        }
      }
    } catch (err: any) {
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, there was an error getting a reply.',
        sender: 'bot',
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setLoading(false);
      setImageUrl(null);

    }
  };

  const pickImage = async () => {
    // No permissions request is necessary for launching the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
      base64: true,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      const base64 = asset.base64;
      if (base64) {
        setImageUrl(`data:image/jpeg;base64,${base64}`);
      }
    }
  };

  const startRecording = async () => {
    try {
      await audioRecorder.record();
      setRecording(true);
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  };

  const transcribeAudio = async (audioUri: string): Promise<string> => {
    try {
      const token = process.env.EXPO_PUBLIC_GITHUB_TOKEN;
      const endpoint = 'https://models.github.ai/inference';
      const model = 'openai/whisper-large-v3';      // Read audio file as base64
      const audioBase64 = await FileSystem.readAsStringAsync(audioUri, {
        encoding: 'base64',
      });

      const response = await fetch(`${endpoint}/audio/transcriptions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          file: `data:audio/m4a;base64,${audioBase64}`,
          model: model,
        }),
      });

      if (!response.ok) {
        throw new Error('Transcription API error');
      }

      const data = await response.json();
      return data.text || 'Transcription failed';
    } catch (err) {
      console.error('Transcription error:', err);
      return 'Transcription failed';
    }
  };  const generateAudioResponse = async (text: string): Promise<string | null> => {
    try {
      const token = process.env.EXPO_PUBLIC_GITHUB_TOKEN;
      const endpoint = 'https://models.github.ai/inference';
      const model = 'openai/tts-1';

      const response = await fetch(`${endpoint}/v1/audio/speech`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          input: text,
          model: model,
          voice: 'alloy',
          response_format: 'mp3',
        }),
      });

      if (!response.ok) {
        throw new Error(`TTS API error: ${response.status} ${response.statusText}`);
      }

      // Get the audio data as array buffer
      const audioArrayBuffer = await response.arrayBuffer();
      
      // Convert to base64 for React Native file system
      const audioBase64 = btoa(String.fromCharCode(...new Uint8Array(audioArrayBuffer)));
      
      // Generate unique URI for audio file
      const audioUri = `data:audio/mp3;base64,${audioBase64}`;
      
      return audioUri;
    } catch (err) {
      console.error('TTS error:', err);
      return null;
    }
  };  const stopRecording = async () => {
    if (!recording) return;
    try {
      await audioRecorder.stop();
      setRecording(false);
      const uri = audioRecorder.uri;
      if (uri) {
        setRecordingUri(uri);
        const transcribedText = await transcribeAudio(uri);
        // Set the transcribed text directly in the input field instead of as a separate voice note
        setInput(prev => prev ? `${prev} ${transcribedText}` : transcribedText);
      }
    } catch (err) {
      console.error('Failed to stop recording', err);
    }
  };

  const flatListRef = useRef<FlatList>(null);

  React.useEffect(() => {
    if (messages.length > 0) {
      flatListRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      <View style={styles.container}>
        {/* Enhanced Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.headerIcon}>
              <IconSymbol name="sparkles" size={24} color="#ffffff" />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.title}>AI Assistant</Text>
              <Text style={styles.subtitle}>Always here to help</Text>
            </View>
          </View>
          {loading && (
            <View style={styles.loadingIndicator}>
              <Animated.View style={[styles.typingDot, { opacity: fadeAnim }]} />
              <Animated.View style={[styles.typingDot, { opacity: fadeAnim }]} />
              <Animated.View style={[styles.typingDot, { opacity: fadeAnim }]} />
            </View>
          )}
        </View>
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Animated.View style={[{ opacity: fadeAnim }]}>
              <View style={[styles.messageWrapper, item.sender === 'user' ? styles.userMsgWrapper : styles.botMsgWrapper]}>
                {item.sender === 'bot' && (
                  <View style={styles.botAvatar}>
                    <IconSymbol name="sparkles" size={16} color="#ffffff" />
                  </View>
                )}
                <View style={[styles.message, item.sender === 'user' ? styles.userMsg : styles.botMsg]}>
                  {item.sender === 'bot' ? (
                    <ReactMarkdown
                      components={{
                        p: ({ children }) => <Text style={styles.msgText}>{children}</Text>,
                        strong: ({ children }) => <Text style={[styles.msgText, { fontWeight: 'bold' }]}>{children}</Text>,
                        em: ({ children }) => <Text style={[styles.msgText, { fontStyle: 'italic' }]}>{children}</Text>,
                        ul: ({ children }) => <View style={styles.list}><Text style={styles.msgText}>{children}</Text></View>,
                        ol: ({ children }) => <View style={styles.list}><Text style={styles.msgText}>{children}</Text></View>,
                        li: ({ children }) => <Text style={styles.msgText}>{'\u2022 '}{children}</Text>,
                        h1: ({ children }) => <Text style={[styles.msgText, { fontSize: 22, fontWeight: 'bold' }]}>{children}</Text>,
                        h2: ({ children }) => <Text style={[styles.msgText, { fontSize: 20, fontWeight: 'bold' }]}>{children}</Text>,
                        h3: ({ children }) => <Text style={[styles.msgText, { fontSize: 18, fontWeight: 'bold' }]}>{children}</Text>,
                        h4: ({ children }) => <Text style={[styles.msgText, { fontSize: 16, fontWeight: 'bold' }]}>{children}</Text>,
                        h5: ({ children }) => <Text style={[styles.msgText, { fontSize: 14, fontWeight: 'bold' }]}>{children}</Text>,
                        h6: ({ children }) => <Text style={[styles.msgText, { fontSize: 12, fontWeight: 'bold' }]}>{children}</Text>,
                        hr: () => <View style={{ height: 1, backgroundColor: '#ccc', marginVertical: 8 }} />,
                        code: ({ children }) => <Text style={[styles.msgText, styles.code]}>{children}</Text>,
                        pre: ({ children }) => <View style={styles.codeBlock}><Text style={[styles.msgText, styles.code]}>{children}</Text></View>,
                        blockquote: ({ children }) => <View style={styles.blockquote}><Text style={[styles.msgText, { fontStyle: 'italic' }]}>{children}</Text></View>,
                        a: ({ children, href }) => <Text style={[styles.msgText, { color: '#6366F1' }]}>{children}</Text>,
                        img: ({ src, alt }) => <Text style={styles.msgText}>[Image: {alt || 'image'}]</Text>,
                        table: ({ children }) => <View style={styles.table}><Text style={styles.msgText}>{children}</Text></View>,
                        thead: ({ children }) => <Text style={[styles.msgText, { fontWeight: 'bold' }]}>{children}</Text>,
                        tbody: ({ children }) => <Text style={styles.msgText}>{children}</Text>,
                        tr: ({ children }) => <Text style={styles.msgText}>{children}</Text>,
                        td: ({ children }) => <Text style={styles.msgText}>{children} </Text>,
                        th: ({ children }) => <Text style={[styles.msgText, { fontWeight: 'bold' }]}>{children} </Text>,
                      }}
                    >
                      {item.text}
                    </ReactMarkdown>
                  ) : (
                    <Text style={[styles.msgText, styles.userMsgText]}>{item.text}</Text>
                  )}
                </View>
                {item.sender === 'user' && (
                  <View style={styles.userAvatar}>
                    <IconSymbol name="person.fill" size={16} color="#ffffff" />
                  </View>
                )}
              </View>
            </Animated.View>
          )}
          contentContainerStyle={styles.messagesList}
          ListEmptyComponent={() => (
            <View style={styles.emptyState}>
              <IconSymbol name="bubble.left.and.bubble.right" size={64} color="#cbd5e1" />
              <Text style={styles.emptyStateTitle}>Start a Conversation</Text>
              <Text style={styles.emptyStateText}>Ask me anything! I'm here to help you with questions, tasks, and creative ideas.</Text>
            </View>
          )}
        />
        <View style={styles.inputContainer}>
          {imageUrl && (
            <View style={styles.imagePreviewContainer}>
              <Image source={{ uri: imageUrl }} style={styles.imagePreview} />
              <TouchableOpacity style={styles.clearImageButton} onPress={() => setImageUrl(null)}>
                <IconSymbol name="xmark.circle.fill" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          )}
          {recording && (
            <View style={styles.recordingIndicator}>
              <Animated.View style={[styles.recordingDot, { transform: [{ scale: pulseAnim }] }]} />
              <Text style={styles.recordingText}>Recording...</Text>
            </View>
          )}
          <View style={styles.inputRow}>
            <View style={styles.inputWrapper}>
              <ThemedTextInput
                style={styles.input}
                value={input}
                onChangeText={setInput}
                placeholder="Type a message..."
                placeholderTextColor="#94a3b8"
                editable={!loading}
                onSubmitEditing={sendMessage}
                returnKeyType="send"
                multiline
              />
            </View>
            <View style={styles.actionButtons}>
              <TouchableOpacity 
                style={[styles.iconButton, imageUrl && styles.iconButtonActive]} 
                onPress={pickImage}
                disabled={loading}
              >
                <IconSymbol name="photo" size={22} color={imageUrl ? "#ffffff" : "#6366F1"} />
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.iconButton, recording && styles.recordingButton]} 
                onPress={recording ? stopRecording : startRecording}
                disabled={loading}
              >
                <IconSymbol name={recording ? "stop.fill" : "mic.fill"} size={22} color={recording ? "#ffffff" : "#6366F1"} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.sendButton, (loading || (!input.trim() && !imageUrl)) && styles.sendButtonDisabled]}
                onPress={sendMessage}
                disabled={loading || (!input.trim() && !imageUrl)}
              >
                {loading ? (
                  <View style={styles.loadingDots}>
                    <View style={styles.loadingDot} />
                    <View style={styles.loadingDot} />
                    <View style={styles.loadingDot} />
                  </View>
                ) : (
                  <IconSymbol name="arrow.up" size={20} color="#ffffff" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
        {audioResponse && (
          <View style={styles.audioResponseContainer}>
            <View style={styles.audioResponseContent}>
              <IconSymbol name="speaker.wave.2" size={20} color="#6366F1" />
              <Text style={styles.audioResponseText}>AI Audio Response Ready</Text>
            </View>
            <View style={styles.audioButtonsRow}>
              <TouchableOpacity style={styles.audioButton} onPress={async () => {
                try {
                  if (audioResponse) {
                    audioPlayer.replace({ uri: audioResponse });
                    audioPlayer.play();
                  }
                } catch (err) {
                  console.error('Failed to play audio', err);
                }
              }}>
                <IconSymbol name="play.fill" size={18} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.audioCloseButton} onPress={() => setAudioResponse(null)}>
                <IconSymbol name="xmark" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  header: {
    backgroundColor: '#ffffff',
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    zIndex: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  headerText: {
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 2,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
  },
  loadingIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#6366F1',
    marginHorizontal: 3,
  },
  messagesList: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 32,
  },
  messageWrapper: {
    flexDirection: 'row',
    marginVertical: 8,
    alignItems: 'flex-end',
  },
  userMsgWrapper: {
    justifyContent: 'flex-end',
  },
  botMsgWrapper: {
    justifyContent: 'flex-start',
  },
  botAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  message: {
    padding: 14,
    borderRadius: 18,
    maxWidth: '75%',
  },
  code: {
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    backgroundColor: '#f1f5f9',
    borderRadius: 6,
    padding: 4,
    fontSize: 13,
  },
  userMsg: {
    backgroundColor: '#6366F1',
    borderBottomRightRadius: 6,
  },
  botMsg: {
    backgroundColor: '#ffffff',
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  msgText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#0f172a',
  },
  userMsgText: {
    color: '#ffffff',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyStateTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1e293b',
    marginTop: 20,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 15,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 22,
  },
  inputContainer: {
    backgroundColor: '#ffffff',
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 20,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    paddingHorizontal: 18,
    paddingVertical: 2,
  },
  input: {
    fontSize: 15,
    color: '#0f172a',
    maxHeight: 100,
    paddingVertical: 10,
    backgroundColor: 'transparent',
  },
  actionButtons: {
    flexDirection: 'row',
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginLeft: 8,
  },
  iconButtonActive: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  recordingButton: {
    backgroundColor: '#ef4444',
    borderColor: '#ef4444',
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  sendButtonDisabled: {
    backgroundColor: '#cbd5e1',
  },
  sendBtn: {
    minWidth: 56,
    borderRadius: 10,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 10,
    backgroundColor: '#fef2f2',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ef4444',
    marginRight: 10,
  },
  recordingText: {
    fontSize: 14,
    color: '#dc2626',
    fontWeight: '600',
  },
  imagePreviewContainer: {
    marginBottom: 12,
    alignItems: 'center',
    position: 'relative',
  },
  imagePreview: {
    width: 120,
    height: 120,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  clearImageButton: {
    position: 'absolute',
    top: -8,
    right: '35%',
    backgroundColor: '#ef4444',
    borderRadius: 20,
    padding: 4,
  },
  loadingDots: {
    flexDirection: 'row',
  },
  loadingDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#ffffff',
    marginHorizontal: 2,
  },
  codeBlock: {
    backgroundColor: '#1e293b',
    borderRadius: 10,
    padding: 14,
    marginVertical: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#6366F1',
  },
  blockquote: {
    borderLeftWidth: 4,
    borderLeftColor: '#6366F1',
    paddingLeft: 14,
    marginVertical: 8,
    backgroundColor: '#f8fafc',
    paddingVertical: 10,
    paddingRight: 14,
    borderRadius: 10,
  },
  list: {
    marginVertical: 6,
    paddingLeft: 8,
  },
  table: {
    marginVertical: 8,
  },
  audioResponseContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: '#6366F1',
  },
  audioResponseContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  audioResponseText: {
    fontSize: 14,
    color: '#0f172a',
    fontWeight: '600',
    marginLeft: 12,
  },
  audioButtonsRow: {
    flexDirection: 'row',
  },
  audioButton: {
    backgroundColor: '#6366F1',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioCloseButton: {
    backgroundColor: '#ef4444',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
});
