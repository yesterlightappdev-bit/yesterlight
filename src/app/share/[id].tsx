import * as Sharing from 'expo-sharing';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { PixelRatio, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import { Back } from '../../components/Back';
import { Button } from '../../components/Button';
import { Drawing, Fade } from '../../components/Drawing';
import { Icon } from '../../components/Icon';
import { Wordmark } from '../../components/Logo';
import { dateName } from '../../lib/calendar';
import { findEvent } from '../../lib/events';
import { bump, useSheetTop } from '../../lib/feel';
import { sceneFor } from '../../lib/scenes';
import { cardLines, yearText, type HistoryEvent } from '../../lib/schedule';
import { FONT, INK, PAGE, SOFT } from '../../lib/theme';

/** Turns an event into a picture to send to someone. It uses the app's own drawing, never the photo. */
export default function Share() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const top = useSheetTop();
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const [state, setState] = useState<'ready' | 'busy' | 'failed'>('ready');
  const card = useRef<ComponentRef<typeof View>>(null);
  const event = findEvent(id);
  if (!event) return <Redirect href="/" />;

  const width = Math.floor(Math.min(room.width, (room.height * 9) / 16));
  const share = async () => {
    bump();
    setState('busy');
    try {
      // 1080 x 1920 whatever the phone: the sizes asked for here are multiplied by the screen's own scale.
      const scale = PixelRatio.get();
      const file = await captureRef(card, { format: 'png', result: 'tmpfile', width: 1080 / scale, height: 1920 / scale });
      await Sharing.shareAsync(file, { mimeType: 'image/png', dialogTitle: 'Share this moment' });
      setState('ready');
    } catch {
      setState('failed');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE.ground, paddingTop: top, paddingBottom: insets.bottom + 16, paddingHorizontal: 20, gap: 16 }}>
      <Back label="Close" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} color={PAGE.chip} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} onLayout={(e) => setRoom(e.nativeEvent.layout)}>
        {width > 0 ? (
          <View style={{ borderRadius: 22, overflow: 'hidden' }}>
            <View ref={card} collapsable={false}><ShareCard event={event} width={width} /></View>
          </View>
        ) : null}
      </View>
      {state === 'failed' ? <Text style={styles.note}>That didn’t work. Please try again.</Text> : null}
      <Button onPress={share} disabled={state === 'busy'} style={styles.button}>
        <Icon name="share" color={PAGE.ground} />
        <Text style={styles.buttonText}>{state === 'busy' ? 'Making your picture' : 'Share this card'}</Text>
      </Button>
    </View>
  );
}

/** Sized from its width alone, so it looks the same on every phone, whatever text size is set. */
function ShareCard({ event, width }: { event: HistoryEvent; width: number }) {
  const scene = sceneFor(event);
  const { headline, support } = cardLines(event);
  const u = width / 360;
  const height = (width * 16) / 9;
  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: scene.ground }}>
      <View style={{ position: 'absolute', left: 0, top: -92 * u, width, height: (width * 844) / 390 }}><Drawing event={event} /></View>
      <Fade color={scene.ground} style={{ top: height * 0.5, height: height * 0.18 }} />
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: height * 0.32 + 1, backgroundColor: scene.ground }} />
      <Text allowFontScaling={false} style={{ position: 'absolute', left: 24 * u, top: 24 * u, color: INK, fontFamily: FONT.display, fontSize: 29 * u, lineHeight: 36 * u }}>{dateName(event.date)}</Text>
      <View style={{ position: 'absolute', left: 24 * u, right: 24 * u, bottom: 24 * u }}>
        <Text allowFontScaling={false} style={{ color: INK, fontFamily: FONT.display, fontSize: 30 * u, lineHeight: 35 * u }}>{headline}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 11 * u, marginTop: 11 * u, marginBottom: 20 * u }}>
          <Text allowFontScaling={false} style={{ color: scene.tint, fontFamily: FONT.display, fontSize: 22 * u, lineHeight: 28 * u }}>{yearText(event.year)}</Text>
          <Text allowFontScaling={false} style={{ flex: 1, color: SOFT, fontFamily: FONT.medium, fontSize: 14 * u, lineHeight: 19 * u }}>{support}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <Wordmark width={104 * u} />
          {/* The card travels without the app's credits, so it carries this itself. */}
          <Text allowFontScaling={false} style={{ color: SOFT, fontFamily: FONT.body, fontSize: 10.5 * u, lineHeight: 15 * u }}>AI-assisted drawing</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  note: { color: SOFT, fontFamily: FONT.medium, fontSize: 16, lineHeight: 22, textAlign: 'center' },
  button: { minHeight: 56, borderRadius: 28, backgroundColor: PAGE.tint, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  buttonText: { color: PAGE.ground, fontFamily: FONT.bold, fontSize: 17 },
});
