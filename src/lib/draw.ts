// The shared parts that keep every drawing in one style. Each part returns SVG.
// The canvas is 390 x 844; the subject sits between y=190 and y=520 and the card covers what's below that.

export type Scene = {
  sky: [top: string, bottom: string];
  ground: string; // the page colour the picture fades into
  chip: string; // buttons that float over the picture
  tint: string; // the accent for years and panels
  art: string;
};

export const make = (top: string, bottom: string, ground: string, chip: string, tint: string, art: string): Scene => ({ sky: [top, bottom], ground, chip, tint, art });

const PALETTES = {
  night: ['#142347', '#4b5f8c', '#141d33', '#364569', '#ffe0a3'],
  space: ['#070b1a', '#231f45', '#100f20', '#38365c', '#d9c8f5'],
  dusk: ['#3a4468', '#d08f7c', '#241d30', '#4c4561', '#ffcfa8'],
  dawn: ['#50597f', '#f2b48c', '#2b2233', '#584a62', '#ffd9b0'],
  day: ['#4a7f99', '#e9d3ae', '#1a2a2e', '#3b5558', '#ffdca6'],
  sea: ['#2b5b73', '#9cc0ba', '#0f2733', '#2d4f5e', '#c5ebe6'],
  forest: ['#2f5a55', '#c4c08c', '#16271f', '#38524a', '#e6ecae'],
  slate: ['#33475c', '#8fa3ae', '#18222c', '#3d4f5f', '#d5e6f2'],
  wine: ['#5a2338', '#24101c', '#25111d', '#5b3448', '#ffbfb5'],
  ember: ['#4a1d1a', '#d9743f', '#26110f', '#5a322b', '#ffc890'],
  lamp: ['#3a2a24', '#14100f', '#17110f', '#4a3a33', '#ffd48f'],
  teal: ['#17414a', '#0d2027', '#0e1e25', '#2d4c55', '#a4e3d8'],
  plum: ['#3b2a55', '#1b1429', '#1a1427', '#483a62', '#e4c6f7'],
  sand: ['#6f7f92', '#f0c487', '#33231c', '#5e4a40', '#ffd99c'],
  ice: ['#5d86a3', '#dbe7ec', '#1d3040', '#40596a', '#d7f0fb'],
  green: ['#1f4a3d', '#11261f', '#10211b', '#31523f', '#c9efb0'],
  gold: ['#5b4424', '#231910', '#20170f', '#54442e', '#ffdc8c'],
  rose: ['#7a5068', '#f0b9a2', '#2e1e2a', '#5d4556', '#ffd3c4'],
} as const;
/** A drawing in one of the shared colour schemes. */
export const pic = (palette: keyof typeof PALETTES, ...art: string[]): Scene => {
  const [top, bottom, ground, chip, tint] = PALETTES[palette];
  return make(top, bottom, ground, chip, tint, art.join(''));
};

export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const n1 = (n: number) => Number(n.toFixed(1));

// Shapes
export const p = (d: string, fill: string, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
export const l = (d: string, color: string, w = 4, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
export const c = (x: number, y: number, r: number, fill: string, op = 1) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
export const e = (x: number, y: number, rx: number, ry: number, fill: string, op = 1) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${rx}" ry="${ry}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
export const r = (x: number, y: number, w: number, h: number, fill: string, rx = 0, op = 1) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${rx}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
export const ring = (x: number, y: number, rad: number, color: string, w = 4, extra = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${rad}" fill="none" stroke="${color}" stroke-width="${w}" ${extra}/>`;
/** Places parts drawn around 0,0. */
export const at = (x: number, y: number, s: number, rot: number, ...art: string[]) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)}) scale(${s})">${art.join('')}</g>`;
export const flip = (...art: string[]) => `<g transform="scale(-1 1)">${art.join('')}</g>`;
export const fade = (op: number, ...art: string[]) => `<g opacity="${op}">${art.join('')}</g>`;
/** Repeats a part around a circle. */
export const around = (count: number, x: number, y: number, art: (i: number) => string, from = 0) => range(count).map((i) => `<g transform="translate(${x} ${y}) rotate(${n1(from + (360 / count) * i)})">${art(i)}</g>`).join('');
export const poly = (points: number, outer: number, inner: number, fill: string) =>
  `<polygon points="${range(points * 2).map((k) => { const rad = k % 2 ? inner : outer; const t = (k * Math.PI) / points; return `${n1(rad * Math.sin(t))},${n1(-rad * Math.cos(t))}`; }).join(' ')}" fill="${fill}"/>`;
export const star = (x: number, y: number, rad: number, fill: string) => at(x, y, 1, 0, poly(5, rad, rad * 0.4, fill));

