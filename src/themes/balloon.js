// Balloon Flight: Breeze the goose flies a hot-air balloon with magic flower
// seeds over the countryside to the Bare Hill. A racing adventure.

import { face, mascot, svg } from '../ui/art.js';
import { MARKERS, finishLine, head, riderArt } from './racing-kit.js';
import { crossers, el, pick, prop, seeded, twinklers } from './scene.js';

const INK = '#1d2a4a';

function goose() {
  return mascot(`
    <ellipse cx="62" cy="96" rx="32" ry="20" fill="#f4f8ff" stroke="#c8d6ea" stroke-width="2"/>
    <path class="m-wing" d="M40 90 Q20 78 26 100 Q36 108 50 100 Z" fill="#dbe4f0" stroke="#c8d6ea" stroke-width="2"/>
    <path d="M60 84 Q52 60 58 44" stroke="#f4f8ff" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="40" r="26" fill="#f8fbff" stroke="#c8d6ea" stroke-width="2"/>
    <path d="M52 56 Q60 50 68 56 L76 62 Q60 72 44 62 Z" fill="#ffb347" stroke="#d9822a" stroke-width="2" stroke-linejoin="round"/>
    <path d="M40 20 Q60 6 80 20 L78 26 Q60 16 42 26 Z" fill="#8f6ae0"/>
    <circle cx="60" cy="12" r="4" fill="#ffd23f"/>
    ${face({ lx: 49, rx: 71, ey: 38, er: 7.5, my: 66, s: 0.7, cheeks: '#ff9fb8', cheekY: 50 })}`);
}

const RIDERS = {
  mitzi: head({ y: 58, r: 12, fur: '#c8ccd6', ears: 'mouse', earIn: '#ffb3c4', nose: '#ff8fb1' }),
  acorn: head({ y: 58, r: 13, fur: '#c97b3a', muzzle: '#f3dcb8', ears: 'tufts' }),
  ribbit: head({ y: 54, r: 15, fur: '#6cc46a', ears: 'bumps', eyesUp: true, nose: '#2f7a4c' }),
};

const BALLOON = ['#ff6b6b', '#ffd23f'];
const balloon = riderArt('balloon', BALLOON);
const VEHICLES = {
  'teacup-balloon': riderArt('teacup', ['#c3a6ff', '#ffffff'], RIDERS.mitzi),
  'leaf-glider': riderArt('leafGlider', ['#ffb347', '#d9822a'], RIDERS.acorn),
  'bubble-balloon': riderArt('bubble', ['#bff3ff', '#7fd8ff'], RIDERS.ribbit),
};

// ---------------------------------------------------------------- story props (100×100)

