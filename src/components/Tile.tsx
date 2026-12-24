import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { sceneFor } from '../lib/scenes';
import { cardLines, yearText, type HistoryEvent } from '../lib/schedule';
import { FONT, INK, SOFT } from '../lib/theme';
import { Button } from './Button';
import { Crop } from './Drawing';

export const openStory = (id: string) => router.push({ pathname: '/story/[id]', params: { id } });

/** An event as a small picture card. Two sit side by side, or one fills the width with room for what happened. */
export function Tile({ event, width, large }: { event: HistoryEvent; width: number; large?: boolean }) {
  const scene = sceneFor(event);
  const { headline, support } = cardLines(event);
  return (
    <Button onPress={() => openStory(event.id)} label={`${yearText(event.year)}. ${headline}`} style={{ width, borderRadius: 20, overflow: 'hidden', backgroundColor: scene.ground, borderWidth: 1, borderColor: scene.chip }}>
      <Crop event={event} width={width - 2} height={width * (large ? 0.62 : 0.9)} from={large ? 230 : 180} />
      <View style={{ padding: large ? 18 : 12, gap: 4 }}>
        <Text style={[styles.year, { color: scene.tint, fontSize: large ? 24 : 19 }]}>{yearText(event.year)}</Text>
        <Text style={[styles.headline, large ? { fontSize: 25, lineHeight: 30 } : null]} numberOfLines={large ? undefined : 4}>{headline}</Text>
        {large ? <Text style={styles.support}>{support}</Text> : null}
      </View>
    </Button>
  );
}

const styles = StyleSheet.create({
  year: { fontFamily: FONT.display },
  headline: { color: INK, fontFamily: FONT.display, fontSize: 18, lineHeight: 22 },
  support: { color: SOFT, fontFamily: FONT.medium, fontSize: 15, lineHeight: 21, marginTop: 2 },
});
