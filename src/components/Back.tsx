import type { StyleProp, ViewStyle } from 'react-native';
import { INK } from '../lib/theme';
import { Button } from './Button';
import { Icon } from './Icon';

/** Every page comes up from the bottom, so the way out points down. */
export function Back({ label, onPress, color, style }: { label: string; onPress: () => void; color: string; style?: StyleProp<ViewStyle> }) {
  return (
    <Button onPress={onPress} label={label} style={[{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: color }, style]}>
      <Icon name="down" color={INK} />
    </Button>
  );
}
