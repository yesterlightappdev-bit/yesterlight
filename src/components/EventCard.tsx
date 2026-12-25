import { memo, useEffect, useImperativeHandle, useMemo, useRef, useState, type ComponentRef, type Ref } from 'react';
import { Animated, StyleSheet, Text, View, type ScrollView } from 'react-native';
import { bump, NATIVE, useReducedMotion } from '../lib/feel';
import type { Motion } from '../lib/motion';
import { sceneFor } from '../lib/scenes';
import { cardLines, isQuiet, yearText, type HistoryEvent } from '../lib/schedule';
import { FONT, INK, SOFT } from '../lib/theme';
import { Button } from './Button';
import { Fade } from './Drawing';
import { Living } from './Living';
import { StoryBody } from './StoryBody';
import { stripFor, STRIP, TrailStrip } from './TrailStrip';

/** Room under the headline for the line that says what comes next. */
export const FOOT = 72;
/** How far up the screen the headline stops when the story is open. */
const REST = 0.45;
/** How far the picture slides up to stay clear of the headline. */
const LIFT = 0.14;

export type CardHandle = { close: () => void };

type Props = {
  event: HistoryEvent;
  width: number;
  height: number;
  /** The phone's own strip at the bottom of the screen. */
  inset: number;
  /** How far the story has been pulled up, in points. The screen around the card moves with it. */
  pull: Animated.Value;
  /** The sideways position of all the cards, and which one this is. */
  across: Animated.Value;
  index: number;
  motion: Motion;
  active: boolean;
  onOpen: (open: boolean) => void;
  ref?: Ref<CardHandle>;
};

/**
 * One event filling the screen, with its story waiting below the edge. The card and the story are a single scrolling
 * page, so the story follows the finger all the way up, and all the way back down again.
 */
