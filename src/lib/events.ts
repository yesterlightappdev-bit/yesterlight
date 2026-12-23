import data from '../data/events.json';
import type { EventsByDay, HistoryEvent } from './schedule.ts';

export const EVENTS = data as unknown as EventsByDay;

const byId = new Map<string, HistoryEvent>();
for (const list of Object.values(EVENTS)) for (const event of list) byId.set(event.id, event);

export const findEvent = (id: string) => byId.get(id);
