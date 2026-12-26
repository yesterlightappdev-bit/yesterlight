import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, BackHandler, type ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back } from '../components/Back';
import { Button } from '../components/Button';
import { EventCard, FOOT, type CardHandle } from '../components/EventCard';
import { Icon } from '../components/Icon';
import { Mark } from '../components/Logo';
import { openStory } from '../components/Tile';
import { NATIVE, tick, useReducedMotion } from '../lib/feel';
import { useMotion } from '../lib/motion';
import { useOpenFromNotification } from '../lib/notifications';
import { sceneFor } from '../lib/scenes';
import { dayKey, lastDays } from '../lib/schedule';
import { EVENTS } from '../lib/events';
import { useSettings } from '../lib/settings';
import { useShelf } from '../lib/shelf';
import { FONT, INK, SOFT } from '../lib/theme';

/** Today's event, with the week's earlier ones a swipe to the side, so a missed day isn't lost. */
const DAYS = 7;

export default function Today() {
  const { lockScreen, now } = useSettings();
  const { dates } = useShelf();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const slots = lastDays(now, EVENTS, DAYS);
  const current = DAYS - 1;
  const [index, setIndex] = useState(current);
  const [reading, setReading] = useState(false);
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const cards = useRef<Record<string, CardHandle | null>>({});

  const motion = useMotion();
  useOpenFromNotification(openStory);

  const listKey = dayKey(now);
  // One value for the sideways movement, and one for each card's story being pulled up.
  const across = useRef(new Animated.Value(current * width)).current;
  const pulls = useRef<Record<string, Animated.Value>>({}).current;
  const pullOf = (id: string) => (pulls[id] ??= new Animated.Value(0));

  // A new day makes a new list, which starts on today with every story closed.
  useEffect(() => {
    setIndex(current);
    setReading(false);
    across.setValue(current * width);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listKey]);

  const shown = Math.min(index, slots.length - 1);
  const slot = slots[shown];
  const scene = sceneFor(slot.event);
  const pull = pullOf(slot.event.id);
  const ago = current - shown;
  const status = ago === 0 ? 'More tomorrow' : ago === 1 ? 'Yesterday' : `${ago} days ago`;
  const own = dates.find((d) => d.date === dayKey(slot.at));

  const goTo = (page: number) => pager.current?.scrollTo({ x: Math.max(0, Math.min(current, page)) * width, animated: true });
  const close = useCallback(() => cards.current[slot.event.id]?.close(), [slot.event.id]);
  useEffect(() => {
    if (!reading) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => sub.remove();
  }, [reading, close]);

  const around = pull.interpolate({ inputRange: [0, 110], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <View style={{ flex: 1, backgroundColor: scene.ground }}>
      <Animated.ScrollView
        key={listKey}
        ref={pager}
        horizontal
        pagingEnabled
        scrollEnabled={!reading}
        directionalLockEnabled
        showsHorizontalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        contentOffset={{ x: current * width, y: 0 }}
        onContentSizeChange={() => pager.current?.scrollTo({ x: shown * width, animated: false })} // contentOffset alone isn't enough everywhere
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: across } } }], {
          useNativeDriver: NATIVE,
          listener: (e: { nativeEvent: { contentOffset: { x: number } } }) => {
            const page = Math.round(e.nativeEvent.contentOffset.x / width);
            if (page === index || page < 0 || page >= slots.length) return;
            setIndex(page);
            tick();
          },
        })}
        scrollEventThrottle={16}>
        {slots.map(({ event }, i) =>
          // Only the card on screen and its neighbours are drawn.
          Math.abs(i - shown) > 1 ? (
            <View key={event.id} style={{ width, height }} />
          ) : (
            <EventCard
              key={event.id}
              ref={(card) => { cards.current[event.id] = card; }}
              event={event}
              width={width}
              height={height}
              inset={insets.bottom}
              pull={pullOf(event.id)}
              across={across}
              motion={motion}
              index={i}
              active={i === shown}
              onOpen={setReading}
            />
          ),
        )}
      </Animated.ScrollView>

      <Animated.View pointerEvents={reading ? 'none' : 'box-none'} accessibilityElementsHidden={reading} importantForAccessibility={reading ? 'no-hide-descendants' : 'auto'} style={[styles.top, { top: insets.top + 12, opacity: around, transform: [{ translateY: pull.interpolate({ inputRange: [0, 110], outputRange: [0, -30], extrapolate: 'clamp' }) }] }]}>
        <View
          style={styles.today}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={`${slot.at.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}${own ? `, ${own.name}` : ''}`}
          accessibilityHint="Changes the day, up to a week back"
          accessibilityActions={[{ name: 'increment', label: 'Next day' }, { name: 'decrement', label: 'Day before' }]}
          onAccessibilityAction={(e) => goTo(shown + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}>
          <Mark height={58} />
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.weekday} maxFontSizeMultiplier={1.3}>{own ? own.name : slot.at.toLocaleDateString('en-GB', { weekday: 'long' })}</Text>
            <Text style={styles.date} maxFontSizeMultiplier={1.2}>{slot.at.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</Text>
          </View>
        </View>
        <View style={styles.pills}>
          <Button onPress={() => router.push('/explore')} style={[styles.pill, { backgroundColor: scene.chip }]}>
            <Text style={styles.pillText} maxFontSizeMultiplier={1.4}>Explore</Text>
          </Button>
          <Button onPress={() => router.push('/settings')} style={[styles.pill, { backgroundColor: scene.chip }]}>
            <Text style={styles.pillText} maxFontSizeMultiplier={1.4}>{lockScreen ? 'Settings' : 'Lock screen'}</Text>
          </Button>
        </View>
      </Animated.View>

      <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.foot, { bottom: insets.bottom + 14, opacity: pull.interpolate({ inputRange: [0, 50], outputRange: [1, 0], extrapolate: 'clamp' }) }]}>
        <Text style={[styles.status, { flex: 1 }]} maxFontSizeMultiplier={1.3}>{status}</Text>
        <Nudge key={slot.event.id} />
        <View style={styles.dots}>
          {slots.map((s, i) => <View key={s.event.id} style={[styles.dot, i === shown ? { width: 20 } : { opacity: 0.55 }]} />)}
        </View>
      </Animated.View>

      <Animated.View pointerEvents={reading ? 'box-none' : 'none'} accessibilityElementsHidden={!reading} importantForAccessibility={reading ? 'auto' : 'no-hide-descendants'} style={{ position: 'absolute', left: 16, top: insets.top + 12, opacity: pull.interpolate({ inputRange: [90, 170], outputRange: [0, 1], extrapolate: 'clamp' }) }}>
        <Back onPress={close} label="Close the story" color={scene.chip} />
      </Animated.View>
    </View>
  );
}

