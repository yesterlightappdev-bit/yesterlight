// Which event shows when: one a day, at eight in the morning. No React or Expo in here, so it can be tested on its own.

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

const HOUR = 8;

const two = (n: number) => String(n).padStart(2, '0');
export const dayKey = (d: Date) => `${two(d.getMonth() + 1)}-${two(d.getDate())}`;
export const yearText = (year: number) => (year < 0 ? `${-year} BC` : year < 1000 ? `AD ${year}` : String(year));

/** The event for a day. Each day has one; if the list ever holds more, the first is the one. */
export function slotFor(day: Date, events: EventsByDay): Slot {
  return { at: new Date(day.getFullYear(), day.getMonth(), day.getDate(), HOUR), event: events[dayKey(day)][0] };
}

const daysFrom = (now: Date, n: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);

/** The past `count` days, oldest first, ending with today. */
export const lastDays = (now: Date, events: EventsByDay, count: number): Slot[] =>
  Array.from({ length: count }, (_, i) => slotFor(daysFrom(now, i - count + 1), events));

/** The next `count` events still to come. */
export function upcoming(now: Date, events: EventsByDay, count: number): Slot[] {
  const first = slotFor(now, events).at > now ? 0 : 1;
  return Array.from({ length: count }, (_, i) => slotFor(daysFrom(now, first + i), events));
}

const LOSS = /\b(dies?|dead|deadly|killed|kills|massacre|attacks?|atomic bomb|sinks|genocide|collide|explodes|assassinated|stabbed|executed|earthquake|tsunami|famine|plague|slavery|enslaved|auschwitz|smog|melts down|stonewall|cavalry|hanged|heresy|war begins|declares war|world war)\b/i;
const NOT_LOSS = new Set(['09-28_1928_alexander-fleming-spots-a-moul']);
/** Days about a loss. Their picture stays calm and they offer no unrelated trail. */
export const isQuiet = (event: HistoryEvent) => !NOT_LOSS.has(event.id) && (event.category === 'Disasters' || LOSS.test(event.title ?? ''));

type HasSteps = { steps: { event_id: string | null }[] };
/** The trail on an event's card: one the event is a step of, or else each day in turn gets the next one. */
export function trailFor<T extends HasSteps>(event: HistoryEvent, trails: T[]): { chain: T; step?: number } {
  const own = trails.find((trail) => trail.steps.some((step) => step.event_id === event.id));
  if (own) return { chain: own, step: own.steps.findIndex((step) => step.event_id === event.id) + 1 };
  const [month, day] = event.date.split('-').map(Number);
  return { chain: trails[Math.round(Date.UTC(2024, month - 1, day) / 86_400_000) % trails.length] };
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
