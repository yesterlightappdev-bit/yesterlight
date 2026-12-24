import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Button } from '../components/Button';
import { PageFrame } from '../components/PageFrame';
import { daysIn, keyFor, MONTHS } from '../lib/calendar';
import { tick } from '../lib/feel';
import { useSettings } from '../lib/settings';
import { useShelf } from '../lib/shelf';
import { FONT, INK, PAGE } from '../lib/theme';

const EDGE = 20;
const GAP = 8;

/** Pick a month, then a day. There is no year, because every year's events are in the answer. */
export default function Dates() {
  const { now } = useSettings();
  const { dates } = useShelf();
  const { width } = useWindowDimensions();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const quarter = Math.floor((width - EDGE * 2 - GAP * 3) / 4);
  const seventh = Math.floor((width - EDGE * 2 - GAP * 6) / 7);

  return (
    <PageFrame title="Look up a date">
      {(bottom) => (
        <ScrollView contentContainerStyle={{ padding: EDGE, paddingBottom: bottom, gap: 26 }}>
          <View style={styles.grid}>
            {MONTHS.map((name, i) => {
              const on = month === i + 1;
              return (
                <Button key={name} label={name} selected={on} onPress={() => { setMonth(i + 1); tick(); }} style={[styles.cell, { width: quarter, backgroundColor: on ? PAGE.tint : PAGE.chip }]}>
                  <Text style={[styles.month, on && { color: PAGE.ground }]} maxFontSizeMultiplier={1.3}>{name.slice(0, 3)}</Text>
                </Button>
              );
            })}
          </View>
          <View style={styles.grid}>
            {Array.from({ length: daysIn(month) }, (_, i) => {
              const date = keyFor(month, i + 1);
              const kept = dates.some((d) => d.date === date);
              return (
                <Button key={date} label={`${i + 1} ${MONTHS[month - 1]}`} onPress={() => router.push({ pathname: '/day/[date]', params: { date } })} style={[styles.cell, { width: seventh, borderWidth: kept ? 2 : 0, borderColor: PAGE.tint }]}>
                  <Text style={styles.day} maxFontSizeMultiplier={1.2}>{i + 1}</Text>
                </Button>
              );
            })}
          </View>
        </ScrollView>
      )}
    </PageFrame>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  cell: { height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  month: { color: INK, fontFamily: FONT.bold, fontSize: 16 },
  day: { color: INK, fontFamily: FONT.display, fontSize: 23, lineHeight: 30 },
});
