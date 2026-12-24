import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { PageFrame } from '../components/PageFrame';
import LICENCES from '../data/licences.json';
import { FONT, INK, PAGE, SOFT } from '../lib/theme';

// Licence files break their lines for a wide screen. Join them up again, but keep the paragraphs.
const reflow = (text: string) => text.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).join('\n\n');

export default function Licences() {
  const [shown, setShown] = useState<number | null>(null);
  return (
    <PageFrame title="Software licences">
      {(bottom) => (
        <FlatList
          data={LICENCES}
          extraData={shown}
          keyExtractor={(item) => item.names[0]}
          contentContainerStyle={{ padding: 20, paddingBottom: bottom, gap: 10 }}
          ListHeaderComponent={<Text style={styles.body}>Pastember is built with these, and we’re grateful to the people who made them. Tap one to read its licence.</Text>}
          renderItem={({ item, index }) => (
            <View style={styles.item}>
              <Button onPress={() => setShown(shown === index ? null : index)} selected={shown === index} style={styles.row}>
                <Text style={styles.names}>{item.names.join(', ')}</Text>
                <Text style={styles.licence}>{item.licence}</Text>
              </Button>
              {shown === index ? <Text style={styles.text}>{reflow(item.text)}</Text> : null}
            </View>
          )}
        />
      )}
    </PageFrame>
  );
}

const styles = StyleSheet.create({
  body: { color: SOFT, fontFamily: FONT.body, fontSize: 17, lineHeight: 26, marginBottom: 8 },
  item: { backgroundColor: PAGE.chip, borderRadius: 16 },
  row: { paddingHorizontal: 16, paddingVertical: 12, justifyContent: 'center' },
  names: { color: INK, fontFamily: FONT.medium, fontSize: 16, lineHeight: 22 },
  licence: { color: SOFT, fontFamily: FONT.body, fontSize: 14, lineHeight: 20 },
  text: { color: SOFT, fontFamily: FONT.body, fontSize: 14, lineHeight: 20, paddingHorizontal: 16, paddingBottom: 16 },
});
