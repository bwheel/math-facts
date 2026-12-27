// Park Ride: Rocco the raccoon rides a BMX bike around the city park,
// inviting everyone to the summer Park Party. A racing adventure.

import { face, mascot, svg } from '../ui/art.js';
import { MARKERS, finishLine, head, riderArt } from './racing-kit.js';
import { crossers, el, fallers, pick, prop, seeded } from './scene.js';

const INK = '#1d2a4a';

function raccoon() {
  return mascot(`
    <path class="m-tail" d="M84 104 Q112 100 110 70" stroke="#8a8f9e" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M100 92 L110 86 M104 80 L112 76" stroke="#3a3d4e" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="60" cy="98" rx="27" ry="19" fill="#9aa0ae"/>
    <ellipse cx="60" cy="102" rx="15" ry="12" fill="#e8ecf2"/>
    <path d="M30 42 L28 16 L50 32 Z M90 42 L92 16 L70 32 Z" fill="#8a8f9e" stroke="#3a3d4e" stroke-width="2"/>
    <path d="M33 36 L32 24 L43 32 Z M87 36 L88 24 L77 32 Z" fill="#ffc4d0"/>
    <path d="M26 58 Q28 28 60 28 Q92 28 94 58 Q92 86 60 90 Q28 86 26 58 Z" fill="#a8aebb"/>
    <path d="M30 56 Q36 42 50 48 Q56 52 60 52 Q64 52 70 48 Q84 42 90 56 Q82 66 70 62 Q64 60 60 60 Q56 60 50 62 Q38 66 30 56 Z" fill="#3a3d4e"/>
    <ellipse cx="60" cy="76" rx="16" ry="11" fill="#e8ecf2"/>
    <ellipse cx="60" cy="70" rx="5" ry="3.5" fill="#2b2d3a"/>
    <path d="M38 22 Q60 10 82 22 L80 30 Q60 20 40 30 Z" fill="#4cc4ea"/><path d="M60 14 V8" stroke="#3a3d4e" stroke-width="2"/>
    ${face({ lx: 47, rx: 73, ey: 54, er: 7.5, my: 81, s: 0.8, cheeks: '#ff9fb8', cheekY: 72 })}`);
}

const RIDERS = {
  sprocket: head({ y: 32, r: 15, fur: '#b46a3a', muzzle: '#f3dcb8', ears: 'tufts' }),
  coo: head({
    y: 46,
    r: 15,
    fur: '#9aa6c4',
    ears: 'none',
    beak: '#ffb347',
    front: '<path d="M38 58 Q50 66 62 58" stroke="#6cc4a0" stroke-width="5" fill="none"/>',
  }),
  biscuit: head({ y: 42, r: 15, fur: '#e8c48a', muzzle: '#fff1dc', ears: 'floppy', nose: '#3a2416' }),
};

const BIKE = ['#ff8a1f', '#4cc4ea'];
const bmx = riderArt('bmx', BIKE);
const VEHICLES = {
  scooter: riderArt('scooter', ['#5cbf78', '#ffd23f'], RIDERS.sprocket),
  'roller-skates': riderArt('skates', ['#ff8fb1', '#ffd23f'], RIDERS.coo),
  skateboard: riderArt('skateboard', ['#8f6ae0', '#ffb347'], RIDERS.biscuit),
};

// ---------------------------------------------------------------- story props (100×100)

const grass = (y = 86) => `<path d="M0 ${y} Q50 ${y - 6} 100 ${y} V100 H0 Z" fill="#7cc46a"/>`;
const tree = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-20" width="8" height="22" fill="#8a5a34"/><circle cy="-32" r="18" fill="#4caf6a"/><circle cx="-10" cy="-24" r="11" fill="#5cbf78"/></g>`;
const balloonOnString = (x, y, c) =>
  `<path d="M${x} ${y + 12} Q${x - 4} ${y + 24} ${x} ${y + 36}" stroke="${INK}" stroke-width="1.4" fill="none"/><ellipse cx="${x}" cy="${y}" rx="8" ry="11" fill="${c}" stroke="${INK}" stroke-width="1.6"/>`;

