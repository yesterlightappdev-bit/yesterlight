import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, Linking, type ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { Back } from '../../components/Back';
import { Button } from '../../components/Button';
import { Drawing, Fade } from '../../components/Drawing';
import { Icon } from '../../components/Icon';
import { openStory } from '../../components/Tile';
import { chainAfter, findChain, pictureOf, type Chain, type Step } from '../../lib/chains';
import { findEvent } from '../../lib/events';
import { NATIVE, tick, useReducedMotion, useSheetTop } from '../../lib/feel';
import { sceneFor } from '../../lib/scenes';
import { FONT, INK, PAGE, SOFT } from '../../lib/theme';

/** A trail, "How we got here": one screen for each step, and a swipe up moves on to the next. */
export default function ChainScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Trail key={id} id={id} />; // a fresh page for each trail, starting at its first step
}

function Trail({ id }: { id: string }) {
  const insets = useSafeAreaInsets();
  const top = useSheetTop();
  const [height, setHeight] = useState(0);
  const [at, setAt] = useState(0);
  const scroll = useRef(new Animated.Value(0)).current;
  const pages = useRef<ComponentRef<typeof ScrollView>>(null);
  // With large letters a step can be taller than the screen, so the steps become one long page that scrolls freely.
  const long = useWindowDimensions().fontScale > 1.3;
  const chain = findChain(id);
  if (!chain) return <Redirect href="/" />;
  const last = chain.steps.length - 1;

  return (
    <View style={{ flex: 1, backgroundColor: PAGE.ground }} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      {height ? (
        <Animated.ScrollView
          ref={pages}
          pagingEnabled={!long}
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
          scrollEventThrottle={16}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scroll } } }], {
            useNativeDriver: NATIVE,
            listener: (e: { nativeEvent: { contentOffset: { y: number } } }) => {
              if (long) return;
              const page = Math.max(0, Math.min(last, Math.round(e.nativeEvent.contentOffset.y / height)));
              if (page === at) return;
              setAt(page);
              tick();
            },
          })}>
          {chain.steps.map((step, i) => (
            <StepPage key={i} long={long} step={step} index={i} height={height} scroll={scroll} bottom={insets.bottom + (i === last ? 34 : 64)} title={i === 0 ? chain.title : undefined} next={i === last ? chainAfter(chain) : undefined} />
          ))}
        </Animated.ScrollView>
      ) : null}

      <Back label="Close" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} color={PAGE.chip} style={{ position: 'absolute', left: 16, top }} />

      {/* The thread that runs through the steps, with an ember for where you are. */}
      {long ? null : <View
        pointerEvents="none"
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={`Step ${at + 1} of ${last + 1}`}
        accessibilityActions={[{ name: 'increment', label: 'Next step' }, { name: 'decrement', label: 'Step before' }]}
        onAccessibilityAction={(e) => pages.current?.scrollTo({ y: Math.max(0, Math.min(last, at + (e.nativeEvent.actionName === 'increment' ? 1 : -1))) * height, animated: true })}
        style={styles.rail}>
        <View style={styles.thread} />
        {chain.steps.map((_, i) => <View key={i} style={[styles.bead, i <= at && { backgroundColor: PAGE.tint }]} />)}
        {height ? (
          <Animated.View style={[styles.ember, { transform: [{ translateY: scroll.interpolate({ inputRange: [0, Math.max(1, last) * height], outputRange: [0, last * STEP], extrapolate: 'clamp' }) }] }]} />
        ) : null}
      </View>}

      {height && !long ? (
        <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.more, { bottom: insets.bottom + 14, opacity: scroll.interpolate({ inputRange: [Math.max(0, last - 1) * height, Math.max(1, last) * height], outputRange: [1, 0], extrapolate: 'clamp' }) }]}>
          <Icon name="up" color={INK} />
          <Text style={styles.small}>{at === 0 ? 'Swipe up to follow it' : 'Keep going'}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

