import { router } from 'expo-router';
import { memo, useId, useMemo, useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolateColor, scrollTo, useAnimatedReaction, useAnimatedRef, useAnimatedScrollHandler, useAnimatedStyle, useFrameCallback, useSharedValue, type SharedValue,
} from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import { chainAfter, pictureOf, type Chain, type Step } from '../lib/chains';
import { findEvent } from '../lib/events';
import { bump, NATIVE, tick } from '../lib/feel';
import { layersOf } from '../lib/layers';
import { useMotion, type Motion } from '../lib/motion';
import { sceneFor, sceneName } from '../lib/scenes';
import { FONT, INK, PAGE, SOFT } from '../lib/theme';
import { Back } from './Back';
import { Button } from './Button';
import { Fade } from './Drawing';
import { own, placed, Sky } from './Living';
import { openStory } from './Tile';

const ZOOM = 7; // how much smaller the next picture is while it waits in the middle of this one
const MID = 345; // the height of the subject in every drawing, where the next one opens
const OVER = 1.06; // a touch larger than the screen, which hides the edges while the phone tilts
// A phone draws a picture once, at the size it's laid out, and then only stretches it. So it's laid out at the size it has
// when you stop at it: any smaller and it looks soft there.
const RASTER = OVER;
const RIM = 21;
const LINE = 6;
const BEAD = 24;
const RAYS = Array.from({ length: 16 }, (_, i) => ({ angle: i * 137.5, z: (i * 0.618) % 1, thick: 1.5 + (i % 3) }));

type T = SharedValue<number>;

