import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Animated, Image, Linking, StyleSheet, Text, View } from 'react-native';
import { PICTURES } from '../data/pictures';
import { dateName } from '../lib/calendar';
import { chainsWith } from '../lib/chains';
import { bump, NATIVE } from '../lib/feel';
import { longStory } from '../lib/long';
import { sceneFor } from '../lib/scenes';
import { whatHappened, yearText, type HistoryEvent } from '../lib/schedule';
import { useShelf } from '../lib/shelf';
import { SUPPORT_EMAIL } from '../lib/support';
import { FONT, INK, SOFT } from '../lib/theme';
import { Button } from './Button';
import { Icon } from './Icon';
import { openTrail } from './TrailStrip';

const CC_BY_SA = 'https://creativecommons.org/licenses/by-sa/4.0/';
const dateText = (event: HistoryEvent) => `${dateName(event.date)} ${yearText(event.year)}`;
const reportUrl = (event: HistoryEvent) =>
  `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Pastember: ${dateText(event)}, ${whatHappened(event)}`)}`;
const open = (url: string) => Linking.openURL(url).catch(() => {});

/** Everything under the headline. */
export function StoryBody({ event }: { event: HistoryEvent }) {
  const scene = sceneFor(event);
  const photo = PICTURES[event.id];

  return (
    <View style={{ backgroundColor: scene.ground }}>
      <View style={[styles.block, { paddingTop: 14, gap: 16 }]}>
        <Text style={[styles.when, { color: scene.tint }]}>{dateText(event)}{event.place ? `, ${event.place}` : ''}</Text>
        <View style={styles.actions}>
          <Keep event={event} />
          <Button onPress={() => router.push({ pathname: '/share/[id]', params: { id: event.id } })} style={[styles.action, { backgroundColor: scene.chip }]}>
            <Icon name="share" color={INK} size={20} />
            <Text style={styles.actionText}>Share</Text>
          </Button>
        </View>
        {event.story.map((text) => <Text key={text} style={styles.body}>{text}</Text>)}
      </View>

      {photo ? (
        <View style={[styles.block, { paddingTop: 26 }]}>
          <View style={[styles.photo, { aspectRatio: photo.width / photo.height }]}>
            <Image source={photo.image} accessibilityLabel={photo.caption} style={{ width: '100%', height: '100%' }} />
          </View>
          <Text style={styles.photoCaption}>{photo.caption}</Text>
          <Text style={styles.credit}>
            Picture: {photo.credit}{' '}
            <Text style={styles.creditLink} accessibilityRole="link" onPress={() => open(photo.source)}>Source</Text>
            {'  '}
            <Text style={styles.creditLink} accessibilityRole="link" onPress={() => open(photo.licenceUrl)}>Licence</Text>
          </Text>
        </View>
      ) : null}

      {longStory(event.id).map(({ h, p }) => (
        <View key={h} style={[styles.block, styles.section]}>
          <Text style={styles.heading} accessibilityRole="header">{h}</Text>
          {p.map((text) => <Text key={text} style={styles.body}>{text}</Text>)}
        </View>
      ))}

      {event.figure || event.today ? (
        <View style={[styles.panel, { backgroundColor: scene.tint }]}>
          <Text style={[styles.sectionTitle, { color: scene.ground }]} accessibilityRole="header">How it shaped today</Text>
          {event.figure ? <Text style={[styles.figure, { color: scene.ground }]}>{event.figure}</Text> : null}
          {event.caption ? <Text style={[styles.caption, { color: scene.ground }]}>{event.caption}</Text> : null}
          <Text style={[styles.body, { color: scene.ground }]}>{event.impact ?? event.today}</Text>
        </View>
      ) : null}

      {chainsWith(event.id).map((chain) => (
        <View key={chain.id} style={[styles.block, { paddingTop: 28 }]}>
          <Button onPress={() => openTrail(chain.id, event.id)} style={[styles.chain, { backgroundColor: scene.chip }]}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.chainKicker}>This story is on a trail</Text>
              <Text style={styles.chainTitle}>{chain.title}</Text>
            </View>
            <Icon name="next" color={INK} />
          </Button>
        </View>
      ))}

      <View style={[styles.block, { paddingTop: 26 }]}>
        <Sources list={event.sources} />
        {event.credit === 'Wikipedia' ? (
          <Text style={styles.credit}>
            Text from Wikipedia, shared under{' '}
            <Text style={styles.creditLink} accessibilityRole="link" onPress={() => open(CC_BY_SA)}>CC BY-SA 4.0</Text>.
          </Text>
        ) : event.credit === 'Wikidata' ? (
          <Text style={styles.credit}>Text from Wikidata, free for any use (CC0).</Text>
        ) : null}
        {SUPPORT_EMAIL ? (
          <Button onPress={() => open(reportUrl(event))} style={{ justifyContent: 'center' }}>
            <Text style={styles.link}>Report a problem with this story</Text>
          </Button>
        ) : null}
      </View>
    </View>
  );
}

/** Where the story comes from. A long list starts folded. */
function Sources({ list }: { list: HistoryEvent['sources'] }) {
  const [all, setAll] = useState(list.length <= 4);
  return (
    <>
      <Text style={styles.sectionTitle} accessibilityRole="header">{list.length > 1 ? 'Sources' : 'Source'}</Text>
      {(all ? list : list.slice(0, 3)).map(([name, url]) => (
        <Button key={url} onPress={() => open(url)} style={{ justifyContent: 'center' }}>
          <Text style={styles.link}>{name}</Text>
        </Button>
      ))}
      {all ? null : (
        <Button onPress={() => setAll(true)} style={{ justifyContent: 'center' }}>
          <Text style={styles.more}>Show all {list.length} sources</Text>
        </Button>
      )}
    </>
  );
}

/** The heart. It swells for a moment when a story is saved. */
function Keep({ event }: { event: HistoryEvent }) {
  const { favourites, toggleFavourite } = useShelf();
  const scene = sceneFor(event);
  const on = favourites.includes(event.id);
  const swell = useRef(new Animated.Value(1)).current;
  const press = () => {
    toggleFavourite(event.id);
    bump();
    if (on) return;
    swell.setValue(1.7);
    Animated.spring(swell, { toValue: 1, friction: 4, tension: 90, useNativeDriver: NATIVE }).start();
  };
  return (
    <Button onPress={press} selected={on} label={on ? 'Saved. Tap to remove from your saved stories' : 'Save this story'} style={[styles.action, { backgroundColor: on ? scene.tint : scene.chip }]}>
      <Animated.View style={{ transform: [{ scale: swell }] }}>
        <Icon name="heart" color={on ? scene.ground : INK} size={20} filled={on} />
      </Animated.View>
      <Text style={[styles.actionText, on && { color: scene.ground }]}>{on ? 'Saved' : 'Save'}</Text>
    </Button>
  );
}

const styles = StyleSheet.create({
  block: { paddingHorizontal: 24 },
  when: { fontFamily: FONT.medium, fontSize: 16, lineHeight: 22 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 9, borderRadius: 24, paddingLeft: 17, paddingRight: 20 },
  actionText: { color: INK, fontFamily: FONT.medium, fontSize: 16 },
  body: { color: SOFT, fontFamily: FONT.body, fontSize: 17, lineHeight: 26 },
  section: { paddingTop: 32, gap: 12 },
  heading: { color: INK, fontFamily: FONT.display, fontSize: 26, lineHeight: 31 },
  panel: { marginTop: 30, paddingHorizontal: 24, paddingVertical: 28, gap: 8 },
  figure: { fontFamily: FONT.display, fontSize: 60, lineHeight: 68 },
  caption: { fontFamily: FONT.bold, fontSize: 16, lineHeight: 22 },
  sectionTitle: { color: INK, fontFamily: FONT.bold, fontSize: 17, lineHeight: 24 },
  link: { color: INK, fontFamily: FONT.body, fontSize: 16, textDecorationLine: 'underline' },
  more: { color: INK, fontFamily: FONT.bold, fontSize: 16 },
  photo: { borderRadius: 14, overflow: 'hidden' },
  photoCaption: { color: INK, fontFamily: FONT.medium, fontSize: 15, lineHeight: 21, marginTop: 10, marginBottom: 4 },
  creditLink: { textDecorationLine: 'underline' },
  credit: { color: SOFT, fontFamily: FONT.body, fontSize: 14, lineHeight: 20 },
  chain: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, paddingHorizontal: 20, paddingVertical: 18 },
  chainKicker: { color: SOFT, fontFamily: FONT.medium, fontSize: 15, lineHeight: 21 },
  chainTitle: { color: INK, fontFamily: FONT.display, fontSize: 24, lineHeight: 29 },
});
