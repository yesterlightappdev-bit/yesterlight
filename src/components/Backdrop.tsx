import { memo, useId, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop, SvgXml } from 'react-native-svg';
import { SCENES, sceneName, sceneSvg } from '../lib/scenes';
import type { HistoryEvent } from '../lib/schedule';

/** The picture behind an event, fading into the page colour from `fadeFrom` to `fadeTo` (0 to 1 down the screen). `lift` slides the picture up to clear the words. */
export const Backdrop = memo(function Backdrop({ event, fadeFrom, fadeTo, lift = 0 }: { event: HistoryEvent; fadeFrom: number; fadeTo: number; lift?: number }) {
  const name = sceneName(event);
  const uid = useId().replace(/\W/g, '');
  const xml = useMemo(() => sceneSvg(name, uid), [name, uid]);
  const { ground } = SCENES[name];
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: ground }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[StyleSheet.absoluteFill, { transform: [{ translateY: -lift }] }]}>
        <SvgXml xml={xml} width="100%" height="100%" />
      </View>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <LinearGradient id={`fade-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset={fadeFrom} stopColor={ground} stopOpacity={0} />
            <Stop offset={fadeTo} stopColor={ground} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#fade-${uid})`} />
      </Svg>
    </View>
  );
});