const clamp = (v: number, a: number, b: number) => {
  'worklet';
  return Math.min(b, Math.max(a, v));
};
const smooth = (v: number, a: number, b: number) => {
  'worklet';
  const k = clamp((v - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};

const toYear = (when: string) => {
  if (when === 'Today') return new Date().getFullYear();
  const n = Number(when.match(/\d+/)?.[0] ?? 0);
  return when.includes('BC') ? -n : n;
};

const look = (step: Step) => {
  const pictured = pictureOf(step);
  return { pictured, ...(pictured ? sceneFor(pictured) : { ground: PAGE.ground, chip: PAGE.chip, tint: PAGE.tint }) };
};

type Props = { chain: Chain; from?: string; width: number; height: number; top: number; inset: number; onClose: () => void };

/**
 * A trail as one long fall. It starts today, and each older step waits in the middle of the newer one until you drop
 * through it. A hidden page of steps scrolls on top, so a swipe, the button and VoiceOver all move the same thing.
 * Opened from an event, it starts there and rises to today instead.
 */
export function Fall({ chain, from, width, height, top, inset, onClose }: Props) {
  const steps = useMemo(() => [...chain.steps].reverse(), [chain]);
  const looks = useMemo(() => steps.map(look), [steps]);
  const years = useMemo(() => steps.map((step) => toYear(step.when)), [steps]);
  const last = steps.length - 1;
  const start = Math.max(0, from ? steps.findIndex((step) => step.event_id === from) : 0);

  const [at, setAt] = useState(start);
  const [nearby, setNearby] = useState(start); // the step whose neighbours are drawn
  const [led, setLed] = useState(false); // the button is moving us
  const [rising, setRising] = useState(start > 0);
  const motion = useMotion();
  const pages = useAnimatedRef<Animated.ScrollView>();
  const t = useSharedValue(start); // where we are: 0 is today, 1 the step before, and so on
  const speed = useSharedValue(0);
  const mode = useSharedValue<'free' | 'hold' | 'fly'>('free'); // free: the scroll view leads
  const drive = useSharedValue({ v: 0, goal: start, from: start, way: 1, was: start });
  const drift = useSharedValue(0);

  // Measures. The words sit between the picture and the button.
  const small = height < 700;
  const bar = inset + 14;
  const wordsHeight = small ? 240 : 296;
  const wordsTop = height - bar - 56 - 14 - wordsHeight;
  const yearHeight = small ? 50 : 68;
  const k = Math.max(width / 390, height / 844);
  const lift = clamp(510 * k - wordsTop, 0, Math.max(0, 190 * k - top - 38));
  const X = width / 2;
  const Y = MID * k - lift;

  const arrive = (i: number) => {
    setAt(i);
    if (i === 0) setRising(false);
    tick();
  };
  useAnimatedReaction(() => Math.round(t.value), (now, before) => {
    if (before !== null && now !== before) scheduleOnRN(arrive, now);
  });

  // Drawing the next picture takes a moment, so it waits until the fall slows down at a step.
  useAnimatedReaction(() => (Math.abs(t.value - Math.round(t.value)) < 0.12 ? Math.round(t.value) : -1), (now, before) => {
    if (now >= 0 && now !== before) scheduleOnRN(setNearby, now);
  });

  useAnimatedReaction(() => mode.value !== 'free', (now, before) => {
    if (before !== null && now !== before) scheduleOnRN(setLed, now);
  });

  useFrameCallback(({ timeSincePreviousFrame }) => {
    const dt = clamp((timeSincePreviousFrame ?? 16) / 1000, 0.001, 0.05);
    const me = { ...drive.value };
    if (mode.value !== 'free') {
      let pos = t.value;
      if (mode.value === 'hold') {
        // Slows down at every step, so there is a moment to see where you are.
        const want = 0.16 + 0.62 * smooth(Math.abs(pos - Math.round(pos)), 0, 0.25);
        me.v += (want * me.way - me.v) * Math.min(1, dt * 6);
        pos = clamp(pos + me.v * dt, 0, last);
        if (me.way > 0 ? pos >= last : pos <= 0) mode.value = 'free';
      } else {
        const gap = me.goal - pos;
        const most = 0.9 + Math.abs(me.goal - me.from) * 0.5;
        me.v += (clamp(gap * 4.2, -most, most) - me.v) * Math.min(1, dt * 7);
        pos = clamp(pos + me.v * dt, 0, last);
        if (Math.abs(gap) < 0.002 && Math.abs(me.v) < 0.03) {
          pos = me.goal;
          mode.value = 'free';
        }
      }
      t.value = pos;
      scrollTo(pages, 0, pos * height, false);
    }
    const v = (t.value - me.was) / dt;
    me.was = t.value;
    if (mode.value === 'free') me.v = 0;
    drive.value = me;
    speed.value += (clamp(v * 1.1, -1, 1) - speed.value) * 0.25;
    drift.value = (drift.value + speed.value * dt * 0.9 + 1) % 1;
  });

  const onScroll = useAnimatedScrollHandler({
    onBeginDrag: () => {
      mode.value = 'free';
    },
    onScroll: (e) => {
      if (mode.value === 'free') t.value = clamp(e.contentOffset.y / height, 0, last);
    },
  });

  const fly = (goal: number) => {
    const to = clamp(goal, 0, last);
    if (motion.still) return pages.current?.scrollTo({ y: to * height, animated: false });
    drive.value = { ...drive.value, goal: to, from: t.value };
    mode.value = 'fly';
  };
  const ended = !rising && at === last;
  const way = rising ? -1 : 1;
  const heldAt = useRef(0);
  const press = () => {
    heldAt.current = Date.now();
    bump();
    if (ended) return fly(0);
    if (motion.still) return fly(at + way);
    drive.value = { ...drive.value, way, v: 0 };
    mode.value = 'hold';
  };
  const release = () => {
    if (mode.value !== 'hold') return;
    const now = t.value;
    // A quick tap goes one step. Letting go carries on the way you were going, unless you had barely left.
    if (Date.now() - heldAt.current < 260) return fly(Math.round(now) + way);
    const along = way > 0 ? now - Math.floor(now) : Math.ceil(now) - now;
    fly(way > 0 === along > 0.18 ? Math.ceil(now) : Math.floor(now));
  };

  // Between two steps the pictures reach under the words, so the words get a shade of their own.
  const shade = useAnimatedStyle(() => ({ opacity: motion.still ? 0 : smooth(Math.abs(t.value - Math.round(t.value)), 0.02, 0.16) * 0.88 }));
  const ground = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(t.value, looks.map((_, i) => i), looks.map((l) => l.ground)) }));
  const event = steps[at].event_id ? findEvent(steps[at].event_id) : undefined;
  const say = ended ? 'Rush back to today' : motion.still ? (rising ? 'Next step' : 'Step before') : rising ? 'Hold to rise' : 'Hold to fall';

  return (
    <Animated.View style={[{ flex: 1, overflow: 'hidden' }, ground]}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={{ position: 'absolute', left: X, top: Y, width: 0, height: 0, transform: [{ scale: OVER }] }}>
          {steps.map((step, i) =>
            // Only the steps nearby are drawn.
            Math.abs(i - nearby) > 2 ? null : <Picture key={i} index={i} step={step} t={t} k={k} floor={(wordsTop - Y) / k + MID - 84} motion={motion} />,
          )}
          {motion.still ? null : RAYS.map((ray, i) => <Ray key={i} {...ray} far={Math.hypot(width, height) * 0.62} color={looks[at].tint} speed={speed} drift={drift} />)}
        </View>
      </View>

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, shade]}>
        <Fade color={PAGE.ground} style={{ top: wordsTop - 90, height: 131 }} />
        <View style={{ position: 'absolute', left: 0, right: 0, top: wordsTop + 40, bottom: 0, backgroundColor: PAGE.ground }} />
      </Animated.View>

      <Animated.ScrollView
        ref={pages}
        pagingEnabled={NATIVE || !led} // a browser would snap back while the button moves the page
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        scrollEventThrottle={16}
        contentOffset={{ x: 0, y: start * height }}
        onContentSizeChange={() => start > 0 && pages.current?.scrollTo({ y: at * height, animated: false })} // contentOffset alone isn't enough everywhere
        onScroll={onScroll}
        style={StyleSheet.absoluteFill}>
        {steps.map((step, i) => (
          <View key={i} style={{ height }}>
            <Words step={step} index={i} t={t} height={height} top={wordsTop + yearHeight} small={small} shown={i === at} />
          </View>
        ))}
      </Animated.ScrollView>

      <View pointerEvents="none" style={{ position: 'absolute', left: 24, right: 56, top: wordsTop }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Year steps={steps} years={years} t={t} color={looks[at].tint} size={small ? 42 : 54} height={yearHeight} />
        {steps.slice(0, -1).map((step, i) => (step.link ? <Link key={i} text={step.link} index={i} t={t} /> : null))}
      </View>

      <View pointerEvents="box-none" style={[styles.head, { top }]}>
        <Back label="Close" onPress={onClose} color={PAGE.chip} />
        <View style={styles.title}><Text style={styles.titleText} accessibilityRole="header" numberOfLines={2} maxFontSizeMultiplier={1.15}>{chain.title}</Text></View>
      </View>

      <View
        pointerEvents="none"
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={`${steps[at].when}. Step ${at + 1} of ${last + 1}, going back from today`}
        accessibilityActions={[{ name: 'increment', label: 'Further back' }, { name: 'decrement', label: 'Closer to today' }]}
        onAccessibilityAction={(e) => fly(at + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
        style={[styles.rail, { top: Math.max(top + 64, Y - (steps.length * BEAD) / 2) }]}>
        <View style={styles.thread} />
        {steps.map((_, i) => <View key={i} style={[styles.bead, i === 0 && { backgroundColor: PAGE.tint }]} />)}
        <Ember t={t} />
      </View>

      <View pointerEvents="box-none" style={[styles.bar, { bottom: bar }]}>
        <Pressable
          onPressIn={press}
          onPressOut={release}
          onPress={() => {
            // VoiceOver presses without a finger going down.
            if (Date.now() - heldAt.current > 1500 && mode.value === 'free') fly(ended ? 0 : at + way);
          }}
          onLongPress={() => {}} // so that a long hold doesn't count as a press
          accessibilityRole="button"
          accessibilityLabel={ended ? 'Back to today' : rising ? 'Rise one step towards today' : 'Fall one step further back'}
          style={({ pressed }) => [styles.hold, pressed && { transform: [{ scale: 0.97 }] }]}>
          <Text style={styles.holdText} numberOfLines={1} maxFontSizeMultiplier={1.2}>{say}</Text>
        </Pressable>
        {event ? (
          <Button onPress={() => openStory(event.id)} label="Read the story" style={[styles.side, { backgroundColor: looks[at].chip }]}><Text style={styles.sideText} maxFontSizeMultiplier={1.2}>Read story</Text></Button>
        ) : at === 0 || at === last ? (
          <Button onPress={() => router.replace({ pathname: '/chain/[id]', params: { id: chainAfter(chain).id } })} label={`Next trail: ${chainAfter(chain).title}`} style={[styles.side, { backgroundColor: looks[at].chip }]}><Text style={styles.sideText} maxFontSizeMultiplier={1.2}>Next trail</Text></Button>
        ) : null}
      </View>
    </Animated.View>
  );
}

/** One step's drawing. `u` is 0 while it waits, 1 when it fills the screen and 2 once you have fallen through it. */
const Picture = memo(function Picture({ index, step, t, k, floor, motion }: { index: number; step: Step; t: T; k: number; floor: number; motion: Motion }) {
  const uid = useId().replace(/\W/g, '');
  const { pictured, ground, tint } = look(step);
  const name = pictured ? sceneName(pictured) : undefined;
  const layers = useMemo(() => (name ? layersOf(name, true).map((layer, i) => ({ layer, xml: own(layer.svg, `${uid}${i}`, layer.wide) })) : []), [name, uid]);
  const q = k * RASTER;
  const { still } = motion;
  const box = { position: 'absolute', left: -195 * q, top: -MID * q, width: 390 * q, height: 900 * q } as const; // a bit longer than the drawing, so its lower edge is never on screen

  const whole = useAnimatedStyle(() => {
    const u = t.value - index + 1;
    if (still) return { opacity: clamp(u, 0, 1), transform: [{ rotate: '0deg' }, { scale: 1 / RASTER }] };
    const seen = u > 0.02 && u < 2;
    const turn = u < 1 ? (1 - u) * 0.22 : (1 - u) * 0.16;
    return { opacity: seen ? 1 : 0, transform: [{ rotate: `${turn}rad` }, { scale: seen ? (Math.pow(ZOOM, u - 1) * (u < 1 ? smooth(u, 0.02, 0.2) : 1)) / RASTER : 0.001 }] };
  });
  const door = useAnimatedStyle(() => ({ borderRadius: still ? 0 : (1 - Math.pow(clamp(t.value - index + 1, 0, 1), 6)) * 195 * q }));
  const ring = useAnimatedStyle(() => ({ borderRadius: (1 - Math.pow(clamp(t.value - index + 1, 0, 1), 6)) * 195 * q + RIM, opacity: still ? 0 : 1 - smooth(t.value - index + 1, 0.75, 1) }));
  const below = useAnimatedStyle(() => ({ opacity: still ? 1 : clamp((1.6 - (t.value - index + 1)) / 0.5, 0, 1) }));

  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: 0, height: 0 }, whole]}>
      <Animated.View style={[box, { left: box.left - RIM, top: box.top - RIM, width: box.width + 2 * RIM, height: box.height + 2 * RIM, borderWidth: RIM, borderColor: `${tint}55` }, ring]} />
      <Animated.View style={[box, { overflow: 'hidden', backgroundColor: ground }, door]}>
        {pictured ? <Sky colors={sceneFor(pictured).sky} /> : null}
        {layers.map(({ layer, xml }, i) => {
          const place = placed(layer, q, 0);
          return (
            <Sheet key={i} depth={layer.depth} index={index} t={t} q={q} motion={motion} style={[place, { transformOrigin: `${195 * q - place.left}px ${MID * q - place.top}px` }]}>
              <SvgXml xml={xml} width="100%" height="100%" />
            </Sheet>
          );
        })}
        {/* The drawing fades into its own ground, as it does on the front page. */}
        <Animated.View style={[StyleSheet.absoluteFill, { bottom: -2 }, below]}>
          <Fade color={ground} style={{ top: floor * q, height: 120 * q + 1 }} />
          <View style={{ position: 'absolute', left: 0, right: 0, top: (floor + 120) * q, bottom: -2, backgroundColor: ground }} />
        </Animated.View>
      </Animated.View>
      <Animated.View style={[box, { borderWidth: LINE, borderColor: tint }, ring, door]} />
    </Animated.View>
  );
});

