// Jungle Safari: a monkey swinging from the river bank up to the mountain top.

import { face, mascot, svg } from '../ui/art.js';
import { crossers, fallers, pick, seeded, swayers } from './scene.js';

const BUTTERFLY_COLORS = [
  ['#ffb703', '#fb5607'],
  ['#3a86ff', '#8ecae6'],
  ['#ff5d8f', '#ffc2d4'],
  ['#9b5de5', '#f15bb5'],
  ['#06d6a0', '#ffd166'],
];

/** A butterfly seen from above, flying right. */
function butterflySVG([outer, inner]) {
  return svg(
    `<g class="wing">
       <path d="M24 20 C18 4 4 2 4 12 C4 20 14 22 24 20 Z" fill="${outer}"/>
       <path d="M24 20 C18 36 4 38 4 28 C4 22 14 20 24 20 Z" fill="${outer}"/>
       <circle cx="12" cy="12" r="3.5" fill="${inner}"/><circle cx="12" cy="28" r="3" fill="${inner}"/>
     </g>
     <ellipse cx="26" cy="20" rx="8" ry="2.6" fill="#3d2b1f"/>
     <path d="M33 19 Q38 14 40 12 M33 21 Q38 26 40 28" stroke="#3d2b1f" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
    '0 0 44 40',
  );
}

function vineSVG(h) {
  let leaves = '';
  for (let y = 24; y < h - 6; y += 26) {
    const side = (y / 26) % 2 ? 1 : -1;
    leaves += `<path d="M20 ${y} q${10 * side} -4 ${16 * side} 4 q${-8 * side} 6 ${-16 * side} -4 Z" fill="#4caf50"/>`;
  }
  return `<svg viewBox="0 0 40 ${h}" aria-hidden="true" preserveAspectRatio="xMidYMin meet">
    <path d="M20 0 C 10 ${h * 0.3}, 30 ${h * 0.6}, 20 ${h}" fill="none" stroke="#2e7d32" stroke-width="5" stroke-linecap="round"/>
    ${leaves}</svg>`;
}

function bigLeafSVG(h, color) {
  return `<svg viewBox="0 0 60 ${h}" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
    <path d="M30 ${h} Q28 ${h * 0.55} 30 ${h * 0.45}" stroke="#1f6b35" stroke-width="5" fill="none"/>
    <path d="M30 ${h * 0.5} C2 ${h * 0.42} 0 ${h * 0.12} 30 4 C60 ${h * 0.12} 58 ${h * 0.42} 30 ${h * 0.5} Z" fill="${color}"/>
    <path d="M30 ${h * 0.5} V10" stroke="#1f6b35" stroke-width="2.5" opacity=".6"/></svg>`;
}

function monkey() {
  return mascot(`
    <path class="jg-tail" d="M78 104 Q108 106 104 80 Q100 68 92 74" fill="none" stroke="#8b5a2b" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="60" cy="102" rx="22" ry="15" fill="#8b5a2b"/>
    <ellipse cx="60" cy="104" rx="13" ry="10" fill="#f2c79b"/>
    <circle cx="22" cy="50" r="14" fill="#8b5a2b"/><circle cx="22" cy="50" r="8" fill="#f2c79b"/>
    <circle cx="98" cy="50" r="14" fill="#8b5a2b"/><circle cx="98" cy="50" r="8" fill="#f2c79b"/>
    <circle cx="60" cy="52" r="36" fill="#8b5a2b"/>
    <path d="M52 18 Q56 8 64 12 Q58 14 60 20" fill="#6e4420"/>
    <ellipse cx="49" cy="50" rx="14" ry="15" fill="#f2c79b"/>
    <ellipse cx="71" cy="50" rx="14" ry="15" fill="#f2c79b"/>
    <ellipse cx="60" cy="68" rx="24" ry="16" fill="#f2c79b"/>
    <circle cx="56" cy="62" r="1.8" fill="#6e4420"/><circle cx="64" cy="62" r="1.8" fill="#6e4420"/>
    ${face({ lx: 49, rx: 71, ey: 50, er: 7.5, my: 70, cheeks: '#ff8f8f', cheekDx: 17, cheekY: 66, s: 0.95 })}`);
}

// ---------------------------------------------------------------- story props (100×100)

const frogArt = `
  <ellipse cx="44" cy="70" rx="28" ry="20" fill="#5cc95c"/>
  <circle cx="30" cy="48" r="11" fill="#5cc95c"/><circle cx="56" cy="48" r="11" fill="#5cc95c"/>
  <circle cx="30" cy="47" r="7" fill="#fff"/><circle cx="56" cy="47" r="7" fill="#fff"/>
  <circle cx="31" cy="48" r="3.5" fill="#1d2a4a"/><circle cx="57" cy="48" r="3.5" fill="#1d2a4a"/>
  <path d="M30 68 Q43 76 56 68" stroke="#1d5a2a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M16 86 Q8 90 6 84 M72 86 Q80 90 82 84" stroke="#3ea53e" stroke-width="6" fill="none" stroke-linecap="round"/>
  <g transform="rotate(12 78 56)">
    <rect x="62" y="40" width="32" height="26" rx="3" fill="#f3e3bd" stroke="#b89a60" stroke-width="2"/>
    <path d="M66 60 L74 50 L80 56 L90 44" stroke="#c0392b" stroke-width="2" fill="none" stroke-dasharray="3 2"/>
    <path d="M87 43 l4 4 m0 -4 l-4 4" stroke="#c0392b" stroke-width="2"/>
  </g>`;

const pathArt = `
  <path d="M0 0 L12 60 L4 100 H0 Z M100 0 L86 60 L96 100 H100 Z" fill="#c9b458"/>
  <path d="M6 10 l-6 -10 M14 30 l-8 -14 M8 70 l-8 -10 M92 12 l6 -12 M86 40 l10 -12 M92 76 l8 -10" stroke="#a89238" stroke-width="4" stroke-linecap="round"/>
  <path d="M36 100 Q46 60 44 30 Q42 10 50 0 H60 Q54 12 56 30 Q58 60 66 100 Z" fill="#d9b48a"/>`;

const logBridgeArt = `
  <path d="M0 60 Q50 54 100 60 V100 H0 Z" fill="#4fa3c7" opacity=".8"/>
  <path d="M6 68 q8 -4 16 0 M56 74 q8 -4 16 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>
  <rect x="4" y="46" width="92" height="16" rx="8" fill="#9c6b3f" stroke="#6e4420" stroke-width="3"/>
  <ellipse cx="90" cy="54" rx="6" ry="7" fill="#c89a6a" stroke="#6e4420" stroke-width="2"/>
  <path d="M20 50 H60 M30 58 H80" stroke="#6e4420" stroke-width="2" opacity=".6"/>`;

const toucanArt = `
  <path d="M20 96 V70" stroke="#6e4420" stroke-width="6"/>
  <path d="M8 74 H70" stroke="#6e4420" stroke-width="7" stroke-linecap="round"/>
  <path d="M36 70 Q24 72 18 90 L30 84 Z" fill="#1d2a4a"/>
  <ellipse cx="40" cy="50" rx="18" ry="24" fill="#1d2a4a"/>
  <ellipse cx="44" cy="40" rx="11" ry="12" fill="#fff"/>
  <path d="M52 30 Q90 26 96 42 Q86 52 54 46 Z" fill="#ff9f1c" stroke="#e07000" stroke-width="2"/>
  <path d="M56 38 H90" stroke="#e63946" stroke-width="3"/>
  <path d="M90 40 l6 -2" stroke="#1d2a4a" stroke-width="2"/>
  <circle cx="47" cy="36" r="3.5" fill="#1d2a4a"/>`;

const templeDoorArt = `
  <path d="M10 94 V34 L50 8 L90 34 V94 Z" fill="#9aa08a" stroke="#6b705c" stroke-width="3" stroke-linejoin="round"/>
  <path d="M10 44 H90 M10 64 H90 M30 34 V94 M70 34 V94" stroke="#6b705c" stroke-width="2" opacity=".5"/>
  <path d="M34 94 V54 Q50 40 66 54 V94 Z" fill="#2b2418"/>
  <path d="M34 94 V54 Q50 40 66 54 V94" fill="none" stroke="#ffd166" stroke-width="3"/>
  <circle cx="50" cy="70" r="12" fill="#ffd166" opacity=".35"/>
  <circle cx="50" cy="24" r="5" fill="#ffd166"/>`;

const drumsticksArt = `
  <circle cx="50" cy="50" r="38" fill="#ffd166" opacity=".25"/>
  <path d="M20 84 L70 22" stroke="#e0a800" stroke-width="8" stroke-linecap="round"/>
  <path d="M80 84 L30 22" stroke="#e0a800" stroke-width="8" stroke-linecap="round"/>
  <circle cx="72" cy="19" r="9" fill="#ffd166" stroke="#e0a800" stroke-width="3"/>
  <circle cx="28" cy="19" r="9" fill="#ffd166" stroke="#e0a800" stroke-width="3"/>`;

const drumArt = `
  <path d="M14 36 V76 Q50 96 86 76 V36" fill="#c0392b" stroke="#7b241c" stroke-width="3"/>
  <path d="M14 46 L30 80 L42 44 L58 84 L70 44 L86 72" stroke="#ffd166" stroke-width="3" fill="none"/>
  <ellipse cx="50" cy="36" rx="36" ry="12" fill="#f3e3bd" stroke="#7b241c" stroke-width="3"/>
  <path d="M10 20 l8 6 M90 20 l-8 6 M50 8 v8" stroke="#ffd166" stroke-width="4" stroke-linecap="round"/>`;

const butterflyArrowArt = (() => {
  const fly = (x, y, c) =>
    `<path d="M${x} ${y} q-9 -10 -12 -2 q2 8 12 4 q-8 6 -6 11 q6 2 6 -11 q0 13 6 11 q2 -5 -6 -11 q10 4 12 -4 q-3 -8 -12 2 Z" fill="${c}"/>`;
  const pts = [
    [16, 50, '#ff8fb1'],
    [34, 50, '#ffd166'],
    [52, 50, '#7fd8ff'],
    [70, 50, '#c3a6ff'],
    [56, 32, '#ff9f43'],
    [56, 68, '#8be9c7'],
    [86, 50, '#ff6b6b'],
  ];
  return pts.map(([x, y, c]) => fly(x, y, c)).join('');
})();

const slothArt = `
  <path d="M8 6 Q40 18 92 6" stroke="#6e4420" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M40 14 Q38 30 40 44 M64 13 Q66 30 62 44" stroke="#2e7d32" stroke-width="5" fill="none" stroke-linecap="round"/>
  <ellipse cx="52" cy="58" rx="22" ry="20" fill="#a07a56"/>
  <path d="M34 54 Q30 26 40 14 M70 54 Q74 26 64 14" stroke="#a07a56" stroke-width="9" fill="none" stroke-linecap="round"/>
  <ellipse cx="52" cy="58" rx="14" ry="12" fill="#e8d2b0"/>
  <path d="M42 56 Q46 52 50 56 M54 56 Q58 52 62 56" stroke="#4a3424" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M46 64 Q52 68 58 64" stroke="#4a3424" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M52 78 Q60 96 50 98" stroke="#2e7d32" stroke-width="5" fill="none" stroke-linecap="round"/>`;

const stoneStepsArt = `
  <rect x="6" y="76" width="88" height="18" rx="3" fill="#9aa08a" stroke="#6b705c" stroke-width="2.5"/>
  <rect x="18" y="56" width="70" height="18" rx="3" fill="#9aa08a" stroke="#6b705c" stroke-width="2.5"/>
  <rect x="30" y="36" width="52" height="18" rx="3" fill="#9aa08a" stroke="#6b705c" stroke-width="2.5"/>
  <rect x="42" y="16" width="34" height="18" rx="3" fill="#9aa08a" stroke="#6b705c" stroke-width="2.5"/>
  <g fill="#ffd166" font-family="sans-serif" font-weight="700" font-size="11" text-anchor="middle">
    <text x="50" y="89">3+4</text><text x="53" y="69">5+5</text><text x="56" y="49">8+2</text><text x="59" y="29">9+1</text>
  </g>
  <rect x="6" y="76" width="88" height="18" rx="3" fill="#ffd166" opacity=".18"/>`;

// ---------------------------------------------------------------- quest props (100×100)

const fireflyJarArt = (() => {
  let flies = '';
  [
    [38, 52],
    [58, 44],
    [48, 66],
    [62, 72],
    [42, 80],
  ].forEach(([x, y]) => {
    flies += `<circle cx="${x}" cy="${y}" r="9" fill="#fff59d" opacity=".35"/><circle cx="${x}" cy="${y}" r="3.5" fill="#fff59d"/>`;
  });
  return `
  <rect x="30" y="18" width="40" height="10" rx="3" fill="#a0632d"/>
  <path d="M28 30 Q22 34 24 50 V84 Q24 94 34 94 H66 Q76 94 76 84 V50 Q78 34 72 30 Z" fill="#d6f6ff" opacity=".45" stroke="#fff" stroke-width="3"/>
  ${flies}
  <circle cx="80" cy="22" r="7" fill="#fff59d" opacity=".4"/><circle cx="80" cy="22" r="2.5" fill="#fff59d"/>
  <path d="M34 40 Q36 60 34 82" stroke="#fff" stroke-width="3" opacity=".6" fill="none" stroke-linecap="round"/>`;
})();

const raftArt = `
  <path d="M4 88 Q50 80 96 88 Q50 98 4 88 Z" fill="#4dabf7" opacity=".55"/>
  <rect x="12" y="70" width="76" height="9" rx="4.5" fill="#a0632d"/>
  <rect x="12" y="78" width="76" height="9" rx="4.5" fill="#8a5a32"/>
  <rect x="12" y="62" width="76" height="9" rx="4.5" fill="#b8763a"/>
  <path d="M24 60 V90 M76 60 V90" stroke="#e8d3a0" stroke-width="3"/>
  <path d="M50 62 V14" stroke="#6e3f17" stroke-width="4"/>
  <path d="M52 16 Q84 30 52 56 Z" fill="#69db7c" stroke="#2f9e44" stroke-width="2"/>
  <path d="M52 22 Q70 32 54 50" stroke="#2f9e44" stroke-width="2" fill="none"/>`;

const glowingTilesArt = (() => {
  let tiles = '';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const on = (r + c) % 2 === 0;
      const x = 8 + c * 29;
      const y = 14 + r * 26;
      tiles += `<rect x="${x}" y="${y}" width="26" height="23" rx="3" fill="${on ? '#ffd43b' : '#8d8a80'}" stroke="#5c5a52" stroke-width="2"/>`;
      if (on)
        tiles += `<rect x="${x - 3}" y="${y - 3}" width="32" height="29" rx="6" fill="#ffd43b" opacity=".25"/><path d="M${x + 13} ${y + 6} v11 M${x + 7} ${y + 11.5} h12" stroke="#fff" stroke-width="2"/>`;
    }
  }
  return tiles;
})();

