// Valley Railway: Clover the badger drives a little steam engine through the
// farm valley, gathering the harvest for the Harvest Fair. A racing adventure.

import { face, mascot, svg } from '../ui/art.js';
import { MARKERS, finishLine, head, riderArt, spikes } from './racing-kit.js';
import { crossers, pick, place, prop, seeded } from './scene.js';

const INK = '#1d2a4a';

function badger() {
  return mascot(`
    <ellipse cx="60" cy="98" rx="30" ry="20" fill="#6b6f7e"/>
    <ellipse cx="60" cy="102" rx="17" ry="12" fill="#e8ecf2"/>
    <circle cx="32" cy="38" r="8" fill="#3a3d4e"/><circle cx="88" cy="38" r="8" fill="#3a3d4e"/>
    <circle cx="32" cy="38" r="4" fill="#e8ecf2"/><circle cx="88" cy="38" r="4" fill="#e8ecf2"/>
    <path d="M26 60 Q28 30 60 28 Q92 30 94 60 Q92 86 60 90 Q28 86 26 60 Z" fill="#f4f6fa"/>
    <path d="M34 36 Q42 32 48 40 L52 82 Q42 82 38 74 Z M86 36 Q78 32 72 40 L68 82 Q78 82 82 74 Z" fill="#2b2d3a"/>
    <ellipse cx="60" cy="74" rx="6" ry="4.5" fill="#2b2d3a"/>
    <path d="M36 26 H84 L82 34 H38 Z" fill="#3a5f9e"/><rect x="44" y="12" width="32" height="16" rx="4" fill="#3a5f9e"/>
    <path d="M38 34 H96" stroke="#2b4a7e" stroke-width="4" stroke-linecap="round"/>
    <path d="M40 96 Q60 104 80 96" stroke="#e8483f" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${face({ lx: 46, rx: 74, ey: 56, er: 7.5, my: 82, s: 0.8, cheeks: '#ff9fb8' })}`);
}

const RIDERS = {
  billy: head({ y: 32, r: 15, fur: '#e8e0d0', muzzle: '#fff8ee', ears: 'horns', beard: '#e8e0d0' }),
  maple: head({
    y: 32,
    r: 15,
    fur: '#fff8ee',
    muzzle: '#ffc4b0',
    ears: 'cow',
    nose: '#c4644a',
    spots: '<circle cx="42" cy="22" r="5" fill="#3a3d4e"/><circle cx="60" cy="18" r="4" fill="#3a3d4e"/>',
  }),
  dash: head({ y: 34, r: 14, fur: '#c89a6a', muzzle: '#f3dcb8', ears: 'round', earIn: '#f3dcb8', back: spikes(50, 34, 14, '#6b4428') }),
};

const ENGINE = ['#3a8f5c', '#ffd23f'];
const steamEngine = riderArt('steamEngine', ENGINE);
const VEHICLES = {
  'freight-engine': riderArt('freightEngine', ['#e8483f', '#ffd23f'], RIDERS.billy),
  'milk-train': riderArt('milkTrain', ['#4cc4ea', '#ffffff'], RIDERS.maple),
  handcar: riderArt('handcar', ['#c98b4a', '#3a3d4e'], RIDERS.dash),
};

// ---------------------------------------------------------------- story props (100×100)

const ground = (y = 88) => `<path d="M0 ${y} Q50 ${y - 6} 100 ${y} V100 H0 Z" fill="#9fd67a"/>`;
const apple = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><circle r="7" fill="#e8483f" stroke="${INK}" stroke-width="1.6"/><path d="M0 -7 V-11" stroke="#6b4428" stroke-width="2"/><ellipse cx="3" cy="-11" rx="3" ry="1.6" fill="#5cbf78"/></g>`;
const crate = (x, y, w = 36, h = 22) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#c98b4a" stroke="${INK}" stroke-width="2"/><path d="M${x} ${y + h / 2} H${x + w}" stroke="#9a6430" stroke-width="2"/>`;

