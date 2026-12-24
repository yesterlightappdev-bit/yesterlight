import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Animations run on the phone's own drawing thread. The web version has no such thing. */
export const NATIVE = Platform.OS !== 'web';

const quietly = (run: () => Promise<void>) => {
  if (NATIVE) run().catch(() => {});
};
/** Tiny taps you can feel: a tick for moving along, a bump for something opening or being kept. */
export const tick = () => quietly(() => Haptics.selectionAsync());
export const bump = () => quietly(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));

/** True when the phone is set to reduce motion. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced, () => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => sub.remove();
  }, []);
  return reduced;
}

/** Room above the close button. On an iPhone these pages are sheets that already start below the clock. */
export function useSheetTop(): number {
  const { top } = useSafeAreaInsets();
  return Platform.OS === 'ios' ? 16 : top + 12;
}