const smallDrum = (x, y, s, c) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-14" rx="16" ry="5" fill="#f3e3bd" stroke="#8a5a32" stroke-width="2"/><path d="M-16 -14 V8 Q0 16 16 8 V-14" fill="${c}" stroke="#8a5a32" stroke-width="2"/><path d="M-16 -8 L-4 6 L8 -8 L16 2 M-10 6 L0 -8" stroke="#ffd166" stroke-width="2" fill="none"/></g>`;
const drumCircleArt = `<ellipse cx="50" cy="66" rx="46" ry="24" fill="#8a6a3e" opacity=".35"/>${smallDrum(24, 60, 0.9, '#d9480f')}${smallDrum(76, 60, 0.9, '#2f9e44')}${smallDrum(50, 80, 1.1, '#1971c2')}${smallDrum(50, 44, 0.75, '#ae3ec9')}`;

// ---------------------------------------------------------------- map

const compass = svg(
  `<circle cx="30" cy="30" r="26" fill="#f3e3bd" stroke="#8b5a2b" stroke-width="4"/>
   <circle cx="30" cy="30" r="19" fill="#fffaf0"/>
   <path d="M30 13 L36 30 L30 47 L24 30 Z" fill="#c0392b"/>
   <path d="M30 30 L36 30 L30 47 L24 30 Z" fill="#3d5a80"/>
   <circle cx="30" cy="30" r="3.5" fill="#8b5a2b"/>`,
  '0 0 60 60',
);