const bikePumpArt = `<rect x="44" y="22" width="12" height="60" rx="4" fill="#e8483f" stroke="${INK}" stroke-width="2.5"/>
  <path d="M30 18 H70" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M50 18 V24" stroke="${INK}" stroke-width="3"/>
  <path d="M30 82 H70" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
  <path d="M56 70 Q80 70 82 50" stroke="${INK}" stroke-width="2.5" fill="none"/>
  <rect x="58" y="40" width="34" height="14" rx="5" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M62 47 H88" stroke="#ff8fb1" stroke-width="3"/>`;

const fountainArt = `<ellipse cx="50" cy="84" rx="40" ry="10" fill="#9aa6b2" stroke="${INK}" stroke-width="2.5"/>
  <ellipse cx="50" cy="80" rx="34" ry="7" fill="#7fd8ff"/>
  <rect x="44" y="44" width="12" height="36" fill="#cfd8e3" stroke="${INK}" stroke-width="2"/>
  <ellipse cx="50" cy="44" rx="20" ry="5" fill="#cfd8e3" stroke="${INK}" stroke-width="2"/>
  <path d="M50 40 Q50 14 50 10 M50 20 Q36 22 32 40 M50 20 Q64 22 68 40" stroke="#7fd8ff" stroke-width="4" fill="none" stroke-linecap="round"/>`;

const slideArt = `${grass()}<path d="M16 86 V30 M34 86 V30" stroke="#4cc4ea" stroke-width="5"/>
  <path d="M16 40 H34 M16 54 H34 M16 68 H34" stroke="#4cc4ea" stroke-width="3"/>
  <path d="M14 30 H36 L84 82 H70 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;

const hedgehogFlowersArt = `<g transform="translate(40 70)"><ellipse rx="22" ry="16" fill="#8a5a34"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${-20 + i * 5} -10 L${-18 + i * 5} -24 L${-14 + i * 5} -10 Z" fill="#6b4428"/>`).join('')}
  <ellipse cx="18" cy="4" rx="10" ry="8" fill="#e8c48a"/><circle cx="20" cy="0" r="2" fill="${INK}"/><circle cx="27" cy="5" r="2" fill="${INK}"/></g>
  ${[60, 72, 84].map((x, i) => `<path d="M${x} 74 V40" stroke="#3f8f3c" stroke-width="3"/><circle cx="${x}" cy="${36 - i * 2}" r="7" fill="${pick(['#ff6b6b', '#ff8fb1', '#ffd23f'], i)}"/><circle cx="${x}" cy="${36 - i * 2}" r="2.5" fill="#fff6c9"/>`).join('')}`;

const iceCreamCartArt = `<rect x="14" y="44" width="62" height="34" rx="6" fill="#fff1f5" stroke="${INK}" stroke-width="2.5"/>
  <path d="M14 56 H76" stroke="#ff8fb1" stroke-width="5"/>
  <path d="M10 44 Q44 14 80 44 Z" fill="#ff8fb1" stroke="${INK}" stroke-width="2.5"/><path d="M44 22 V14" stroke="${INK}" stroke-width="2"/>
  <circle cx="26" cy="84" r="9" fill="${INK}"/><circle cx="64" cy="84" r="9" fill="${INK}"/>
  <path d="M76 52 H92" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <path d="M40 70 L46 84 L52 70 Z" fill="#e0b07a"/><circle cx="46" cy="66" r="6" fill="#ffd6e6"/>`;

const skateRampsArt = `${grass(92)}<path d="M2 92 Q30 92 36 50 H46 V92 Z" fill="#9aa6b2" stroke="${INK}" stroke-width="2.5"/>
  <path d="M98 92 Q70 92 64 50 H54 V92 Z" fill="#9aa6b2" stroke="${INK}" stroke-width="2.5"/>
  <path d="M36 50 H46 M54 50 H64" stroke="#ffd23f" stroke-width="4"/>`;

const bandstandArt = `${grass()}<rect x="14" y="70" width="72" height="14" fill="#f3e3bd" stroke="${INK}" stroke-width="2.5"/>
  <path d="M20 70 V44 M40 70 V44 M60 70 V44 M80 70 V44" stroke="#fff" stroke-width="4"/>
  <path d="M8 46 L50 18 L92 46 Z" fill="#e8483f" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  ${balloonOnString(10, 20, '#ffd23f')}${balloonOnString(90, 24, '#4cc4ea')}`;

const bellArt = (x, y, s, c) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 8 Q-14 -14 0 -14 Q14 -14 14 8 Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="-16" y="6" width="32" height="5" rx="2" fill="${c}" stroke="${INK}" stroke-width="2"/><circle cy="14" r="4" fill="${INK}"/></g>`;
const bellsArt = `${bellArt(30, 44, 1.2, '#ffd23f')}${bellArt(68, 36, 1, '#cfd8e3')}${bellArt(56, 76, 0.9, '#ffb347')}
  <path d="M10 30 q-6 -8 0 -16 M90 56 q6 -8 0 -16" stroke="#ffd23f" stroke-width="3" fill="none"/>`;

