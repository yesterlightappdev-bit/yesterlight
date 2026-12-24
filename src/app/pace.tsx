import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { Wordmark } from '../components/Logo';
import { tick } from '../lib/feel';
import { EVENTS } from '../lib/events';
import { sendTest } from '../lib/notifications';
import { PAGE_NAMES, PAGES } from '../lib/pages';
import { sceneFor } from '../lib/scenes';
import { currentIndex, PACES, slotsFor } from '../lib/schedule';
import { useSettings } from '../lib/settings';
import { FONT, INK, SOFT } from '../lib/theme';

export default function PaceScreen() {
  const { pace, setPace, lockScreen, setLockScreen, now } = useSettings();
  const insets = useSafeAreaInsets();
  const [blocked, setBlocked] = useState(false);
  const [sent, setSent] = useState(false);
  const slots = slotsFor(now, pace, EVENTS);
  const event = slots[currentIndex(slots, now)].event;
  const scene = sceneFor(event);

  return (
    <ScrollView style={{ backgroundColor: scene.ground }} contentContainerStyle={[styles.page, { paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.brand}><Wordmark width={190} /></View>

      <Text style={styles.heading} accessibilityRole="header">On your lock screen</Text>

      <View style={[styles.row, { backgroundColor: scene.chip }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>Show events there</Text>
          <Text style={styles.note}>They arrive as quiet notifications</Text>
        </View>
        <Switch
          value={lockScreen}
          accessibilityLabel="Show events on the lock screen"
          onValueChange={async (on) => setBlocked(!(await setLockScreen(on)))}
          trackColor={{ true: scene.tint, false: '#8a8792' }}
        />
      </View>
      {blocked ? (
        <View style={{ gap: 4 }}>
          <Text style={styles.note}>Notifications are turned off for this app in your phone’s settings.</Text>
          <Button onPress={() => Linking.openSettings()} style={{ justifyContent: 'center' }}><Text style={[styles.name, { textDecorationLine: 'underline' }]}>Open settings</Text></Button>
        </View>
      ) : null}
      {lockScreen ? (
        <Button onPress={() => sendTest(event).then(() => setSent(true), () => {})} style={styles.outline}>
          <Text style={styles.name}>{sent ? 'On its way. Lock your phone now' : 'Send one in 10 seconds'}</Text>
        </Button>
      ) : null}

      <Text style={[styles.heading, { marginTop: 18 }]} accessibilityRole="header">How often?</Text>
      {PACES.map((p) => {
        const on = p.id === pace;
        const ink = on ? scene.ground : INK;
        return (
          <Button key={p.id} selected={on} onPress={() => { setPace(p.id); tick(); }} style={[styles.row, { backgroundColor: on ? scene.tint : scene.chip }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: ink }]}>{p.name}</Text>
              <Text style={[styles.note, { color: ink }]}>{p.note}</Text>
            </View>
          </Button>
        );
      })}

      <Button onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={[styles.outline, { marginTop: 10 }]}>
        <Text style={styles.name}>Done</Text>
      </Button>

      <View style={styles.pages}>
        {PAGE_NAMES.map((name) => (
          <Button key={name} onPress={() => router.push({ pathname: '/page/[name]', params: { name } })} style={{ justifyContent: 'center' }}>
            <Text style={styles.link}>{PAGES[name].title}</Text>
          </Button>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20, paddingTop: 32, gap: 12 },
  heading: { color: INK, fontFamily: FONT.display, fontSize: 32, lineHeight: 40 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, paddingHorizontal: 18, paddingVertical: 14 },
  name: { color: INK, fontFamily: FONT.bold, fontSize: 17, lineHeight: 24 },
  note: { color: SOFT, fontFamily: FONT.body, fontSize: 15, lineHeight: 21 },
  brand: { marginBottom: 10 },
  pages: { marginTop: 14 },
  link: { color: INK, fontFamily: FONT.body, fontSize: 16, lineHeight: 22, textDecorationLine: 'underline' },
  outline: { minHeight: 52, borderRadius: 26, borderWidth: 2, borderColor: INK, alignItems: 'center', justifyContent: 'center' },
});
