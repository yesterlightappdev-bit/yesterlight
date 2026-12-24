import { useRef, type ReactNode } from 'react';
import { Animated, Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { NATIVE } from '../lib/feel';

type Props = {
  onPress: () => void;
  children: ReactNode;
  label?: string;
  selected?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const Press = Animated.createAnimatedComponent(Pressable);

/** Gives a little under the finger and springs back. */
export function Button({ onPress, children, label, selected, disabled, style }: Props) {
  const down = useRef(new Animated.Value(0)).current;
  const to = (value: number) => Animated.spring(down, { toValue: value, speed: 40, bounciness: value ? 0 : 8, useNativeDriver: NATIVE }).start();
  return (
    <Press
      onPress={onPress}
      onPressIn={() => to(1)}
      onPressOut={() => to(0)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      style={[
        { minHeight: 48 },
        style,
        {
          opacity: down.interpolate({ inputRange: [0, 1], outputRange: [1, 0.8] }),
          transform: [{ scale: down.interpolate({ inputRange: [0, 1], outputRange: [1, 0.965] }) }],
        },
      ]}>
      {children}
    </Press>
  );
}