const engineShedArt = `${ground()}<path d="M8 88 V40 L50 16 L92 40 V88 Z" fill="#c4644a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M26 88 V54 Q50 36 74 54 V88 Z" fill="#3a2416"/>
  ${place(steamEngine, 30, 46, 0.42)}
  <circle cx="30" cy="10" r="7" fill="#fff" opacity=".85"/><circle cx="20" cy="4" r="5" fill="#fff" opacity=".7"/>`;

const appleCratesArt = `${crate(10, 66)}${crate(52, 66)}${crate(30, 44)}
  ${apple(20, 64)}${apple(32, 62)}${apple(62, 64)}${apple(76, 62)}${apple(42, 42)}${apple(54, 40)}`;

const cornWagonArt = `<rect x="10" y="52" width="80" height="26" rx="4" fill="#c98b4a" stroke="${INK}" stroke-width="2.5"/>
  ${[20, 34, 48, 62, 76].map((x) => `<path d="M${x} 56 Q${x - 6} 34 ${x} 20 Q${x + 6} 34 ${x} 56 Z" fill="#ffd23f" stroke="#c99a1a" stroke-width="2"/><path d="M${x} 56 L${x - 8} 40 M${x} 56 L${x + 8} 42" stroke="#5cbf78" stroke-width="3"/>`).join('')}
  <circle cx="24" cy="84" r="8" fill="#3a3d4e"/><circle cx="76" cy="84" r="8" fill="#3a3d4e"/>`;

const tunnelLampArt = `<path d="M4 96 V50 Q4 14 50 14 Q96 14 96 50 V96 Z" fill="#8a96a8" stroke="${INK}" stroke-width="3"/>
  <path d="M22 96 V56 Q22 32 50 32 Q78 32 78 56 V96 Z" fill="#2b2d3a"/>
  <path d="M50 32 V44" stroke="${INK}" stroke-width="2"/><circle cx="50" cy="52" r="14" fill="#fff3a0" opacity=".35"/><path d="M44 44 H56 L54 58 H46 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>
  <path d="M30 96 L42 70 M70 96 L58 70 M34 86 H66 M38 78 H62" stroke="#a8743a" stroke-width="3"/>`;

const beehiveArt = `<path d="M50 96 V80" stroke="#8a5a34" stroke-width="6"/>
  <path d="M30 80 Q24 70 30 62 Q22 52 32 44 Q28 32 40 28 Q44 16 50 16 Q56 16 60 28 Q72 32 68 44 Q78 52 70 62 Q76 70 70 80 Z" fill="#ffd23f" stroke="#c99a1a" stroke-width="3"/>
  <path d="M32 44 H68 M30 62 H70" stroke="#c99a1a" stroke-width="3"/><ellipse cx="50" cy="70" rx="6" ry="5" fill="#3a2416"/>
  ${[
    [20, 30],
    [80, 24],
    [84, 56],
  ]
    .map(
      ([x, y]) =>
        `<g transform="translate(${x} ${y})"><ellipse rx="5" ry="4" fill="#ffd23f" stroke="${INK}" stroke-width="1.4"/><path d="M-1 -4 V4 M2 -4 V4" stroke="${INK}" stroke-width="1.4"/><ellipse cx="-2" cy="-5" rx="3" ry="2" fill="#fff" opacity=".8"/></g>`,
    )
    .join('')}`;

const trestleArt = `<path d="M0 96 Q50 70 100 96" fill="#4cc4ea"/>
  <rect x="0" y="22" width="100" height="6" fill="#a8743a" stroke="${INK}" stroke-width="2"/>
  <path d="M10 28 L22 96 M34 28 L22 96 M34 28 L46 96 M58 28 L46 96 M58 28 L70 96 M82 28 L70 96 M82 28 L94 96" stroke="#a8743a" stroke-width="3"/>
  <path d="M0 18 H100" stroke="#6b7380" stroke-width="3"/>`;

