import data from '../data/chains.json';
import { findEvent } from './events';
import type { Pictured } from './scenes';

/** A trail, "How we got here": a few steps from an old event to something in the reader's life now. */
export type Step = {
  when: string;
  event_id: string | null;
  scene?: string; // a drawing of its own, for a step that isn't an event in the app
  headline: string;
  text: string;
  link: string | null; // how the step before led to this one
  sources: [name: string, url: string][];
};
export type Chain = { id: string; title: string; steps: Step[] };

export const CHAINS = data as unknown as Chain[];

export const findChain = (id: string) => CHAINS.find((chain) => chain.id === id);
export const chainsWith = (eventId: string) => CHAINS.filter((chain) => chain.steps.some((step) => step.event_id === eventId));

/** The trail after this one, so there is always another to follow. */
export const chainAfter = (chain: Chain) => CHAINS[(CHAINS.indexOf(chain) + 1) % CHAINS.length];

/** What a step shows: its event's drawing, or its own. */
export function pictureOf(step: Step): Pictured | undefined {
  if (step.event_id) return findEvent(step.event_id);
  return step.scene ? { scene: step.scene, category: '', year: 0 } : undefined;
}
