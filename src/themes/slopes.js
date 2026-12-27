// Snowy Slopes: Flurry the arctic fox snowboards down the mountain with a
// snow globe for Grandma Fox's birthday. A racing adventure.

import { face, mascot, svg } from '../ui/art.js';
import { MARKERS, finishLine, head, riderArt } from './racing-kit.js';
import { crossers, fallers, pick, prop, seeded } from './scene.js';

const INK = '#1d2a4a';

function arcticFox() {
  return mascot(`
    <path class="m-tail" d="M80 104 Q114 104 110 74 Q104 92 84 92" fill="#f4f8ff" stroke="#c8d6ea" stroke-width="2"/>
    <ellipse cx="60" cy="98" rx="26" ry="19" fill="#eef4ff"/>
    <path d="M32 40 L28 10 L52 30 Z M88 40 L92 10 L68 30 Z" fill="#f4f8ff" stroke="#c8d6ea" stroke-width="2"/>
    <path d="M34 34 L32 18 L46 30 Z M86 34 L88 18 L74 30 Z" fill="#ffc4d0"/>
    <path d="M26 54 Q28 26 60 26 Q92 26 94 54 Q92 82 60 88 Q28 82 26 54 Z" fill="#fbfdff" stroke="#c8d6ea" stroke-width="2"/>
    <ellipse cx="60" cy="70" rx="6" ry="4.5" fill="#2b2d3a"/>
    <path d="M36 92 Q60 104 84 92 L86 86 Q60 96 34 86 Z" fill="#4cc4ea"/>
    <path d="M78 92 L86 108 L74 106 Z" fill="#4cc4ea"/>
    ${face({ lx: 47, rx: 73, ey: 54, er: 8.5, my: 78, cheeks: '#ff9fb8' })}`);
}

const RIDERS = {
  hazel: head({ y: 38, r: 14, fur: '#c8a07a', muzzle: '#f3e3cc', ears: 'long', earIn: '#ffc4b0' }),
  moe: head({
    y: 32,
    r: 16,
    fur: '#8a5a34',
    muzzle: '#c89a6a',
    ears: 'antlers',
    front: '<path d="M30 46 Q50 54 70 46 L70 54 Q50 60 30 54 Z" fill="#e8483f"/><path d="M62 54 L66 70 L58 68 Z" fill="#e8483f"/>',
  }),
  pocket: head({ y: 38, r: 15, fur: '#2b2d3a', ears: 'none', beak: '#ffb347', mask: '#ffffff' }),
};

const BOARD = ['#4cc4ea', '#ffd23f'];
const snowboard = riderArt('snowboard', BOARD);
const VEHICLES = {
  skis: riderArt('skis', ['#ff8fb1', '#8f6ae0'], RIDERS.hazel),
  toboggan: riderArt('toboggan', ['#c98b4a', '#e8483f'], RIDERS.moe),
  sled: riderArt('sled', ['#e8483f', '#cfd8e3'], RIDERS.pocket),
};

// ---------------------------------------------------------------- story props (100×100)

const snow = (y = 80) => `<path d="M0 ${y} Q25 ${y - 8} 50 ${y} T100 ${y} V100 H0 Z" fill="#fff"/>`;
const pine = (x, y, s = 1, c = '#2f7a4c') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-8" width="8" height="10" fill="#7a4f24"/><path d="M0 -60 L-18 -30 H-10 L-24 -8 H24 L10 -30 H18 Z" fill="${c}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M-12 -30 Q0 -26 12 -30 M-18 -8 Q0 -4 18 -8" stroke="#fff" stroke-width="3" fill="none"/></g>`;

