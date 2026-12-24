import { router, useLocalSearchParams } from 'expo-router';
import { Image, Linking, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back } from '../../components/Back';
import { Backdrop } from '../../components/Backdrop';
import { Button } from '../../components/Button';
import { PICTURES } from '../../data/pictures';
import { EVENTS, findEvent } from '../../lib/events';
import { sceneFor } from '../../lib/scenes';
import { cardLines, slotsFor, whatHappened, yearText, type HistoryEvent } from '../../lib/schedule';
import { SUPPORT_EMAIL } from '../../lib/support';
import { useSettings } from '../../lib/settings';
import { FONT, INK, SOFT } from '../../lib/theme';

const CC_BY_SA = 'https://creativecommons.org/licenses/by-sa/4.0/';
const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

const dateText = (event: HistoryEvent) => {
  const [month, day] = event.date.split('-').map(Number);
  // 2024 was a leap year, so 29 February works too.
  const text = new Date(2024, month - 1, day).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  return `${text} ${yearText(event.year)}`;
};

const reportUrl = (event: HistoryEvent) =>
  `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Pastember: ${dateText(event)}, ${whatHappened(event)}`)}`;

export default function Story() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { now } = useSettings();
  const event = findEvent(id);

  if (!event) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 16 }}>
        <Text style={styles.body}>This story isn’t in the app any more.</Text>
        <Button onPress={goBack} style={{ justifyContent: 'center' }}><Text style={styles.sectionTitle}>Back to today</Text></Button>
      </View>
    );
  }

  const scene = sceneFor(event);
  const photo = PICTURES[event.id];
  const { headline, support } = cardLines(event);
  const others = slotsFor(now, 'three', EVENTS).map((s) => s.event).filter((e) => e.id !== event.id && e.date === event.date);

  return (
    <View style={{ flex: 1, backgroundColor: scene.ground }}>
      <Backdrop event={event} fadeFrom={0.34} fadeTo={0.52} lift={height * 0.13} />
      <ScrollView contentContainerStyle={{ paddingTop: height * 0.49 }} showsVerticalScrollIndicator={false}>
        <View style={styles.block}>
          <Text style={[styles.headline, event.lead || event.title ? null : styles.plain]} accessibilityRole="header">{headline}</Text>
        </View>
        <View style={{ backgroundColor: scene.ground, paddingBottom: insets.bottom + 32 }}>
          <View style={[styles.block, { paddingTop: 20, gap: 14 }]}>
            <View>
              <Text style={[styles.when, { color: scene.tint }]}>{dateText(event)}{event.place ? `, ${event.place}` : ''}</Text>
              {event.lead ? <Text style={styles.title}>{support}</Text> : null}
            </View>
            {event.story.map((text) => <Text key={text} style={styles.body}>{text}</Text>)}
          </View>

          {photo ? (
            <View style={[styles.block, { paddingTop: 24 }]}>
              <View style={[styles.photo, { aspectRatio: photo.width / photo.height }]}>
                <Image source={photo.image} accessibilityLabel={photo.caption} style={{ width: '100%', height: '100%' }} />
              </View>
              <Text style={styles.photoCaption}>{photo.caption}</Text>
              <Text style={styles.credit}>
                Picture: {photo.credit}{' '}
                <Text style={styles.creditLink} accessibilityRole="link" onPress={() => Linking.openURL(photo.source).catch(() => {})}>Source</Text>
                {'  '}
                <Text style={styles.creditLink} accessibilityRole="link" onPress={() => Linking.openURL(photo.licenceUrl).catch(() => {})}>Licence</Text>
              </Text>
            </View>
          ) : null}

          {event.figure || event.today ? (
            <View style={[styles.panel, { backgroundColor: scene.tint }]}>
              <Text style={[styles.sectionTitle, { color: scene.ground }]}>How it shaped today</Text>
              {event.figure ? <Text style={[styles.figure, { color: scene.ground }]}>{event.figure}</Text> : null}
              {event.caption ? <Text style={[styles.caption, { color: scene.ground }]}>{event.caption}</Text> : null}
              <Text style={[styles.body, { color: scene.ground }]}>{event.impact ?? event.today}</Text>
            </View>
          ) : null}

          <View style={[styles.block, { paddingTop: 24 }]}>
            <Text style={styles.sectionTitle}>{event.sources.length > 1 ? 'Sources' : 'Source'}</Text>
            {event.sources.map(([name, url]) => (
              <Button key={url} onPress={() => Linking.openURL(url).catch(() => {})} style={{ justifyContent: 'center' }}>
                <Text style={styles.link}>{name}</Text>
              </Button>
            ))}
            {event.credit === 'Wikipedia' ? (
              <Text style={styles.credit}>
                Text from Wikipedia, shared under{' '}
                <Text style={styles.creditLink} accessibilityRole="link" onPress={() => Linking.openURL(CC_BY_SA).catch(() => {})}>CC BY-SA 4.0</Text>.
              </Text>
            ) : event.credit === 'Wikidata' ? (
              <Text style={styles.credit}>Text from Wikidata, free for any use (CC0).</Text>
            ) : null}
          </View>

          {SUPPORT_EMAIL ? (
            <View style={[styles.block, { paddingTop: 16 }]}>
              <Button onPress={() => Linking.openURL(reportUrl(event)).catch(() => {})} style={{ justifyContent: 'center' }}>
                <Text style={styles.link}>Report a problem with this story</Text>
              </Button>
            </View>
          ) : null}

          {others.length ? (
            <View style={[styles.block, { paddingTop: 24, gap: 10 }]}>
              <Text style={styles.sectionTitle}>Also on this day</Text>
              {others.map((other) => (
                <Button key={other.id} onPress={() => router.replace({ pathname: '/story/[id]', params: { id: other.id } })} style={[styles.other, { backgroundColor: scene.chip }]}>
                  <Text style={[styles.otherYear, { color: scene.tint }]}>{yearText(other.year)}</Text>
                  <Text style={styles.otherTitle}>{whatHappened(other, 80)}</Text>
                </Button>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>
      <Back onPress={goBack} label="Back to today" color={scene.chip} style={{ position: 'absolute', left: 16, top: insets.top + 12 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  block: { paddingHorizontal: 24 },
  headline: { color: INK, fontFamily: FONT.display, fontSize: 36, lineHeight: 42 },
  plain: { fontSize: 27, lineHeight: 33 },
  when: { fontFamily: FONT.medium, fontSize: 16, lineHeight: 22 },
  title: { color: INK, fontFamily: FONT.bold, fontSize: 20, lineHeight: 26, marginTop: 2 },
  body: { color: SOFT, fontFamily: FONT.body, fontSize: 17, lineHeight: 26 },
  panel: { marginTop: 28, paddingHorizontal: 24, paddingVertical: 26, gap: 8 },
  figure: { fontFamily: FONT.display, fontSize: 60, lineHeight: 68 },
  caption: { fontFamily: FONT.bold, fontSize: 16, lineHeight: 22 },
  sectionTitle: { color: INK, fontFamily: FONT.bold, fontSize: 17, lineHeight: 24 },
  link: { color: INK, fontFamily: FONT.body, fontSize: 16, textDecorationLine: 'underline' },
  photo: { borderRadius: 14, overflow: 'hidden' },
  photoCaption: { color: INK, fontFamily: FONT.medium, fontSize: 15, lineHeight: 21, marginTop: 10, marginBottom: 4 },
  creditLink: { textDecorationLine: 'underline' },
  credit: { color: SOFT, fontFamily: FONT.body, fontSize: 14, lineHeight: 20 },
  other: { flexDirection: 'row', alignItems: 'center', gap: 16, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 14 },
  otherYear: { fontFamily: FONT.display, fontSize: 26, lineHeight: 32 },
  otherTitle: { flex: 1, color: INK, fontFamily: FONT.medium, fontSize: 16, lineHeight: 21 },
});
