// Every background in the app, drawn as SVG on a 390 x 844 canvas.
// The subject sits between y=190 and y=520; the card covers what's below that.
import type { HistoryEvent } from './schedule.ts';

type Scene = {
  sky: [top: string, bottom: string];
  ground: string; // the page colour the picture fades into
  chip: string; // buttons that float over the picture
  tint: string; // the accent for years and panels
  art: string;
};

const lin = (id: string, a: string, b: string, dir = 'x1="0" y1="0" x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${dir}><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const defs = (...parts: string[]) => `<defs>${parts.join('')}</defs>`;
const DIAG = 'x1="0" y1="0" x2="1" y2="1"';
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Scattered in a fixed pattern, so a scene looks the same every time. */
const stars = (n: number, maxY = 520, color = '#fff') =>
  range(n).map((i) => `<circle cx="${(i * 137.5) % 390}" cy="${(i * i * 31 + i * 71) % maxY}" r="${i % 7 === 0 ? 1.8 : 0.9}" fill="${color}" opacity="${0.35 + (i % 5) * 0.12}"/>`).join('');
const line = (d: string, color: string, w = 2, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

const make = (top: string, bottom: string, ground: string, chip: string, tint: string, art: string): Scene => ({ sky: [top, bottom], ground, chip, tint, art });

const gear = (cx: number, cy: number, r: number, teeth: number, fill: string, hole: string) =>
  `<g>${range(teeth).map((i) => `<rect x="${cx - r * 0.13}" y="${cy - r * 1.2}" width="${r * 0.26}" height="${r * 0.4}" rx="3" fill="${fill}" transform="rotate(${(360 / teeth) * i} ${cx} ${cy})"/>`).join('')}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="${hole}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.2}" fill="${fill}"/>${range(3).map((i) => `<rect x="${cx - r * 0.07}" y="${cy - r * 0.65}" width="${r * 0.14}" height="${r * 1.3}" fill="${fill}" transform="rotate(${60 * i} ${cx} ${cy})"/>`).join('')}</g>`;

const hexes = [[0, -2], [1, -1.5], [1, -0.5], [1, 0.5], [1, 1.5], [0, 2], [0, 1], [0, -1], [-1, -1.5], [-1, -0.5], [-1, 0.5], [-1, 1.5], [2, -1], [2, 0], [2, 1], [-2, -1], [-2, 0], [-2, 1]];
const hex = (x: number, y: number, s: number) => range(6).map((i) => `${(x + s * Math.cos((i * Math.PI) / 3)).toFixed(1)},${(y + s * Math.sin((i * Math.PI) / 3)).toFixed(1)}`).join(' ');

const helix = range(17).map((i) => {
  const y = 190 + i * 21;
  const a = 195 + Math.sin(i * 0.52) * 82;
  const b = 195 - Math.sin(i * 0.52) * 82;
  return `<path d="M${a.toFixed(1)} ${y}L${b.toFixed(1)} ${y}" stroke="#a9d8cf" stroke-width="4" opacity=".4"/><circle cx="${a.toFixed(1)}" cy="${y}" r="9" fill="#e9b872"/><circle cx="${b.toFixed(1)}" cy="${y}" r="9" fill="#7fc4b8"/>`;
}).join('');

const nodes: [number, number][] = [[195, 340], [90, 240], [300, 226], [60, 380], [330, 370], [130, 470], [270, 480], [195, 215], [20, 300], [372, 290]];

export const SCENES = {
  transistor: make('#2c4143', '#101a1b', '#101a1b', '#34494b', '#e6c27c',
    `${defs(lin('tr2', '#6f8b89', '#2f4545', DIAG), lin('tr3', '#8ea3a1', '#4d6261', 'x1="0" y1="0" x2="1" y2="0"'))}
    <g fill="none" stroke="#a9c4c0" stroke-width="1.2">${[70, 125, 190, 265, 350].map((r, i) => `<circle cx="195" cy="506" r="${r}" opacity="${0.34 - i * 0.06}"/>`).join('')}</g>
    <path d="M88 268H302L195 506Z" fill="url(#tr2)"/><path d="M88 268H302L292 290H98Z" fill="#dce9e6" opacity=".22"/>
    <path d="M88 268L98 268 193 484 193 506Z" fill="#d8ab55"/><path d="M302 268L292 268 197 484 197 506Z" fill="#a87d35"/>
    ${line('M92 274Q40 280 0 236', '#d8ab55', 2, 'opacity=".7"')}${line('M298 274Q350 280 390 236', '#a87d35', 2, 'opacity=".7"')}
    <path d="M96 506H318L346 540H62Z" fill="url(#tr3)"/><path d="M150 506H240L262 540H120Z" fill="#1c2a2a" opacity=".28"/><path d="M62 540H346V590H62Z" fill="#344746"/>`),
  kidney: make('#5a2b3d', '#241019', '#2a121d', '#5f3546', '#f3b9aa',
    `${defs(lin('ki2', '#e79c8d', '#96465a', DIAG))}<circle cx="195" cy="380" r="230" fill="#7a3a4c" opacity=".3"/><circle cx="195" cy="380" r="165" fill="#8d4657" opacity=".28"/>
    ${line('M172 620V560C172 470 168 402 126 388M218 620V560C218 470 222 402 264 388', '#c96f6b', 9, 'opacity=".6"')}${line('M186 620V580C186 500 176 424 128 406M204 620V580C204 500 214 424 262 406', '#7f93b8', 6, 'opacity=".5"')}
    <path d="M112 282C54 278 26 338 32 396C38 456 80 496 118 480C148 467 143 434 129 415C115 396 117 374 131 355C148 330 148 286 112 282Z" fill="url(#ki2)"/>${line('M104 298C66 300 44 344 48 392', '#fbd3c4', 4, 'opacity=".5"')}
    ${line('M124 388C104 384 92 362 94 338M112 385C92 390 76 384 66 372M124 402C106 408 94 424 96 446M110 407C92 408 80 416 72 430', '#6b2b40', 4, 'opacity=".55"')}
    <path d="M278 282C336 278 364 338 358 396C352 456 310 496 272 480C242 467 247 434 261 415C275 396 273 374 259 355C242 330 242 286 278 282Z" fill="#e79c8d" fill-opacity=".12" stroke="#f0b3a4" stroke-width="2" stroke-dasharray="3 7" stroke-linecap="round"/>
    ${line('M118 268C146 218 244 218 272 262M272 262L270 246M272 262L256 258', '#f0b3a4', 2, 'opacity=".75"')}`),
  voyager: make('#1f3a5f', '#e2a78c', '#2d2230', '#554561', '#f4c3a5',
    `${defs(lin('vo2', '#8a5a4c', '#2d2230'))}<circle cx="300" cy="566" r="34" fill="#ffe0bd"/><path d="M0 556L52 538 96 548 150 526 204 546 262 536 320 552 390 534V640H0Z" fill="#8b6f80"/><path d="M0 578Q195 556 390 578V844H0Z" fill="url(#vo2)"/>
    ${line('M-20 470C70 440 130 410 176 384', '#fff', 2, 'stroke-dasharray="2 9" opacity=".55"')}
    <g transform="translate(200 366) rotate(58)"><path d="M-176 14L0-8 176 14V18L0 12-176 18Z" fill="#f5f1ea"/><path d="M0 12L176 18V14L0 4Z" fill="#c3c6d1"/><path d="M-50-62H50V-55H-50Z" fill="#e6e3e0"/><path d="M-50-78Q-44-70-44-50V62Q-50 74-55 62V-50Q-55-70-50-78Z" fill="#f5f1ea"/><path d="M50-78Q56-70 56-50V62Q50 74 45 62V-50Q45-70 50-78Z" fill="#d5d6dc"/><path d="M0-74Q9-62 9-40V22Q0 38-9 22V-40Q-9-62 0-74Z" fill="#fff"/><ellipse cx="2" cy="-36" rx="4" ry="9" fill="#2a3d5c"/></g>`),

  space: make('#161a3a', '#4b3a6b', '#1a1730', '#3d3860', '#d9c2f0',
    `${defs(lin('sp2', '#f0b98d', '#8a4a78', DIAG))}${stars(70)}<path d="M52 404A150 34 -18 0 1 338 316" fill="none" stroke="#e9d3ee" stroke-width="7" opacity=".45"/><circle cx="195" cy="360" r="96" fill="url(#sp2)"/><path d="M104 330Q195 372 288 334L291 352Q195 394 100 352Z" fill="#fff" opacity=".13"/><path d="M52 404A150 34 -18 0 0 338 316" fill="none" stroke="#f3e2f4" stroke-width="7"/><circle cx="318" cy="232" r="13" fill="#cbbbe0"/>`),
  earthrise: make('#05070f', '#0d1326', '#14161c', '#3a3f4c', '#a9cdf0',
    `${defs(lin('er2', '#7db4ec', '#123566', DIAG), lin('er3', '#a5a29c', '#2a2a2c'))}${stars(45, 400)}<circle cx="205" cy="318" r="82" fill="url(#er2)"/><path d="M150 282q30-22 62-10t58-6q8 14 10 26-38 16-66 6t-66 2zM138 340q34-12 60 4t72 2q-10 22-28 36-30 6-52-8t-42-10z" fill="#fff" opacity=".78"/><path d="M123 318a82 82 0 0 0 164 0q-80 50-164 0z" fill="#050a18" opacity=".72"/><path d="M0 496Q110 440 230 462T390 452V844H0Z" fill="url(#er3)"/><g fill="#1d1d20" opacity=".35"><ellipse cx="80" cy="512" rx="34" ry="9"/><ellipse cx="248" cy="494" rx="22" ry="6"/><ellipse cx="318" cy="530" rx="40" ry="11"/><ellipse cx="170" cy="548" rx="26" ry="7"/></g>`),
  rocket: make('#14233f', '#c9785a', '#251c2a', '#54404f', '#ffc79d',
    `${stars(30, 300)}<path d="M172 470Q195 640 150 760H240Q218 640 218 470Z" fill="#ffd9a8" opacity=".75"/><path d="M182 470Q195 580 176 660H214Q206 580 208 470Z" fill="#fff"/><path d="M168 300Q168 236 195 200 222 236 222 300V470H168Z" fill="#f3efe9"/><path d="M195 200Q222 236 222 300V470H195Z" fill="#c3c0c8"/><path d="M168 316H222V330H168ZM168 420H222V428H168Z" fill="#b8503f"/><path d="M150 392Q159 372 168 392V474H150ZM222 392Q231 372 240 392V474H222Z" fill="#dad6d6"/><g fill="#e9b9a0" opacity=".5"><circle cx="110" cy="600" r="58"/><circle cx="60" cy="640" r="76"/><circle cx="282" cy="604" r="62"/><circle cx="342" cy="640" r="74"/></g>`),
  moon: make('#0b1020', '#222b46', '#121727', '#3a4461', '#d5dcec',
    `${defs(lin('mo2', '#e8e6df', '#7d8194', DIAG))}${stars(60)}<circle cx="195" cy="372" r="128" fill="url(#mo2)"/><g fill="#6d7185" opacity=".45"><circle cx="150" cy="330" r="28"/><circle cx="232" cy="410" r="36"/><circle cx="228" cy="312" r="13"/><circle cx="146" cy="428" r="17"/><circle cx="276" cy="356" r="10"/></g>${line('M18 300Q195 170 372 262', '#fff', 1.5, 'stroke-dasharray="2 8" opacity=".6"')}<circle cx="300" cy="228" r="11" fill="#fff"/>${line('M300 228L262 214M300 228L268 240M300 228L272 200M300 228L266 256', '#fff', 1.6)}`),
  mars: make('#c98a66', '#e8b78d', '#3a1a14', '#6d3a2c', '#ffc9a3',
    `<circle cx="296" cy="236" r="17" fill="#fff3df"/><path d="M0 420L70 380 128 402 214 356 300 398 390 366V844H0Z" fill="#a85f40"/><path d="M0 470Q195 438 390 470V844H0Z" fill="#7c3b27"/><g fill="#2b2220"><path d="M128 424H262V438H128Z"/><path d="M118 412L196 402 272 412 262 424H128Z" fill="#43506b"/><path d="M212 338H218V408H212Z"/><rect x="198" y="324" width="34" height="16" rx="3"/>${[138, 194, 250].map((x) => `<circle cx="${x}" cy="462" r="16"/><circle cx="${x}" cy="462" r="6" fill="#8d6a58"/>`).join('')}</g>${line('M138 446L166 436 194 446M194 446L228 436 250 446', '#2b2220', 5)}${line('M0 512Q60 496 118 476M0 530Q70 510 134 480', '#5b281a', 3)}`),
  telescope: make('#0c0f22', '#3b1f3a', '#1a1222', '#4a3450', '#f2cf83',
    `${defs(lin('te2', '#fbe19a', '#b9802f', DIAG))}${stars(80)}${line('M195 346L70 500M195 346L320 500', '#6f5f7d', 4)}${hexes.map(([q, r]) => `<polygon points="${hex(195 + q * 46.5, 346 + r * 53.5, 29.5)}" fill="url(#te2)" stroke="#3b2a1c" stroke-width="1.5"/>`).join('')}<polygon points="${hex(195, 346, 14)}" fill="#1c1526"/><path d="M34 512L195 488 356 512 195 540Z" fill="#8d7aa6"/><path d="M50 524L195 502 340 524 195 552Z" fill="#6a5885"/>`),
  comet: make('#081a2c', '#1f4a5c', '#0c1c28', '#2c4b5c', '#bfe6ea',
    `${defs(lin('co2', '#dff8f5', '#2a6a7a', 'x1="1" y1="1" x2="0" y2="0"'))}${stars(60)}<path d="M262 436Q120 330-30 160L-30 250Q110 380 244 458Z" fill="url(#co2)" opacity=".5"/><path d="M262 438Q150 352 10 226 130 366 250 454Z" fill="#fff" opacity=".5"/><circle cx="256" cy="446" r="42" fill="#dff8f5" opacity=".28"/><circle cx="256" cy="446" r="22" fill="#fff"/>`),

  ship: make('#33566a', '#e9b98c', '#14252e', '#33505d', '#f3cfa4',
    `<circle cx="292" cy="410" r="40" fill="#ffe3b8"/><path d="M0 446H390V844H0Z" fill="#1f4252"/><g fill="#f7ecd9"><path d="M178 214Q232 250 180 300ZM178 306Q246 352 178 398Z"/><path d="M118 246Q160 276 120 318ZM118 324Q170 362 118 402Z" opacity=".9"/><path d="M240 262Q272 290 242 326ZM240 332Q282 364 240 400Z" opacity=".82"/></g>${line('M176 200V420M116 232V420M238 250V420', '#3b2620', 4)}${line('M60 400L116 236M282 404L300 384', '#3b2620', 2)}<path d="M66 412H304Q296 458 262 470H112Q80 456 66 412Z" fill="#3b2620"/><path d="M72 424H301L298 432H75Z" fill="#c99c62"/>${line('M20 480Q50 470 80 480T140 480 200 480 260 480 320 480 380 480M-10 508Q30 498 70 508T150 508 230 508 310 508 390 508', '#7ea6ae', 2, 'opacity=".55"')}`),
  bridge: make('#5d7f94', '#e7b59a', '#2a1a1c', '#5a3c3c', '#ffbfa3',
    `<path d="M0 470L80 436 160 456 260 426 390 462V844H0Z" fill="#6d7d8d"/><path d="M0 500H390V844H0Z" fill="#3c5566"/>${line('M-20 250Q40 420 104 236 195 520 286 236 350 420 410 250', '#a8402e', 5)}${range(24).map((i) => { const x = 112 + i * 7.4; const t = (x - 104) / 182; const y = 236 + 142 * 4 * t * (1 - t) * 0.985; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}V446" stroke="#a8402e" stroke-width="1.3"/>`; }).join('')}<path d="M94 210H114V540H94ZM276 210H296V540H276Z" fill="#c14f39"/><path d="M108 210H114V540H108ZM290 210H296V540H290Z" fill="#8d3524"/><path d="M0 444H390V456H0Z" fill="#a8402e"/><g fill="#e9d6cb" opacity=".45"><ellipse cx="70" cy="528" rx="120" ry="17"/><ellipse cx="320" cy="512" rx="110" ry="14"/></g>`),
  tower: make('#1e2d52', '#d9977f', '#1f1a2c', '#4b4059', '#ffcfae',
    `${defs(lin('to2', '#e8dfe0', '#6d6f8b', 'x1="0" y1="0" x2="1" y2="0"'))}<g fill="#4f4663"><path d="M0 470H34V440H62V480H88V452H116V500H260V460H292V484H318V430H350V470H390V844H0Z"/></g><path d="M192 176H198L201 262H189Z" fill="#dcd5da"/><path d="M182 262H208V320H214V384H224V450H236V620H154V450H166V384H176V320H182Z" fill="url(#to2)"/><g stroke="#4a4b68" stroke-width="1.4" opacity=".55">${range(22).map((i) => `<path d="M158 ${276 + i * 14}H232"/>`).join('')}</g><circle cx="318" cy="262" r="24" fill="#ffe0c2"/>`),
  bulb: make('#2b1a14', '#5a2f17', '#1d120d', '#54382a', '#ffcf7d',
    `<circle cx="195" cy="330" r="190" fill="#ffb84d" opacity=".12"/><circle cx="195" cy="330" r="135" fill="#ffc766" opacity=".16"/>${line('M195 0V170', '#7d5a45', 3)}<path d="M174 170H216V214H174Z" fill="#b98a4c"/><path d="M174 180H216M174 191H216M174 202H216" stroke="#7a5629" stroke-width="3"/><path d="M176 214Q176 246 148 280 118 318 126 364 140 430 195 434 250 430 264 364 272 318 242 280 214 246 214 214Z" fill="#ffe7b5" opacity=".28" stroke="#ffe2ab" stroke-width="2.5"/>${line('M186 214V304Q168 372 184 380 195 384 195 340 195 384 206 380 222 372 204 304V214', '#fff3cf', 3.5)}${line('M148 330Q146 372 170 398', '#fff', 4, 'opacity=".55"')}`),
  gears: make('#27404a', '#142127', '#121d22', '#35505a', '#e8bd8a',
    `<circle cx="195" cy="360" r="210" fill="#3b5a63" opacity=".28"/>${gear(150, 318, 82, 12, '#c98f56', '#24393f')}${gear(268, 428, 58, 9, '#8fa9a8', '#24393f')}${gear(286, 268, 36, 8, '#e3bd8b', '#24393f')}`),
  subway: make('#1c2430', '#0f141b', '#12171f', '#38424f', '#f5c25d',
    `<path d="M0 190H390V560H0Z" fill="#2a3442"/><path d="M36 560V360Q36 210 195 210T354 360V560Z" fill="#141a22"/>${line('M36 560V360Q36 210 195 210T354 360V560', '#8794a5', 5)}<path d="M98 520V318Q98 262 195 262T292 318V520Z" fill="#e3a72f"/><path d="M98 440H292V520H98Z" fill="#b57d18"/><path d="M118 312Q118 296 150 294H180V392H118ZM272 312Q272 296 240 294H210V392H272Z" fill="#2b3a4c"/><path d="M186 290H204V506H186Z" fill="#8e6212"/><circle cx="126" cy="468" r="13" fill="#fff6d8"/><circle cx="264" cy="468" r="13" fill="#fff6d8"/>${line('M120 524L60 640M270 524L330 640', '#8794a5', 4)}`),
  network: make('#10283c', '#1a4a55', '#0e1f2b', '#2b4c5c', '#9fe0d6',
    `<g stroke="#7cc9c1" stroke-width="1.6" opacity=".55">${nodes.map(([x, y], i) => nodes.slice(i + 1).filter(([a, b]) => Math.hypot(a - x, b - y) < 175).map(([a, b]) => `<path d="M${x} ${y}L${a} ${b}"/>`).join('')).join('')}</g>${nodes.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i ? 22 : 36}" fill="#7cc9c1" opacity=".16"/><circle cx="${x}" cy="${y}" r="${i ? 9 : 16}" fill="${i % 3 ? '#bdeee6' : '#ffcf8f'}"/>`).join('')}`),
  science: make('#1c3f46', '#12262f', '#10222a', '#30525a', '#a9ddd0', `<circle cx="195" cy="360" r="190" fill="#3a7a7a" opacity=".2"/>${helix}`),

  film: make('#241a26', '#140f18', '#17111b', '#44354a', '#f3d9a4',
    `${defs(lin('fi2', '#fff0c4', '#6b5560', 'x1="0" y1="0" x2="1" y2="0"'))}<path d="M112 338L390 196V500L112 372Z" fill="url(#fi2)" opacity=".5"/><g fill="#0c090f"><circle cx="62" cy="262" r="46"/><circle cx="128" cy="284" r="34"/><rect x="26" y="318" width="92" height="78" rx="8"/><path d="M52 396H92L120 560H24Z"/></g><g fill="#4b3b50">${range(5).map((i) => `<circle cx="${62 + 26 * Math.cos(i * 1.257)}" cy="${262 + 26 * Math.sin(i * 1.257)}" r="8"/>`).join('')}${range(4).map((i) => `<circle cx="${128 + 18 * Math.cos(i * 1.571)}" cy="${284 + 18 * Math.sin(i * 1.571)}" r="6"/>`).join('')}</g><g fill="#0c090f">${[150, 214, 278, 342].map((x) => `<circle cx="${x}" cy="506" r="21"/><path d="M${x - 32} 570Q${x} 510 ${x + 32} 570Z"/>`).join('')}</g>`),
  music: make('#4a1f38', '#1d1024', '#1d1024', '#51324f', '#ffb9a0',
    `<g fill="none" stroke="#f08f7a" stroke-width="2">${range(7).map((i) => `<circle cx="195" cy="356" r="${150 + i * 26}" opacity="${0.42 - i * 0.055}"/>`).join('')}</g><circle cx="195" cy="356" r="136" fill="#120a17"/><g fill="none" stroke="#5a4460" stroke-width="1.2">${range(8).map((i) => `<circle cx="195" cy="356" r="${60 + i * 9}"/>`).join('')}</g><path d="M195 356L98 262A136 136 0 0 1 140 232ZM195 356L292 450A136 136 0 0 1 250 480Z" fill="#fff" opacity=".07"/><circle cx="195" cy="356" r="46" fill="#ee7f68"/><circle cx="195" cy="356" r="6" fill="#120a17"/>`),
  book: make('#3a3350', '#1c1a2c', '#1b182a', '#474060', '#f0d4a8',
    `<circle cx="195" cy="330" r="175" fill="#f0d4a8" opacity=".09"/><path d="M195 402Q130 352 34 376V492Q130 468 195 512Z" fill="#f4e8d0"/><path d="M195 402Q260 352 356 376V492Q260 468 195 512Z" fill="#d9c6a4"/>${line('M56 402Q124 388 176 420M56 424Q124 410 176 442M56 446Q124 432 176 464M334 402Q266 388 214 420M334 424Q266 410 214 442M334 446Q266 432 214 464', '#8d7a63', 2.5, 'opacity=".6"')}<g fill="#f0d4a8">${[[150, 330, 8], [230, 300, 10], [190, 262, 6], [120, 278, 5], [268, 246, 6], [206, 216, 4], [158, 222, 4]].map(([x, y, s]) => `<path d="M${x} ${y - s * 2}L${x + s * 0.6} ${y - s * 0.6} ${x + s * 2} ${y} ${x + s * 0.6} ${y + s * 0.6} ${x} ${y + s * 2} ${x - s * 0.6} ${y + s * 0.6} ${x - s * 2} ${y} ${x - s * 0.6} ${y - s * 0.6}Z"/>`).join('')}</g>`),

  war: make('#2c3338', '#a5674a', '#1c1a1a', '#474341', '#f0bd95',
    `<path d="M92 500L-40 150H40ZM230 500L330 150H420Z" fill="#fbe3b8" opacity=".2"/><path d="M150 500L170 150H236Z" fill="#fbe3b8" opacity=".15"/><path d="M0 470Q80 440 170 468T390 446V844H0Z" fill="#574039"/><path d="M0 506Q120 476 230 504T390 494V844H0Z" fill="#2a2121"/>${range(7).map((i) => `<path d="M${20 + i * 58} 512V464M${8 + i * 58} 474L${32 + i * 58} 500M${32 + i * 58} 474L${8 + i * 58} 500" stroke="#14100f" stroke-width="4"/>`).join('')}${line('M-10 480Q50 496 78 478T136 480 194 478 252 480 310 478 368 480 400 482', '#14100f', 2)}`),
  truce: make('#101c38', '#40557a', '#121a2c', '#394765', '#ffe3a8',
    `${stars(50, 420)}<path d="M262 196L268 226 298 232 268 238 262 290 256 238 226 232 256 226Z" fill="#fff4cf"/><circle cx="262" cy="232" r="58" fill="#ffe9b0" opacity=".14"/><path d="M0 454Q100 426 200 450T390 436V844H0Z" fill="#c4d0e2"/><path d="M0 500Q130 478 390 506V844H0Z" fill="#8c9cb8"/><g fill="#19223a"><circle cx="160" cy="372" r="14"/><path d="M142 390H178L184 462H136Z"/><circle cx="226" cy="370" r="14"/><path d="M208 388H244L252 462H202Z"/><path d="M174 398L196 414 212 398 216 406 196 424 170 410Z"/></g>`),
  dome: make('#5a2318', '#e08a4a', '#24120f', '#57342c', '#ffc890',
    `<g fill="#2d1512" opacity=".55"><circle cx="70" cy="330" r="80"/><circle cx="20" cy="250" r="60"/><circle cx="330" cy="310" r="90"/><circle cx="380" cy="230" r="64"/><circle cx="110" cy="400" r="70"/><circle cx="300" cy="400" r="76"/></g><path d="M192 176H198V214H192ZM184 188H206V194H184Z" fill="#f7dcc0"/><path d="M182 214H208V244H182Z" fill="#e9cbb0"/><path d="M116 350Q118 248 195 244 272 248 274 350Z" fill="#f0d5bb"/><path d="M195 244Q272 248 274 350H195Z" fill="#c79d84"/><path d="M110 350H280V362H110Z" fill="#f7dcc0"/>${range(9).map((i) => `<path d="M${120 + i * 18.4} 362H${128 + i * 18.4}V432H${120 + i * 18.4}Z" fill="#e2bfa3"/>`).join('')}<path d="M100 432H290V446H100ZM70 446H320V560H70Z" fill="#a87c68"/><path d="M0 520L40 490 70 510 110 480V844H0ZM390 510L350 486 310 512 290 494V844H390Z" fill="#2d1512"/>`),
  politics: make('#3a4468', '#b08a93', '#1f2036', '#474b6c', '#f2d2b0',
    `<path d="M194 170H198V226H194Z" fill="#e9dfe0"/><path d="M198 174Q222 164 246 178V202Q222 188 198 200Z" fill="#cf6d5c"/><path d="M130 326Q132 230 195 226 258 230 260 326Z" fill="#ece3e0"/><path d="M195 226Q258 230 260 326H195Z" fill="#c0b3bd"/><path d="M118 326H272V340H118Z" fill="#f7f0ea"/><path d="M40 396H350V412H40Z" fill="#f7f0ea"/><path d="M106 396L195 344 284 396Z" fill="#ddd1d2"/>${range(9).map((i) => `<path d="M${54 + i * 33} 412H${70 + i * 33}V506H${54 + i * 33}Z" fill="${i % 2 ? '#d3c7cc' : '#ece3e0'}"/>`).join('')}<path d="M28 506H362V520H28ZM12 520H378V536H12ZM0 536H390V560H0Z" fill="#b7a8b2"/>`),
  ancient: make('#4b2f4e', '#e79a63', '#2c1820', '#5f3d45', '#ffcb9a',
    `<circle cx="195" cy="420" r="92" fill="#ffd9a0"/><path d="M0 490L90 462 190 480 300 456 390 476V844H0Z" fill="#7b4650"/>${[36, 106, 266, 336].map((x, i) => `<path d="M${x - 24} ${i === 2 ? 330 : 238}H${x + 24}V${i === 2 ? 344 : 252}H${x - 24}Z" fill="#5a3040"/><path d="M${x - 17} ${i === 2 ? 344 : 252}H${x + 17}V540H${x - 17}Z" fill="#6d3d48"/><path d="M${x + 5} ${i === 2 ? 344 : 252}H${x + 17}V540H${x + 5}Z" fill="#4a2636"/>`).join('')}<path d="M4 212H138V238H4Z" fill="#6d3d48"/><path d="M0 540H390V844H0Z" fill="#3a1f2a"/><path d="M196 540L222 512 262 524 256 540Z" fill="#6d3d48"/>`),
  rights: make('#46305c', '#d8785f', '#25172e', '#543f60', '#ffc7a6',
    `<circle cx="195" cy="400" r="150" fill="#ffc48c" opacity=".35"/><circle cx="195" cy="400" r="96" fill="#ffd9a6" opacity=".55"/><g fill="none" stroke="#2a1632" stroke-width="15"><rect x="-26" y="352" width="86" height="44" rx="22" transform="rotate(-14 17 374)"/><rect x="42" y="330" width="86" height="44" rx="22" transform="rotate(-14 85 352)"/><rect x="330" y="352" width="86" height="44" rx="22" transform="rotate(14 373 374)"/><rect x="262" y="330" width="86" height="44" rx="22" transform="rotate(14 305 352)"/></g>${line('M118 330Q142 306 166 312M272 330Q248 306 224 312', '#2a1632', 15)}<path d="M120 236Q160 200 192 236 200 246 208 236 240 200 280 228 236 220 214 250L200 270 186 250Q164 222 120 236Z" fill="#2a1632"/>`),

  sport: make('#1d3a4a', '#2f6a52', '#10261f', '#305246', '#d8ecb0',
    `<path d="M60 220L-60 520H200ZM330 220L190 520H450Z" fill="#fff" opacity=".1"/><g fill="#d9e6e8"><path d="M58 230H62V430H58ZM328 230H332V430H328Z"/><rect x="28" y="200" width="64" height="34" rx="4"/><rect x="298" y="200" width="64" height="34" rx="4"/></g><g fill="#fffbe0">${[38, 54, 70].map((x) => `<circle cx="${x + 6}" cy="217" r="6"/><circle cx="${x + 276}" cy="217" r="6"/>`).join('')}</g><path d="M0 400Q195 372 390 400V440H0Z" fill="#17303c"/><path d="M0 430H390V844H0Z" fill="#3b8259"/><path d="M0 460H390V500H0ZM0 548H390V610H0Z" fill="#347550"/>${line('M118 430V366H272V430M0 446H390M90 446L60 500H330L300 446', '#f5faf0', 3)}<circle cx="195" cy="530" r="20" fill="#fff"/><path d="M195 521L203 527 200 537H190L187 527Z" fill="#22343a"/>`),
  wave: make('#2c4a5e', '#8fb0b4', '#0f2430', '#2d4c5a', '#bfe2e2',
    `<path d="M0 330Q70 214 190 220 310 230 330 330 336 388 280 392 236 392 236 352 238 326 262 326 236 292 190 316 150 346 170 420 190 480 390 486V844H0Z" fill="#1f5870"/><path d="M0 330Q70 214 190 220 310 230 330 330 300 262 196 250 80 246 0 390Z" fill="#e6f2f0"/><path d="M0 430Q90 300 176 300 130 350 160 430 190 500 390 506V844H0Z" fill="#174357"/><g fill="#eef7f5"><circle cx="338" cy="342" r="8"/><circle cx="352" cy="318" r="5"/><circle cx="324" cy="300" r="5"/><circle cx="346" cy="372" r="6"/><circle cx="366" cy="350" r="4"/></g>${line('M20 470Q90 380 140 380M10 510Q80 430 140 432', '#5d98a8', 3, 'opacity=".6"')}`),
  coins: make('#26453d', '#13241f', '#11211c', '#33544a', '#f2d089',
    `<circle cx="195" cy="360" r="190" fill="#f2d089" opacity=".08"/>${[[86, 4], [168, 7], [250, 10], [320, 6]].map(([x, n]) => range(n).map((i) => { const y = 498 - i * 23; return `<path d="M${x - 36} ${y}V${y + 16}A36 11 0 0 0 ${x + 36} ${y + 16}V${y}Z" fill="#a9782f"/><ellipse cx="${x}" cy="${y}" rx="36" ry="11" fill="#edc672"/><ellipse cx="${x}" cy="${y}" rx="25" ry="7" fill="none" stroke="#b98638" stroke-width="2"/>`; }).join('')).join('')}`),
  keyhole: make('#1b1d2a', '#0d0e15', '#101119', '#343749', '#f7d48c',
    `<path d="M30 180H360V600H30Z" fill="#262a3a"/><path d="M54 204H336V600H54Z" fill="#1d2030"/><path d="M160 440L90 844H300L230 440Z" fill="#f7d48c" opacity=".16"/><rect x="134" y="236" width="122" height="240" rx="61" fill="#8a7550"/><rect x="142" y="244" width="106" height="224" rx="53" fill="#5c4d36"/><path d="M195 288A34 34 0 0 1 213 351L224 424H166L177 351A34 34 0 0 1 195 288Z" fill="#ffe7ae"/><path d="M196 372q12 0 12 14l8 38h-40l8-38q0-14 12-14z" fill="#1d2030"/><circle cx="196" cy="358" r="11" fill="#1d2030"/>`),
  nature: make('#5f8aa0', '#f0cda0', '#152820', '#36544a', '#f5d9a2',
    `<circle cx="280" cy="300" r="42" fill="#fff0cc"/><path d="M0 430L80 340 140 392 214 306 300 396 390 330V844H0Z" fill="#7f9aa0"/><path d="M214 306L242 336 222 344 204 332 192 332Z" fill="#fff"/><path d="M0 470Q100 420 210 456T390 430V844H0Z" fill="#4d7566"/><path d="M0 520Q140 480 390 516V844H0Z" fill="#2c4c3f"/><path d="M150 262Q110 214 40 220 92 236 122 278 134 292 152 292L166 306 172 288Q196 282 214 254 246 212 312 206 236 186 190 236 178 252 168 262Z" fill="#2b2420"/><path d="M158 268q10-10 20 0l4 8-10 4z" fill="#fff"/>`),
  cup: make('#5a3528', '#2a1712', '#24140f', '#553a30', '#f6cfa0',
    `<circle cx="195" cy="360" r="185" fill="#f6cfa0" opacity=".09"/>${line('M156 318Q136 290 156 262T156 206M195 312Q175 284 195 256T195 196M234 318Q214 290 234 262T234 206', '#f8e3c8', 6, 'opacity=".45"')}<path d="M100 346H282Q282 480 232 498H150Q100 480 100 346Z" fill="#f3e6d6"/><path d="M212 346H282Q282 480 232 498H196Q214 440 212 346Z" fill="#cdb7a4"/><ellipse cx="191" cy="346" rx="91" ry="17" fill="#6b3a22"/>${line('M280 372Q336 366 330 412 322 450 266 448', '#e0cdbb', 14)}<ellipse cx="191" cy="512" rx="136" ry="15" fill="#dcc8b5"/>`),
  eclipse: make('#1d1430', '#50306a', '#1b1329', '#463659', '#e6c0f5',
    `${stars(50)}<g stroke="#f1d3ff" stroke-width="3" stroke-linecap="round" opacity=".6">${range(24).map((i) => `<path d="M195 ${i % 2 ? 206 : 188}V226" transform="rotate(${i * 15} 195 350)"/>`).join('')}</g><circle cx="195" cy="350" r="112" fill="#f3d9ff"/><circle cx="195" cy="350" r="101" fill="#160f24"/><path d="M118 350Q195 286 272 350 195 414 118 350Z" fill="none" stroke="#f3d9ff" stroke-width="4"/><circle cx="195" cy="350" r="25" fill="#c78ce6"/><circle cx="195" cy="350" r="10" fill="#160f24"/>`),
  party: make('#1a1c40', '#4a2a5c', '#1a1630', '#433c62', '#ffd3a0',
    `${[[92, 250, '#ff9f8a', 58], [308, 228, '#ffe09a', 66], [336, 398, '#9fd4e8', 44]].map(([x, y, c, r]) => `<g stroke="${c}" stroke-width="3" stroke-linecap="round">${range(14).map((i) => `<path d="M${x} ${Number(y) - Number(r) * 0.42}V${Number(y) - Number(r)}" transform="rotate(${i * 25.7} ${x} ${y})"/>`).join('')}</g>`).join('')}<path d="M193 170H197V420H193Z" fill="#c3bfd8"/><circle cx="195" cy="352" r="74" fill="#ffe7c0"/><g stroke="#b98a6a" stroke-width="1.6" fill="none"><ellipse cx="195" cy="352" rx="26" ry="74"/><ellipse cx="195" cy="352" rx="54" ry="74"/><path d="M121 352H269M130 316H260M130 388H260M152 292H238M152 412H238"/></g><path d="M0 500H40V460H76V514H110V476H150V530H246V480H286V512H320V452H356V500H390V844H0Z" fill="#141128"/>`),
  games: make('#1f4e5a', '#143039', '#112830', '#315660', '#ffd08a',
    `<g transform="rotate(-10 140 370)"><rect x="70" y="290" width="140" height="140" rx="24" fill="#f7f0e4"/><g fill="#1f3a43">${[[104, 324], [176, 324], [140, 360], [104, 396], [176, 396]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12"/>`).join('')}</g></g><g transform="rotate(14 268 420)"><rect x="214" y="366" width="108" height="108" rx="19" fill="#f0935f"/><g fill="#fff">${[[242, 394], [268, 420], [294, 446]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g></g><path d="M254 232l26 45h-52z" fill="#ffd08a"/><circle cx="322" cy="296" r="20" fill="none" stroke="#9fd6d3" stroke-width="8"/>`),
  sunrise: make('#50496f', '#f2a884', '#2d1f33', '#5a4660', '#ffd4ae',
    `<g stroke="#ffe0b8" stroke-width="5" stroke-linecap="round" opacity=".55">${range(13).map((i) => `<path d="M195 222V286" transform="rotate(${-90 + i * 15} 195 470)"/>`).join('')}</g><circle cx="195" cy="470" r="150" fill="#ffd9a8" opacity=".35"/><circle cx="195" cy="470" r="104" fill="#ffe8c4"/><path d="M0 470Q195 440 390 470V844H0Z" fill="#7a4f68"/><path d="M0 510Q195 484 390 510V844H0Z" fill="#4f334c"/>`),
  candle: make('#1c1a2b', '#3d2a35', '#191521', '#41374a', '#ffd79a',
    `<circle cx="195" cy="268" r="170" fill="#ffc873" opacity=".1"/><circle cx="195" cy="268" r="100" fill="#ffd590" opacity=".15"/><path d="M195 196Q232 250 218 282 208 302 195 302 182 302 172 282 158 250 195 196Z" fill="#ffcf73"/><path d="M195 238Q212 266 206 284 202 294 195 294 188 294 184 284 178 266 195 238Z" fill="#fff6dc"/>${line('M195 290V322', '#2a2026', 4)}<path d="M156 326Q195 310 234 326V560H156Z" fill="#f1e3d2"/><path d="M200 318Q220 318 234 326V560H200Z" fill="#c5b0a8"/><path d="M156 326Q164 356 170 326 178 390 186 322Z" fill="#fff8ee"/>`),
} satisfies Record<string, Scene>;

export type SceneName = keyof typeof SCENES;

const BY_CATEGORY: Record<string, SceneName> = {
  'Ancient world': 'ancient',
  'Arts & culture': 'book',
  'Books & art': 'book',
  'Born today': 'sunrise',
  'Crime & espionage': 'keyhole',
  'Died today': 'candle',
  Disasters: 'wave',
  Exploration: 'ship',
  'Film & TV': 'film',
  'Food & drink': 'cup',
  'Games & toys': 'games',
  Inventions: 'gears',
  'Money & trade': 'coins',
  Music: 'music',
  Nature: 'nature',
  'Politics & power': 'politics',
  'Pop culture': 'party',
  'Rights & protest': 'rights',
  'Science & medicine': 'science',
  Space: 'space',
  Sport: 'sport',
  War: 'war',
  'Weird & wonderful': 'eclipse',
};

export function sceneName(event: HistoryEvent): SceneName {
  if (event.scene && event.scene in SCENES) return event.scene as SceneName;
  return BY_CATEGORY[event.category] ?? 'eclipse';
}

export const sceneFor = (event: HistoryEvent): Scene => SCENES[sceneName(event)];

/** `uid` keeps gradient names apart when the same picture is on two screens at once. */
export function sceneSvg(name: SceneName, uid = ''): string {
  const { sky, art } = SCENES[name] as Scene;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 844" preserveAspectRatio="xMidYMin slice"><defs>${lin(`sky-${name}`, sky[0], sky[1])}</defs><rect width="390" height="844" fill="url(#sky-${name})"/>${art}</svg>`;
  return svg.replace(/ id="([^"]+)"/g, ` id="$1${uid}"`).replace(/url\(#([^)]+)\)/g, `url(#$1${uid})`);
}