/** A layer of a step's drawing. The nearer it is, the sooner it is past you. */
function Sheet({ depth, index, t, q, motion: { x, y }, style, children }: { depth: number; index: number; t: T; q: number; motion: Motion; style: object[]; children: React.ReactNode }) {
  const moved = useAnimatedStyle(() => {
    const u = clamp(t.value - index + 1, 0, 2);
    const near = u > 0 && u < 2;
    return { transform: [{ translateX: near ? x.value * depth * q : 0 }, { translateY: near ? y.value * depth * 0.45 * q : 0 }, { scale: u > 1 ? Math.pow(ZOOM, (u - 1) * depth * 0.022) : 1 }] };
  });
  return <Animated.View style={[style, moved]}>{children}</Animated.View>;
}

/** A streak of light that rushes past, the faster the fall the longer. */
function Ray({ angle, z: first, thick, far, color, speed, drift }: { angle: number; z: number; thick: number; far: number; color: string; speed: T; drift: T }) {
  const style = useAnimatedStyle(() => {
    const fast = Math.abs(speed.value);
    if (fast < 0.03) return { opacity: 0, transform: [{ rotate: `${angle}deg` }, { translateX: 0 }, { scaleX: 0.01 }] };
    const z = (first + drift.value) % 1;
    return { opacity: fast * z * 0.75, transform: [{ rotate: `${angle}deg` }, { translateX: 40 + z * z * far }, { scaleX: Math.max(0.01, (0.1 + z * 0.9) * fast) }] };
  });
  return <Animated.View style={[{ position: 'absolute', left: 0, top: -thick / 2, width: 100, height: thick, borderRadius: thick, backgroundColor: color, transformOrigin: '0% 50%' }, style]} />;
}

