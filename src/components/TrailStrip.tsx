import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { CHAINS, pictureOf } from '../lib/chains';
import { sceneFor } from '../lib/scenes';
import { trailFor, type HistoryEvent } from '../lib/schedule';
import { FONT, INK, PAGE, SOFT } from '../lib/theme';
import { Button } from './Button';
import { Crop } from './Drawing';
import { Icon } from './Icon';

/** Room the strip takes on the front card. */
export const STRIP = 90;
const DOT = 46;

export const openTrail = (id: string) => router.push({ pathname: '/chain/[id]', params: { id } });

/** The day's trail at the foot of the front card: where it starts, where it ends, and the thread between. */
export function TrailStrip({ event }: { event: HistoryEvent }) {
  const { chain, step } = trailFor(event, CHAINS);
  const scene = sceneFor(event);
  const kicker = step ? `Step ${step} of ${chain.steps.length} on a trail` : 'Follow a trail';
  return (
    <Button onPress={() => openTrail(chain.id)} label={`${kicker}: ${chain.title}`} style={[styles.strip, { backgroundColor: scene.chip }]}>
      <View style={styles.ends}>
        <View style={styles.thread} />
        {[chain.steps[0], chain.steps[chain.steps.length - 1]].map((end, i) => {
          const pictured = pictureOf(end);
          return (
            <View key={i} style={[styles.end, { borderColor: i ? PAGE.tint : scene.tint }]}>
              {pictured ? <Crop event={pictured} width={DOT} height={DOT} from={165} /> : null}
            </View>
          );
        })}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.kicker, step ? { color: scene.tint } : null]} numberOfLines={1} maxFontSizeMultiplier={1.2}>{kicker}</Text>
        <Text style={styles.title} numberOfLines={2} maxFontSizeMultiplier={1.2}>{chain.title}</Text>
      </View>
      <Icon name="next" color={INK} size={20} />
    </Button>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 78, borderRadius: 26, paddingLeft: 12, paddingRight: 14 },
  ends: { flexDirection: 'row', gap: 10 },
  thread: { position: 'absolute', left: DOT / 2, right: DOT / 2, top: DOT / 2 - 1, height: 3, backgroundColor: PAGE.tint },
  end: { width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  kicker: { color: SOFT, fontFamily: FONT.medium, fontSize: 14, lineHeight: 19 },
  title: { color: INK, fontFamily: FONT.display, fontSize: 18, lineHeight: 21 },
});
