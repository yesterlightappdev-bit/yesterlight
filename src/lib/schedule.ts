// Which event shows when. No React or Expo in here, so it can be tested on its own.

export type Pace = 'one' | 'three' | 'hourly';

export type HistoryEvent = {
  id: string;
  date: string; // MM-DD
  year: number; // negative means BC
  category: string;
  story: string[];
  sources: [name: string, url: string][];
  title?: string; // missing on events taken straight from Wikipedia
  lead?: string; // the headline: how the past shaped today, clear on its own
  today?: string; // a link to today that needs the title first
  place?: string;
  scene?: string;
  figure?: string;
  caption?: string;
  impact?: string;
  credit?: 'Wikipedia' | 'Wikidata'; // the words are taken straight from there
};
export type EventsByDay = Record<string, HistoryEvent[]>;
export type Slot = { at: Date; event: HistoryEvent };

export const PACES: { id: Pace; name: string; note: string }[] = [
  { id: 'one', name: 'One a day', note: 'One event, there from morning to night' },
  { id: 'three', name: 'Three a day', note: 'Morning, lunchtime and evening' },
  { id: 'hourly', name: 'Every hour', note: 'A new event each hour, from 8:00 to 22:00' },
];

const HOURS: Record<Pace, number[]> = {
  one: [8],
  three: [8, 13, 18],
  hourly: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22],
};

const two = (n: number) => String(n).padStart(2, '0');
export const dayKey = (d: Date) => `${two(d.getMonth() + 1)}-${two(d.getDate())}`;
export const clock = (d: Date) => `${d.getHours()}:${two(d.getMinutes())}`;
export const yearText = (year: number) => (year < 0 ? `${-year} BC` : year < 1000 ? `AD ${year}` : String(year));

/** The day's slots in order. A day with fewer events than hours stops early instead of repeating. */
export function slotsFor(day: Date, pace: Pace, events: EventsByDay): Slot[] {
  const list = events[dayKey(day)] ?? [];
  return HOURS[pace].slice(0, list.length).map((hour, i) => ({
    at: new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour),
    event: list[i],
  }));
}

/** Index of the slot showing now. Before the first one, that is the first. */
export function currentIndex(slots: Slot[], now: Date): number {
  let index = 0;
  slots.forEach((slot, i) => {
    if (slot.at <= now) index = i;
  });
  return index;
}

/** The next `count` slots after now, across as many days as it takes. */
export function upcoming(now: Date, pace: Pace, events: EventsByDay, count: number): Slot[] {
  const out: Slot[] = [];
  for (let n = 0; out.length < count && n < 366; n++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
    out.push(...slotsFor(day, pace, events).filter((slot) => slot.at > now));
  }
  return out.slice(0, count);
}

/** What happened, in one line. Wikipedia text has no title, so its opening words stand in. */
export function whatHappened(event: HistoryEvent, max = 120): string {
  if (event.title) return event.title;
  const text = event.story[0];
  if (text.length <= max) return text.replace(/\.$/, '');
  const cut = text.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.(–-]+$/, '') + '…';
}

/** The two lines on every card: the link to today first when there is one, then the support. */
export function cardLines(event: HistoryEvent): { headline: string; support?: string } {
  if (event.lead) return { headline: event.lead, support: whatHappened(event) };
  return { headline: whatHappened(event), support: event.today };
}