const snowGlobeArt = `<circle cx="50" cy="44" r="34" fill="#bfe8ff" opacity=".55" stroke="${INK}" stroke-width="3"/>
  <path d="M22 56 Q50 48 78 56 Q74 70 50 72 Q26 70 22 56 Z" fill="#fff"/>
  ${pine(42, 60, 0.6)}<path d="M58 60 V46 H70 V60 Z" fill="#ff8fb1" stroke="${INK}" stroke-width="1.6"/>
  <circle cx="36" cy="28" r="2" fill="#fff"/><circle cx="62" cy="22" r="2" fill="#fff"/><circle cx="70" cy="38" r="2" fill="#fff"/>
  <path d="M30 26 Q36 18 44 16" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>
  <path d="M20 76 H80 L74 94 H26 Z" fill="#c98b4a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;

const snowAngelArt = `${snow(40)}<path d="M50 50 Q20 30 22 60 Q30 70 42 62 L36 86 Q50 94 64 86 L58 62 Q70 70 78 60 Q80 30 50 50 Z" fill="#dbe8f7" stroke="#b8cce4" stroke-width="2"/>
  <circle cx="50" cy="44" r="10" fill="#dbe8f7" stroke="#b8cce4" stroke-width="2"/>`;

const iciclesArt = (() => {
  let ic = '';
  [10, 24, 38, 52, 66, 80, 92].forEach((x, i) => {
    const h = 30 + ((i * 17) % 40);
    ic += `<path d="M${x - 6} 14 L${x} ${14 + h} L${x + 6} 14 Z" fill="#bfe8ff" stroke="#7fb8e0" stroke-width="2"/><circle cx="${x}" cy="${18 + h}" r="2.5" fill="#fff"/>`;
  });
  return `<path d="M0 14 Q50 2 100 14 V20 H0 Z" fill="#9fb3c4"/>${ic}`;
})();

const chairliftArt = `<path d="M0 20 L100 34" stroke="${INK}" stroke-width="3"/>
  <path d="M50 27 V50" stroke="${INK}" stroke-width="3"/>
  <path d="M26 50 H74 V60 Q74 74 60 74 H40 Q26 74 26 60 Z" fill="#e8483f" stroke="${INK}" stroke-width="3"/>
  <path d="M30 74 V86 H70 V74" stroke="${INK}" stroke-width="3" fill="none"/>
  <g transform="translate(50 46)"><circle r="10" fill="#c8a07a" stroke="${INK}" stroke-width="2"/><circle cx="-3" cy="-1" r="1.8" fill="${INK}"/><circle cx="3" cy="-1" r="1.8" fill="${INK}"/><ellipse cy="4" rx="3" ry="2" fill="${INK}"/></g>`;

const skatingDucksArt = `<ellipse cx="50" cy="76" rx="46" ry="16" fill="#bfe8ff" stroke="#7fb8e0" stroke-width="2"/>
  <path d="M20 74 Q40 70 60 76 T90 74" stroke="#fff" stroke-width="2" fill="none"/>
  ${[30, 66].map((x) => `<g transform="translate(${x} 60)"><ellipse rx="12" ry="9" fill="#fff6d8" stroke="${INK}" stroke-width="2"/><circle cx="8" cy="-10" r="7" fill="#fff6d8" stroke="${INK}" stroke-width="2"/><path d="M14 -10 L22 -8 L14 -6 Z" fill="#ffb347"/><circle cx="9" cy="-12" r="1.6" fill="${INK}"/><path d="M-6 9 V14 H0 M4 9 V14 H10" stroke="#6b7380" stroke-width="2" fill="none"/></g>`).join('')}`;

const cabinArt = `${snow(84)}
  <path d="M14 84 V50 H86 V84 Z" fill="#a8743a" stroke="${INK}" stroke-width="3"/>
  <path d="M6 52 L50 20 L94 52 Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <rect x="42" y="62" width="16" height="22" fill="#6b4428"/><rect x="22" y="58" width="14" height="12" fill="#ffd23f" stroke="${INK}" stroke-width="2"/><rect x="64" y="58" width="14" height="12" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>
  <path d="M86 30 V14" stroke="${INK}" stroke-width="1.6"/><ellipse cx="86" cy="10" rx="6" ry="8" fill="#ff8fb1" stroke="${INK}" stroke-width="2"/>
  <path d="M14 34 V18" stroke="${INK}" stroke-width="1.6"/><ellipse cx="14" cy="14" rx="6" ry="8" fill="#4cc4ea" stroke="${INK}" stroke-width="2"/>`;

const cakeArt = `<rect x="22" y="50" width="56" height="34" rx="6" fill="#fff1f5" stroke="${INK}" stroke-width="3"/>
  <path d="M22 60 Q30 66 38 60 T54 60 T70 60 T78 60" stroke="#ff8fb1" stroke-width="5" fill="none"/>
  <path d="M40 50 V36 M50 50 V32 M60 50 V36" stroke="#4cc4ea" stroke-width="4"/>
  <ellipse cx="40" cy="31" rx="2.5" ry="4" fill="#ffb347"/><ellipse cx="50" cy="27" rx="2.5" ry="4" fill="#ffb347"/><ellipse cx="60" cy="31" rx="2.5" ry="4" fill="#ffb347"/>
  <ellipse cx="50" cy="86" rx="36" ry="5" fill="#cfd8e3"/>`;

const grandmaArt = `<path d="M20 100 Q22 64 50 62 Q78 64 80 100 Z" fill="#8f6ae0"/>
  <path d="M30 40 L26 14 L44 30 Z M70 40 L74 14 L56 30 Z" fill="#f4f8ff" stroke="#c8d6ea" stroke-width="2"/>
  <circle cx="50" cy="44" r="22" fill="#fbfdff" stroke="#c8d6ea" stroke-width="2"/>
  <circle cx="42" cy="42" r="7" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="58" cy="42" r="7" fill="none" stroke="${INK}" stroke-width="2"/>
  <circle cx="42" cy="42" r="2" fill="${INK}"/><circle cx="58" cy="42" r="2" fill="${INK}"/>
  <ellipse cx="50" cy="52" rx="4" ry="3" fill="${INK}"/><path d="M44 57 Q50 61 56 57" stroke="${INK}" stroke-width="2" fill="none"/>`;

const slalomFlagsArt = `${snow(84)}${[18, 50, 82]
  .map(
    (x, i) =>
      `<path d="M${x} 90 V24" stroke="#6b7380" stroke-width="3"/><path d="M${x} 24 L${x + 18} 32 L${x} 40 Z" fill="${i % 2 ? '#4cc4ea' : '#e8483f'}" stroke="${INK}" stroke-width="2"/>`,
  )
  .join('')}`;

const iceArchArt = `${snow(88)}<path d="M8 90 V50 Q8 14 50 14 Q92 14 92 50 V90 H74 V54 Q74 32 50 32 Q26 32 26 54 V90 Z" fill="#bfe8ff" stroke="#7fb8e0" stroke-width="3"/>
  <path d="M20 40 Q30 24 46 20" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/>`;

const penguin = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="10" ry="14" fill="#2b2d3a"/><ellipse cy="3" rx="6" ry="10" fill="#fff"/><circle cx="-3" cy="-6" r="1.8" fill="#fff"/><circle cx="3" cy="-6" r="1.8" fill="#fff"/><path d="M-3 -2 L3 -2 L0 2 Z" fill="#ffb347"/></g>`;
const penguinPodiumArt = `<rect x="4" y="66" width="30" height="30" fill="#cfd8e3" stroke="${INK}" stroke-width="2.5"/><rect x="35" y="54" width="30" height="42" fill="#ffd23f" stroke="${INK}" stroke-width="2.5"/><rect x="66" y="74" width="30" height="22" fill="#e3a06a" stroke="${INK}" stroke-width="2.5"/>
  ${penguin(19, 52)}${penguin(50, 40)}${penguin(81, 60)}`;