const flower = (x, y, s, c) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-8" rx="5" ry="8" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#ffd23f"/></g>`;
const field = (y, c) => `<path d="M0 ${y} Q50 ${y - 10} 100 ${y} V100 H0 Z" fill="${c}"/>`;

const seedBasketArt = `<rect x="22" y="44" width="56" height="44" rx="6" fill="#c98b4a" stroke="${INK}" stroke-width="3"/>
  <path d="M22 60 H78 M36 44 V88 M50 44 V88 M64 44 V88" stroke="#9a6430" stroke-width="2"/>
  <path d="M34 44 Q32 20 50 18 Q68 20 66 44 Z" fill="#e8dcc0" stroke="${INK}" stroke-width="2.5"/>
  <path d="M40 22 Q50 30 60 22" stroke="${INK}" stroke-width="2" fill="none"/>
  <circle cx="44" cy="12" r="3" fill="#ffd23f"/><circle cx="54" cy="8" r="3" fill="#ff8fb1"/><circle cx="62" cy="14" r="3" fill="#8be9c7"/>`;

const windmillArt = `${field(90, '#9fd67a')}<path d="M40 92 L44 40 H56 L60 92 Z" fill="#e8dcc0" stroke="${INK}" stroke-width="2.5"/>
  <g class="spin-wheel">${[0, 90, 180, 270].map((a) => `<path d="M50 38 L46 6 H54 Z" fill="#fff" stroke="${INK}" stroke-width="2" transform="rotate(${a} 50 38)"/>`).join('')}</g>
  <circle cx="50" cy="38" r="5" fill="${INK}"/><rect x="45" y="72" width="10" height="20" fill="#8a5a34"/>`;

const sunflowersArt = `${field(92, '#7cb85a')}${[24, 50, 76]
  .map(
    (x, i) =>
      `<path d="M${x} 92 V${40 + i * 4}" stroke="#3f8f3c" stroke-width="4"/><g transform="translate(${x} ${36 + i * 4})">${Array.from({ length: 10 }, (_, k) => `<ellipse cy="-12" rx="4" ry="8" fill="#ffd23f" transform="rotate(${k * 36})"/>`).join('')}<circle r="8" fill="#8a5a34"/></g>`,
  )
  .join('')}`;

const flyingGoose = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0 Q-6 -10 0 0 Q6 -10 14 0" stroke="#4a5a6a" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
const geeseArt = `${flyingGoose(50, 30, 1.6)}${flyingGoose(30, 46, 1.3)}${flyingGoose(70, 46, 1.3)}${flyingGoose(14, 62, 1.1)}${flyingGoose(86, 62, 1.1)}
  <ellipse cx="50" cy="88" rx="44" ry="10" fill="#7fd8ff"/>`;

const kite = (x, y, c, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 -16 L12 0 L0 20 L-12 0 Z" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M0 -16 V20 M-12 0 H12" stroke="${INK}" stroke-width="1.2"/><path d="M0 20 Q-6 30 2 38 Q8 46 0 54" stroke="${INK}" stroke-width="1.6" fill="none"/></g>`;
const kitesArt = `<path d="M10 96 H40 V76 H10 Z M58 96 H90 V70 H58 Z" fill="#e8483f" stroke="${INK}" stroke-width="2"/>${kite(30, 30, '#ffd23f', -12)}${kite(70, 24, '#4cc4ea', 14)}`;

const treehouseArt = `<rect x="42" y="50" width="16" height="48" fill="#8a5a34"/>
  <circle cx="50" cy="40" r="34" fill="#4caf6a"/><circle cx="30" cy="50" r="18" fill="#5cbf78"/><circle cx="70" cy="50" r="18" fill="#5cbf78"/>
  <path d="M30 44 H70 V64 H30 Z" fill="#c98b4a" stroke="${INK}" stroke-width="2.5"/><path d="M26 46 L50 28 L74 46 Z" fill="#e8483f" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="44" y="50" width="12" height="14" fill="#ffd23f" stroke="${INK}" stroke-width="1.6"/>`;

const rainCloudArt = `<path d="M20 60 Q6 58 10 44 Q14 32 28 36 Q32 18 52 20 Q68 18 72 34 Q90 32 90 48 Q92 62 76 60 Z" fill="#cfd8e3" stroke="#8a96a8" stroke-width="3"/>
  <circle cx="40" cy="44" r="3" fill="${INK}"/><circle cx="60" cy="44" r="3" fill="${INK}"/><path d="M44 52 Q50 56 56 52" stroke="${INK}" stroke-width="2" fill="none"/>
  ${[30, 46, 62, 76].map((x, i) => `<path d="M${x} ${68 + (i % 2) * 6} q-3 8 0 10 q3 -2 0 -10 Z" fill="#4cc4ea"/>`).join('')}`;

const moonArt = `<circle cx="50" cy="50" r="38" fill="#fff6c9" opacity=".35"/><path d="M60 14 A36 36 0 1 0 86 70 A28 28 0 1 1 60 14 Z" fill="#fff3a0" stroke="#e0c25a" stroke-width="2"/>
  <circle cx="44" cy="54" r="2.5" fill="${INK}"/><path d="M40 64 Q46 68 52 64" stroke="${INK}" stroke-width="2" fill="none"/>`;

const bareHillArt = `<path d="M0 96 Q50 20 100 96 Z" fill="#b8a888" stroke="#8a7a5a" stroke-width="3"/><path d="M30 70 l4 -6 M60 60 l4 -6 M48 80 l4 -6" stroke="#8a7a5a" stroke-width="2"/>`;
const bloomHillArt = `<path d="M0 96 Q50 20 100 96 Z" fill="#7cb85a" stroke="#4f8f3a" stroke-width="3"/>
  ${flower(30, 74, 0.8, '#ff8fb1')}${flower(50, 50, 0.9, '#ffd23f')}${flower(68, 70, 0.8, '#c3a6ff')}${flower(42, 84, 0.6, '#ff6b6b')}${flower(80, 86, 0.6, '#4cc4ea')}${flower(18, 88, 0.6, '#ffb347')}`;

