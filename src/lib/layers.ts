import data from '../data/layers.json';
import { SCENES } from './scenes.ts';
import { shapes } from './shapes.ts';

export type Movement = '' | 'twinkle' | 'glow' | 'drift' | 'rise' | 'wave' | 'flicker' | 'flash' | 'sway' | 'rock' | 'float';
/** What a layer that reaches the sides is stretched by, so its ends stay out of sight when it shifts: none, ground, an object. */
const STRETCH = [1, 1.13, 1.07];
/** A part of a drawing that moves as one. `box` is where it lies on the 390 x 844 canvas, before it's stretched sideways. */
export type Layer = { depth: number; move: Movement; wide: boolean; stretch: number; box: [x: number, y: number, w: number, h: number]; svg: string };

type Row = [depth: number, move: string, wide: number, x: number, y: number, w: number, h: number, shapes: number];
const ROWS = data as unknown as Record<string, Row[]>;

const made = new Map<string, Layer[]>();

/** A drawing's layers, back to front, without its sky. `fewer` joins them to three depths, for pictures that rush past. */
export function layersOf(name: string, fewer = false): Layer[] {
  const key = fewer ? `${name}*` : name;
  const known = made.get(key);
  if (known) return known;
  const { defs, list } = shapes(SCENES[name].art);
  let at = 0;
  const parts: (Omit<Layer, 'svg'> & { art: string })[] = [];
  for (const [d, move, wide, x, y, w, h, count] of ROWS[name] ?? [[9, '', 1, 0, 0, 390, 740, list.length] as Row]) {
    const part = { depth: fewer ? (d < 6 ? 3 : d < 12 ? 9 : 16) : d, move: (fewer ? '' : move) as Movement, wide: wide > 0, stretch: STRETCH[wide], box: [x, y, w, h] as Layer['box'], art: list.slice(at, (at += count)).join('') };
    if (!w || !h) continue;
    const last = parts[parts.length - 1];
    if (fewer && last?.depth === part.depth) {
      const [a, b] = [last.box, part.box];
      const [left, top] = [Math.min(a[0], b[0]), Math.min(a[1], b[1])];
      last.box = [left, top, Math.max(a[0] + a[2], b[0] + b[2]) - left, Math.max(a[1] + a[3], b[1] + b[3]) - top];
      last.art += part.art;
      last.wide ||= part.wide;
      last.stretch = Math.max(last.stretch, part.stretch);
    } else parts.push(part);
  }
  const layers = parts.map(({ art, ...rest }) => ({ ...rest, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${rest.box.join(' ')}">${defs}${art}</svg>` }));
  made.set(key, layers);
  return layers;
}
