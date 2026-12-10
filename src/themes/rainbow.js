// Magic Rainbow: a unicorn sparkling up to the Sky Castle.

import { face, mascot, svg } from '../ui/art.js';
import { crossers, pick, place, prop, risers, seeded, twinklers } from './scene.js';

const RAINBOW = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#9775fa'];

/** A shooting star with a rainbow tail, flying right. */
function rainbowStarSVG(i) {
  const tail = RAINBOW.map((c, k) => `<path d="M0 ${8 + k * 4} H40" stroke="${c}" stroke-width="4" stroke-linecap="round" opacity="${0.5 + k * 0.08}"/>`).join(
    '',
  );
  return svg(
    `${tail}
     <path d="M52 6 L56.5 16 L67 17 L59 24 L61.5 34.5 L52 29 L42.5 34.5 L45 24 L37 17 L47.5 16 Z" fill="${pick(['#ffd43b', '#fff', '#ffc2e0'], i)}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
     <circle cx="49" cy="21" r="1.6" fill="#1d2a4a"/><circle cx="56" cy="21" r="1.6" fill="#1d2a4a"/>
     <path d="M49.5 25 Q52.5 28 55.5 25" stroke="#1d2a4a" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
    '0 0 70 40',
  );
}

function cloudSVG() {
  return svg(
    `<path d="M20 50 Q4 50 6 38 Q8 26 22 28 Q24 12 42 12 Q58 12 62 26 Q76 20 84 32 Q96 34 94 44 Q92 52 80 50 Z" fill="#fff"/>
     <path d="M20 50 H80" stroke="#f4d8ff" stroke-width="3" stroke-linecap="round"/>`,
    '0 0 100 60',
  );
}

const arc = svg(
  RAINBOW.map(
    (c, k) => `<path d="M${20 + k * 14} 300 A${280 - k * 14} ${280 - k * 14} 0 0 1 ${580 - k * 14} 300" fill="none" stroke="${c}" stroke-width="14"/>`,
  ).join(''),
  '0 0 600 300',
  'preserveAspectRatio="xMidYMax meet"',
);

function unicorn() {
  const mane = [
    ['#ff8fb1', 92, 42, 11],
    ['#c3a6ff', 98, 58, 10],
    ['#7fd8ff', 96, 74, 9],
    ['#ffd166', 90, 88, 8],
  ]
    .map(([c, x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`)
    .join('');
  return mascot(`
    <path d="M44 86 Q44 112 60 112 Q76 112 76 86 Z" fill="#fff" stroke="#e7d9f5" stroke-width="3"/>
    <g class="m-mane">${mane}</g>
    <path d="M30 40 L32 16 L48 30 Z" fill="#fff" stroke="#e7d9f5" stroke-width="3" stroke-linejoin="round"/>
    <path d="M34 34 L35 22 L43 30 Z" fill="#ffc2d4"/>
    <path d="M90 40 L88 16 L72 30 Z" fill="#fff" stroke="#e7d9f5" stroke-width="3" stroke-linejoin="round"/>
    <path d="M86 34 L85 22 L77 30 Z" fill="#ffc2d4"/>
    <ellipse cx="60" cy="58" rx="34" ry="32" fill="#fff" stroke="#e7d9f5" stroke-width="3"/>
    <g class="m-horn">
      <path d="M60 2 L51 30 H69 Z" fill="#ffd166" stroke="#f0a92a" stroke-width="2" stroke-linejoin="round"/>
      <path d="M53.5 22 L66 18 M55.5 15 L64 12" stroke="#f0a92a" stroke-width="2" stroke-linecap="round"/>
    </g>
    <circle cx="44" cy="31" r="8" fill="#ff8fb1"/><circle cx="52" cy="27" r="6" fill="#c3a6ff"/>
    <ellipse cx="60" cy="78" rx="21" ry="13" fill="#ffe3ef"/>
    <ellipse cx="53" cy="76" rx="2" ry="1.6" fill="#e79abf"/><ellipse cx="67" cy="76" rx="2" ry="1.6" fill="#e79abf"/>
    ${face({ lx: 46, rx: 74, ey: 54, er: 8, my: 82, cheeks: '#ff8fb1', cheekDx: 26, cheekY: 68, s: 0.85 })}`);
}

