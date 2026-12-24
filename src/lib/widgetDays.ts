// What the widgets show and when. No React or Expo in here, so it can be tested on its own.
import { sceneFor, sceneName } from './scenes.ts';
import { cardLines, dayKey, whatHappened, yearText, type EventsByDay, type HistoryEvent } from './schedule.ts';

export type WidgetDay = {
  year: string;
  headline: string;
  title: string;
  ground: string;
  tint: string;
  picture?: string; // a file the widget can read
};

/** The widgets are filled this far ahead each time the app is open. */
export const DAYS_AHEAD = 30;
/** A widget gets little memory, so only the nearest days have a picture. The rest are words on their own colour. */
export const PICTURES_AHEAD = 10;

/** The day's event for each of the coming days, changing at midnight. The first one starts at once. */
export const daysAhead = (now: Date, events: EventsByDay): { date: Date; event: HistoryEvent }[] =>
  Array.from({ length: DAYS_AHEAD }, (_, i) => {
    const date = i ? new Date(now.getFullYear(), now.getMonth(), now.getDate() + i) : now;
    return { date, event: events[dayKey(date)][0] };
  });

export function widgetDay(event: HistoryEvent, picture?: string): WidgetDay {
  const { ground, tint } = sceneFor(event);
  return { year: yearText(event.year), headline: cardLines(event).headline, title: whatHappened(event), ground, tint, ...(picture ? { picture } : null) };
}

/** A file name for an event's drawing. It carries the app's version, so an update that changes drawings makes them afresh. */
export const pictureFile = (event: HistoryEvent, version: string) => `${version}-${sceneName(event)}`.replace(/[^\w.-]/g, '_') + '.jpg';