// Sky and land
export const glow = (x: number, y: number, rad: number, color = '#ffd590') => c(x, y, rad, color, 0.1) + c(x, y, rad * 0.68, color, 0.13);
export const sun = (x: number, y: number, rad = 34, color = '#fff0cc') => c(x, y, rad, color);
export const crescent = (x: number, y: number, rad: number, sky: string, color = '#fff0cc') => c(x, y, rad, color) + c(x + rad * 0.45, y - rad * 0.3, rad * 0.86, sky);
/** Scattered in a fixed pattern, so a drawing looks the same every time. */
export const stars = (count = 50, maxY = 480, color = '#fff') => range(count).map((i) => c((i * 137.5) % 390, (i * i * 31 + i * 71) % maxY, i % 7 === 0 ? 1.8 : 0.9, color, 0.35 + (i % 5) * 0.12)).join('');
export const bits = (count: number, colors: string[], y0 = 180, y1 = 470) => range(count).map((i) => `<rect x="${(i * 137.5) % 384}" y="${y0 + ((i * i * 31 + i * 71) % (y1 - y0))}" width="6" height="10" fill="${colors[i % colors.length]}" transform="rotate(${i * 40} ${(i * 137.5) % 384} ${y0 + ((i * i * 31 + i * 71) % (y1 - y0))})"/>`).join('');
export const hills = (y: number, color: string, h = 30) => p(`M0 ${y}Q95 ${y - h} 195 ${y - h * 0.2}T390 ${y - h * 0.4}V844H0Z`, color);
export const peaks = (y: number, color: string, h = 80) => p(`M0 ${y}L58 ${y - h * 0.7} 104 ${y - h * 0.25} 176 ${y - h} 246 ${y - h * 0.3} 312 ${y - h * 0.8} 390 ${y - h * 0.2}V844H0Z`, color);
export const land = (y: number, color: string) => r(0, y, 390, 844 - y, color);
export const waves = (y: number, a = '#2f6779', b = '#1c4b5f') => p(`M0 ${y}Q49 ${y - 16} 98 ${y}T195 ${y} 293 ${y} 390 ${y}V844H0Z`, a) + p(`M0 ${y + 34}Q65 ${y + 16} 130 ${y + 34}T260 ${y + 34} 390 ${y + 34}V844H0Z`, b);
export const city = (y: number, color: string) => p(`M0 ${y}V${y - 40}H34V${y - 74}H66V${y - 30}H92V${y - 96}H122V${y - 52}H150V${y - 20}H240V${y - 60}H268V${y - 104}H300V${y - 46}H326V${y - 80}H358V${y - 36}H390V844H0Z`, color);
export const clouds = (x: number, y: number, s: number, color: string, op = 1) => fade(op, at(x, y, s, 0, c(-34, 0, 20, color), c(-8, -14, 28, color), c(24, -4, 23, color), r(-54, 0, 102, 20, color, 10)));
export const smoke = (x: number, y: number, s: number, color: string) => at(x, y, s, 0, c(0, 0, 22, color), c(18, -28, 28, color), c(-6, -58, 32, color), c(28, -92, 38, color), c(-10, -128, 40, color, 0.8));
export const table = (y: number, a = '#33231d', b = '#5a3f31') => land(y, a) + r(0, y, 390, 11, b);
export const curtains = (a = '#b8343c', b = '#8f222e') => r(0, 176, 390, 26, b) + p('M0 186H84Q100 330 34 420L46 560H0ZM390 186H306Q290 330 356 420L344 560H390Z', a) + p('M0 186H34Q50 330 0 430ZM390 186H356Q340 330 390 430Z', b);
export const pine = (x: number, y: number, s: number, color: string) => at(x, y, s, 0, r(-4, -10, 8, 14, '#3a2822'), p('M0-96L22-58H12L30-32H16L36-6H-36L-16-32H-30L-12-58H-22Z', color));
export const palm = (x: number, y: number, s: number, color = '#1f4a3c') => at(x, y, s, 0, l('M4 0Q10-70-4-130', '#3a2a26', 9), p('M-4-130Q-40-162-74-136-36-140-4-130ZM-4-130Q-12-176-46-186-16-158-4-130ZM-4-130Q14-176 48-180 14-158-4-130ZM-4-130Q38-150 64-120 30-134-4-130ZM-4-130Q-32-118-40-86-24-112-4-130ZM-4-130Q28-114 34-84 18-110-4-130Z', color));
export const tree = (x: number, y: number, s: number, color: string) => at(x, y, s, 0, p('M-7 0L-4-60H4L7 0Z', '#4a3427'), c(0, -86, 38, color), c(-26, -66, 24, color), c(26, -66, 24, color));
export const flower = (x: number, y: number, s: number, color: string, stem = 40) => at(x, y, s, 0, l(`M0 0Q4 ${stem / 2} 0 ${stem}`, '#3f6b52', 4), around(5, 0, 0, () => c(0, -9, 8, color)), c(0, 0, 6, '#c98f3c'));
export const flames = (x: number, y: number, s: number) => at(x, y, s, 0, p('M0-120Q12-80 38-60T48-4Q30 14 0 14T-48-4Q-52-40-28-62-22-40-12-44-24-84 0-120Z', '#e2663a'), p('M2-70Q10-44 24-30T24 4Q14 12 0 12T-26 0Q-24-22-10-34 0-44 2-70Z', '#ffc45c'));
export const bolt = (x: number, y: number, s: number, color = '#ffe28a') => at(x, y, s, 0, p('M10-60L-26 8H-4L-14 60 28-14H4L22-60Z', color));

// People, always as figures without faces
export const person = (x: number, y: number, h: number, color: string, extra = '') => at(x, y, h / 100, 0, c(0, -86, 13, color), p('M-15-70H15Q20-70 21-60L25 0H-25L-21-60Q-20-70-15-70Z', color), extra);
export const crowd = (y: number, color: string, count = 7, s = 1) => range(count).map((i) => { const x = (390 / count) * (i + 0.5); const dy = i % 2 ? 12 : 0; return c(x, y + dy, 20 * s, color) + p(`M${n1(x - 38 * s)} ${y + dy + 80 * s}Q${n1(x - 36 * s)} ${y + dy + 26 * s} ${n1(x)} ${y + dy + 24 * s}T${n1(x + 38 * s)} ${y + dy + 80 * s}Z`, color); }).join('') + r(0, y + 80 * s, 390, 300, color);
export const armUp = (color: string, side = 1) => l(`M${14 * side}-62L${32 * side}-96`, color, 9);
export const fist = (x: number, y: number, s: number, color: string) => at(x, y, s, 0, p('M-20 0H20V96H-20Z', color), r(-32, -50, 64, 54, color, 14), l('M-14-48V-20M2-48V-20M17-46V-20', '#00000033', 3), p('M-34-14Q-8-26 16-12V4H-22Q-34 2-34-14Z', color), l('M-30-13Q-6-22 16-10', '#00000033', 3));
export const hand = (x: number, y: number, s: number, color: string, rot = 0) => at(x, y, s, rot, r(-24, -4, 48, 60, color, 16), ...[[-18, -50], [-6, -60], [6, -58], [18, -46]].map(([dx, dy]) => r(dx - 5.5, dy, 11, -dy + 14, color, 5.5)), at(-24, 18, 1, -42, r(-6, -36, 12, 44, color, 6)));