// ---------------------------------------------------------------- story props (100×100)

const cloudFace = (body, eyes, mouth, extra = '') => `
  <path d="M18 74 Q2 74 4 58 Q6 42 22 44 Q24 22 46 22 Q66 22 70 40 Q88 34 94 52 Q100 72 82 74 Z" fill="${body}"/>
  ${extra}${eyes}${mouth}`;

const gloomArt = cloudFace(
  '#9aa3b5',
  '<path d="M36 52 q4 3 8 0 M58 52 q4 3 8 0" stroke="#3d4555" stroke-width="3" fill="none" stroke-linecap="round"/>',
  '<path d="M42 64 Q51 58 60 64" stroke="#3d4555" stroke-width="3" fill="none" stroke-linecap="round"/>',
  '<path d="M30 80 v8 M50 82 v10 M70 80 v8" stroke="#7fb2ff" stroke-width="3" stroke-linecap="round"/>',
);

const gloomHappyArt = cloudFace(
  '#f4f0ff',
  '<path d="M34 54 q5 -6 10 0 M56 54 q5 -6 10 0" stroke="#3d4555" stroke-width="3" fill="none" stroke-linecap="round"/>',
  '<path d="M40 62 Q51 72 62 62" stroke="#3d4555" stroke-width="3" fill="none" stroke-linecap="round"/>',
  '<ellipse cx="32" cy="62" rx="5" ry="3" fill="#ff8fb1" opacity=".6"/><ellipse cx="70" cy="62" rx="5" ry="3" fill="#ff8fb1" opacity=".6"/>',
);

const RB = RAINBOW;
const arcBands = (n) =>
  RB.slice(0, n)
    .map((c, k) => `<path d="M${6 + k * 6} 84 A${44 - k * 6} ${44 - k * 6} 0 0 1 ${94 - k * 6} 84" fill="none" stroke="${c}" stroke-width="6"/>`)
    .join('');

const poppiesArt = [20, 50, 80]
  .map(
    (x, i) => `<path d="M${x} 96 Q${x + (i - 1) * 4} 70 ${x} 50" stroke="#3fa34d" stroke-width="4" fill="none"/>
      <g transform="translate(${x} ${46 - (i % 2) * 8})">
        <circle cx="-8" cy="0" r="9" fill="#ff4d4d"/><circle cx="8" cy="0" r="9" fill="#ff4d4d"/>
        <circle cx="0" cy="-8" r="9" fill="#ff6b6b"/><circle cx="0" cy="8" r="9" fill="#ff4d4d"/>
        <circle r="5" fill="#3d2b1f"/>
      </g>`,
  )
  .join('');

const orangeArcArt = `<path d="M8 84 A42 42 0 0 1 92 84" fill="none" stroke="#ffa94d" stroke-width="14" stroke-linecap="round"/>
  <circle cx="50" cy="84" r="18" fill="#ffd8a8" opacity=".6"/>`;

const crystalsArt = `
  <path d="M30 92 L22 50 L34 30 L44 52 L40 92 Z" fill="#69db7c" stroke="#2f9e44" stroke-width="3" stroke-linejoin="round"/>
  <path d="M46 92 L44 40 L56 12 L68 40 L64 92 Z" fill="#8ce99a" stroke="#2f9e44" stroke-width="3" stroke-linejoin="round"/>
  <path d="M68 92 L66 56 L76 42 L84 58 L78 92 Z" fill="#69db7c" stroke="#2f9e44" stroke-width="3" stroke-linejoin="round"/>
  <path d="M56 12 V92" stroke="#2f9e44" stroke-width="2" opacity=".6"/>`;