/** An arrow that hops a few times to say there is more below. */
function Nudge() {
  const hop = useRef(new Animated.Value(0)).current;
  const still = useReducedMotion();
  useEffect(() => {
    if (still) return;
    const once = Animated.sequence([
      Animated.delay(1400),
      Animated.timing(hop, { toValue: -9, duration: 260, useNativeDriver: NATIVE }),
      Animated.spring(hop, { toValue: 0, friction: 4, tension: 60, useNativeDriver: NATIVE }),
    ]);
    const loop = Animated.loop(once, { iterations: 3 });
    loop.start();
    return () => loop.stop();
  }, [hop, still]);
  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.View style={{ transform: [{ translateY: hop }] }}><Icon name="up" color={INK} size={24} /></Animated.View>
      <Text style={styles.status} maxFontSizeMultiplier={1.3}>Swipe up</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Kept to the left: Expo Go's own tools button covers the top right corner while testing.
  top: { position: 'absolute', left: 24, right: 24, alignItems: 'flex-start', gap: 12 },
  today: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  weekday: { color: INK, fontFamily: FONT.medium, fontSize: 16, lineHeight: 22 },
  date: { color: INK, fontFamily: FONT.display, fontSize: 38, lineHeight: 46 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { borderRadius: 24, paddingHorizontal: 20, justifyContent: 'center' },
  pillText: { color: INK, fontFamily: FONT.medium, fontSize: 16 },
  foot: { position: 'absolute', left: 24, right: 24, flexDirection: 'row', alignItems: 'flex-end' },
  status: { color: SOFT, fontFamily: FONT.medium, fontSize: 15, lineHeight: 20 },
  dots: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 6, paddingBottom: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: INK },
});