const kiteTailsArt = `<path d="M10 20 Q30 40 20 60 T30 96 M50 10 Q70 30 56 50 T66 96 M88 24 Q70 44 84 64 T78 96" stroke="${INK}" stroke-width="1.6" fill="none"/>
  ${[
    [16, 36, '#ffd23f'],
    [24, 70, '#ff8fb1'],
    [62, 26, '#4cc4ea'],
    [58, 64, '#ffd23f'],
    [80, 44, '#8be9c7'],
    [82, 80, '#ff8fb1'],
  ]
    .map(([x, y, c]) => /** @type {[number, number, string]} */ ([x, y, c]))
    .map(([x, y, c]) => `<path d="M${x - 6} ${y} L${x} ${y - 5} L${x + 6} ${y} L${x} ${y + 5} Z" fill="${c}"/>`)
    .join('')}`;

const feather = (x, y, rot, c) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 -24 Q12 -6 0 24 Q-12 -6 0 -24 Z" fill="${c}" stroke="#c8d6ea" stroke-width="2"/><path d="M0 -20 V26" stroke="#8a96a8" stroke-width="2"/></g>`;
const feathersArt = `${feather(28, 40, -30, '#fff')}${feather(56, 30, 10, '#f4f8ff')}${feather(74, 62, 40, '#fff')}<ellipse cx="50" cy="90" rx="40" ry="8" fill="#7fd8ff"/>`;

const puddleArt = `<ellipse cx="50" cy="74" rx="42" ry="16" fill="#4cc4ea" stroke="#2f8fd0" stroke-width="3"/>
  <ellipse cx="50" cy="74" rx="28" ry="9" fill="none" stroke="#bfe8ff" stroke-width="3"/><ellipse cx="50" cy="74" rx="12" ry="4" fill="none" stroke="#bfe8ff" stroke-width="2"/>
  <path d="M50 20 q-8 14 0 18 q8 -4 0 -18 Z" fill="#4cc4ea" stroke="#2f8fd0" stroke-width="2"/>`;

const garlandsArt = `<path d="M4 20 Q50 60 96 20" stroke="#3f8f3c" stroke-width="3" fill="none"/><path d="M4 50 Q50 90 96 50" stroke="#3f8f3c" stroke-width="3" fill="none"/>
  ${[14, 32, 50, 68, 86].map((x, i) => flower(x, 20 + Math.sin((x / 100) * Math.PI) * 20 + 6, 0.55, pick(['#ff8fb1', '#ffd23f', '#c3a6ff', '#ff6b6b', '#4cc4ea'], i))).join('')}
  ${[14, 32, 50, 68, 86].map((x, i) => flower(x, 50 + Math.sin((x / 100) * Math.PI) * 20 + 6, 0.55, pick(['#ffd23f', '#c3a6ff', '#ff6b6b', '#4cc4ea', '#ff8fb1'], i))).join('')}`;

// ---------------------------------------------------------------- map