const skyPatchArt = `
  <circle cx="50" cy="52" r="40" fill="#4dabf7"/>
  <circle cx="50" cy="52" r="40" fill="none" stroke="#a5d8ff" stroke-width="6"/>
  <path d="M26 60 Q24 50 34 50 Q36 40 48 42 Q56 36 62 46 Q74 46 72 58 Z" fill="#fff"/>
  <circle cx="70" cy="32" r="8" fill="#fff3bf"/>`;

const star5 = (x, y, r, c) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    d += `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)} `;
  }
  return `<path d="${d}Z" fill="${c}" stroke="#f08c00" stroke-width="2" stroke-linejoin="round"/>`;
};
const yellowStarsArt = star5(30, 40, 20, '#ffd43b') + star5(70, 30, 16, '#ffe066') + star5(56, 72, 22, '#ffd43b');

const bunnyArt = `
  <ellipse cx="38" cy="22" rx="7" ry="20" fill="#fff" stroke="#e6d8ef" stroke-width="2" transform="rotate(-12 38 22)"/>
  <ellipse cx="58" cy="20" rx="7" ry="20" fill="#fff" stroke="#e6d8ef" stroke-width="2" transform="rotate(14 58 20)"/>
  <ellipse cx="38" cy="22" rx="3" ry="13" fill="#ffc9de" transform="rotate(-12 38 22)"/>
  <ellipse cx="58" cy="20" rx="3" ry="13" fill="#ffc9de" transform="rotate(14 58 20)"/>
  <ellipse cx="50" cy="74" rx="26" ry="20" fill="#fff" stroke="#e6d8ef" stroke-width="2"/>
  <circle cx="48" cy="48" r="18" fill="#fff" stroke="#e6d8ef" stroke-width="2"/>
  <circle cx="42" cy="46" r="2.8" fill="#1d2a4a"/><circle cx="55" cy="46" r="2.8" fill="#1d2a4a"/>
  <path d="M46 53 L49 55 L52 53" fill="#ff8fb1" stroke="#ff8fb1" stroke-width="2" stroke-linejoin="round"/>
  <ellipse cx="37" cy="54" rx="4" ry="2.4" fill="#ffc9de"/><ellipse cx="60" cy="54" rx="4" ry="2.4" fill="#ffc9de"/>
  <path d="M68 62 L90 46" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
  <circle cx="74" cy="84" r="7" fill="#fff" stroke="#e6d8ef" stroke-width="2"/>`;

const bigBubbleArt = `
  <circle cx="50" cy="50" r="42" fill="#d6f6ff" opacity=".45" stroke="#bfe8ff" stroke-width="3"/>
  <path d="M22 36 Q30 18 48 14" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>
  <path d="M70 76 Q80 68 84 56" stroke="#faa2c1" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>
  <path d="M60 84 Q70 82 78 74" stroke="#91a7ff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
  <circle cx="30" cy="28" r="4" fill="#fff"/>`;

const smilingMoonArt = `
  <circle cx="50" cy="50" r="44" fill="#fff6c4" opacity=".35"/>
  <path d="M62 10 A40 40 0 1 0 62 90 A32 32 0 1 1 62 10 Z" fill="#ffe680" stroke="#f0c43a" stroke-width="3"/>
  <circle cx="36" cy="44" r="3.2" fill="#1d2a4a"/>
  <path d="M30 62 Q38 70 46 62" stroke="#1d2a4a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <ellipse cx="28" cy="54" rx="5" ry="3" fill="#ffb3c7" opacity=".7"/>
  <path d="M80 26 l3 6 6 1 -5 4 1 6 -5 -3 -5 3 1 -6 -5 -4 6 -1 Z" fill="#fff6b0"/>`;

const fullRainbowArt = arcBands(6) + place(gloomHappyArt, 26, 54, 0.48);

