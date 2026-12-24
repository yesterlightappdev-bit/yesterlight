import { HStack, Image, Rectangle, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import { aspectRatio, clipped, containerBackground, font, foregroundStyle, frame, lineLimit, minimumScaleFactor, padding, resizable, widgetAccentedRenderingMode } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';
import type { WidgetDay } from '../lib/widgetDays';

// Import this file only through src/lib/widgets.ts. Expo Go has no widgets, and loading this there would stop the app.
//
// A function marked 'widget' is turned into text and run by the widget itself, away from the app. It can use only its own
// arguments and the pieces imported above, so nothing else from the app may appear inside one.

/** The Home Screen: the day's drawing and how it shaped today. */
function Home(day: WidgetDay, { widgetFamily }: WidgetEnvironment) {
  'widget';
  const wide = widgetFamily === 'systemMedium';
  const large = widgetFamily === 'systemLarge';
  const picture = day.picture ? (
    <Image uiImage={day.picture} modifiers={[resizable(), widgetAccentedRenderingMode('desaturated'), aspectRatio({ contentMode: 'fill' })]} />
  ) : null;
  const words = (
    <VStack alignment="leading" spacing={large ? 6 : 2}>
      <Text modifiers={[font({ size: large ? 22 : 15, weight: 'semibold', design: 'serif' }), foregroundStyle(day.tint)]}>{day.year}</Text>
      <Text modifiers={[font({ size: large ? 26 : wide ? 18 : 14, weight: 'semibold', design: 'serif' }), foregroundStyle('#ffffff'), lineLimit(wide ? 5 : 4), minimumScaleFactor(0.75)]}>{day.headline}</Text>
      {large ? <Text modifiers={[font({ size: 15 }), foregroundStyle('#ffffffcc'), lineLimit(2)]}>{day.title}</Text> : null}
    </VStack>
  );
  if (wide) {
    return (
      <HStack spacing={0} modifiers={[containerBackground(day.ground, 'widget')]}>
        <ZStack modifiers={[frame({ minWidth: 0, maxWidth: 130, minHeight: 0, maxHeight: Infinity }), clipped()]}>{picture}</ZStack>
        <VStack alignment="leading" modifiers={[padding({ horizontal: 14, vertical: 12 }), frame({ maxWidth: Infinity, maxHeight: Infinity, alignment: 'leading' })]}>{words}</VStack>
      </HStack>
    );
  }
  return (
    <ZStack alignment="bottomLeading" modifiers={[containerBackground(day.ground, 'widget')]}>
      <VStack spacing={0}>
        <ZStack modifiers={[frame({ minWidth: 0, maxWidth: Infinity, minHeight: 0, maxHeight: Infinity }), clipped()]}>{picture}</ZStack>
        <Spacer minLength={large ? 90 : 44} />
      </VStack>
      <Rectangle modifiers={[foregroundStyle({ type: 'linearGradient', colors: [`${day.ground}00`, day.ground, day.ground], startPoint: { x: 0.5, y: 0.15 }, endPoint: { x: 0.5, y: 1 } })]} />
      <VStack alignment="leading" modifiers={[padding({ all: large ? 20 : 13 })]}>{words}</VStack>
    </ZStack>
  );
}

/** The Lock Screen, which the phone draws in one colour: words only. */
function Lock(day: WidgetDay, { widgetFamily }: WidgetEnvironment) {
  'widget';
  if (widgetFamily === 'accessoryInline') return <Text>{`${day.year}: ${day.title}`}</Text>;
  return (
    <Text modifiers={[font({ size: 14, weight: 'semibold' }), lineLimit(4), minimumScaleFactor(0.75), frame({ maxWidth: Infinity, maxHeight: Infinity, alignment: 'leading' }), containerBackground('#00000000', 'widget')]}>
      {day.headline}
    </Text>
  );
}

// The names match the ones in app.json.
export const homeWidget = createWidget<WidgetDay>('PastemberHome', Home);
export const lockWidget = createWidget<WidgetDay>('PastemberLock', Lock);