function countryWorld() {
  const r = seeded(41);
  const colors = ['#9fd67a', '#c8e68a', '#e8d86a', '#7cb85a', '#d9c88a', '#b5dd8a'];
  let patches = '';
  for (let x = 0; x < 2600; x += 260) {
    for (let y = 0; y < 2000; y += 250) {
      const c = pick(colors, Math.floor(r() * 6));
      patches += `<rect x="${x}" y="${y}" width="260" height="250" fill="${c}"/>`;
      if (r() < 0.5) for (let k = 1; k < 5; k++) patches += `<path d="M${x + 10} ${y + k * 50} H${x + 250}" stroke="rgba(0,0,0,.08)" stroke-width="6"/>`;
    }
  }
  let hedges = '';
  for (let x = 0; x <= 2600; x += 260) hedges += `<path d="M${x} 0 V2000" stroke="#4f8f3a" stroke-width="10" stroke-dasharray="30 12" opacity=".6"/>`;
  for (let y = 0; y <= 2000; y += 250) hedges += `<path d="M0 ${y} H2600" stroke="#4f8f3a" stroke-width="10" stroke-dasharray="30 12" opacity=".6"/>`;
  let trees = '';
  for (let i = 0; i < 40; i++)
    trees += `<circle cx="${1050 + r() * 500}" cy="${1150 + r() * 400}" r="${24 + r() * 20}" fill="${pick(['#3f8f5c', '#4caf6a'], i)}"/>`;
  let houses = '';
  for (let i = 0; i < 14; i++) {
    const x = 1150 + r() * 320;
    const y = 640 + r() * 260;
    houses += `<rect x="${x}" y="${y}" width="44" height="34" fill="#f3e3bd"/><path d="M${x - 4} ${y} L${x + 22} ${y - 22} L${x + 48} ${y} Z" fill="${pick(['#e8483f', '#4cc4ea', '#8f6ae0'], i)}"/>`;
  }
  return `
    ${patches}${hedges}
    <ellipse cx="800" cy="520" rx="260" ry="150" fill="#7fd8ff" stroke="#4cc4ea" stroke-width="10"/>
    ${houses}${trees}
    <path d="M2150 600 Q2300 260 2450 600 Z" fill="#b8a888"/>
    <circle cx="200" cy="150" r="70" fill="#fff" opacity=".6"/><circle cx="260" cy="130" r="80" fill="#fff" opacity=".6"/>`;
}

function sceneFlyer(i) {
  return svg(pick([balloon, VEHICLES['teacup-balloon'], VEHICLES['leaf-glider'], VEHICLES['bubble-balloon']], i), '0 0 100 100');
}