const leafPileArt = (() => {
  let l = '';
  const r = seeded(6);
  for (let i = 0; i < 22; i++) {
    const x = 14 + r() * 72;
    const y = 50 + r() * 40 - (Math.abs(50 - x) < 20 ? 14 : 0);
    l += `<path d="M${x} ${y} q8 -8 12 0 q-6 8 -12 0 Z" fill="${pick(['#ff8a1f', '#e8483f', '#ffd23f', '#c97b3a'], i)}" transform="rotate(${r() * 360} ${x + 6} ${y})"/>`;
  }
  return `<ellipse cx="50" cy="88" rx="42" ry="8" fill="#c97b3a" opacity=".4"/>${l}`;
})();

const giantConeArt = `<path d="M34 48 L50 96 L66 48 Z" fill="#e0b07a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M38 56 L62 52 M42 68 L58 64 M46 80 L54 78" stroke="#b8864a" stroke-width="2"/>
  <circle cx="50" cy="40" r="16" fill="#ffd6e6" stroke="${INK}" stroke-width="2.5"/><circle cx="40" cy="28" r="12" fill="#8a5a34" stroke="${INK}" stroke-width="2.5"/><circle cx="60" cy="26" r="12" fill="#fff6c9" stroke="${INK}" stroke-width="2.5"/>
  <circle cx="50" cy="12" r="5" fill="#e8483f" stroke="${INK}" stroke-width="2"/>`;

const balloonArchArt = (() => {
  let b = '';
  for (let i = 0; i < 11; i++) {
    const a = Math.PI - (i / 10) * Math.PI;
    b += `<circle cx="${50 + Math.cos(a) * 40}" cy="${88 - Math.sin(a) * 66}" r="9" fill="${pick(['#ff6b6b', '#ffd23f', '#4cc4ea', '#8be9c7', '#c3a6ff', '#ff8fb1'], i)}" stroke="${INK}" stroke-width="1.6"/>`;
  }
  return b;
})();

const invitationsArt = `<rect x="18" y="30" width="54" height="38" rx="4" fill="#fff" stroke="${INK}" stroke-width="2.5" transform="rotate(-8 45 49)"/>
  <rect x="30" y="38" width="54" height="38" rx="4" fill="#fff6c9" stroke="${INK}" stroke-width="2.5"/>
  <path d="M30 38 L57 60 L84 38" stroke="${INK}" stroke-width="2.5" fill="none"/>
  <path d="M57 52 c-4 -6 -12 -2 -8 4 l8 8 l8 -8 c4 -6 -4 -10 -8 -4 Z" fill="#ff6b6b"/>`;

