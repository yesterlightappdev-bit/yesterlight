import { memo, useEffect, useId, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop, SvgXml } from 'react-native-svg';
import { layersOf, type Layer } from '../lib/layers';
import type { Motion } from '../lib/motion';
import { sceneFor, sceneName, type Pictured } from '../lib/scenes';

/** Where a layer lies when the 390 x 844 canvas covers a frame `k` times its size. `left` is the canvas's own edge. */
export function placed({ box: [x, y, w, h], stretch: s }: Layer, k: number, left: number) {
  return { position: 'absolute', left: left + (195 + (x - 195) * s) * k, top: y * k, width: w * s * k, height: h * k } as const;
}

/** Keeps gradient names apart when the same picture is on two screens at once. */
export const own = (svg: string, uid: string, wide: boolean) =>
  svg.replace('<svg ', wide ? '<svg preserveAspectRatio="none" ' : '<svg ').replace(/ id="([^"]+)"/g, ` id="$1${uid}"`).replace(/url\(#([^)]+)\)/g, `url(#$1${uid})`);

export const Sky = memo(function Sky({ colors: [top, bottom] }: { colors: [string, string] }) {
  const uid = useId().replace(/\W/g, '');
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={uid} x1="0" y1="0" x2="0" y2="1"><Stop offset={0} stopColor={top} /><Stop offset={1} stopColor={bottom} /></LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${uid})`} />
    </Svg>
  );
});

/**
 * An event's picture in layers, which shift as the phone tilts, near ones furthest. Stars twinkle, smoke rises, boats rock.
 * `calm` leaves out the bounce when it arrives, for days about a loss.
 */
export const Living = memo(function Living({ event, width, height, motion, active, calm }: { event: Pictured; width: number; height: number; motion: Motion; active: boolean; calm: boolean }) {
  const name = sceneName(event);
  const uid = useId().replace(/\W/g, '');
  const k = Math.max(width / 390, height / 844);
  const layers = useMemo(() => layersOf(name).map((layer, i) => ({ layer, xml: own(layer.svg, `${uid}${i}`, layer.wide) })), [name, uid]);
  const amount = useSharedValue(0); // how much of the movement this card takes
  const apart = useSharedValue(0); // the layers start apart and close up as the card arrives

  useEffect(() => {
    if (motion.still) return;
    amount.value = withTiming(active ? 1 : 0, { duration: 700 });
    if (calm) return;
    apart.value = active ? withSpring(0, { damping: 13, stiffness: 60 }) : withTiming(1, { duration: 700 }); // it may still be half in view
  }, [active, calm, motion.still, amount, apart]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Sky colors={sceneFor(event).sky} />
      {layers.map(({ layer, xml }, i) => <Part key={i} index={i} layer={layer} xml={xml} k={k} left={(width - 390 * k) / 2} motion={motion} amount={amount} apart={apart} />)}
    </View>
  );
});

function Part({ index, layer, xml, k, left, motion: { x, y, clock }, amount, apart }: { index: number; layer: Layer; xml: string; k: number; left: number; motion: Motion; amount: SharedValue<number>; apart: SharedValue<number> }) {
  const { depth, move } = layer;
  const phase = index * 1.7;
  const style = useAnimatedStyle(() => {
    const on = amount.value;
    let dx = x.value * depth * on;
    let dy = y.value * depth * 0.45 * on;
    let [turn, sx, sy, opacity] = [0, 1 + apart.value * (depth + 2) * 0.006, 1 + apart.value * (depth + 2) * 0.006, 1];
    if (move && on > 0) {
      const wave = (seconds: number, shift = 0) => Math.sin(((clock.value + phase) / seconds + shift) * Math.PI * 2);
      if (move === 'glow') {
        const w = (wave(5) + 1) / 2;
        sx = sy = 1 - w * 0.07 * on;
        opacity = 1 - w * 0.28 * on;
      } else if (move === 'twinkle') opacity = 1 - ((wave(3.6) + 1) / 2) * 0.4 * on;
      else if (move === 'drift') dx += wave(22) * 14 * on;
      else if (move === 'rise') {
        const w = ((wave(6) + 1) / 2) * on;
        dx += w * 7;
        dy -= w * 9;
        sx = sy = 1 + w * 0.07;
      } else if (move === 'wave') {
        dx += wave(7) * 9 * on;
        dy += wave(3.5) * 3 * on;
      } else if (move === 'flicker') {
        const w = (wave(1.3) * 0.7 + wave(0.83) * 0.3) * on;
        sx = 1 - w * 0.03;
        sy = 1 + w * 0.06;
      } else if (move === 'flash') opacity = 1 - Math.max(0, wave(3.4) - 0.8) * 3 * on; // a slow dimming, never a strobe
      else if (move === 'sway') turn = wave(4.6) * 2.4 * on;
      else if (move === 'rock') {
        turn = wave(6) * 1.6 * on;
        dy -= wave(6, 0.2) * 2.5 * on;
      } else if (move === 'float') {
        turn = wave(5.4) * 1.8 * on;
        dy += wave(5.4, 0.1) * 5.5 * on;
      }
    }
    return { opacity, transform: [{ translateX: dx * k }, { translateY: dy * k }, { rotate: `${turn}deg` }, { scaleX: sx }, { scaleY: sy }] };
  });
  const foot = move === 'flicker' || move === 'sway' || move === 'rock' || move === 'rise';
  return (
    <Animated.View style={[placed(layer, k, left), foot && { transformOrigin: '50% 100%' }, style]}>
      <SvgXml xml={xml} width="100%" height="100%" />
    </Animated.View>
  );
}
