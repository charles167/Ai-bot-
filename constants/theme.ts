/**
 * Modern 2025 Design System - Colors for light and dark mode
 * Contemporary color palette with improved contrast and accessibility
 */

import { Platform } from 'react-native';

// Modern gradient colors
const primaryLight = '#6366F1'; // Indigo
const primaryDark = '#818CF8';
const accentLight = '#10B981'; // Emerald
const accentDark = '#34D399';
const dangerLight = '#EF4444'; // Red
const warningLight = '#F59E0B'; // Amber

export const Colors = {
  light: {
    text: '#0F172A',
    textSecondary: '#64748B',
    background: '#F8FAFC',
    surface: '#FFFFFF',
    tint: primaryLight,
    icon: '#64748B',
    tabIconDefault: '#94A3B8',
    tabIconSelected: primaryLight,
    border: '#E2E8F0',
    success: accentLight,
    danger: dangerLight,
    warning: warningLight,
    shadow: 'rgba(15, 23, 42, 0.1)',
  },
  dark: {
    text: '#F1F5F9',
    textSecondary: '#CBD5E1',
    background: '#0F172A',
    surface: '#1E293B',
    tint: primaryDark,
    icon: '#CBD5E1',
    tabIconDefault: '#64748B',
    tabIconSelected: primaryDark,
    border: '#334155',
    success: accentDark,
    danger: dangerLight,
    warning: warningLight,
    shadow: 'rgba(0, 0, 0, 0.3)',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