// ---------------------------------------------------------------- map

function parkWorld() {
  const r = seeded(53);
  let trees = '';
  for (let i = 0; i < 70; i++) trees += tree(r() * 3200, 100 + r() * 2800, 2 + r() * 1.5);
  let flowers = '';
  for (let i = 0; i < 60; i++)
    flowers += `<circle cx="${r() * 3200}" cy="${r() * 2900}" r="${6 + r() * 6}" fill="${pick(['#ff8fb1', '#ffd23f', '#fff', '#c3a6ff'], i)}" opacity=".85"/>`;
  return `
    <rect width="3200" height="2900" fill="#9fd67a"/>
    <rect x="0" y="0" width="3200" height="120" fill="#cfd8e3"/><rect x="0" y="2780" width="3200" height="120" fill="#cfd8e3"/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${60 + i * 270}" y="10" width="180" height="90" fill="${pick(['#f3c09a', '#e8a07a', '#c8d6ea'], i)}"/>`).join('')}
    <ellipse cx="1400" cy="1200" rx="380" ry="260" fill="#7fd8ff" stroke="#4cc4ea" stroke-width="14" opacity=".35"/>
    <ellipse cx="2300" cy="900" rx="260" ry="160" fill="#7fd8ff" stroke="#4cc4ea" stroke-width="12"/>
    <path d="M1850 560 Q2000 500 2150 560" stroke="#9aa6b2" stroke-width="40" fill="none"/>
    ${flowers}${trees}`;
}

function sceneRider(i) {
  return svg(pick([bmx, VEHICLES.scooter, VEHICLES['roller-skates'], VEHICLES.skateboard], i), '0 0 100 100');
}

export default {
  id: 'park',
  op: 'add',
  kind: 'racing',
  name: 'Park Ride',
  tagline: 'City Park Bike Race',
  themeColor: '#4caf6a',
  goWord: 'Pedal!',
  keepGoing: 'Keep pedaling!',
  stops: [
    { name: 'Bike Shop', icon: 'bike-shop' },
    { name: 'Fountain Plaza', icon: 'fountain-plaza' },
    { name: 'Acorn Grove', icon: 'acorn-grove' },
    { name: 'Playground', icon: 'playground' },
    { name: 'Stone Bridge', icon: 'stone-bridge' },
    { name: 'Flower Garden', icon: 'flower-garden' },
    { name: 'Ice Cream Cart', icon: 'ice-cream-cart' },
    { name: 'Skate Ramps', icon: 'skate-ramps' },
    { name: 'Bandstand', icon: 'bandstand' },
  ],
  phrases: {
    correct: ['Wheelie good!', 'Ring ring!', 'Pedal power!'],
    miss: ['Keep rolling!'],
  },
  burst: { kinds: ['leaf', 'sparkle'], colors: ['#ff8a1f', '#ffd23f', '#5cbf78'] },
  sound: 'rings',
  mascot: raccoon,
  parade: (i) => sceneRider(i),

  scene(root, { reducedMotion }) {
    prop(root, 'pk-trees', svg(`${tree(60, 200, 3)}${tree(220, 200, 2.2)}${tree(620, 200, 2.6)}${tree(760, 200, 3.2)}`, '0 0 800 200'));
    root.append(el('pk-path'));
    crossers(root, { count: reducedMotion ? 2 : 4, reducedMotion, cls: 'pk-rider', make: sceneRider, top: [66, 84], size: [60, 90], duration: [10, 18] });
    fallers(root, {
      count: 12,
      reducedMotion,
      cls: 'pk-leaf',
      make: (i) => svg(`<path d="M2 22C2 9 10 2 22 2c0 12-7 20-20 20z" fill="${pick(['#ff8a1f', '#ffd23f', '#e8483f'], i)}"/>`),
      size: [12, 22],
    });
  },
  guide: { name: 'Rocco', voice: 680 },
  playerIcon: svg(bmx, '0 0 100 100'),
  counter: { shape: 'ball', colors: ['#ff8a1f', '#4cc4ea'] },

  map: {
    size: [3200, 2900],
    style: 'curve',
    trail: 'dots',
    fog: '#5f8f5a',
    stops: [
      [500, 2350],
      [1450, 2450],
      [2400, 2150],
      [2550, 1250],
      [2000, 550],
      [1000, 500],
      [500, 1300],
      [1850, 1650],
      [1400, 1250],
    ],
    via: [[[950, 2500]], [[1950, 2420]], [[2600, 1700]], [[2400, 800]], [[1500, 380]], [[600, 850]], [[1100, 1850]], [[1750, 1350]]],
    labels: ['right', 'right', 'left', 'left', 'left', 'right', 'right', 'right', 'left'],
    quests: [
      {
        stops: [
          [1750, 2720],
          [2100, 2780],
          [2450, 2650],
        ],
      },
      {
        stops: [
          [2950, 950],
          [3000, 1350],
          [2950, 1750],
        ],
      },
      {
        stops: [
          [200, 1050],
          [180, 700],
          [350, 350],
        ],
      },
      {
        stops: [
          [1000, 1250],
          [1000, 900],
          [1450, 850],
        ],
      },
    ],
    world: parkWorld,
  },

  race: {
    vehicle: bmx,
    vehicles: VEHICLES,
    marker: MARKERS.parkSign('#4caf6a'),
    road: {
      surface: '#d9c7a0',
      edge: '#9aa6b2',
      line: 'rgba(255,255,255,.7)',
      side: '#7cc46a',
      scenery: [tree(50, 96, 1.6), tree(50, 96, 1.2), '<circle cx="40" cy="70" r="8" fill="#ff8fb1"/><circle cx="60" cy="76" r="8" fill="#ffd23f"/>'],
    },
    finish: finishLine('#4caf6a'),
    podium: ['#ffd23f', '#cfd8e3', '#e3a06a'],
    engine: 'clicks',
  },

  story: {
    backdrops: {
      morning: { filter: 'brightness(1.05) saturate(1.1)', tint: 'rgba(255, 230, 160, .15)' },
      shady: { filter: 'brightness(.8) saturate(1.1)' },
      party: { filter: 'saturate(1.35)', tint: 'rgba(255, 140, 200, .15)' },
    },
    props: {
      invitations: invitationsArt,
      'bike-pump': bikePumpArt,
      fountain: fountainArt,
      sprocket: VEHICLES.scooter,
      coo: VEHICLES['roller-skates'],
      biscuit: VEHICLES.skateboard,
      slide: slideArt,
      'hedgehog-flowers': hedgehogFlowersArt,
      'ice-cream-cart': iceCreamCartArt,
      'skate-ramps': skateRampsArt,
      bandstand: bandstandArt,
      // Bonus quest props
      bells: bellsArt,
      'leaf-pile': leafPileArt,
      'giant-cone': giantConeArt,
      'balloon-arch': balloonArchArt,
    },
    actions: {
      'letters-pop': { target: 'invitations', anim: 'bounce' },
      'fountain-sprays': { target: 'fountain', anim: 'glow' },
      'cart-rolls': { target: 'ice-cream-cart', anim: 'bounce' },
      'band-plays': { target: 'bandstand', anim: 'bounce' },
    },
    beats: {
      'ride-across': { target: 'guide', anim: 'cross', ms: 1800 },
      wheelie: { target: 'guide', anim: 'wobble', ms: 1300 },
    },
  },

  music: {
    root: 55,
    scale: 'dorian',
    lead: 'horns',
    pad: 'synth',
    bass: 'funk',
    drums: 'funk',
    map: { bpm: 108, chords: [1, 4, 1, 5], melody: "1 . 3 . 4 5 . 3 | 4 . 1' . 7 6 5 . | 1 . 3 4 5 . 7 . | 6 5 4 3 2 . 1 ." },
    levelBpm: 88,
    files: {},
  },
};
