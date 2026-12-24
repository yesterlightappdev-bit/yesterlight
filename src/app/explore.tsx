import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Button } from '../components/Button';
import { Crop, Fade } from '../components/Drawing';
import { Icon } from '../components/Icon';
import { PageFrame } from '../components/PageFrame';
import { Tile } from '../components/Tile';
import { openTrail } from '../components/TrailStrip';
import { dateName, daysUntil, untilText } from '../lib/calendar';
import { CHAINS, pictureOf } from '../lib/chains';
import { findEvent } from '../lib/events';
import { sceneFor } from '../lib/scenes';
import type { HistoryEvent } from '../lib/schedule';
import { useSettings } from '../lib/settings';
import { useShelf } from '../lib/shelf';
import { FONT, INK, PAGE, SOFT } from '../lib/theme';

const EDGE = 20;

export default function Explore() {
  const { width } = useWindowDimensions();
  const { now } = useSettings();
  const { favourites, dates } = useShelf();
  const saved = favourites.map(findEvent).filter((e): e is HistoryEvent => !!e);
  const upcoming = dates.map((d) => ({ ...d, days: daysUntil(d.date, now) })).sort((a, b) => a.days - b.days);
  const half = (width - EDGE * 2 - 12) / 2;

  return (
    <PageFrame title="Explore">
      {(bottom) => (
        <ScrollView contentContainerStyle={{ paddingBottom: bottom, paddingTop: 22, gap: 34 }} showsVerticalScrollIndicator={false}>
          {CHAINS.length ? (
            <View style={{ gap: 14 }}>
              <View style={styles.block}>
                <Text style={styles.heading} accessibilityRole="header">Trails: how we got here</Text>
                <Text style={styles.note}>Each one follows the past, step by step, to something in your life now.</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={230 + 12} decelerationRate="fast" contentContainerStyle={{ paddingHorizontal: EDGE, gap: 12 }}>
                {CHAINS.map((chain) => {
                  const start = pictureOf(chain.steps[0]);
                  const ground = start ? sceneFor(start).ground : PAGE.chip;
                  return (
                    <Button key={chain.id} onPress={() => openTrail(chain.id)} style={[styles.chain, { backgroundColor: ground }]}>
                      {start ? <Crop event={start} width={230} height={290} from={150} /> : null}
                      <Fade color={ground} style={{ bottom: 66, height: 120 }} />
                      <View style={[styles.chainWords, { backgroundColor: ground }]}>
                        <Text style={styles.chainTitle}>{chain.title}</Text>
                      </View>
                    </Button>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}

          <View style={[styles.block, { gap: 12 }]}>
            <View>
              <Text style={styles.heading} accessibilityRole="header">Your dates</Text>
              {upcoming.length ? null : <Text style={styles.note}>See what happened on a birthday, a wedding day or any day you like.</Text>}
            </View>
            {upcoming.map((d) => (
              <Button key={d.date} onPress={() => router.push({ pathname: '/day/[date]', params: { date: d.date } })} style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{d.name}</Text>
                  <Text style={styles.note}>{dateName(d.date)}</Text>
                </View>
                <Text style={[styles.name, { color: PAGE.tint }]}>{untilText(d.days)}</Text>
              </Button>
            ))}
            <Button onPress={() => router.push('/dates')} style={styles.main}>
              <Text style={[styles.name, { color: PAGE.ground }]}>Look up a date</Text>
            </Button>
          </View>

          <View style={[styles.block, { gap: 14 }]}>
            <View>
              <Text style={styles.heading} accessibilityRole="header">Saved stories</Text>
              {saved.length ? null : <Text style={styles.note}>Tap the heart in a story to keep it here.</Text>}
            </View>
            {saved.length ? (
              <View style={styles.grid}>{saved.map((event) => <Tile key={event.id} event={event} width={half} />)}</View>
            ) : (
              <View style={styles.empty}><Icon name="heart" color={PAGE.tint} size={34} /></View>
            )}
          </View>
        </ScrollView>
      )}
    </PageFrame>
  );
}

const styles = StyleSheet.create({
  block: { paddingHorizontal: EDGE },
  heading: { color: INK, fontFamily: FONT.display, fontSize: 28, lineHeight: 35 },
  note: { color: SOFT, fontFamily: FONT.body, fontSize: 16, lineHeight: 23 },
  name: { color: INK, fontFamily: FONT.bold, fontSize: 17, lineHeight: 24 },
  chain: { width: 230, borderRadius: 22, overflow: 'hidden' },
  chainWords: { minHeight: 84, paddingHorizontal: 16, paddingBottom: 16, marginTop: -20 },
  chainTitle: { color: INK, fontFamily: FONT.display, fontSize: 23, lineHeight: 27 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, backgroundColor: PAGE.chip, paddingHorizontal: 18, paddingVertical: 13 },
  main: { minHeight: 52, borderRadius: 26, backgroundColor: PAGE.tint, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  empty: { height: 120, borderRadius: 20, borderWidth: 1, borderStyle: 'dashed', borderColor: PAGE.tint, alignItems: 'center', justifyContent: 'center' },
});
