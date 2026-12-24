import Constants from 'expo-constants';
import { Directory, File } from 'expo-file-system';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { EVENTS } from '../lib/events';
import { dayKey, type HistoryEvent } from '../lib/schedule';
import { useSettings } from '../lib/settings';
import { daysAhead, pictureFile, PICTURES_AHEAD, widgetDay } from '../lib/widgetDays';
import { widgets } from '../lib/widgets';
import { Crop } from './Drawing';

const SIDE = 200;
const version = Constants.expoConfig?.version ?? '0';

/** Keeps the widgets filled with the coming days. Shows nothing itself. */
export const WidgetFeeder = () => (widgets ? <Feeder widgets={widgets} /> : null);

/**
 * Widgets can't draw our pictures, so each one is drawn once off the edge of the screen and saved as a photo.
 * The words go in first, and the pictures follow when they are ready.
 */
function Feeder({ widgets: { homeWidget, lockWidget, directory } }: { widgets: NonNullable<typeof widgets> }) {
  const { now } = useSettings();
  const today = dayKey(now);
  const [waiting, setWaiting] = useState<HistoryEvent[]>([]);
  const frame = useRef<ComponentRef<typeof View>>(null);
  const next = waiting[0];
  const fileFor = (event: HistoryEvent) => new File(directory, pictureFile(event, version));

  const fill = () => {
    const entries = daysAhead(now, EVENTS).map(({ date, event }, i) => {
      const file = fileFor(event);
      return { date, props: widgetDay(event, i < PICTURES_AHEAD && file.exists ? file.uri : undefined) };
    });
    homeWidget.updateTimeline(entries);
    lockWidget.updateTimeline(entries.map(({ date, props: { picture, ...props } }) => ({ date, props })));
  };

  useEffect(() => {
    const near = daysAhead(now, EVENTS).slice(0, PICTURES_AHEAD).map(({ event }) => event);
    const keep = new Set(near.map((event) => fileFor(event).name));
    for (const item of new Directory(directory).list()) {
      if (item instanceof File && item.extension === '.jpg' && !keep.has(item.name)) item.delete();
    }
    fill();
    setWaiting(near.filter((event) => !fileFor(event).exists));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today]);

  useEffect(() => {
    if (!next) return;
    let stopped = false;
    // A moment for the drawing to reach the screen before it is photographed.
    const timer = setTimeout(async () => {
      try {
        const shot = await captureRef(frame, { format: 'jpg', quality: 0.85, width: SIDE * 2, height: SIDE * 2 });
        if (stopped) return;
        const file = fileFor(next);
        if (!file.exists) await new File(shot).move(file);
      } catch {
        // That day keeps its words and colour.
      }
      if (stopped) return;
      if (waiting.length === 1) fill();
      setWaiting((all) => all.slice(1));
    }, 400);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next]);

  return next ? (
    <View ref={frame} collapsable={false} pointerEvents="none" style={{ position: 'absolute', left: -SIDE * 2, top: 0 }}>
      <Crop key={next.id} event={next} width={SIDE} height={SIDE} />
    </View>
  ) : null;
}