function jungleWorld() {
  const r = seeded(3);
  let leaves = '';
  for (let i = 0; i < 84; i++) {
    const x = r() * 1800;
    const y = 1200 + r() * 1700;
    const c = pick(['#2e9e4f', '#3cb45c', '#1f8a42', '#56c26e'], i);
    leaves += `<ellipse cx="${x}" cy="${y}" rx="${30 + r() * 30}" ry="${14 + r() * 10}" fill="${c}" opacity=".7" transform="rotate(${Math.round(r() * 180)} ${x} ${y})"/>`;
  }
  let grass = '';
  for (let i = 0; i < 30; i++) {
    const x = 450 + r() * 600;
    grass += `<path d="M${x} 3100 q${-10 + r() * 20} -60 ${-20 + r() * 40} -110" stroke="#b9a84a" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  }
  let flowers = '';
  for (let i = 0; i < 14; i++) {
    const x = 100 + r() * 520;
    const y = 2560 + r() * 200;
    flowers += `<circle cx="${x}" cy="${y}" r="9" fill="${pick(['#ff8fb1', '#ffd166', '#c3a6ff', '#ff9f43'], i)}"/><circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`;
  }
  let vines = '';
  for (let i = 0; i < 13; i++) {
    const x = 60 + i * 140;
    vines += `<path d="M${x} 1300 q30 160 0 320 t0 320" stroke="#2e7d32" stroke-width="6" fill="none" opacity=".6"/>`;
  }
  let stairs = '';
  for (let i = 0; i < 6; i++)
    stairs += `<rect x="${470 + i * 14}" y="${860 - i * 34}" width="${200 - i * 28}" height="30" rx="4" fill="#9aa08a" stroke="#6b705c" stroke-width="3" opacity=".9"/>`;
  return `
    <defs><linearGradient id="jg-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffd8a8"/><stop offset=".15" stop-color="#9fe0b0"/><stop offset=".5" stop-color="#3fa860"/><stop offset="1" stop-color="#1f6b35"/>
    </linearGradient></defs>
    <rect width="1800" height="3600" fill="url(#jg-sky)"/>
    <circle cx="880" cy="120" r="90" fill="#fff3c4"/>
    <path d="M60 520 L620 40 L1100 560 L1450 300 L1800 520 V700 H0 Z" fill="#7d8a9c"/>
    <path d="M520 130 L620 40 L720 140 L670 120 L630 160 L590 120 Z" fill="#fff"/>
    ${stairs}
    <path d="M330 1220 L320 920 H440 L430 1220 Z" fill="#9aa08a" opacity=".85"/>
    <path d="M300 940 L380 860 L460 940 Z" fill="#8a907a"/>
    ${vines}${leaves}
    <path d="M900 1980 Q930 1960 960 1980 V2460 H900 Z" fill="#8fd3ff" opacity=".85"/>
    <path d="M910 2000 V2440 M935 2000 V2440" stroke="#fff" stroke-width="4" opacity=".6"/>
    <ellipse cx="930" cy="2460" rx="110" ry="30" fill="#bfe8ff" opacity=".8"/>
    ${flowers}${grass}
    <path d="M0 3420 Q300 3380 550 3440 T1100 3420 T1650 3420 T2200 3420 V3600 H0 Z" fill="#4fa3c7"/>
    <path d="M60 3480 q30 -10 60 0 M400 3500 q30 -10 60 0 M800 3480 q30 -10 60 0 M1300 3500 q30 -10 60 0 M1600 3480 q30 -10 60 0" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/>`;
}

export default {
  id: 'jungle',
  op: 'sub',
  name: 'Jungle Safari',
  tagline: 'Jungle Flash Cards',
  themeColor: '#2b7d45',
  goWord: 'Swing!',
  keepGoing: 'Keep swinging!',
  stops: [
    { name: 'River Bank', icon: 'river-bank' },
    { name: 'Tall Grass', icon: 'tall-grass' },
    { name: 'Butterfly Glade', icon: 'butterfly-glade' },
    { name: 'Waterfall', icon: 'waterfall' },
    { name: 'Sloth Hollow', icon: 'sloth-hollow' },
    { name: 'Treetops', icon: 'treetops' },
    { name: 'Hidden Temple', icon: 'hidden-temple' },
    { name: 'Stone Stairs', icon: 'stone-stairs' },
    { name: 'Mountain Top', icon: 'mountain-top' },
  ],
  phrases: {
    correct: ['Wild!', 'Jungle-tastic!', 'Go bananas!'],
    miss: ['You toucan do it!', 'Keep swinging!'],
  },
  burst: { kinds: ['butterfly', 'leaf'], colors: ['#ffb703', '#ff5d8f', '#3a86ff', '#9b5de5', '#06d6a0', '#7bd36b'] },
  sound: 'chirps',
  mascot: monkey,
  parade: (i) => butterflySVG(pick(BUTTERFLY_COLORS, i)),

  scene(root, { reducedMotion }) {
    swayers(root, { count: 8, cls: 'jg-vine', from: 'top', height: [120, 300], make: (_, h) => vineSVG(h) });
    swayers(root, {
      count: 8,
      cls: 'jg-leaf',
      width: [60, 90],
      height: [110, 200],
      make: (i, h) => bigLeafSVG(h, pick(['#2e9e4f', '#3cb45c', '#1f8a42', '#56c26e'], i)),
    });
    crossers(root, {
      count: reducedMotion ? 3 : 5,
      reducedMotion,
      cls: 'jg-butterfly',
      size: [40, 60],
      duration: [16, 26],
      make: (i) => butterflySVG(pick(BUTTERFLY_COLORS, i)),
    });
    fallers(root, { count: 8, reducedMotion, cls: 'jg-falling' });
  },
  guide: { name: 'Mango', voice: 700 },
  playerIcon: compass,
  counter: { shape: 'leaf', colors: ['#2e9e4f', '#ff8c1a'] },

  map: {
    size: [1800, 3600],
    labels: ['right', 'left', 'right', 'left', 'right', 'left', 'right', 'right', 'left'],
    // A climb upward: from the river, past the waterfall, into the treetops, then up the stone stairs.
    stops: [
      [300, 3340],
      [760, 2980],
      [360, 2620],
      [740, 2260],
      [360, 1900],
      [740, 1540],
      [380, 1120],
      [600, 720],
      [620, 250],
    ],
    via: [
      [[560, 3200]],
      [[560, 2800]],
      [[560, 2440]],
      [[560, 2080]],
      [[560, 1720]],
      [[560, 1330]],
      [[480, 920]],
      [
        [700, 560],
        [520, 440],
        [640, 340],
      ],
    ],
    style: 'curve',
    fog: '#14402a',
    // Bonus quests follow side trails into the trees.
    quests: [
      {
        stops: [
          [1100, 3150],
          [1450, 2960],
          [1400, 3380],
        ],
        labels: ['right', 'left', 'left'],
      },
      {
        stops: [
          [1080, 2400],
          [1260, 2210],
          [1440, 2400],
        ],
      },
      {
        stops: [
          [1050, 1150],
          [1250, 960],
          [1450, 1150],
        ],
        via: [[[700, 1200]]],
      },
      {
        stops: [
          [1000, 380],
          [1200, 200],
          [1400, 380],
        ],
      },
    ],
    world: jungleWorld,
  },

  story: {
    backdrops: {
      river: { filter: 'hue-rotate(10deg)' },
      grass: { filter: 'sepia(.3) saturate(1.2)' },
      glade: { filter: 'hue-rotate(-15deg) saturate(1.3) brightness(1.05)' },
      waterfall: { filter: 'hue-rotate(25deg) brightness(1.05)' },
      quiet: { filter: 'saturate(.4) brightness(.8)' },
      temple: { filter: 'brightness(.6) saturate(.7)' },
      sunrise: { filter: 'brightness(1.1) saturate(1.3)', tint: 'rgba(255, 190, 110, .2)' },
    },
    props: {
      'frog-map': frogArt,
      'cleared-path': pathArt,
      butterflies: butterflyArrowArt,
      'log-bridge': logBridgeArt,
      sloth: slothArt,
      toucan: toucanArt,
      'temple-door': templeDoorArt,
      drumsticks: drumsticksArt,
      'stone-steps': stoneStepsArt,
      drum: drumArt,
      // Bonus quest props
      'firefly-jar': fireflyJarArt,
      raft: raftArt,
      'glowing-tiles': glowingTilesArt,
      'drum-circle': drumCircleArt,
    },
    actions: {
      'frog-hops': { target: 'frog-map', anim: 'bounce' },
      'path-opens': { target: 'cleared-path', anim: 'grow' },
      'log-rolls': { target: 'log-bridge', anim: 'enter' },
      'toucan-points': { target: 'toucan', anim: 'bounce' },
      'door-opens': { target: 'temple-door', anim: 'glow' },
      'sticks-shine': { target: 'drumsticks', anim: 'glow' },
      'drum-booms': { target: 'drum', anim: 'bounce' },
      'butterflies-fly': { target: 'butterflies', anim: 'float' },
      'sloth-yawns': { target: 'sloth', anim: 'bounce' },
      'steps-glow': { target: 'stone-steps', anim: 'glow' },
    },
    beats: {
      'swing-across': { target: 'guide', anim: 'cross', ms: 2000 },
      'climb-up': { target: 'guide', anim: 'rise', ms: 1600 },
    },
  },

  music: {
    root: 64,
    scale: 'dorian',
    lead: 'flute',
    pad: 'warm',
    bass: 'pluck',
    drums: 'hand',
    map: { bpm: 104, chords: [1, 4, 1, 7], melody: '1 . 3 4 5 . 4 3 | 4 . . 6 5 4 3 . | 1 . 3 4 5 . 7 5 | 7, . 2 . 1 . . .' },
    levelBpm: 80,
    files: {},
  },
};