// ---------------------------------------------------------------- map

const glowStar = svg(
  `<circle cx="30" cy="30" r="27" fill="#fff3bf" opacity=".55"/>
   ${star5(30, 31, 22, '#ffd43b')}
   <circle cx="25" cy="30" r="2" fill="#1d2a4a"/><circle cx="35" cy="30" r="2" fill="#1d2a4a"/>
   <path d="M26 36 Q30 39 34 36" stroke="#1d2a4a" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
  '0 0 60 60',
);

// Floating islands in the clouds, joined by rainbow arcs.
const ISLANDS = [
  [260, 1100],
  [680, 740],
  [1100, 1100],
  [1520, 700],
  [1940, 1080],
  [2360, 660],
  [2780, 1040],
  [3180, 680],
  [3420, 380],
];

function rainbowWorld() {
  const r = seeded(9);
  let clouds = '';
  for (let i = 0; i < 48; i++) {
    const x = r() * 3700;
    const y = r() * 1500;
    const w = 80 + r() * 140;
    clouds += `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.35}" fill="#fff" opacity="${(0.35 + r() * 0.4).toFixed(2)}"/>`;
  }
  let sparkles = '';
  for (let i = 0; i < 84; i++) sparkles += `<circle cx="${r() * 3700}" cy="${r() * 1500}" r="${2 + r() * 3}" fill="#fff" opacity=".8"/>`;
  const islands = ISLANDS.map(
    ([x, y], i) => `<g transform="translate(${x} ${y + 40})">
      <path d="M-150 0 Q-140 -24 0 -26 Q140 -24 150 0 Q90 30 40 110 Q0 150 -30 100 Q-90 40 -150 0 Z" fill="${pick(['#b197fc', '#91a7ff', '#faa2c1', '#ffc078'], i)}" opacity=".9"/>
      <path d="M-150 0 Q-140 -24 0 -26 Q140 -24 150 0 Q0 18 -150 0 Z" fill="#8ce99a"/>
    </g>`,
  ).join('');
  return `
    <defs><linearGradient id="rb-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d0bfff"/><stop offset=".5" stop-color="#ffd6ec"/><stop offset="1" stop-color="#fff0f6"/>
    </linearGradient></defs>
    <rect width="3700" height="1500" fill="url(#rb-sky)"/>
    <circle cx="3180" cy="300" r="70" fill="#fff6c4" opacity=".7"/>
    <path d="M3150 440 L3180 680" stroke="#fff6c4" stroke-width="40" opacity=".35" stroke-linecap="round"/>
    ${clouds}${sparkles}${islands}
    <g transform="translate(3420 250)"><path d="M-60 0 V-90 L-40 -110 L-20 -90 V-60 H20 V-90 L40 -110 L60 -90 V0 Z" fill="#fff" stroke="#c3a6ff" stroke-width="6"/>
      <path d="M-10 0 V-30 Q0 -42 10 -30 V0 Z" fill="#c3a6ff"/></g>`;
}

