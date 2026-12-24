import data from '../data/chains.json';

/** "How we got here": a few steps from an old event to something in the reader's life now. */
export type Step = {
  when: string;
  event_id: string | null;
  scene?: string; // a drawing of its own, for a step that isn't one of our events
  headline: string;
  text: string;
  link: string | null; // how the step before led to this one
  sources: [name: string, url: string][];
};
export type Chain = { id: string; title: string; start_event: string; steps: Step[] };

export const CHAINS = data as unknown as Chain[];

export const findChain = (id: string) => CHAINS.find((chain) => chain.id === id);
export const chainsWith = (eventId: string) => CHAINS.filter((chain) => chain.steps.some((step) => step.event_id === eventId));
