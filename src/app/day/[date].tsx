import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { Button } from '../../components/Button';
import { PageFrame } from '../../components/PageFrame';
import { Tile } from '../../components/Tile';
import { dateName, isDate } from '../../lib/calendar';
import { EVENTS } from '../../lib/events';
import { bump } from '../../lib/feel';
import { useShelf } from '../../lib/shelf';
import { FONT, INK, PAGE, SOFT } from '../../lib/theme';

const EDGE = 20;

export default function Day() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const { width } = useWindowDimensions();
  const { dates, saveDate, removeDate } = useShelf();
  const [name, setName] = useState('');
  if (!isDate(date)) return <Redirect href="/" />;
  const own = dates.find((d) => d.date === date);
  const save = () => {
    if (!name.trim()) return;
    saveDate(date, name.trim());
    setName('');
    bump();
  };

  return (
    <PageFrame title={own ? `${own.name}, ${dateName(date)}` : dateName(date)}>
      {(bottom) => (
        <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: EDGE, paddingBottom: bottom, gap: 16 }}>
          {(EVENTS[date] ?? []).map((event) => <Tile key={event.id} event={event} width={width - EDGE * 2} large />)}

          <View style={styles.own}>
            {own ? (
              <>
                <Text style={styles.name}>Saved as “{own.name}”</Text>
                <Button onPress={() => removeDate(date)} style={{ justifyContent: 'center' }}><Text style={[styles.note, { textDecorationLine: 'underline' }]}>Remove it</Text></Button>
              </>
            ) : (
              <>
                <Text style={styles.name}>Is this day special to you?</Text>
                <Text style={styles.note}>Give it a name and it joins your dates. It stays on this phone.</Text>
                <View style={styles.form}>
                  <TextInput value={name} onChangeText={setName} onSubmitEditing={save} placeholder="Mum’s birthday" placeholderTextColor="#a99bb3" accessibilityLabel="Name for this day" maxLength={30} returnKeyType="done" autoCapitalize="sentences" style={styles.input} />
                  <Button onPress={save} disabled={!name.trim()} style={[styles.save, !name.trim() && { backgroundColor: '#8c7a63' }]}><Text style={[styles.name, { color: PAGE.ground }]}>Save</Text></Button>
                </View>
              </>
            )}
          </View>
        </ScrollView>
      )}
    </PageFrame>
  );
}

const styles = StyleSheet.create({
  own: { marginTop: 8, padding: 18, borderRadius: 20, backgroundColor: PAGE.chip, gap: 4 },
  name: { color: INK, fontFamily: FONT.bold, fontSize: 17, lineHeight: 24 },
  note: { color: SOFT, fontFamily: FONT.body, fontSize: 16, lineHeight: 23 },
  form: { flexDirection: 'row', gap: 10, marginTop: 10 },
  input: { flex: 1, minWidth: 0, minHeight: 50, borderRadius: 16, paddingHorizontal: 16, backgroundColor: PAGE.ground, color: INK, fontFamily: FONT.medium, fontSize: 17 },
  save: { minHeight: 50, borderRadius: 16, paddingHorizontal: 20, justifyContent: 'center', backgroundColor: PAGE.tint },
});
