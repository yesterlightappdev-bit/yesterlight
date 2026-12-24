import { router, useLocalSearchParams } from 'expo-router';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PageFrame } from '../../components/PageFrame';
import { PAGES, type PageName, type Span } from '../../lib/pages';
import { FONT, INK, PAGE, SOFT } from '../../lib/theme';

const open = (url: string) => {
  if (!url.startsWith('app:')) return void Linking.openURL(url).catch(() => {});
  const name = url.slice(4);
  if (name === 'licences') router.push('/licences');
  else router.push({ pathname: '/page/[name]', params: { name } });
};

const Words = ({ spans }: { spans: Span[] }) =>
  spans.map(({ text, bold, url }, i) =>
    url ? (
      <Text key={i} style={styles.link} accessibilityRole="link" onPress={() => open(url)}>{text}</Text>
    ) : (
      <Text key={i} style={bold ? styles.bold : null}>{text}</Text>
    ),
  );

export default function PageScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const page = name in PAGES ? PAGES[name as PageName] : PAGES.privacy;
  return (
    <PageFrame title={page.title}>
      {(bottom) => (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottom }]}>
          {page.draft ? <Text style={styles.draft}>This is a draft. The words in square brackets are still to be decided.</Text> : null}
          {page.blocks.map((block, i) =>
            block.kind === 'heading' ? (
              <Text key={i} style={styles.heading} accessibilityRole="header"><Words spans={block.spans} /></Text>
            ) : block.kind === 'bullet' ? (
              <View key={i} style={styles.bullet}>
                <View style={styles.dot} />
                <Text style={[styles.body, { flex: 1 }]}><Words spans={block.spans} /></Text>
              </View>
            ) : block.kind === 'source' ? (
              <View key={i} style={styles.source}>
                <Text style={[styles.body, styles.bold]}><Words spans={block.spans} /></Text>
                <Text style={styles.body}><Words spans={block.from} /></Text>
                <Text style={styles.body}>Licence: <Words spans={block.licence} /></Text>
              </View>
            ) : (
              <Text key={i} style={styles.body}><Words spans={block.spans} /></Text>
            ),
          )}
        </ScrollView>
      )}
    </PageFrame>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 20, gap: 12 },
  heading: { color: INK, fontFamily: FONT.bold, fontSize: 20, lineHeight: 27, marginTop: 14 },
  body: { color: SOFT, fontFamily: FONT.body, fontSize: 17, lineHeight: 26 },
  bold: { color: INK, fontFamily: FONT.bold },
  link: { color: INK, textDecorationLine: 'underline' },
  bullet: { flexDirection: 'row', gap: 12 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: PAGE.tint, marginTop: 10 },
  source: { backgroundColor: PAGE.chip, borderRadius: 16, padding: 16, gap: 4 },
  draft: { color: PAGE.ground, backgroundColor: PAGE.tint, borderRadius: 14, overflow: 'hidden', padding: 14, fontFamily: FONT.medium, fontSize: 16, lineHeight: 22 },
});