const cupcake = (x, y, c) =>
  `<g transform="translate(${x} ${y})"><path d="M-10 0 H10 L7 14 H-7 Z" fill="#c98b4a" stroke="${INK}" stroke-width="1.6"/><path d="M-11 0 Q-12 -10 0 -12 Q12 -10 11 0 Z" fill="${c}" stroke="${INK}" stroke-width="1.6"/><circle cy="-13" r="2.5" fill="#e8483f"/></g>`;
const cupcakeTowerArt = `<path d="M20 92 H80 M28 70 H72 M36 48 H64" stroke="#cfd8e3" stroke-width="4"/><path d="M50 30 V92" stroke="#cfd8e3" stroke-width="3"/>
  ${cupcake(32, 76, '#ff8fb1')}${cupcake(56, 76, '#fff1f5')}${cupcake(76, 76, '#bfe8ff')}${cupcake(40, 54, '#c3a6ff')}${cupcake(62, 54, '#ff8fb1')}${cupcake(50, 32, '#fff1f5')}`;

// ---------------------------------------------------------------- map

function mountainWorld() {
  const r = seeded(23);
  let trees = '';
  for (let i = 0; i < 70; i++) {
    const y = 500 + r() * 2600;
    trees += pine(r() * 1900, y, 1.2 + r() * 1.2, pick(['#2f7a4c', '#3f8f5c', '#256a40'], i));
  }
  let flakes = '';
  for (let i = 0; i < 80; i++) flakes += `<circle cx="${r() * 1900}" cy="${r() * 3200}" r="${2 + r() * 4}" fill="#fff" opacity=".8"/>`;
  return `
    <defs><linearGradient id="sl-snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dbe8f7"/></linearGradient></defs>
    <rect width="1900" height="3200" fill="url(#sl-snow)"/>
    <path d="M0 520 L500 120 L950 40 L1400 160 L1900 480 V0 H0 Z" fill="#9fb3c4"/>
    <path d="M760 110 L950 40 L1140 110 L1050 180 L950 140 L850 180 Z" fill="#fff"/>
    <ellipse cx="1300" cy="1150" rx="220" ry="140" fill="#7f9db8" opacity=".55"/>
    <ellipse cx="1300" cy="2400" rx="260" ry="120" fill="#bfe8ff" stroke="#7fb8e0" stroke-width="8"/>
    <path d="M600 1450 L1400 1250" stroke="#2b2d3a" stroke-width="6"/>
    ${trees}${flakes}
    <g transform="translate(900 2850)"><rect x="-90" y="-40" width="180" height="110" fill="#a8743a"/><path d="M-120 -30 L0 -130 L120 -30 Z" fill="#fff" stroke="#c8d6ea" stroke-width="6"/></g>`;
}

