import Svg, { Path } from 'react-native-svg';

const PATHS = {
  down: 'M5 9l7 7 7-7',
  up: 'M5 15l7-7 7 7',
  next: 'M9 5l7 7-7 7',
  share: 'M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12.5v7h14v-7',
  heart: 'M12 20.3C5.2 15.6 3 12.3 3 8.9 3 6.2 5.1 4.2 7.6 4.2c1.8 0 3.4 1 4.4 2.6 1-1.6 2.6-2.6 4.4-2.6 2.5 0 4.6 2 4.6 4.7 0 3.4-2.2 6.7-9 11.4z',
};

export function Icon({ name, color, size = 22, filled }: { name: keyof typeof PATHS; color: string; size?: number; filled?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d={PATHS[name]} fill={filled ? color : 'none'} stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
