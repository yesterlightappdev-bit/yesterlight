import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back } from '../../components/Back';
import { Button } from '../../components/Button';
import { Drawing, Fade } from '../../components/Drawing';
import { Fall } from '../../components/Fall';
import { Icon } from '../../components/Icon';
import { openStory } from '../../components/Tile';
import { chainAfter, findChain, pictureOf, type Chain, type Step } from '../../lib/chains';
import { findEvent } from '../../lib/events';
import { useSheetTop } from '../../lib/feel';
import { sceneFor } from '../../lib/scenes';
import { FONT, INK, PAGE, SOFT } from '../../lib/theme';

const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** A trail, "How we got here". It is a fall through time, or with large letters one long page to read. */
export default function ChainScreen() {
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const insets = useSafeAreaInsets();
  const top = useSheetTop();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const large = useWindowDimensions().fontScale > 1.3;
  const chain = findChain(id);
  if (!chain) return <Redirect href="/" />;
  const { width, height } = size;
  return (
    <View style={{ flex: 1, backgroundColor: PAGE.ground }} onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}>
      {!height ? null : large ? <LongPage key={id} chain={chain} height={height} /> : (
        // A fresh one for each trail and size, so it always starts in the right place.
        <Fall key={`${id} ${width} ${height}`} chain={chain} from={from} width={width} height={height} top={top} inset={insets.bottom} onClose={close} />
      )}
    </View>
  );
}

/** With large letters a step can be taller than the screen, so the steps become one long page, oldest first. */
function LongPage({ chain, height }: { chain: Chain; height: number }) {
  const insets = useSafeAreaInsets();
  const top = useSheetTop();
  const last = chain.steps.length - 1;
  return (
    <View style={{ flex: 1 }}>
      <ScrollView showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="never">
        {chain.steps.map((step, i) => (
          <StepPage key={i} step={step} height={height} bottom={insets.bottom + (i === last ? 34 : 64)} title={i === 0 ? chain.title : undefined} next={i === last ? chainAfter(chain) : undefined} />
        ))}
      </ScrollView>
      <Back label="Close" onPress={close} color={PAGE.chip} style={{ position: 'absolute', left: 16, top }} />
    </View>
  );
}

function StepPage({ step, height, bottom, title, next }: { step: Step; height: number; bottom: number; title?: string; next?: Chain }) {
  const event = step.event_id ? findEvent(step.event_id) : undefined;
  const pictured = pictureOf(step);
  const scene = pictured ? sceneFor(pictured) : PAGE;
  return (
    <View style={{ overflow: 'hidden', backgroundColor: scene.ground, minHeight: height, paddingTop: height * 0.4 }}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: -height * (height < 740 ? 0.15 : 0.06), height }}>
        {pictured ? <Drawing event={pictured} /> : null}
      </View>
      <View style={[styles.words, { paddingBottom: bottom }]}>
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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  words: { paddingHorizontal: 24 },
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
  small: { color: SOFT, fontFamily: FONT.medium, fontSize: 15, lineHeight: 20 },
});
