import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back } from '../components/Back';
import { Button } from '../components/Button';
import { EventCard, FOOT, type CardHandle } from '../components/EventCard';
import { Icon } from '../components/Icon';
import { Mark } from '../components/Logo';
import { openStory } from '../components/Tile';
import { NATIVE, tick, useReducedMotion } from '../lib/feel';
import { useOpenFromNotification } from '../lib/notifications';
import { sceneFor } from '../lib/scenes';
import { clock, currentIndex, dayKey, PACES, slotsFor, type Slot } from '../lib/schedule';
import { EVENTS } from '../lib/events';
import { useSettings } from '../lib/settings';
import { useShelf } from '../lib/shelf';
import { FONT, INK, SOFT } from '../lib/theme';

export default function Today() {
  const { pace, lockScreen, now } = useSettings();
  const { dates } = useShelf();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const slots = slotsFor(now, pace, EVENTS);
  const current = currentIndex(slots, now);
  const [index, setIndex] = useState(current);
  const [reading, setReading] = useState(false);
  const list = useRef<FlatList<Slot>>(null);
  const cards = useRef<Record<string, CardHandle | null>>({});

  useOpenFromNotification(openStory);

  const listKey = `${dayKey(now)} ${pace}`;
  // One value for the sideways movement, and one for each card's story being pulled up.
  const across = useRef(new Animated.Value(current * width)).current;
  const pulls = useRef<Record<string, Animated.Value>>({}).current;
  const pullOf = (id: string) => (pulls[id] ??= new Animated.Value(0));

  // Follow the clock: move to the current event when it changes, the day turns or the pace is changed.
  // Someone in the middle of a story is left alone.
  const isReading = useRef(false);
  isReading.current = reading;
  useEffect(() => {
    if (isReading.current) return;
    setIndex(current);
    across.setValue(current * width);
    list.current?.scrollToOffset({ offset: current * width, animated: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listKey, current]);
  // A new day or pace makes new cards, and they all start closed.
  useEffect(() => setReading(false), [listKey]);

  const shown = Math.min(index, slots.length - 1);
  const slot = slots[shown];
  const scene = sceneFor(slot.event);
  const pull = pullOf(slot.event.id);
  const next = slots[current + 1];
  const status =
    shown > current ? `Shows at ${clock(slot.at)}` : shown < current ? `From ${clock(slot.at)}` : next ? `Next at ${clock(next.at)}` : 'More tomorrow';
  const own = dates.find((d) => d.date === dayKey(now));

  const close = useCallback(() => cards.current[slot.event.id]?.close(), [slot.event.id]);
  useEffect(() => {
    if (!reading) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => sub.remove();
  }, [reading, close]);

  const ids = slots.map((s) => s.event.id);
  const around = pull.interpolate({ inputRange: [0, 110], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <View style={{ flex: 1, backgroundColor: scene.ground }}>
      <Animated.FlatList
        key={listKey} // A new list starts on the right event by itself.
        ref={list}
        data={slots}
        keyExtractor={(s: Slot) => s.event.id}
        horizontal
        pagingEnabled
        scrollEnabled={!reading}
        directionalLockEnabled
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={current}
        getItemLayout={(_: unknown, i: number) => ({ length: width, offset: width * i, index: i })}
        windowSize={3}
        initialNumToRender={1}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: across } } }], {
          useNativeDriver: NATIVE,
          listener: (e: { nativeEvent: { contentOffset: { x: number } } }) => {
            const page = Math.round(e.nativeEvent.contentOffset.x / width);
            if (page === index || page < 0 || page >= slots.length) return;
            setIndex(page);
            tick();
          },
        })}
        scrollEventThrottle={16}
        extraData={`${shown} ${height}`}
        renderItem={({ item, index: i }: { item: Slot; index: number }) => (
          <EventCard
            ref={(card) => { cards.current[item.event.id] = card; }}
            event={item.event}
            width={width}
            height={height}
            inset={insets.bottom}
            pull={pullOf(item.event.id)}
            across={across}
            index={i}
            active={i === shown}
            except={ids}
            onOpen={setReading}
          />
        )}
      />

      <Animated.View pointerEvents={reading ? 'none' : 'box-none'} style={[styles.top, { top: insets.top + 12, opacity: around, transform: [{ translateY: pull.interpolate({ inputRange: [0, 110], outputRange: [0, -30], extrapolate: 'clamp' }) }] }]}>
        <View style={styles.today}>
          <Mark height={58} />
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.weekday} maxFontSizeMultiplier={1.3}>{own ? own.name : now.toLocaleDateString('en-GB', { weekday: 'long' })}</Text>
            <Text style={styles.date} maxFontSizeMultiplier={1.2}>{now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</Text>
          </View>
        </View>
        <View style={styles.pills}>
          <Button onPress={() => router.push('/explore')} style={[styles.pill, { backgroundColor: scene.chip }]}>
            <Text style={styles.pillText} maxFontSizeMultiplier={1.4}>Explore</Text>
          </Button>
          <Button onPress={() => router.push('/pace')} label={`Lock screen and settings. Now: ${PACES.find((p) => p.id === pace)!.name}`} style={[styles.pill, { backgroundColor: scene.chip }]}>
            <Text style={styles.pillText} maxFontSizeMultiplier={1.4}>{lockScreen ? PACES.find((p) => p.id === pace)!.name : 'Lock screen'}</Text>
          </Button>
        </View>
      </Animated.View>

      <Animated.View pointerEvents="none" style={[styles.foot, { bottom: insets.bottom + 14, opacity: pull.interpolate({ inputRange: [0, 50], outputRange: [1, 0], extrapolate: 'clamp' }) }]}>
        <Text style={[styles.status, { flex: 1 }]} maxFontSizeMultiplier={1.3}>{status}</Text>
        <Nudge key={slot.event.id} />
        <View style={styles.dots}>
          {slots.length > 1 ? slots.map((s, i) => <View key={s.event.id} style={[styles.dot, i === shown ? { width: 22 } : { opacity: 0.55 }]} />) : null}
        </View>
      </Animated.View>

      <Animated.View pointerEvents={reading ? 'box-none' : 'none'} style={{ position: 'absolute', left: 16, top: insets.top + 12, opacity: pull.interpolate({ inputRange: [90, 170], outputRange: [0, 1], extrapolate: 'clamp' }) }}>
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
  dots: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 10, paddingBottom: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: INK },
});