const pumpkinArt = `${ground(90)}<ellipse cx="50" cy="66" rx="36" ry="26" fill="#ff8a1f" stroke="${INK}" stroke-width="3"/>
  <path d="M50 40 Q40 66 50 92 M50 40 Q60 66 50 92 M30 46 Q22 66 30 88 M70 46 Q78 66 70 88" stroke="#d96a0a" stroke-width="2.5" fill="none"/>
  <path d="M50 40 Q48 30 56 24" stroke="#3f8f3c" stroke-width="5" fill="none" stroke-linecap="round"/>`;

const ferrisWheelArt = (() => {
  let cars = '';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const x = 50 + Math.cos(a) * 34;
    const y = 44 + Math.sin(a) * 34;
    cars += `<path d="M50 44 L${x} ${y}" stroke="#cfd8e3" stroke-width="2"/><rect x="${x - 6}" y="${y}" width="12" height="9" rx="3" fill="${pick(['#ff6b6b', '#ffd23f', '#4cc4ea', '#8be9c7'], i)}" stroke="${INK}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="2" fill="#fff6c9"/>`;
  }
  return `<path d="M50 44 L30 96 M50 44 L70 96" stroke="#8a96a8" stroke-width="4"/><circle cx="50" cy="44" r="34" fill="none" stroke="#8f6ae0" stroke-width="4"/>${cars}<circle cx="50" cy="44" r="5" fill="${INK}"/>`;
})();

const appleBasketArt = `<path d="M18 50 H82 L74 90 H26 Z" fill="#c98b4a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M22 62 H78 M24 76 H76" stroke="#9a6430" stroke-width="2"/><path d="M26 50 Q50 14 74 50" stroke="#9a6430" stroke-width="4" fill="none"/>
  ${apple(32, 46, 1.2)}${apple(48, 42, 1.2)}${apple(64, 46, 1.2)}`;

const mazeSignArt = `<path d="M50 96 V40" stroke="#8a5a34" stroke-width="6"/><rect x="14" y="16" width="72" height="34" rx="5" fill="#ffd23f" stroke="${INK}" stroke-width="3"/>
  <path d="M22 24 H40 V34 H30 V42 H50 V24 H62 V42 H78" stroke="#3f8f3c" stroke-width="4" fill="none" stroke-linejoin="round"/>
  ${[10, 90].map((x) => `<path d="M${x} 96 Q${x - 6} 70 ${x} 54 Q${x + 6} 70 ${x} 96 Z" fill="#5cbf78"/>`).join('')}`;

const honeyJar = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-12" y="-14" width="24" height="28" rx="6" fill="#ffb347" stroke="${INK}" stroke-width="2"/><rect x="-13" y="-20" width="26" height="8" rx="3" fill="#e8483f" stroke="${INK}" stroke-width="2"/><rect x="-8" y="-4" width="16" height="10" rx="2" fill="#fff6c9"/></g>`;
const honeyJarsArt = `${honeyJar(28, 74, 1.1)}${honeyJar(60, 70, 1.3)}${honeyJar(82, 80, 0.9)}`;

const carouselArt = `<path d="M8 36 L50 8 L92 36 Z" fill="#ff8fb1" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M8 36 Q18 44 28 36 Q38 44 50 36 Q62 44 72 36 Q82 44 92 36" fill="#fff" stroke="${INK}" stroke-width="2"/>
  <path d="M20 40 V86 M50 40 V86 M80 40 V86" stroke="#ffd23f" stroke-width="3"/>
  <ellipse cx="50" cy="88" rx="44" ry="8" fill="#c3a6ff" stroke="${INK}" stroke-width="2.5"/>
  ${[20, 50, 80].map((x, i) => `<g transform="translate(${x} ${60 + (i % 2) * 8})"><ellipse rx="10" ry="6" fill="#fff" stroke="${INK}" stroke-width="1.6"/><path d="M8 -2 L14 -10 L16 -4 Z" fill="#fff" stroke="${INK}" stroke-width="1.6"/></g>`).join('')}`;

// ---------------------------------------------------------------- map