export default {
  id: 'balloon',
  op: 'sub',
  kind: 'racing',
  name: 'Balloon Flight',
  tagline: 'Hot-Air Balloon Race',
  themeColor: '#5aa7e6',
  goWord: 'Up, up!',
  keepGoing: 'Keep flying!',
  stops: [
    { name: 'Farm Field', icon: 'farm-field' },
    { name: 'Windmill', icon: 'windmill' },
    { name: 'Sunflower Patch', icon: 'sunflower-patch' },
    { name: 'Mirror Lake', icon: 'mirror-lake' },
    { name: 'Rooftop Town', icon: 'rooftop-town' },
    { name: 'Tall Forest', icon: 'tall-forest' },
    { name: 'Little Rain Cloud', icon: 'little-rain-cloud' },
    { name: 'Moonlit Sky', icon: 'moonlit-sky' },
    { name: 'Bare Hill', icon: 'bare-hill' },
  ],
  phrases: {
    correct: ['Sky high!', 'Up and away!', 'Soaring!'],
    miss: ['Keep floating!'],
  },
  burst: { kinds: ['heart', 'sparkle'], colors: ['#ff8fb1', '#ffd23f', '#fff'] },
  sound: 'puffs',
  mascot: goose,
  parade: (i) => sceneFlyer(i),

  scene(root, { reducedMotion }) {
    root.append(el('bl-sun'));
    prop(
      root,
      'bl-fields',
      svg(
        '<path d="M0 120 Q200 60 400 100 T800 90 V200 H0 Z" fill="#9fd67a"/><path d="M0 160 Q300 110 520 150 T800 140 V200 H0 Z" fill="#c8e68a"/>',
        '0 0 800 200',
        'preserveAspectRatio="none"',
      ),
    );
    crossers(root, {
      count: 5,
      reducedMotion,
      cls: 'bl-cloud',
      make: () => svg(MARKERS.cloud('#ffffff'), '0 0 100 100'),
      top: [4, 40],
      size: [90, 160],
      duration: [30, 50],
      alternate: false,
    });
    crossers(root, { count: reducedMotion ? 2 : 3, reducedMotion, cls: 'bl-flyer', make: sceneFlyer, top: [14, 50], size: [60, 100], duration: [18, 30] });
    twinklers(root, { count: 8, cls: 'bl-sparkle', top: [0, 40], size: [3, 6] });
  },
  guide: { name: 'Breeze', voice: 900 },
  playerIcon: svg(balloon, '0 0 100 100'),
  counter: { shape: 'seed', colors: ['#ff6b6b', '#5aa7e6'] },

  map: {
    size: [2600, 2000],
    style: 'arc',
    trail: 'wind',
    fog: '#e8f2ff',
    stops: [
      [250, 1700],
      [600, 1300],
      [350, 850],
      [800, 500],
      [1300, 800],
      [1250, 1350],
      [1750, 1500],
      [2000, 950],
      [2300, 450],
    ],
    via: [[], [], [], [], [], [], [], []],
    labels: ['right', 'right', 'right', 'right', 'right', 'left', 'left', 'left', 'left'],
    quests: [
      {
        stops: [
          [920, 1600],
          [1200, 1820],
          [1520, 1880],
        ],
      },
      {
        stops: [
          [450, 260],
          [150, 200],
          [120, 520],
        ],
      },
      {
        stops: [
          [2100, 1700],
          [2450, 1550],
          [2450, 1250],
        ],
      },
      {
        stops: [
          [1850, 250],
          [1450, 200],
          [1100, 300],
        ],
      },
    ],
    world: countryWorld,
  },

  race: {
    vehicle: balloon,
    vehicles: VEHICLES,
    marker: MARKERS.cloud('#7fb8e0'),
    road: {
      surface: '#8fd0f5',
      edge: 'rgba(255,255,255,.7)',
      line: 'rgba(255,255,255,.75)',
      side: '#bfe8ff',
      lineStyle: 'dots',
      scenery: [
        '<path d="M20 70 Q6 68 10 56 Q14 46 28 50 Q32 34 52 36 Q68 34 72 48 Q90 46 90 60 Q92 74 76 72 Z" fill="#fff"/>',
        `${flyingGoose(50, 50, 2)}`,
        '<circle cx="50" cy="50" r="10" fill="#fff6c9"/>',
      ],
    },
    finish: finishLine('#ffffff'),
    podium: ['#ffd23f', '#cfd8e3', '#e3a06a'],
    engine: 'burner',
  },

  story: {
    backdrops: {
      gray: { filter: 'saturate(.3) brightness(.9)' },
      night: { filter: 'brightness(.45) saturate(.8) hue-rotate(200deg)', tint: 'rgba(30, 40, 110, .3)' },
      bloom: { filter: 'saturate(1.35) brightness(1.05)', tint: 'rgba(255, 170, 210, .15)' },
    },
    props: {
      'seed-basket': seedBasketArt,
      windmill: windmillArt,
      sunflowers: sunflowersArt,
      geese: geeseArt,
      kites: kitesArt,
      treehouse: treehouseArt,
      'rain-cloud': rainCloudArt,
      moon: moonArt,
      'bare-hill': bareHillArt,
      'bloom-hill': bloomHillArt,
      mitzi: VEHICLES['teacup-balloon'],
      acorn: VEHICLES['leaf-glider'],
      ribbit: VEHICLES['bubble-balloon'],
      // Bonus quest props
      'kite-tails': kiteTailsArt,
      feathers: feathersArt,
      puddle: puddleArt,
      garlands: garlandsArt,
    },
    actions: {
      'seeds-glow': { target: 'seed-basket', anim: 'glow' },
      'mill-spins': { target: 'windmill', anim: 'spin' },
      'cloud-floats': { target: 'rain-cloud', anim: 'float' },
      'hill-blooms': { target: 'bloom-hill', anim: 'grow' },
    },
    beats: {
      'float-across': { target: 'guide', anim: 'cross', ms: 2000 },
      'lift-off': { target: 'guide', anim: 'rise', ms: 1500 },
    },
  },

  music: {
    root: 60,
    scale: 'major',
    lead: 'accordion',
    pad: 'warm',
    bass: 'tuba',
    drums: 'oompah',
    map: { bpm: 104, chords: [1, 4, 1, 5], melody: "5 . 5 6 5 . 3 . | 4 . 6 . 1' . 6 . | 5 . 3 . 1 . 3 5 | 2 . 4 . 7, . 5, ." },
    levelBpm: 84,
    files: {},
  },
};
