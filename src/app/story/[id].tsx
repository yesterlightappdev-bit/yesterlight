import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Animated, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back } from '../../components/Back';
import { Button } from '../../components/Button';
import { Drawing, Fade } from '../../components/Drawing';
import { StoryBody } from '../../components/StoryBody';
import { findEvent } from '../../lib/events';
import { NATIVE, useSheetTop } from '../../lib/feel';
import { sceneFor } from '../../lib/scenes';
import { cardLines, yearText } from '../../lib/schedule';
import { FONT, INK, SOFT } from '../../lib/theme';

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** A story opened from anywhere but its own card. It comes up from the bottom, and a swipe down puts it away. */
export default function Story() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const window = useWindowDimensions();
  const [height, setHeight] = useState(window.height);
  const insets = useSafeAreaInsets();
  const top = useSheetTop();
  const scroll = useRef(new Animated.Value(0)).current;
  const event = findEvent(id);

  if (!event) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 16 }}>
        <Text style={styles.missing}>This story isn’t in the app any more.</Text>
        <Button onPress={goBack} style={{ justifyContent: 'center' }}><Text style={[styles.missing, { textDecorationLine: 'underline' }]}>Back to today</Text></Button>
      </View>
    );
  }

  const scene = sceneFor(event);
  const { headline, support } = cardLines(event);
  return (
    <View style={{ flex: 1, backgroundColor: scene.ground }} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateY: scroll.interpolate({ inputRange: [0, height], outputRange: [-height * 0.13, -height * 0.43] }) }] }]}>
        <Drawing event={event} />
      </Animated.View>
      <Animated.ScrollView
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scroll } } }], { useNativeDriver: NATIVE })}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: height * 0.47 }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.words}>
          <Fade color={scene.ground} style={{ top: -height * 0.14, height: height * 0.18 + 1 }} />
          <View style={{ position: 'absolute', left: 0, right: 0, top: height * 0.04, height: height * 2, backgroundColor: scene.ground }} />
          <Text style={styles.headline} accessibilityRole="header">{headline}</Text>
          <View style={styles.support}>
            <Text style={[styles.year, { color: scene.tint }]}>{yearText(event.year)}</Text>
            <Text style={styles.supportText}>{support}</Text>
          </View>
        </View>
        <StoryBody event={event} />
        <View style={{ height: insets.bottom + 40, backgroundColor: scene.ground }} />
      </Animated.ScrollView>
      <Back onPress={goBack} label="Close the story" color={scene.chip} style={{ position: 'absolute', left: 16, top }} />
    </View>
  );
}

const styles = StyleSheet.create({
  words: { paddingHorizontal: 24 },
  headline: { color: INK, fontFamily: FONT.display, fontSize: 34, lineHeight: 40 },
  support: { flexDirection: 'row', alignItems: 'baseline', gap: 14, marginTop: 14 },
  year: { fontFamily: FONT.display, fontSize: 26, lineHeight: 32 },
  missing: { color: SOFT, fontFamily: FONT.medium, fontSize: 17, lineHeight: 24 },
  supportText: { flex: 1, color: SOFT, fontFamily: FONT.medium, fontSize: 16, lineHeight: 22 },
});