function valleyWorld() {
  const r = seeded(61);
  let fields = '';
  for (let i = 0; i < 26; i++) {
    const x = r() * 2700;
    const y = r() * 2100;
    fields += `<rect x="${x}" y="${y}" width="${160 + r() * 160}" height="${100 + r() * 100}" rx="20" fill="${pick(['#c8e68a', '#e8d86a', '#b5dd8a', '#d9c88a'], i)}" opacity=".8"/>`;
  }
  let trees = '';
  for (let i = 0; i < 40; i++)
    trees += `<circle cx="${r() * 2800}" cy="${r() * 2200}" r="${22 + r() * 20}" fill="${pick(['#3f8f5c', '#4caf6a', '#5cbf78'], i)}"/>`;
  return `
    <rect width="2800" height="2200" fill="#9fd67a"/>
    ${fields}
    <path d="M0 1250 Q600 1150 1000 1200 T1700 1050 T2800 1300" stroke="#4cc4ea" stroke-width="110" fill="none"/>
    <path d="M2250 560 Q2450 450 2700 600 Q2800 900 2600 1150 Q2400 1250 2250 1050 Z" fill="#8a96a8" opacity=".55"/>
    ${trees}
    <g transform="translate(1100 1850)"><circle r="140" fill="none" stroke="#8f6ae0" stroke-width="14" opacity=".7"/><path d="M-200 150 H200" stroke="#e8483f" stroke-width="30"/></g>`;
}

function sceneTrain(i) {
  return svg(pick([steamEngine, VEHICLES['freight-engine'], VEHICLES['milk-train'], VEHICLES.handcar], i), '0 0 100 100');
}

