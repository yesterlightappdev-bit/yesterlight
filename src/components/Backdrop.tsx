import { memo, useId, useMemo } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop, SvgXml } from 'react-native-svg';
import { lookFor, pictureFor } from '../lib/look';
import { sceneName, sceneSvg, type SceneName } from '../lib/scenes';
import type { HistoryEvent } from '../lib/schedule';

/** The picture behind an event, fading into the page colour from `fadeFrom` to `fadeTo` (0 to 1 down the screen). `lift` slides the picture up to clear the words. */
export const Backdrop = memo(function Backdrop({ event, fadeFrom, fadeTo, lift = 0 }: { event: HistoryEvent; fadeFrom: number; fadeTo: number; lift?: number }) {
  const uid = useId().replace(/\W/g, '');
  const picture = pictureFor(event);
  const { ground } = lookFor(event);
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: ground }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[StyleSheet.absoluteFill, { transform: [{ translateY: -lift }] }]}>
        {picture ? <Image source={picture.image} style={styles.picture} resizeMode="cover" /> : <Drawing name={sceneName(event)} uid={uid} />}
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

function Drawing({ name, uid }: { name: SceneName; uid: string }) {
  const xml = useMemo(() => sceneSvg(name, uid), [name, uid]);
  return <SvgXml xml={xml} width="100%" height="100%" />;
}

const styles = StyleSheet.create({
  picture: { width: '100%', height: '100%' },
});
