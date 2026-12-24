import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { INK } from '../lib/theme';
import { Button } from './Button';

export function Back({ label, onPress, color, style }: { label: string; onPress: () => void; color: string; style?: StyleProp<ViewStyle> }) {
  return (
    <Button onPress={onPress} label={label} style={[{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: color }, style]}>
      <Svg width={22} height={22} viewBox="0 0 24 24"><Path d="M15 5l-7 7 7 7" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
    </Button>
  );
}
