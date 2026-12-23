import type { ReactNode } from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';

type Props = {
  onPress: () => void;
  children: ReactNode;
  label?: string;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ onPress, children, label, selected, style }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      style={({ pressed }) => [{ minHeight: 48 }, style, pressed && { opacity: 0.7 }]}>
      {children}
    </Pressable>
  );
}
