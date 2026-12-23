import { PICTURES } from '../data/pictures';
import { sceneFor } from './scenes';
import type { HistoryEvent } from './schedule';

export const pictureFor = (event: HistoryEvent) => PICTURES[event.id];

/** The colours that go with an event's picture: its real one if there is one, its drawing if not. */
export const lookFor = (event: HistoryEvent): { ground: string; chip: string; tint: string } => pictureFor(event) ?? sceneFor(event);