function StepPage({ long, step, index, height, scroll, bottom, title, next }: { long: boolean; step: Step; index: number; height: number; scroll: Animated.Value; bottom: number; title?: string; next?: Chain }) {
  const still = useReducedMotion();
  const event = step.event_id ? findEvent(step.event_id) : undefined;
  const pictured = pictureOf(step);
  const scene = pictured ? sceneFor(pictured) : { ground: PAGE.ground, chip: PAGE.chip, tint: PAGE.tint };
  const near = [(index - 1) * height, index * height, (index + 1) * height];
  const drift = still || long ? 0 : height * 0.3;
  const lift = height * (height < 740 ? 0.15 : 0.06); // clear of the words, which take more of a small screen
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: scene.ground }, long ? { minHeight: height, paddingTop: height * 0.4 } : { height }]}>
      {/* The picture moves slower than the page, so each one is uncovered by the last. */}
      <Animated.View style={[StyleSheet.absoluteFill, long && { bottom: undefined, height }, { transform: [{ translateY: scroll.interpolate({ inputRange: near, outputRange: [-drift - lift, -lift, drift - lift], extrapolate: 'clamp' }) }] }]}>
        {pictured ? <Drawing event={pictured} /> : <Ember bright={!!next} />}
      </Animated.View>
      <Animated.View style={[styles.words, long && { position: 'relative' }, { paddingBottom: bottom, opacity: long ? 1 : scroll.interpolate({ inputRange: [near[0], near[0] + height * 0.35, near[1], near[1] + height * 0.6, near[2]], outputRange: [0, 0, 1, 0, 0], extrapolate: 'clamp' }) }]}>
        <Fade color={scene.ground} style={{ top: -height * 0.15, height: height * 0.17 + 1 }} />
        <View style={{ position: 'absolute', left: 0, right: 0, top: height * 0.02, bottom: -height, backgroundColor: scene.ground }} />
        {title ? <Text style={styles.title} accessibilityRole="header">{title}</Text> : null}
        {step.link ? <Text style={styles.link}>{step.link}</Text> : null}
        <Text style={[styles.when, { color: scene.tint }]}>{step.when}</Text>
        <Text style={styles.headline}>{step.headline}</Text>
        <Text style={styles.text}>{step.text}</Text>
        {event ? (
          <Button onPress={() => openStory(event.id)} style={[styles.story, { backgroundColor: scene.chip }]}><Text style={styles.storyText}>Read the story</Text></Button>
        ) : null}
        <Text style={styles.sources}>
          {step.sources.length > 1 ? 'Sources: ' : 'Source: '}
          {step.sources.map(([name, url], i) => (
            <Text key={url}>
              {i ? ', ' : ''}
              <Text style={{ textDecorationLine: 'underline' }} accessibilityRole="link" onPress={() => Linking.openURL(url).catch(() => {})}>{name}</Text>
            </Text>
          ))}
        </Text>
        {next ? (
          <Button onPress={() => router.replace({ pathname: '/chain/[id]', params: { id: next.id } })} style={[styles.next, { backgroundColor: scene.chip }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>Next trail</Text>
              <Text style={styles.nextTitle}>{next.title}</Text>
            </View>
            <Icon name="next" color={INK} />
          </Button>
        ) : null}
      </Animated.View>
    </View>
  );
}

/** The logo's ember stands in where there is no drawing. It burns brightest at the end, which is today. */
function Ember({ bright }: { bright: boolean }) {
  const still = useReducedMotion();
  const glow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (still) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 2600, useNativeDriver: NATIVE }),
        Animated.timing(glow, { toValue: 0, duration: 2600, useNativeDriver: NATIVE }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [glow, still]);
  return (
    <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: '16%', height: '46%', opacity: bright ? 1 : 0.6, transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.07] }) }] }}>
      <Svg width="100%" height="100%" viewBox="0 0 400 400">
        <Circle cx={200} cy={200} r={195} fill="#33203f" />
        <Circle cx={200} cy={200} r={150} fill="#5c3148" />
        <Circle cx={200} cy={200} r={108} fill="#a9564b" />
        <Circle cx={200} cy={200} r={72} fill="#f0935a" />
        <Circle cx={200} cy={200} r={43} fill="#ffd98f" />
      </Svg>
    </Animated.View>
  );
}

const STEP = 24;
const styles = StyleSheet.create({
  words: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingLeft: 24, paddingRight: 48 },
  title: { color: SOFT, fontFamily: FONT.bold, fontSize: 17, lineHeight: 23, marginBottom: 8 },
  link: { color: SOFT, fontFamily: FONT.medium, fontSize: 16, lineHeight: 22, marginBottom: 12 },
  when: { fontFamily: FONT.display, fontSize: 46, lineHeight: 54 },
  headline: { color: INK, fontFamily: FONT.display, fontSize: 29, lineHeight: 34 },
  text: { color: SOFT, fontFamily: FONT.body, fontSize: 17, lineHeight: 25, marginTop: 8 },
  sources: { color: SOFT, fontFamily: FONT.body, fontSize: 14, lineHeight: 24, marginTop: 14 },
  story: { alignSelf: 'flex-start', marginTop: 14, borderRadius: 24, paddingHorizontal: 18, justifyContent: 'center' },
  storyText: { color: INK, fontFamily: FONT.medium, fontSize: 16 },
  next: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 12 },
  nextTitle: { color: INK, fontFamily: FONT.display, fontSize: 20, lineHeight: 25 },
  rail: { position: 'absolute', right: 16, top: '40%', width: 16, alignItems: 'center' },
  thread: { position: 'absolute', top: 8, bottom: 16, width: 2, backgroundColor: INK, opacity: 0.35 },
  bead: { width: 8, height: 8, borderRadius: 4, marginBottom: STEP - 8, marginTop: 0, backgroundColor: INK },
  ember: { position: 'absolute', top: -4, width: 16, height: 16, borderRadius: 8, backgroundColor: '#f0935a', borderWidth: 3, borderColor: PAGE.tint },
  more: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  small: { color: SOFT, fontFamily: FONT.medium, fontSize: 15, lineHeight: 20 },
});