// Buildings
export const column = (x: number, y: number, h: number, a = '#f0e4d2', b = '#c9b59c') => r(x - 14, y - h, 28, 8, a) + r(x - 10, y - h + 8, 20, h - 16, a) + r(x + 2, y - h + 8, 8, h - 16, b) + r(x - 14, y - 8, 28, 8, a);
export const temple = (x: number, y: number, s: number, a = '#f0e4d2', b = '#c9b59c') => at(x, y, s, 0, p('M0-176L118-124H-118Z', a), p('M0-176L118-124H0Z', b), r(-112, -124, 224, 12, a), ...[-92, -46, 0, 46, 92].map((dx) => column(dx, -14, 98, a, b)), r(-120, -14, 240, 14, b));
export const house = (x: number, y: number, s: number, wall: string, roof: string, light = '#ffd98f') => at(x, y, s, 0, r(-34, -54, 68, 54, wall), p('M-42-52L0-92 42-52Z', roof), r(-24, -42, 16, 16, light), r(8, -42, 16, 16, light), r(-7, -22, 14, 22, roof));
export const palace = (x: number, y: number, s: number, wall: string, trim: string, light = '#ffe2ae') => at(x, y, s, 0, r(-130, -90, 260, 90, wall), r(-136, -98, 272, 10, trim), r(-40, -116, 80, 116, wall), p('M-46-116L0-146 46-116Z', trim), ...range(8).map((i) => r([-118, -94, -70, 56, 80, 104, -28, 16][i], -74, 12, 26, light)), ...range(6).map((i) => r([-118, -94, -70, 56, 80, 104][i], -34, 12, 22, light)), r(-10, -40, 20, 40, trim));
export const church = (x: number, y: number, s: number, wall: string, roof: string, light = '#ffc766') => at(x, y, s, 0, r(-46, -92, 92, 92, wall), p('M-56-88L0-136 56-88Z', roof), r(-14, -180, 28, 60, wall), p('M-18-178L0-228 18-178Z', roof), l('M0-228V-248M-7-240H7', light, 3), p('M-12 0V-36Q-12-50 0-50T12-36V0Z', light), c(0, -92, 8, light));
export const bricks = (x: number, y: number, w: number, h: number, a: string, b: string) => r(x, y, w, h, a) + range(Math.floor(h / 18)).map((i) => l(`M${x} ${y + 18 * i}H${x + w}`, b, 2) + range(Math.ceil(w / 40)).map((k) => { const bx = x + k * 40 + (i % 2 ? 20 : 0); return bx > x && bx < x + w ? l(`M${bx} ${y + 18 * i}V${Math.min(y + 18 * i + 18, y + h)}`, b, 2) : ''; }).join('')).join('');

