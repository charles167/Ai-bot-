import { View, type ViewProps } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
};

export function ThemedView({ style, lightColor, darkColor, ...otherProps }: ThemedViewProps) {
  const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'background');
  // Filter out falsy/invalid style values
  const styleArray = [ { backgroundColor }, ...(Array.isArray(style) ? style : [style]) ].filter(Boolean);
  return <View style={styleArray} {...otherProps} />;
}
