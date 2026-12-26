import { memo, useId, useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop, SvgXml } from 'react-native-svg';
import { sceneFor, sceneName, sceneSvg, type Pictured } from '../lib/scenes';

/** An event's picture, filling whatever it is put in. */
export const Drawing = memo(function Drawing({ event }: { event: Pictured }) {
  const name = sceneName(event);
  const uid = useId().replace(/\W/g, '');
  const xml = useMemo(() => sceneSvg(name, uid), [name, uid]);
  return (
    <View style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SvgXml xml={xml} width="100%" height="100%" />
    </View>
  );
});

/** The middle of an event's picture, cropped to a frame `width` wide. `from` is the first line shown, on the 844 the drawings are tall. */
export function Crop({ event, width, height, from = 165 }: { event: Pictured; width: number; height: number; from?: number }) {
  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: sceneFor(event).ground }}>
      <View style={{ position: 'absolute', left: 0, top: -(from / 390) * width, width, height: (844 / 390) * width }}>
        <Drawing event={event} />
      </View>
    </View>
  );
}

/** Fades from clear at the top to `color` at the bottom. `down` turns it over and keeps it light, for words above a picture. */
export function Fade({ color, style, down }: { color: string; style?: StyleProp<ViewStyle>; down?: boolean }) {
  const uid = useId().replace(/\W/g, '');
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0 }, style]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
            <Stop offset={0} stopColor={color} stopOpacity={down ? 0.62 : 0} />
            <Stop offset={0.5} stopColor={color} stopOpacity={down ? 0.42 : 0.5} />
            <Stop offset={1} stopColor={color} stopOpacity={down ? 0 : 1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${uid})`} />
      </Svg>
    </View>
  );
}
