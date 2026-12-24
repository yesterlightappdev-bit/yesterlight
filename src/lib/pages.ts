import data from '../data/pages.json';

/** A run of words: plain, bold, or a link. "app:" links open another page of the app. */
export type Span = { text: string; bold?: boolean; url?: string };
export type Block =
  | { kind: 'heading' | 'text' | 'bullet'; spans: Span[] }
  | { kind: 'source'; spans: Span[]; from: Span[]; licence: Span[] };
export type PageName = keyof typeof data;

/** Written by tools/build_pages.py from docs/policies.md. */
export const PAGES = data as Record<PageName, { title: string; draft: boolean; blocks: Block[] }>;
export const PAGE_NAMES = Object.keys(data) as PageName[];
