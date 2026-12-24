import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Backdrop } from '../components/Backdrop';
import { Button } from '../components/Button';
import { Mark } from '../components/Logo';
import { useOpenFromNotification } from '../lib/notifications';
import { sceneFor } from '../lib/scenes';
import { cardLines, clock, currentIndex, dayKey, PACES, slotsFor, yearText, type Slot } from '../lib/schedule';
import { EVENTS } from '../lib/events';
import { useSettings } from '../lib/settings';
import { FONT, INK, SOFT } from '../lib/theme';

export default function Today() {
  const { pace, lockScreen, now } = useSettings();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const slots = slotsFor(now, pace, EVENTS);
  const current = currentIndex(slots, now);
  const [index, setIndex] = useState(current);
  const list = useRef<FlatList<Slot>>(null);

  useOpenFromNotification((id) => router.push({ pathname: '/story/[id]', params: { id } }));

  // Follow the clock: jump to the current event when it changes, the day turns or the pace is changed.
  const key = `${dayKey(now)} ${pace} ${current}`;
  useEffect(() => {
    setIndex(current);
    list.current?.scrollToIndex({ index: current, animated: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const shown = Math.min(index, slots.length - 1);
  const slot = slots[shown];
  const scene = sceneFor(slot.event);
  const next = slots[current + 1];
  const status =
    shown > current ? `Shows at ${clock(slot.at)}` : shown < current ? `From ${clock(slot.at)}` : next ? `Next at ${clock(next.at)}` : 'More tomorrow';

  return (
    <View style={{ flex: 1, backgroundColor: scene.ground }}>
      <FlatList
        key={`${dayKey(now)} ${pace}`} // A new list starts on the right event by itself.
        ref={list}
        data={slots}
        keyExtractor={(s) => s.event.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={current}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        windowSize={3}
        initialNumToRender={1}
        onScroll={(e) => {
          const page = Math.round(e.nativeEvent.contentOffset.x / width);
          if (page !== index && page >= 0 && page < slots.length) setIndex(page);
        }}
        scrollEventThrottle={32}
        renderItem={({ item }) => <Card slot={item} width={width} height={height} bottom={insets.bottom + 72} />}
      />

      <View pointerEvents="box-none" style={[styles.top, { top: insets.top + 12 }]}>
        <View style={styles.today}>
          <Mark height={58} />
          <View>
            <Text style={styles.weekday}>{now.toLocaleDateString('en-GB', { weekday: 'long' })}</Text>
            <Text style={styles.date}>{now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</Text>
          </View>
        </View>
        <Button onPress={() => router.push('/pace')} label={`Change pace. Now: ${PACES.find((p) => p.id === pace)!.name}`} style={[styles.pill, { backgroundColor: scene.chip }]}>
          <Text style={styles.pillText}>{lockScreen ? PACES.find((p) => p.id === pace)!.name : 'Lock screen'}</Text>
        </Button>
      </View>

      <View pointerEvents="none" style={[styles.foot, { bottom: insets.bottom + 26 }]}>
        <Text style={styles.status}>{status}</Text>
        {slots.length > 1 && slots.length <= 5 ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {slots.map((s, i) => (
              <View key={s.event.id} style={[styles.dot, i === shown ? { width: 22 } : { opacity: 0.55 }]} />
            ))}
          </View>
        ) : slots.length > 5 ? (
          <Text style={styles.status}>{`${shown + 1} of ${slots.length}`}</Text>
        ) : null}
      </View>
    </View>
  );
}

function Card({ slot, width, height, bottom }: { slot: Slot; width: number; height: number; bottom: number }) {
  const { event } = slot;
  const scene = sceneFor(event);
  const { headline, support } = cardLines(event);
  const small = height < 740;
  return (
    <View style={{ width, height }}>
      <Backdrop event={event} fadeFrom={small ? 0.4 : 0.54} fadeTo={small ? 0.62 : 0.74} lift={small ? height * 0.12 : 0} />
      <Button onPress={() => router.push({ pathname: '/story/[id]', params: { id: event.id } })} style={{ flex: 1, justifyContent: 'flex-end', paddingHorizontal: 24, paddingBottom: bottom }}>
        <Text style={[styles.headline, event.lead || event.title ? small && styles.small : styles.plain]}>{headline}</Text>
        <View style={styles.support}>
          <Text style={[styles.year, { color: scene.tint }]}>{yearText(event.year)}</Text>
          <Text style={styles.supportText}>{support ?? 'Read the story'}</Text>
        </View>
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  // Kept to the left: Expo Go's own tools button covers the top right corner while testing.
  top: { position: 'absolute', left: 24, right: 24, alignItems: 'flex-start', gap: 12 },
  today: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  weekday: { color: INK, fontFamily: FONT.medium, fontSize: 16, lineHeight: 22 },
  date: { color: INK, fontFamily: FONT.display, fontSize: 38, lineHeight: 46 },
  pill: { borderRadius: 24, paddingHorizontal: 20, justifyContent: 'center' },
  pillText: { color: INK, fontFamily: FONT.medium, fontSize: 16 },
  headline: { color: INK, fontFamily: FONT.display, fontSize: 34, lineHeight: 40 },
  small: { fontSize: 29, lineHeight: 34 },
  plain: { fontSize: 25, lineHeight: 31 },
  support: { flexDirection: 'row', alignItems: 'baseline', gap: 14, marginTop: 14 },
  year: { fontFamily: FONT.display, fontSize: 26, lineHeight: 32 },
  supportText: { flex: 1, color: SOFT, fontFamily: FONT.medium, fontSize: 16, lineHeight: 22 },
  foot: { position: 'absolute', left: 24, right: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  status: { color: SOFT, fontFamily: FONT.medium, fontSize: 15 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: INK },
});