// Things
export const flag = (x: number, y: number, h: number, w: number, bands: string[], extra = '') => { const fh = w * 0.64; const b = fh / bands.length; return at(x, y, 1, 0, l(`M0 0V${-h}`, '#e6e2e6', 5), c(0, -h - 3, 5, '#e9c37a'), ...bands.map((color, i) => { const t = n1(-h + 6 + b * i); const q = n1(w * 0.08); return p(`M2 ${t}q${w / 4} ${-q} ${w / 2} 0t${w / 2} 0v${n1(b + 0.6)}q${-w / 4} ${q} ${-w / 2} 0t${-w / 2} 0Z`, color); }), at(0, -h + 6, 1, 0, extra)); };
export const paper = (x: number, y: number, w: number, h: number, rot: number, lines = 6, extra = '', color = '#f7ecd9') => at(x, y, 1, rot, r(-w / 2 + 5, -h / 2 + 7, w, h, '#00000040', 4), r(-w / 2, -h / 2, w, h, color, 4), ...range(lines).map((i) => l(`M${n1(-w / 2 + w * 0.14)} ${n1(-h / 2 + h * 0.2 + (i * h * 0.62) / Math.max(lines - 1, 1))}H${n1(i === lines - 1 ? w * 0.05 : w / 2 - w * 0.14)}`, '#b39f86', 4)), extra);
export const seal = (x: number, y: number, rad: number, color = '#b8343c') => at(x, y, 1, 0, p(`M${-rad * 0.5} 0L${-rad * 0.7} ${rad * 2} 0 ${rad * 1.6} ${rad * 0.7} ${rad * 2} ${rad * 0.5} 0Z`, color), poly(12, rad * 1.1, rad * 0.94, color), c(0, 0, rad * 0.62, '#ffffff', 0.22));
export const newspaper = (x: number, y: number, s: number, rot: number, extra = '') => at(x, y, s, rot, r(-92, -120, 192, 250, '#00000040', 3), r(-98, -128, 192, 250, '#f3ead8', 3), r(-84, -114, 164, 24, '#2b2430'), l('M-84-80H80', '#2b2430', 3), ...range(6).map((i) => l(`M12 ${-62 + i * 12}H80`, '#b39f86', 4)), ...range(7).map((i) => l(`M-84 ${26 + i * 13}H-10M12 ${26 + i * 13}H80`, '#b39f86', 4)), r(-84, -68, 82, 78, '#cdbfa6'), at(-43, -29, 1, 0, extra));
export const book = (x: number, y: number, s: number, rot: number, cover: string, extra = '') => at(x, y, s, rot, r(-62, -84, 132, 176, '#00000040', 5), r(-66, -90, 132, 176, cover, 5), r(-66, -90, 16, 176, '#00000033', 5), extra);
export const openBook = (x: number, y: number, s: number, extra = '') => at(x, y, s, 0, p('M0 44Q-66-4-162 18V-96Q-66-118 0-70 66-118 162-96V18Q66-4 0 44Z', '#7a4a3a'), p('M0 34Q-64-12-152 8V-100Q-64-120 0-74Z', '#f7ecd9'), p('M0 34Q64-12 152 8V-100Q64-120 0-74Z', '#e6d5b8'), ...range(5).map((i) => l(`M-136 ${-78 + i * 17}Q-70 ${-94 + i * 17}-16 ${-56 + i * 17}M136 ${-78 + i * 17}Q70 ${-94 + i * 17} 16 ${-56 + i * 17}`, '#b39f86', 3)), extra);
export const quill = (x: number, y: number, s: number, rot = 0, color = '#fff6e4') => at(x, y, s, rot, p('M0 0C4-84 38-168 114-214 118-144 80-64 14-22Z', color), l('M-6 10Q28-98 114-214', '#8a6a52', 3));
export const crown = (x: number, y: number, s: number, color = '#f0c14f', gem = '#c43c43') => at(x, y, s, 0, p('M-60 30L-72-34-36-6 0-58 36-6 72-34 60 30Z', color), p('M0-58L36-6 72-34 60 30H0Z', '#00000022'), r(-62, 30, 124, 18, color, 4), ...[-72, 72].map((dx) => c(dx, -38, 7, color)), c(0, -62, 8, color), c(-30, 39, 5, gem), c(0, 39, 6, '#fff'), c(30, 39, 5, gem));
export const clock = (x: number, y: number, rad: number, hour: number, minute = 0, face = '#fbf0d8', rim = '#33261f') => at(x, y, rad / 50, 0, c(0, 0, 50, rim), c(0, 0, 42, face), around(12, 0, 0, () => c(0, -35, 2, rim)), at(0, 0, 1, hour * 30 + minute / 2, l('M0 0V-20', rim, 5)), at(0, 0, 1, minute * 6, l('M0 0V-31', rim, 4)), c(0, 0, 4, rim));
export const coin = (x: number, y: number, rad: number, mark = '', color = '#e9b958') => at(x, y, rad / 40, 0, c(3, 4, 40, '#00000033'), c(0, 0, 40, color), ring(0, 0, 32, '#00000030', 3), mark);
export const coins = (x: number, y: number, count: number, color = '#e9b958') => range(count).map((i) => p(`M${x - 34} ${y - i * 14}v11a34 9 0 0 0 68 0v-11Z`, '#a9772f') + e(x, y - i * 14, 34, 9, color)).join('');
export const pound = l('M12-14Q8-24-3-22-15-19-12-6L-9 7Q-9 15-16 18H14M-17-1H5', '#7a5226', 6);
export const dollar = l('M12-14Q4-22-6-19-16-14-9-5L6 3Q16 10 7 18-4 23-13 15M0-28V28', '#7a5226', 5);
export const scales = (x: number, y: number, s: number, tilt = 0, color = '#e9b958') => at(x, y, s, 0, r(-5, -120, 10, 220, color), r(-46, 96, 92, 12, color, 5), at(0, -112, 1, tilt, l('M-96 0H96', color, 8), at(-96, 0, 1, -tilt, l('M0 0L-34 74M0 0L34 74', color, 3), p('M-42 74H42Q36 100 0 100T-42 74Z', color)), at(96, 0, 1, -tilt, l('M0 0L-34 74M0 0L34 74', color, 3), p('M-42 74H42Q36 100 0 100T-42 74Z', color))), c(0, -124, 10, color));
export const medal = (x: number, y: number, s: number, color = '#e9b958', a = '#b8343c', b = '#f3e8d2') => at(x, y, s, 0, p('M-46-150H-10L18-30H-14Z', a), p('M46-150H10L-18-30H14Z', b), c(0, 10, 46, color), ring(0, 10, 36, '#00000026', 4));
export const trophy = (x: number, y: number, s: number, color = '#f0c14f') => at(x, y, s, 0, l('M-44-60Q-84-60-76-24T-34 10M44-60Q84-60 76-24T34 10', color, 9), p('M-48-76H48Q50 8 10 28V56H-10V28Q-50 8-48-76Z', color), p('M0-76H48Q50 8 10 28V56H0Z', '#00000020'), r(-32, 54, 64, 14, color, 3), r(-42, 68, 84, 22, '#4a3427', 3));
export const lens = (x: number, y: number, s: number, rot = -40, extra = '') => at(x, y, s, 0, at(0, 0, 1, rot, r(-9, 58, 18, 96, '#5a4334', 8)), c(0, 0, 58, '#cfe6ea', 0.45), extra, ring(0, 0, 58, '#e9c37a', 10));
export const telescope = (x: number, y: number, s: number, rot = -32, color = '#c98f4e') => at(x, y, s, 0, l('M0 0L-46 130M0 0L46 130M0 0V120', '#4a3427', 8), at(0, 0, 1, rot, r(-86, -13, 70, 26, color, 3), r(-22, -18, 74, 36, '#a9743a', 3), r(48, -24, 74, 48, color, 3), r(116, -28, 12, 56, '#e9c37a', 3), r(-98, -9, 14, 18, '#e9c37a', 3)));
export const flask = (x: number, y: number, s: number, liquid: string) => at(x, y, s, 0, p('M-34-20H34L58 46Q66 78 34 78H-34Q-66 78-58 46Z', liquid), l('M-18-110V-46L-62 46Q-70 80-34 80H34Q70 80 62 46L18-46V-110M-26-112H26', '#e4f2f0', 5), c(-14, 34, 6, '#fff', 0.5), c(14, 50, 4, '#fff', 0.5), c(8, 12, 4, '#fff', 0.5));
export const tube = (x: number, y: number, s: number, rot: number, liquid: string) => at(x, y, s, rot, p('M-13-10H13V54Q13 68 0 68T-13 54Z', liquid), l('M-16-70V54Q-16 72 0 72T16 54V-70M-22-72H22', '#e4f2f0', 5));
export const syringe = (x: number, y: number, s: number, rot: number, liquid: string) => at(x, y, s, rot, r(-16, -70, 32, 110, '#e8f1f2', 5, 0.8), r(-16, -22, 32, 62, liquid, 5), r(-4, -112, 8, 44, '#b9c7cc'), r(-20, -118, 40, 9, '#b9c7cc', 4), r(-26, -72, 52, 8, '#b9c7cc', 4), p('M-7 40H7L4 54H-4Z', '#b9c7cc'), l('M0 54V98', '#dfe7ea', 3));
export const germ = (x: number, y: number, rad: number, color: string) => around(10, x, y, () => l(`M0 ${-rad}V${-rad * 1.35}`, color, rad * 0.14) + c(0, -rad * 1.4, rad * 0.14, color)) + c(x, y, rad, color) + c(x - rad * 0.3, y - rad * 0.2, rad * 0.2, '#ffffff', 0.35) + c(x + rad * 0.3, y + rad * 0.25, rad * 0.14, '#ffffff', 0.35);
export const helix = (x: number, y: number, s: number, a = '#e9b872', b = '#7cc9c1') => at(x, y, s, 0, ...range(15).map((i) => { const dy = -147 + i * 21; const w = Math.sin(i * 0.52) * 78; return l(`M${n1(w)} ${dy}H${n1(-w)}`, '#d8efe8', 4, 'opacity=".5"') + c(w, dy, 9, a) + c(-w, dy, 9, b); }));
export const tv = (x: number, y: number, s: number, screen: string, extra = '') => at(x, y, s, 0, l('M0-110L-44-164M0-110L46-168', '#a9a3b5', 4), r(-140, -112, 280, 210, '#5a4238', 16), r(-120, -94, 190, 174, screen, 18), extra, c(104, -62, 13, '#c9a27c'), c(104, -24, 13, '#c9a27c'), l('M92 24H116M92 40H116M92 56H116', '#33241f', 4), r(-110, 98, 24, 16, '#35262a'), r(86, 98, 24, 16, '#35262a'));
export const radio = (x: number, y: number, s: number, body = '#7d4f34') => at(x, y, s, 0, p('M-86 90V-40Q-86-110 0-110T86-40V90Z', body), p('M-62 20V-36Q-62-86 0-86T62-36V20Z', '#e3c08a'), ...[-40, -20, 0, 20, 40].map((dx) => l(`M${dx} ${-86 + Math.abs(dx) * 0.6}V20`, body, 5)), r(-60, 34, 120, 14, '#fbe3a8', 3), ...[-44, 0, 44].map((dx) => c(dx, 68, 9, '#33241f')), r(-94, 88, 188, 10, '#4a2f22'));
export const mic = (x: number, y: number, s: number, color = '#c9d0d8') => at(x, y, s, 0, r(-26, -90, 52, 84, color, 26), l('M-22-62H22M-24-46H24M-24-30H24', '#59626e', 4), l('M-40-46V-26Q-40 14 0 14T40-26V-46M0 14V70M-30 72H30', '#8b95a1', 7));
export const note = (x: number, y: number, s: number, color: string) => at(x, y, s, 0, e(-12, 20, 12, 9, color), e(24, 12, 12, 9, color), l('M-2 18V-28L34-36V10', color, 5), l('M-2-24L34-32', color, 10));
export const guitar = (x: number, y: number, s: number, rot: number, a = '#c9803f', b = '#a9652f') => at(x, y, s, rot, r(-8, -178, 16, 120, '#4a2d25'), r(-13, -212, 26, 40, '#33201c', 4), p('M0-66C34-66 40-42 34-20 30-2 58 12 58 50 58 92 32 112 0 112S-58 92-58 50C-58 12-30-2-34-20-40-42-34-66 0-66Z', a), p('M0-66C34-66 40-42 34-20 30-2 58 12 58 50 58 92 32 112 0 112Z', b), c(0, 22, 20, '#33201c'), r(-22, 70, 44, 8, '#33201c', 3), l('M-5-205V72M0-205V72M5-205V72', '#f6e6c6', 1.4));
export const violin = (x: number, y: number, s: number, rot: number) => at(x, y, s, rot, r(-6, -170, 12, 110, '#2f1c17'), l('M0-170Q-14-184 0-190 14-184 4-176', '#2f1c17', 6), p('M0-70C30-72 44-50 38-26 26-16 26 4 40 14 58 44 44 90 0 92-44 90-58 44-40 14-26 4-26-16-38-26-44-50-30-72 0-70Z', '#b8622f'), p('M0-70C30-72 44-50 38-26 26-16 26 4 40 14 58 44 44 90 0 92Z', '#934a22'), l('M-20-14Q-28 4-18 22M20-14Q28 4 18 22', '#2f1c17', 3), l('M-4-160V60M4-160V60', '#f6e6c6', 1.5), r(-14, 24, 28, 5, '#2f1c17'));
export const piano = (x: number, y: number, s: number) => at(x, y, s, 0, r(-140, -20, 280, 74, '#1b1720', 5), ...range(14).map((i) => r(-132 + i * 19, -8, 17, 58, '#f7f1e6', 2)), ...[0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map((i) => r(-119 + i * 19, -8, 11, 34, '#1b1720', 2)));
export const record = (x: number, y: number, rad: number, label: string) => c(x, y, rad, '#120a17') + range(5).map((i) => ring(x, y, rad * (0.92 - i * 0.11), '#4a3c50', 1.5)).join('') + c(x, y, rad * 0.34, label) + c(x, y, rad * 0.05, '#120a17');
export const reel = (x: number, y: number, rad: number, color = '#2b2430', hole = '#8a7a94') => c(x, y, rad, color) + around(5, x, y, () => c(0, -rad * 0.58, rad * 0.22, hole)) + c(x, y, rad * 0.12, hole);
export const clapper = (x: number, y: number, s: number, rot = 0) => at(x, y, s, rot, r(-80, -40, 160, 110, '#22202c', 6), l('M-62-8H62M-62 18H62M-62 44H20', '#d9d4e2', 4), at(-78, -44, 1, -14, r(0, -22, 160, 22, '#f3ead8', 3), ...range(4).map((i) => p(`M${12 + i * 40}-22h18l-14 22h-18Z`, '#22202c'))));
export const camera = (x: number, y: number, s: number, color = '#2b2430') => at(x, y, s, 0, r(-70, -40, 140, 88, color, 10), r(-34, -56, 60, 20, color, 6), c(0, 4, 32, '#59626e'), c(0, 4, 23, '#141820'), c(-7, -3, 7, '#9fd4e8'), c(50, -24, 6, '#e2553f'));
export const phone = (x: number, y: number, s: number, screen: string, extra = '', rot = 0) => at(x, y, s, rot, r(-62, -118, 124, 236, '#1a1a24', 18), r(-54, -106, 108, 212, screen, 10), extra);
export const computer = (x: number, y: number, s: number, screen: string, extra = '', body = '#d8cdb8') => at(x, y, s, 0, r(-90, -110, 180, 140, body, 10), r(-74, -96, 148, 104, screen, 8), extra, r(-34, 30, 68, 14, '#a89b86'), p('M-104 46H104L120 82H-120Z', body), ...range(3).map((i) => l(`M${-92 - i * 4} ${54 + i * 9}H${92 + i * 4}`, '#a89b86', 4, 'stroke-dasharray="8 6" stroke-linecap="butt"')));
export const key = (x: number, y: number, s: number, rot: number, color = '#e9b958') => at(x, y, s, rot, ring(0, -58, 26, color, 12), r(-6, -34, 12, 116, color, 3), r(4, 46, 26, 11, color, 2), r(4, 66, 20, 11, color, 2));
export const padlock = (x: number, y: number, s: number, color = '#d9a441', open = false) => at(x, y, s, 0, l(open ? 'M-30-20V-54Q-30-88 0-88T30-60' : 'M-30-10V-44Q-30-78 0-78T30-44V-10', '#b9c0c8', 12), r(-50, -14, 100, 82, color, 10), r(0, -14, 50, 82, '#00000020', 10), c(0, 20, 10, '#33241f'), p('M-5 22H5L8 46H-8Z', '#33241f'));
export const link = (x: number, y: number, rot: number, color = '#2b2430') => at(x, y, 1, rot, `<rect x="-35" y="-19" width="70" height="38" rx="19" fill="none" stroke="${color}" stroke-width="13"/>`);
export const brokenChain = (y: number, color = '#2b2430', spark = '#fff0c4') => link(3, y, 16, color) + link(83, y + 18, -14, color) + link(387, y, -16, color) + link(307, y + 18, 14, color) + l(`M154 ${y - 7}A19 19 0 0 0 126 ${y + 11} 19 19 0 0 0 146 ${y + 28}L158 ${y + 27}M236 ${y - 7}A19 19 0 0 1 264 ${y + 11} 19 19 0 0 1 244 ${y + 28}L232 ${y + 27}`, color, 13) + l(`M195 ${y - 19}V${y - 51}M176 ${y - 7}L156 ${y - 35}M214 ${y - 7}L234 ${y - 35}`, spark, 5);
export const candle = (x: number, y: number, s: number, h = 90) => at(x, y, s, 0, glow(0, -h - 26, 90), r(-15, -h, 30, h, '#f3e6cf', 4), r(3, -h, 12, h, '#d9c7a8', 4), l(`M0 ${-h}V${-h - 8}`, '#33241f', 3), p(`M0 ${-h - 52}Q16 ${-h - 26} 10 ${-h - 14}T0 ${-h - 6}-10 ${-h - 14} 0 ${-h - 52}Z`, '#ffc45c'));
export const torch = (x: number, y: number, s: number, rot = 0) => at(x, y, s, rot, p('M-14 0H14L7 118H-7Z', '#7d4f34'), p('M-26-14H26L18 8H-18Z', '#e9b958'), flames(0, -20, 0.8));
export const sword = (x: number, y: number, s: number, rot: number) => at(x, y, s, rot, p('M0-170L9-146V20H-9V-146Z', '#e9edf3'), p('M0-170L9-146V20H0Z', '#aab4c4'), r(-34, 18, 68, 11, '#d9a441', 4), r(-6, 29, 12, 46, '#4a2d25'), c(0, 82, 10, '#d9a441'));
export const shield = (x: number, y: number, s: number, a: string, b: string, extra = '') => at(x, y, s, 0, p('M0 92Q-72 56-72-24V-74Q-34-70 0-92 34-70 72-74V-24Q72 56 0 92Z', '#e9c37a'), p('M0 80Q-62 46-62-24V-64Q-32-62 0-80 32-62 62-64V-24Q62 46 0 80Z', a), p('M0 80V-80Q32-62 62-64V-24Q62 46 0 80Z', b), extra);
export const spade = (x: number, y: number, s: number, rot: number) => at(x, y, s, rot, r(-5, -140, 10, 140, '#a8683a'), r(-22, -148, 44, 11, '#a8683a', 5), p('M-26 0H26V44Q18 72 0 82-18 72-26 44Z', '#9aa5b1'), p('M0 0H26V44Q18 72 0 82Z', '#7b8693'));
export const parachute = (x: number, y: number, s: number, a: string, b: string, load = '') => at(x, y, s, 0, l('M-70 0L0 86 70 0M-24 0L0 86 24 0', '#e6e2e6', 2), p('M-72 2Q-72-70 0-70T72 2Q54-12 36 2 18-12 0 2-18-12-36 2-54-12-72 2Z', a), p('M-24-2Q-28-54 0-70 28-54 24-2 12-10 0 2-12-10-24-2Z', b), at(0, 94, 1, 0, load));
export const globe = (x: number, y: number, rad: number, sea = '#4f8fb0', land = '#7fb08a') => at(x, y, rad / 100, 0, c(0, 0, 100, sea), p('M-78-52Q-46-92-10-84-2-62-26-50-22-30-44-22-52 0-34 8-24 30-40 58-58 40-64 8-92-10-78-52ZM22-90Q62-78 84-42 72-26 50-34 34-20 48-4 76 0 72 26 50 66 30 74 22 44 30 20 8 6 16-24 34-40 14-62Z', land), p('M0-100A100 100 0 0 1 0 100Q60 60 60 0T0-100Z', '#00000022'));
export const planet = (x: number, y: number, rad: number, a: string, b: string) => c(x, y, rad, a) + p(`M${x} ${y - rad}A${rad} ${rad} 0 0 1 ${x} ${y + rad}Q${x + rad * 0.55} ${y} ${x} ${y - rad}Z`, b);
export const moon = (x: number, y: number, rad: number) => at(x, y, rad / 100, 0, c(0, 0, 100, '#dcd9d2'), p('M0-100A100 100 0 0 1 0 100Q56 50 56 0T0-100Z', '#a9a9b4'), c(-34, -30, 20, '#b3b1b3'), c(14, 34, 26, '#a5a4aa'), c(-40, 42, 12, '#b3b1b3'), c(36, -40, 13, '#9a9aa4'));

// Things that move
export const rocket = (x: number, y: number, s: number, rot = 0, trim = '#cf4a3f', fire = true) => at(x, y, s, rot, fire ? p('M-14 92Q-6 150 0 178 6 150 14 92Z', '#ffc45c') + p('M-7 92Q-3 126 0 140 3 126 7 92Z', '#fff') : '', p('M0-120Q28-84 28-40V90H-28V-40Q-28-84 0-120Z', '#f5f3ee'), p('M0-120Q28-84 28-40V90H0Z', '#b9bcc6'), p('M-28 40L-52 78V96H-28ZM28 40L52 78V96H28Z', trim), r(-28, -36, 56, 10, trim), c(0, -6, 11, '#3a5a7a'));
export const satellite = (x: number, y: number, s: number, rot: number) => at(x, y, s, rot, l('M-40 0H40', '#dfe4ee', 5), p('M-124-18H-40V18H-124ZM40-18H124V18H40Z', '#3f74b5'), l('M-103-18V18M-82-18V18M-61-18V18M61-18V18M82-18V18M103-18V18', '#a9cdf0', 2), r(-26, -32, 52, 64, '#e9dcc0', 4), r(0, -32, 26, 64, '#c3b08c', 4), p('M-24-44Q0-22 24-44L0-32Z', '#f4efe4'), l('M0-32V-54', '#dfe4ee', 3));
export const jet = (x: number, y: number, s: number, rot: number, a = '#f5f3ee', b = '#b9bcc6', trim = '#3f6fa8') => at(x, y, s, rot, p('M0-130Q14-106 14-80V-20L120 40V60L14 30V88L44 112V124L0 112-44 124V112L-14 88V30L-120 60V40L-14-20V-80Q-14-106 0-130Z', a), p('M0-130Q14-106 14-80V-20L120 40V60L14 30V88L44 112V124L0 112Z', b), p('M0 74L10 112H-10Z', trim));
export const biplane = (x: number, y: number, s: number, rot: number, color = '#c98f4e') => at(x, y, s, rot, p('M-110-6Q-20-24 40-20L120-6 40 14Q-20 20-110 6Z', color), r(-14, -58, 74, 9, '#f3e6cf', 4), r(-14, 22, 74, 9, '#f3e6cf', 4), l('M0-50V24M46-50V24M0-50L46 24', '#4a3427', 2.5), p('M-110-6L-128-34H-104L-86-10Z', '#f3e6cf'), l('M124-34V24', '#4a3427', 5), c(24, 42, 9, '#33241f'));
export const balloon = (x: number, y: number, s: number, a: string, b: string) => at(x, y, s, 0, l('M-46 60L-18 116M46 60L18 116M0 80V116', '#4a3427', 2.5), p('M0 84Q-84 34-84-26-84-104 0-104T84-26Q84 34 0 84Z', a), p('M0 84Q-34 34-34-26T0-104 34-26 0 84Z', b), r(-20, 114, 40, 28, '#8f5a34', 4));
export const ship = (x: number, y: number, s: number, sail = '#fff6e3', hull = '#3a2620') => at(x, y, s, 0, l('M-52 0V-128M0 0V-158M50 0V-112', '#33231f', 5), p('M-48-120Q-18-96-48-66ZM-48-62Q-14-38-48-8ZM4-148Q46-116 4-78ZM4-74Q50-42 4-6ZM54-104Q82-80 54-54ZM54-50Q86-28 54-4Z', sail), p('M-100 0H100L84 36Q80 46 68 46H-66Q-78 46-84 36Z', hull), r(-94, 10, 186, 7, '#c98f4e'));
export const boat = (x: number, y: number, s: number, hull = '#7d4f34') => at(x, y, s, 0, p('M-70 0H70L50 26H-50Z', hull), r(-72, -5, 144, 8, '#c98f4e', 3));
export const warship = (x: number, y: number, s: number, color = '#4a5866') => at(x, y, s, 0, p('M-140 0H140L116 34H-122Z', color), r(-70, -26, 130, 26, color), r(-24, -60, 40, 36, color), l('M-4-60V-104M-22-84H14', color, 6), r(26, -50, 16, 26, color), l('M-70-14H-112M60-14H100', color, 6));
export const steamship = (x: number, y: number, s: number, funnels = 4, funnel = '#e0a04f') => at(x, y, s, 0, p('M-150 0H156L132 44H-136Z', '#22242e'), r(-150, -6, 306, 8, '#f3ead8'), r(-110, -34, 216, 28, '#f3ead8'), ...range(12).map((i) => r(-102 + i * 17, -26, 8, 8, '#3a4a5a')), ...range(funnels).map((i) => p(`M${-84 + i * 46}-34L${-78 + i * 46}-84H${-56 + i * 46}L${-56 + i * 46}-34Z`, funnel) + r(-78 + i * 46, -88, 23, 12, '#22242e')));
export const train = (x: number, y: number, s: number, a = '#2f5d50', b = '#c43c43') => at(x, y, s, 0, r(-110, -96, 74, 84, a, 4), r(-118, -106, 90, 12, b, 4), r(-98, -84, 48, 34, '#ffe2ae', 3), r(-40, -64, 130, 52, a, 10), r(56, -98, 20, 36, a), p('M48-106H84L78-94H54Z', b), r(-8, -76, 24, 14, '#e9b958', 6), r(-116, -16, 216, 10, b), p('M96-12L124 14H92Z', '#22242e'), ...[-82, -20, 34, 78].map((dx, i) => c(dx, 6, i ? 17 : 22, '#22242e') + c(dx, 6, i ? 8 : 11, '#c9a27c')));
export const rails = (y: number, color = '#8794a5') => l(`M${195 - 20} ${y}L20 ${y + 260}M${195 + 20} ${y}L370 ${y + 260}`, color, 6) + range(5).map((i) => l(`M${n1(195 - 34 - i * i * 7 - i * 12)} ${y + 14 + i * i * 9 + i * 10}H${n1(195 + 34 + i * i * 7 + i * 12)}`, '#5a4334', 5 + i)).join('');
export const wheel = (x: number, y: number, rad: number, spokes = 6, a = '#17120f', b = '#c99a5f') => c(x, y, rad, a) + c(x, y, rad * 0.78, b) + around(spokes, x, y, () => l(`M0 0V${-rad * 0.8}`, a, rad * 0.1)) + c(x, y, rad * 0.2, a);
export const bus = (x: number, y: number, s: number, color: string) => at(x, y, s, 0, r(-136, -110, 272, 116, color, 16), ...range(5).map((i) => r(-120 + i * 46, -92, 36, 40, '#ffe8c0', 5)), r(108, -92, 20, 60, '#ffe8c0', 5), r(-136, -40, 272, 8, '#fff', 0, 0.6), ...[-80, 82].map((dx) => c(dx, 6, 24, '#17120f') + c(dx, 6, 11, '#b9bcc6')));
export const tank = (x: number, y: number, s: number, color = '#5a6650') => at(x, y, s, 0, l('M20-66H128', color, 10), p('M-48-84H28L46-48H-60Z', color), r(-104, -50, 212, 28, color, 6), r(-116, -26, 236, 40, '#2c3128', 20), ...range(5).map((i) => c(-88 + i * 44, -6, 13, color)));

// Animals
export const dove = (x: number, y: number, s: number, color = '#fdf7ec', leaf = true) => at(x, y, s, 0, p('M-58 6Q-20-26 20-20 34-44 58-36L74-30 60-22Q52 22 8 30-26 34-58 6Z', color), p('M8-12Q-8-70-54-84-50-34-14-2Z', '#e3dccb'), p('M20-14Q28-66 4-98-22-60-4-8Z', color), p('M-52 6L-96 0-78 14-92 28-50 18Z', '#e3dccb'), c(56, -30, 2.6, '#33241f'), leaf ? l('M74-28Q88-24 96-8', '#5f8f56', 3) + e(84, -14, 8, 4, '#5f8f56') + e(98, -18, 8, 4, '#5f8f56') : '');
export const fish = (x: number, y: number, s: number, color: string, eye = '#fff') => at(x, y, s, 0, p('M-50 0Q-10-34 40 0-10 34-50 0ZM-42 0L-72-24V24Z', color), c(22, -5, 4, eye));
export const elephant = (x: number, y: number, s: number, color = '#7a7f8c') => at(x, y, s, 0, p('M-80-10Q-84-84-10-88 30-104 62-84 92-66 86-26 84 14 92 40L78 44Q66 10 62-10 52 2 40-2V60H12V20H-32V60H-60V16Q-76 10-80-10Z', color), p('M20-78Q48-84 50-44 34-26 16-40Z', '#5f6472'), c(64, -56, 3.6, '#1c1512'), p('M70-22Q92-16 100-32 94-6 68-12Z', '#fff6e3'));
export const horse = (x: number, y: number, s: number, color = '#6b4530') => at(x, y, s, 0, p('M-78-30Q-60-54-20-46L22-52Q34-92 58-108L62-118 70-108Q92-94 98-74L86-66 66-76Q58-40 42-22L48 56H34L22-4Q-14 4-40-6L-52 56H-66L-62-10Q-74-14-78-30Z', color), l('M-78-30Q-96-10-90 24', color, 9), p('M22-52Q26-90 58-108L50-84Q40-66 36-46Z', '#33231f'), c(76, -90, 2.8, '#1c1512'));

// Sport
export const football = (x: number, y: number, rad: number) => at(x, y, rad / 50, 0, c(0, 0, 50, '#fbf7ee'), poly(5, 18, 14.6, '#2b2430'), around(5, 0, 0, () => p('M-10-48L10-48 14-38 0-29-14-38Z', '#2b2430') + l('M0-29V-18', '#2b2430', 3)), ring(0, 0, 49, '#00000022', 2));
export const basketball = (x: number, y: number, rad: number) => at(x, y, rad / 50, 0, c(0, 0, 50, '#e07b39'), l('M-50 0H50M0-50V50M-34-36Q-8 0-34 36M34-36Q8 0 34 36', '#33211a', 3));
export const hoop = (x: number, y: number, s: number) => at(x, y, s, 0, r(-62, -86, 124, 82, '#f3ead8', 4), l('M-24-24V-52H24V-24', '#cf4a3f', 5), l('M-36 0L-22 50M-18 0L-10 50M0 0V50M18 0L10 50M36 0L22 50M-30 20H30M-25 38H25', '#fff', 2.5), l('M-38 0H38', '#cf4a3f', 8));
export const glove = (x: number, y: number, s: number, color: string) => at(x, y, s, 0, p('M-40 40V-20Q-44-66 0-68 48-66 46-16 44 14 30 40Z', color), p('M-38 6Q-64 2-60-26-52-46-32-32L-12-14Q-14 6-38 6Z', color), l('M-34-30Q-14-22-14-6', '#00000033', 4), r(-42, 40, 74, 30, '#f3ead8', 5));
export const podium = (y: number, a = '#d9d2c4', b = '#b5ab9a') => r(148, y - 90, 94, 90, a) + r(54, y - 58, 94, 58, b) + r(242, y - 40, 94, 40, b) + star(195, y - 52, 20, '#e9b958');