function Words({ step, index, t, height, top, small, shown }: { step: Step; index: number; t: T; height: number; top: number; small: boolean; shown: boolean }) {
  // The page scrolls a whole screen a step. The words hold back, and only slip a little as they fade.
  const style = useAnimatedStyle(() => {
    const off = t.value - index;
    return { opacity: 1 - smooth(Math.abs(off), 0.05, 0.22), transform: [{ translateY: clamp(off, -1, 1) * (height - 70) }] };
  });
  return (
    <Animated.View pointerEvents={shown ? 'box-none' : 'none'} accessibilityElementsHidden={!shown} importantForAccessibility={shown ? 'auto' : 'no-hide-descendants'} style={[{ position: 'absolute', left: 24, right: 56, top }, style]}>
      <Text style={[styles.headline, small && styles.headlineSmall]} accessibilityLabel={`${step.when}. ${step.headline}`} maxFontSizeMultiplier={1.15}>{step.headline}</Text>
      <Text style={[styles.text, small && styles.textSmall]} maxFontSizeMultiplier={1.15}>{step.text}</Text>
      <Text style={[styles.sources, small && styles.sourcesSmall]} maxFontSizeMultiplier={1.15}>
        {step.sources.length > 1 ? 'Sources: ' : 'Source: '}
        {step.sources.map(([name, url], i) => (
          <Text key={url}>
            {i ? ', ' : ''}
            <Text style={{ textDecorationLine: 'underline' }} accessibilityRole="link" onPress={() => Linking.openURL(url).catch(() => {})}>{name}</Text>
          </Text>
        ))}
      </Text>
    </Animated.View>
  );
}