export const EventCard = memo(function EventCard({ event, width, height, inset, pull, across, index, motion, active, onOpen, ref }: Props) {
  const scene = sceneFor(event);
  const { headline, support } = cardLines(event);
  const small = height < 740;
  const quiet = isQuiet(event);
  const strip = stripFor(event) ? STRIP : 0;
  const still = useReducedMotion();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [top, setTop] = useState(height * 0.68); // where the headline starts
  const [open, setOpen] = useState(false);
  const [deep, setDeep] = useState(false);
  const rise = Math.max(Math.round(top - height * REST), 80); // how far the page moves to open the story

  const show = (on: boolean) => scroller.current?.scrollTo({ y: on ? rise : 0, animated: true });
  useImperativeHandle(ref, () => ({ close: () => show(false) }));

  // A card that has been swiped away goes back to the start.
  useEffect(() => {
    if (!active) scroller.current?.scrollTo({ y: 0, animated: false });
  }, [active]);

  // The picture settles into place when its card arrives.
  const settle = useRef(new Animated.Value(still ? 1 : 1.08)).current;
  useEffect(() => {
    if (still) return settle.setValue(1);
    if (!active) return settle.setValue(1.08);
    Animated.spring(settle, { toValue: 1, friction: 14, tension: 9, useNativeDriver: NATIVE }).start();
  }, [active, still, settle]);

  const onScroll = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { y: pull } } }], {
        useNativeDriver: NATIVE,
        listener: (e: { nativeEvent: { contentOffset: { y: number } } }) => {
          const { y } = e.nativeEvent.contentOffset;
          setOpen((was) => (was ? y > rise * 0.35 : y > rise * 0.65));
          setDeep(y > rise + 60);
        },
      }),
    [pull, rise],
  );

  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current === open) return;
    wasOpen.current = open;
    bump();
    onOpen(open);
  }, [open, onOpen]);

  const base = small ? height * 0.12 : 0;
  const lift = height * (small ? 0.2 : LIFT);
  const near = [(index - 1) * width, index * width, (index + 1) * width];
  const picture = {
    transform: [
      { translateX: across.interpolate({ inputRange: near, outputRange: still ? [0, 0, 0] : [-width * 0.3, 0, width * 0.3], extrapolate: 'clamp' }) },
      { translateY: pull.interpolate({ inputRange: [0, rise, rise + height], outputRange: [-base, -lift, -lift - height * 0.3], extrapolate: 'clamp' }) },
      // Pulling down past the top stretches the picture a little.
      { scale: Animated.multiply(settle, pull.interpolate({ inputRange: [-height, 0], outputRange: [2, 1], extrapolate: 'clamp' })) },
    ],
  };

  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: scene.ground }}>
      <Animated.View style={[StyleSheet.absoluteFill, picture]}><Living event={event} width={width} height={height} motion={motion} active={active} calm={quiet} /></Animated.View>
      {/* Keeps the date readable over a pale sky. */}
      <Fade down color={scene.ground} style={{ top: 0, height: Math.max(170, height * 0.22) }} />

      <Animated.ScrollView
        ref={scroller}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        // Stops at the card and at the open story. From there on it scrolls freely, and a hard flick back up stops at the
        // top of the story rather than closing it.
        snapToOffsets={deep ? [rise] : [0, rise]}
        snapToStart={!deep}
        snapToEnd={false}
        scrollsToTop={active}
        contentInsetAdjustmentBehavior="never">
        <Button
          onPress={() => show(true)}
          disabled={open}
          label={`${headline} ${yearText(event.year)}, ${support ?? ''}. Open the story`}
          style={{ minHeight: height - inset - FOOT - strip, justifyContent: 'flex-end' }}>
          <View onLayout={(e) => setTop(e.nativeEvent.layout.y)} style={styles.words}>
            <Fade color={scene.ground} style={{ top: -height * 0.14, height: height * 0.18 + 1 }} />
            <View style={{ position: 'absolute', left: 0, right: 0, top: height * 0.04, bottom: -height, backgroundColor: scene.ground }} />
            <Animated.View style={{ opacity: across.interpolate({ inputRange: near, outputRange: [0, 1, 0], extrapolate: 'clamp' }) }}>
              <Text style={[styles.headline, small && styles.small]} maxFontSizeMultiplier={1.4}>{headline}</Text>
              <View style={styles.support}>
                <Text style={[styles.year, { color: scene.tint }]} maxFontSizeMultiplier={1.4}>{yearText(event.year)}</Text>
                <Text style={styles.supportText} maxFontSizeMultiplier={1.6}>{support ?? 'Read the story'}</Text>
              </View>
            </Animated.View>
          </View>
        </Button>

        {/* The day's trail gives way to the story, which slides up over it. */}
        {strip ? <Animated.View
          pointerEvents={open ? 'none' : 'box-none'}
          accessibilityElementsHidden={open}
          importantForAccessibility={open ? 'no-hide-descendants' : 'auto'}
          style={{ height: STRIP, marginBottom: -STRIP, paddingHorizontal: 16, justifyContent: 'flex-end', opacity: Animated.multiply(across.interpolate({ inputRange: near, outputRange: [0, 1, 0], extrapolate: 'clamp' }), pull.interpolate({ inputRange: [0, 60], outputRange: [1, 0], extrapolate: 'clamp' })) }}>
          <TrailStrip event={event} />
        </Animated.View> : null}

        <Animated.View
          pointerEvents={open ? 'auto' : 'none'}
          accessibilityElementsHidden={!open}
          importantForAccessibility={!open ? 'no-hide-descendants' : 'auto'}
          style={{
            opacity: pull.interpolate({ inputRange: [0, 45, rise * 0.85], outputRange: [0, 0, 1], extrapolate: 'clamp' }),
            transform: [{ translateY: pull.interpolate({ inputRange: [0, rise], outputRange: [still ? 0 : 60, 0], extrapolate: 'clamp' }) }],
          }}>
          <StoryBody event={event} />
          {/* Always long enough to open fully, and never bare below the end. */}
          <View style={{ height: inset + 40, backgroundColor: scene.ground }} />
          <View style={{ position: 'absolute', left: 0, right: 0, top: '100%', height, backgroundColor: scene.ground }} />
        </Animated.View>
      </Animated.ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  words: { paddingHorizontal: 24 },
  headline: { color: INK, fontFamily: FONT.display, fontSize: 34, lineHeight: 40 },
  small: { fontSize: 29, lineHeight: 34 },
  support: { flexDirection: 'row', alignItems: 'baseline', gap: 14, marginTop: 14 },
  year: { fontFamily: FONT.display, fontSize: 26, lineHeight: 32 },
  supportText: { flex: 1, color: SOFT, fontFamily: FONT.medium, fontSize: 16, lineHeight: 22 },
});