export default {
  id: 'rainbow',
  name: 'Magic Rainbow',
  tagline: 'Rainbow Flash Cards',
  emoji: '🦄',
  themeColor: '#7b5bd6',
  goWord: 'Sparkle!',
  keepGoing: 'Keep sparkling!',
  stops: [
    { name: 'Flower Meadow', icon: '🌼' },
    { name: 'Bunny Hill', icon: '🐰' },
    { name: 'Rainbow Bridge', icon: '🌈' },
    { name: 'Crystal Cave', icon: '💎' },
    { name: 'Bubble Lake', icon: '🫧' },
    { name: 'Cloud Island', icon: '☁️' },
    { name: 'Star Garden', icon: '⭐' },
    { name: 'Moonbeam Path', icon: '🌙' },
    { name: 'Sky Castle', icon: '🏰' },
  ],
  phrases: {
    correct: ['Magical!', 'Unicorn-tastic!', 'Sparkly!'],
    miss: ['Keep sparkling!'],
  },
  burst: { kinds: ['heart', 'star'], colors: RAINBOW },
  sound: 'twinkles',
  mascot: unicorn,
  parade: (i) => rainbowStarSVG(i),

  scene(root, { reducedMotion }) {
    prop(root, 'rb-arc', arc);
    twinklers(root, { count: 26, cls: 'rb-sparkle', top: [0, 90], size: [8, 16] });
    crossers(root, {
      count: 4,
      reducedMotion,
      cls: 'rb-cloud',
      alternate: false,
      top: [4, 60],
      size: [90, 160],
      duration: [40, 70],
      make: () => cloudSVG(),
    });
    risers(root, { count: 10, reducedMotion, cls: 'rb-heart', size: [12, 22], duration: [10, 18] });
  },
  guide: { name: 'Luna', voice: 1000 },
  playerIcon: glowStar,
  counter: { shape: 'heart', colors: ['#f0508c', '#7950f2'] },

  map: {
    size: [3700, 1500],
    stops: ISLANDS,
    via: [[], [], [], [], [], [], [], []],
    style: 'arc',
    trail: 'rainbow',
    fog: '#8c7fb0',
    world: rainbowWorld,
  },

  story: {
    backdrops: {
      gray: { filter: 'grayscale(.9)' },
      'gray-1': { filter: 'grayscale(.75)' },
      'gray-2': { filter: 'grayscale(.6)' },
      'gray-3': { filter: 'grayscale(.45)' },
      'gray-4': { filter: 'grayscale(.3)' },
      'gray-5': { filter: 'grayscale(.15)' },
      night: { filter: 'brightness(.6) grayscale(.3) hue-rotate(20deg)' },
      bright: { filter: 'brightness(1.1) saturate(1.35)', tint: 'rgba(255, 240, 250, .15)' },
    },
    props: {
      gloom: gloomArt,
      'gloom-happy': gloomHappyArt,
      poppies: poppiesArt,
      bunny: bunnyArt,
      'orange-arc': orangeArcArt,
      crystals: crystalsArt,
      'big-bubble': bigBubbleArt,
      'sky-patch': skyPatchArt,
      'yellow-stars': yellowStarsArt,
      moon: smilingMoonArt,
      'full-rainbow': fullRainbowArt,
    },
    actions: {
      'gloom-sniffles': { target: 'gloom', anim: 'shake' },
      'gloom-smiles': { target: 'gloom-happy', anim: 'grow' },
      'poppies-bloom': { target: 'poppies', anim: 'grow' },
      'arc-shines': { target: 'orange-arc', anim: 'glow' },
      'crystals-glow': { target: 'crystals', anim: 'glow' },
      'sky-shines': { target: 'sky-patch', anim: 'glow' },
      'stars-twinkle': { target: 'yellow-stars', anim: 'glow' },
      'rainbow-paints': { target: 'full-rainbow', anim: 'grow' },
      'bunny-hops': { target: 'bunny', anim: 'bounce' },
      'bubble-floats': { target: 'big-bubble', anim: 'float' },
      'moon-glows': { target: 'moon', anim: 'glow' },
    },
    beats: {
      'gallop-across': { target: 'guide', anim: 'cross', ms: 2000 },
      'fly-up': { target: 'guide', anim: 'rise', ms: 1600 },
    },
  },

  music: {
    root: 67,
    scale: 'lydian',
    lead: 'celesta',
    pad: 'choir',
    bass: 'pluck',
    drums: 'chime',
    map: { bpm: 92, chords: [1, 2, 4, 1], melody: "5 . 3 . 1' . 7 . | 6 . 2' . 1' . 6 . | 4 . 6 . 1' . 3' . | 2' - 1' - 5 . . ." },
    levelBpm: 76,
    files: {},
  },
};