/** How one step led to the next, read on the way between them. */
function Link({ text, index, t }: { text: string; index: number; t: T }) {
  const style = useAnimatedStyle(() => {
    const u = t.value - index;
    return { opacity: smooth(u, 0.24, 0.42) * (1 - smooth(u, 0.6, 0.78)), transform: [{ translateY: (0.5 - clamp(u, 0, 1)) * 50 }] };
  });
  return <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: 76 }, style]}><Text style={styles.link} maxFontSizeMultiplier={1.15}>{text}</Text></Animated.View>;
}

/** The year, which runs back and forth with the fall. */
function Year({ steps, years, t, color, size, height }: { steps: Step[]; years: number[]; t: T; color: string; size: number; height: number }) {
  const whens = steps.map((step) => step.when);
  const [text, setText] = useState(whens[Math.round(t.value)]);
  useAnimatedReaction(
    () => {
      const near = Math.round(t.value);
      if (Math.abs(t.value - near) < 0.03) return whens[near];
      const i = clamp(Math.floor(t.value), 0, years.length - 2);
      const year = Math.round(years[i] + (years[i + 1] - years[i]) * smooth(t.value - i, 0.08, 0.92));
      return year < 0 ? `${-year} BC` : String(Math.max(1, year));
    },
    (now, before) => {
      if (now !== before) scheduleOnRN(setText, now);
    },
  );
  const fit = text.length > 8 ? size * 0.68 : size;
  return <Text style={{ height: height + 10, color, fontFamily: FONT.display, fontSize: fit, lineHeight: height, fontVariant: ['tabular-nums', 'lining-nums'] }} numberOfLines={1} allowFontScaling={false}>{text}</Text>;
}

