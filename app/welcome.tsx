import { Link } from 'expo-router';
import { Dimensions, StyleSheet, TouchableOpacity, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function WelcomeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header Section with Icon */}
      <View style={styles.headerSection}>
        <View style={[styles.iconContainer, { 
          backgroundColor: colorScheme === 'dark' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(99, 102, 241, 0.1)',
          borderWidth: 2,
          borderColor: colors.tint,
        }]}>
          <IconSymbol 
            size={80} 
            name="sparkles" 
            color={colors.tint} 
          />
        </View>
        <ThemedText type="title" style={[styles.title, { color: colors.text }]}>
          Welcome to MyApp
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
          Your intelligent AI companion for conversations, creativity, and productivity
        </ThemedText>
      </View>

      {/* Features Section */}
      <View style={styles.featuresSection}>
        <View style={[styles.featureCard, { 
          backgroundColor: colorScheme === 'dark' ? colors.surface : '#f8fafc',
          borderColor: colors.border,
        }]}>
          <View style={[styles.featureIconWrapper, { backgroundColor: colors.tint + '15' }]}>
            <IconSymbol size={32} name="bubble.left.and.bubble.right.fill" color={colors.tint} />
          </View>
          <ThemedText type="subtitle" style={[styles.featureTitle, { color: colors.text }]}>AI Chat</ThemedText>
          <ThemedText style={[styles.featureDescription, { color: colors.textSecondary }]}>
            Engage in intelligent conversations with advanced AI
          </ThemedText>
        </View>
        
        <View style={[styles.featureCard, { 
          backgroundColor: colorScheme === 'dark' ? colors.surface : '#f8fafc',
          borderColor: colors.border,
        }]}>
          <View style={[styles.featureIconWrapper, { backgroundColor: colors.tint + '15' }]}>
            <IconSymbol size={32} name="photo.on.rectangle" color={colors.tint} />
          </View>
          <ThemedText type="subtitle" style={[styles.featureTitle, { color: colors.text }]}>Image Analysis</ThemedText>
          <ThemedText style={[styles.featureDescription, { color: colors.textSecondary }]}>
            Upload and analyze images with AI vision
          </ThemedText>
        </View>
        
        <View style={[styles.featureCard, styles.lastFeatureCard, { 
          backgroundColor: colorScheme === 'dark' ? colors.surface : '#f8fafc',
          borderColor: colors.border,
        }]}>
          <View style={[styles.featureIconWrapper, { backgroundColor: colors.tint + '15' }]}>
            <IconSymbol size={32} name="mic.fill" color={colors.tint} />
          </View>
          <ThemedText type="subtitle" style={[styles.featureTitle, { color: colors.text }]}>Voice Notes</ThemedText>
          <ThemedText style={[styles.featureDescription, { color: colors.textSecondary }]}>
            Record voice messages for natural interaction
          </ThemedText>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionSection}>
        <Link href="/chat" asChild>
          <TouchableOpacity style={[styles.primaryButton, { backgroundColor: colors.tint }]}>
            <View style={styles.buttonContent}>
              <IconSymbol size={20} name="arrow.right" color="#fff" style={{ marginRight: 8 }} />
              <ThemedText style={styles.primaryButtonText}>Start Chatting</ThemedText>
            </View>
          </TouchableOpacity>
        </Link>
        
        <Link href="/(tabs)" asChild>
          <TouchableOpacity style={[styles.secondaryButton, { 
            borderColor: colors.tint,
            backgroundColor: colorScheme === 'dark' ? colors.surface : '#ffffff',
          }]}>
            <ThemedText style={[styles.secondaryButtonText, { color: colors.tint }]}>
              Explore Features
            </ThemedText>
          </TouchableOpacity>
        </Link>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    elevation: 8,
  },
  title: {
    marginBottom: 16,
    textAlign: 'center',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 24,
    paddingHorizontal: 20,
    fontWeight: '500',
  },
  featuresSection: {
    flex: 1,
    justifyContent: 'center',
  },
  featureCard: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    elevation: 2,
  },
  featureIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureTitle: {
    marginBottom: 8,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  featureDescription: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '500',
  },
  lastFeatureCard: {
    marginBottom: 0,
  },
  actionSection: {
    marginTop: 20,
  },
  primaryButton: {
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    marginBottom: 12,
    elevation: 6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  secondaryButton: {
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderWidth: 2,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
});