function sceneRider(i) {
  return svg(pick([snowboard, VEHICLES.skis, VEHICLES.toboggan, VEHICLES.sled], i), '0 0 100 100');
}

export default {
  id: 'slopes',
  op: 'sub',
  kind: 'racing',
  name: 'Snowy Slopes',
  tagline: 'Snowy Downhill Race',
  themeColor: '#7fb8e0',
  goWord: 'Shred!',
  keepGoing: 'Keep sliding!',
  stops: [
    { name: 'Summit', icon: 'summit' },
    { name: 'Powder Bowl', icon: 'powder-bowl' },
    { name: 'Pine Woods', icon: 'pine-woods' },
    { name: 'Ice Cave', icon: 'ice-cave' },
    { name: 'Chairlift', icon: 'chairlift' },
    { name: 'Snowfall Ridge', icon: 'snowfall-ridge' },
    { name: 'Sled Hill', icon: 'sled-hill' },
    { name: 'Frozen Pond', icon: 'frozen-pond' },
    { name: 'Cozy Cabin', icon: 'cozy-cabin' },
  ],
  phrases: {
    correct: ['Snow-tastic!', 'Cool moves!', 'Ice work!'],
    miss: ['Keep shredding!'],
  },
  burst: { kinds: ['sparkle'], colors: ['#ffffff', '#bfe8ff', '#c3a6ff'] },
  sound: 'swishes',
  mascot: arcticFox,
  parade: (i) => sceneRider(i),

  scene(root, { reducedMotion }) {
    prop(
      root,
      'sl-peaks',
      svg(
        '<path d="M0 300 L160 80 L260 180 L380 40 L520 200 L640 110 L800 300 Z" fill="#dbe8f7"/><path d="M130 120 L160 80 L190 120 L175 130 L160 115 L145 130 Z M350 80 L380 40 L410 80 L395 92 L380 76 L365 92 Z" fill="#fff"/>',
        '0 0 800 300',
        'preserveAspectRatio="none"',
      ),
    );
    prop(root, 'sl-pines', svg(`${pine(40, 120, 1.6)}${pine(140, 120, 1.1)}${pine(560, 120, 1.4)}${pine(700, 120, 1.8)}`, '0 0 760 120'));
    crossers(root, { count: reducedMotion ? 2 : 3, reducedMotion, cls: 'sl-rider', make: sceneRider, top: [62, 80], size: [60, 90], duration: [10, 18] });
    fallers(root, { count: 26, reducedMotion, cls: 'sl-flake', size: [6, 14], duration: [9, 16] });
  },
  guide: { name: 'Flurry', voice: 820 },
  playerIcon: svg(snowboard, '0 0 100 100'),
  counter: { shape: 'snowflake', colors: ['#4cc4ea', '#8f6ae0'] },

  map: {
    size: [1900, 3200],
    style: 'curve',
    trail: 'ski',
    fog: '#c8d6ea',
    stops: [
      [950, 250],
      [1400, 550],
      [600, 850],
      [1300, 1150],
      [600, 1450],
      [1300, 1750],
      [600, 2050],
      [1300, 2400],
      [900, 2850],
    ],
    via: [[[1300, 350]], [[1000, 750]], [[950, 1050]], [[950, 1330]], [[950, 1650]], [[950, 1950]], [[950, 2300]], [[1250, 2700]]],
    labels: ['right', 'left', 'right', 'left', 'right', 'left', 'right', 'left', 'right'],
    quests: [
      {
        stops: [
          [1600, 300],
          [1780, 520],
          [1650, 780],
        ],
      },
      {
        stops: [
          [1650, 1100],
          [1780, 1380],
          [1700, 1650],
        ],
      },
      {
        stops: [
          [250, 2200],
          [200, 2550],
          [400, 2800],
        ],
      },
      {
        stops: [
          [1300, 2950],
          [1650, 2850],
          [1600, 2550],
        ],
      },
    ],
    world: mountainWorld,
  },

  race: {
    vehicle: snowboard,
    vehicles: VEHICLES,
    marker: MARKERS.slalomFlag('#e8483f'),
    road: {
      surface: '#f4f8ff',
      edge: '#9fb3c4',
      line: 'rgba(127,184,224,.6)',
      side: '#dbe8f7',
      lineStyle: 'dots',
      scenery: [pine(50, 96, 1.4), pine(50, 96, 1), '<ellipse cx="50" cy="80" rx="30" ry="14" fill="#fff" stroke="#c8d6ea" stroke-width="3"/>'],
    },
    finish: finishLine('#e8483f'),
    podium: ['#ffd23f', '#cfd8e3', '#e3a06a'],
    engine: 'swish',
  },

  story: {
    backdrops: {
      snowy: { filter: 'brightness(1.05) saturate(.7)', tint: 'rgba(255, 255, 255, .3)' },
      cave: { filter: 'brightness(.65) hue-rotate(10deg)', tint: 'rgba(120, 190, 255, .25)' },
      cozy: { filter: 'saturate(1.2)', tint: 'rgba(255, 180, 90, .2)' },
    },
    props: {
      'snow-globe': snowGlobeArt,
      'snow-angel': snowAngelArt,
      hazel: VEHICLES.skis,
      moe: VEHICLES.toboggan,
      pocket: VEHICLES.sled,
      icicles: iciclesArt,
      chairlift: chairliftArt,
      'skating-ducks': skatingDucksArt,
      cabin: cabinArt,
      cake: cakeArt,
      grandma: grandmaArt,
      // Bonus quest props
      'slalom-flags': slalomFlagsArt,
      'ice-arch': iceArchArt,
      'penguin-podium': penguinPodiumArt,
      'cupcake-tower': cupcakeTowerArt,
    },
    actions: {
      'globe-sparkles': { target: 'snow-globe', anim: 'glow' },
      'icicles-ring': { target: 'icicles', anim: 'shake' },
      'lift-rises': { target: 'chairlift', anim: 'rise' },
      'cake-glows': { target: 'cake', anim: 'glow' },
    },
    beats: {
      'shred-across': { target: 'guide', anim: 'cross', ms: 1800 },
      'slide-down': { target: 'guide', anim: 'sink', ms: 1500 },
    },
  },

  music: {
    root: 67,
    scale: 'major',
    lead: 'chip',
    pad: 'choir',
    bass: 'synth',
    drums: 'sleigh',
    map: { bpm: 120, chords: [1, 6, 4, 5], melody: "1' . 7 . 5 . 3 . | 6 . 5 . 3 . 1 . | 4 . 6 . 1' . 6 . | 5 . 2' . 7 . 5 ." },
    levelBpm: 90,
    files: {},
  },
};