function Ember({ t }: { t: T }) {
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: t.value * BEAD }] }));
  return <Animated.View style={[styles.ember, style]} />;
}

const styles = StyleSheet.create({
  head: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { flexShrink: 1, height: 48, borderRadius: 24, paddingHorizontal: 18, justifyContent: 'center', backgroundColor: `${PAGE.chip}e6` },
  titleText: { color: INK, fontFamily: FONT.medium, fontSize: 15, lineHeight: 18 },
  headline: { color: INK, fontFamily: FONT.display, fontSize: 28, lineHeight: 32 },
  headlineSmall: { fontSize: 24, lineHeight: 27 },
  text: { color: SOFT, fontFamily: FONT.body, fontSize: 16, lineHeight: 23, marginTop: 7 },
  textSmall: { fontSize: 15, lineHeight: 20, marginTop: 5 },
  sources: { color: SOFT, fontFamily: FONT.body, fontSize: 13, lineHeight: 19, marginTop: 8 },
  sourcesSmall: { lineHeight: 17, marginTop: 5 },
  link: { color: INK, fontFamily: FONT.display, fontSize: 24, lineHeight: 30 },
  rail: { position: 'absolute', right: 10, width: 28, paddingTop: 14, borderRadius: 14, alignItems: 'center', backgroundColor: `${PAGE.ground}80` },
  thread: { position: 'absolute', top: 18, bottom: 20, width: 2, backgroundColor: INK, opacity: 0.35 },
  bead: { width: 8, height: 8, borderRadius: 4, marginBottom: BEAD - 8, backgroundColor: INK },
  ember: { position: 'absolute', top: 10, width: 16, height: 16, borderRadius: 8, backgroundColor: '#f0935a', borderWidth: 3, borderColor: PAGE.tint },
  bar: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', gap: 10 },
  hold: { flex: 1, height: 56, borderRadius: 28, backgroundColor: PAGE.tint, alignItems: 'center', justifyContent: 'center' },
  holdText: { color: PAGE.ground, fontFamily: FONT.bold, fontSize: 17 },
  side: { height: 56, borderRadius: 28, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  sideText: { color: INK, fontFamily: FONT.medium, fontSize: 16 },
});