export default {
  id: 'railway',
  op: 'add',
  kind: 'racing',
  name: 'Valley Railway',
  tagline: 'Farm Valley Train Race',
  themeColor: '#3a8f5c',
  goWord: 'All aboard!',
  keepGoing: 'Keep chugging!',
  stops: [
    { name: 'Engine Shed', icon: 'engine-shed' },
    { name: 'Apple Orchard', icon: 'apple-orchard' },
    { name: 'Goat Hills', icon: 'goat-hills' },
    { name: 'Corn Fields', icon: 'corn-fields' },
    { name: 'Spiral Tunnel', icon: 'spiral-tunnel' },
    { name: 'Honey Farm', icon: 'honey-farm' },
    { name: 'Tall Trestle', icon: 'tall-trestle' },
    { name: 'Pumpkin Patch', icon: 'pumpkin-patch' },
    { name: 'Harvest Fair', icon: 'harvest-fair' },
  ],
  phrases: {
    correct: ['Choo choo!', 'Right on track!', 'Full steam!'],
    miss: ['Keep chugging!'],
  },
  burst: { kinds: ['dust', 'sparkle'], colors: ['#ffffff', '#ffd23f'] },
  sound: 'chuffs',
  mascot: badger,
  parade: (i) => sceneTrain(i),

  scene(root, { reducedMotion }) {
    prop(
      root,
      'rw-hills',
      svg(
        '<path d="M0 200 Q120 80 260 140 T520 110 T800 150 V200 Z" fill="#7cb85a"/><path d="M0 200 Q200 140 400 170 T800 160 V200 Z" fill="#9fd67a"/>',
        '0 0 800 200',
        'preserveAspectRatio="none"',
      ),
    );
    prop(root, 'rw-track', '');
    crossers(root, {
      count: reducedMotion ? 2 : 3,
      reducedMotion,
      cls: 'rw-train',
      make: sceneTrain,
      top: [70, 74],
      size: [70, 90],
      duration: [12, 20],
      alternate: false,
    });
    crossers(root, {
      count: 3,
      reducedMotion,
      cls: 'rw-cloud',
      make: () => svg(MARKERS.cloud('#ffffff'), '0 0 100 100'),
      top: [4, 30],
      size: [90, 140],
      duration: [30, 50],
      alternate: false,
    });
  },
  guide: { name: 'Clover', voice: 600 },
  playerIcon: svg(steamEngine, '0 0 100 100'),
  counter: { shape: 'apple', colors: ['#e8483f', '#ffd23f'] },

  map: {
    size: [2800, 2200],
    style: 'curve',
    trail: 'rail',
    fog: '#6f9a5a',
    stops: [
      [250, 400],
      [800, 350],
      [1350, 500],
      [1900, 400],
      [2450, 750],
      [2000, 1150],
      [1350, 1100],
      [750, 1350],
      [1100, 1850],
    ],
    via: [
      [[520, 330]],
      [[1080, 440]],
      [[1640, 420]],
      [[2300, 350]],
      [
        [2650, 900],
        [2550, 1080],
        [2330, 1000],
        [2400, 860],
        [2250, 1050],
      ],
      [[1680, 1180]],
      [[1050, 1250]],
      [[800, 1650]],
    ],
    labels: ['right', 'right', 'right', 'left', 'left', 'left', 'right', 'right', 'right'],
    quests: [
      {
        stops: [
          [600, 700],
          [350, 850],
          [200, 1150],
        ],
      },
      {
        stops: [
          [2150, 160],
          [2500, 150],
          [2700, 380],
        ],
      },
      {
        stops: [
          [1550, 1450],
          [1800, 1650],
          [2100, 1550],
        ],
      },
      {
        stops: [
          [700, 1900],
          [400, 1750],
          [250, 2050],
        ],
      },
    ],
    world: valleyWorld,
  },

  race: {
    vehicle: steamEngine,
    vehicles: VEHICLES,
    marker: MARKERS.signal('#5cbf78'),
    road: {
      surface: '#b8a07a',
      edge: '#8a7a5a',
      line: '#6b7380',
      side: '#9fd67a',
      lineStyle: 'rails',
      scenery: [
        '<circle cx="50" cy="56" r="30" fill="#4caf6a"/><rect x="46" y="80" width="8" height="16" fill="#8a5a34"/>',
        `${apple(40, 70, 2)}${apple(64, 76, 1.6)}`,
        '<path d="M20 96 Q50 40 80 96 Z" fill="#7cb85a"/>',
      ],
    },
    finish: finishLine('#e8483f'),
    podium: ['#ffd23f', '#cfd8e3', '#e3a06a'],
    engine: 'chuff',
  },

  story: {
    backdrops: {
      dawn: { filter: 'brightness(.85) saturate(1.1)', tint: 'rgba(255, 190, 120, .2)' },
      tunnel: { filter: 'brightness(.35) saturate(.7)', tint: 'rgba(255, 220, 120, .12)' },
      fair: { filter: 'saturate(1.35) brightness(.85)', tint: 'rgba(160, 110, 255, .15)' },
    },
    props: {
      'engine-shed': engineShedArt,
      'apple-crates': appleCratesArt,
      billy: VEHICLES['freight-engine'],
      maple: VEHICLES['milk-train'],
      dash: VEHICLES.handcar,
      'corn-wagon': cornWagonArt,
      'tunnel-lamp': tunnelLampArt,
      beehive: beehiveArt,
      trestle: trestleArt,
      pumpkin: pumpkinArt,
      'ferris-wheel': ferrisWheelArt,
      // Bonus quest props
      'apple-basket': appleBasketArt,
      'maze-sign': mazeSignArt,
      'honey-jars': honeyJarsArt,
      carousel: carouselArt,
    },
    actions: {
      'steam-puffs': { target: 'engine-shed', anim: 'bounce' },
      'lamp-glows': { target: 'tunnel-lamp', anim: 'glow' },
      'pumpkin-grows': { target: 'pumpkin', anim: 'grow' },
      'wheel-lights': { target: 'ferris-wheel', anim: 'glow' },
    },
    beats: {
      'chug-across': { target: 'guide', anim: 'cross', ms: 2000 },
      toot: { target: 'guide', anim: 'hop', ms: 1200 },
    },
  },

  music: {
    root: 58,
    scale: 'major',
    lead: 'banjo',
    pad: 'reed',
    bass: 'round',
    drums: 'train',
    map: { bpm: 116, chords: [1, 1, 4, 5], melody: "1 3 5 3 1 3 5 . | 1 3 5 3 6 . 5 . | 4 6 1' 6 4 6 1' . | 5 7 2' 7 5 . 1 ." },
    levelBpm: 88,
    files: {},
  },
};
