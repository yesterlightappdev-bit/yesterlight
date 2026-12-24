import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSheetTop } from '../lib/feel';
import { FONT, INK, PAGE } from '../lib/theme';
import { Back } from './Back';

/** The plain reading pages: a back button and a title that stay put above whatever scrolls. */
export function PageFrame({ title, children }: { title: string; children: (bottom: number) => ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.page}>
      <View style={[styles.top, { paddingTop: useSheetTop() }]}>
        <Back label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} color={PAGE.chip} />
        <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.5}>{title}</Text>
      </View>
      {children(insets.bottom + 32)}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: PAGE.ground },
  top: { paddingHorizontal: 20, paddingBottom: 14, gap: 14, borderBottomWidth: 1, borderBottomColor: PAGE.chip },
  title: { color: INK, fontFamily: FONT.display, fontSize: 32, lineHeight: 40 },
});
