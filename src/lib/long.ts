export type Section = { h: string; p: string[] };

/** The longer story's sections, when it has one. The file is only read the first time a story asks. */
export const longStory = (id: string): Section[] => (require('../data/long.json') as Record<string, Section[]>)[id] ?? [];
