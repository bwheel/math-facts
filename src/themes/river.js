// River Run: Splash the otter carries the Sun Lantern down the river in a
// little speedboat, to the Lantern Festival at the bay. A racing adventure.

import { face, mascot, svg } from '../ui/art.js';
import { MARKERS, finishLine, head, riderArt } from './racing-kit.js';
import { crossers, el, pick, risers, seeded, swayers } from './scene.js';

const INK = '#1d2a4a';

function otter() {
  return mascot(`
    <path class="m-tail" d="M84 100 Q108 96 112 78" stroke="#8a5a34" stroke-width="12" fill="none" stroke-linecap="round"/>
    <ellipse cx="60" cy="98" rx="28" ry="20" fill="#9a6a40"/>
    <ellipse cx="60" cy="102" rx="17" ry="13" fill="#f1dcc0"/>
    <circle cx="34" cy="36" r="8" fill="#8a5a34"/><circle cx="86" cy="36" r="8" fill="#8a5a34"/>
    <circle cx="34" cy="36" r="4" fill="#d9a87a"/><circle cx="86" cy="36" r="4" fill="#d9a87a"/>
    <ellipse cx="60" cy="58" rx="32" ry="30" fill="#a57444"/>
    <ellipse cx="60" cy="72" rx="20" ry="13" fill="#f1dcc0"/>
    <ellipse cx="60" cy="66" rx="6" ry="4.5" fill="#3a2416"/>
    <path d="M42 72 H28 M42 76 L30 80 M78 72 H92 M78 76 L90 80" stroke="#6b4428" stroke-width="1.6"/>
    ${face({ lx: 47, rx: 73, ey: 52, er: 8, my: 79, cheeks: '#ff9f8a' })}
    <path d="M30 30 Q60 18 90 30" stroke="#ffd23f" stroke-width="5" fill="none" stroke-linecap="round"/>`);
}

const RIDERS = {
  dot: head({
    y: 36,
    r: 15,
    fur: '#fff6d8',
    ears: 'none',
    bill: '#ffb347',
    front: '<path d="M44 20 Q50 12 56 20" stroke="#fff6d8" stroke-width="4" fill="none"/>',
  }),
  fern: head({ y: 40, r: 15, fur: '#6cc46a', ears: 'none', eyesUp: true, nose: '#2f7a4c' }),
  bramble: head({ y: 34, r: 15, fur: '#8a5a34', muzzle: '#c89a6a', ears: 'round', earIn: '#c89a6a', teeth: true }),
};

const BOAT = ['#ff6b4a', '#ffffff'];
const speedboat = riderArt('speedboat', BOAT);
const VEHICLES = {
  'paddle-boat': riderArt('paddleBoat', ['#ffd23f', '#e8483f'], RIDERS.dot),
  'lily-raft': riderArt('lilyRaft', ['#5cbf78', '#ff8fb1'], RIDERS.fern),
  'log-canoe': riderArt('logCanoe', ['#a8743a', '#e0b07a'], RIDERS.bramble),
};

// ---------------------------------------------------------------- story props (100×100)

const waves = (y, c = '#bfe8ff') => `<path d="M0 ${y} Q12 ${y - 6} 25 ${y} T50 ${y} T75 ${y} T100 ${y} V100 H0 Z" fill="${c}"/>`;

const lantern = (x, y, s = 1, glow = true) => `<g transform="translate(${x} ${y}) scale(${s})">
  ${glow ? '<circle r="22" fill="#fff3a0" opacity=".35"/>' : ''}
  <path d="M0 -20 V-14" stroke="${INK}" stroke-width="2"/>
  <path d="M-12 -14 H12 Q16 0 12 14 H-12 Q-16 0 -12 -14 Z" fill="#ffb347" stroke="${INK}" stroke-width="2"/>
  <path d="M-12 -4 H12 M-12 6 H12" stroke="#e8483f" stroke-width="2"/>
  <circle r="5" fill="#fff6c9"/></g>`;

const sunLanternArt = `<circle cx="50" cy="50" r="40" fill="#fff3a0" opacity=".3"/>${lantern(50, 52, 1.6)}`;

const lanternDockArt = `${waves(80)}
  <rect x="6" y="62" width="88" height="10" fill="#a8743a" stroke="${INK}" stroke-width="2.5"/>
  <path d="M16 72 V96 M84 72 V96" stroke="#7a4f24" stroke-width="6"/>
  ${lantern(50, 40, 1.2)}`;

const rapidsArt = `<rect y="30" width="100" height="70" fill="#4cc4ea"/>
  <path d="M0 50 Q20 40 30 52 T60 50 T100 48 M0 70 Q15 60 30 70 T60 68 T100 70" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
  <ellipse cx="30" cy="84" rx="20" ry="8" fill="#a8743a" stroke="${INK}" stroke-width="2"/><ellipse cx="70" cy="40" rx="16" ry="7" fill="#a8743a" stroke="${INK}" stroke-width="2"/>
  <circle cx="50" cy="30" r="4" fill="#fff"/><circle cx="58" cy="24" r="3" fill="#fff"/><circle cx="20" cy="40" r="3" fill="#fff"/>`;

const damGateArt = `${waves(84, '#4cc4ea')}
  <path d="M4 84 L14 30 H86 L96 84 Z" fill="#a8743a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M14 44 H86 M10 58 H90 M8 72 H92" stroke="#7a4f24" stroke-width="3"/>
  <rect x="38" y="48" width="24" height="36" fill="#4cc4ea" stroke="${INK}" stroke-width="2.5"/>
  <path d="M42 60 Q50 54 58 60 M42 72 Q50 66 58 72" stroke="#fff" stroke-width="2.5" fill="none"/>`;

const firefliesArt = (() => {
  let f = '';
  const r = seeded(12);
  for (let i = 0; i < 9; i++) {
    const x = 10 + r() * 80;
    const y = 10 + r() * 70;
    f += `<circle cx="${x}" cy="${y}" r="9" fill="#fff59d" opacity=".35"/><circle cx="${x}" cy="${y}" r="3.5" fill="#fff59d"/>`;
  }
  return `<rect width="100" height="100" rx="14" fill="#9fb3c4" opacity=".35"/>${f}`;
})();

const fallsRainbowArt = `
  <path d="M10 70 Q50 10 90 70" stroke="#ff6b6b" stroke-width="5" fill="none"/>
  <path d="M16 70 Q50 20 84 70" stroke="#ffd23f" stroke-width="5" fill="none"/>
  <path d="M22 70 Q50 30 78 70" stroke="#5cbf78" stroke-width="5" fill="none"/>
  <path d="M28 70 Q50 40 72 70" stroke="#4cc4ea" stroke-width="5" fill="none"/>
  <rect x="30" y="20" width="40" height="80" fill="#8fd8f5" opacity=".85"/>
  <path d="M38 22 V96 M50 22 V96 M62 22 V96" stroke="#fff" stroke-width="3" opacity=".8"/>
  <ellipse cx="50" cy="94" rx="34" ry="7" fill="#fff"/>`;

const waterWheelArt = (() => {
  let spokes = '';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    spokes += `<path d="M50 56 L${50 + Math.cos(a) * 32} ${56 + Math.sin(a) * 32}" stroke="#7a4f24" stroke-width="4"/><rect x="${50 + Math.cos(a) * 32 - 6}" y="${56 + Math.sin(a) * 32 - 4}" width="12" height="8" fill="#a8743a" stroke="${INK}" stroke-width="1.6" transform="rotate(${(a * 180) / Math.PI} ${50 + Math.cos(a) * 32} ${56 + Math.sin(a) * 32})"/>`;
  }
  return `<g class="spin-wheel">${spokes}<circle cx="50" cy="56" r="32" fill="none" stroke="#7a4f24" stroke-width="5"/></g><circle cx="50" cy="56" r="7" fill="${INK}"/>${waves(88, '#4cc4ea')}`;
})();

const bayLanternsArt = `<rect width="100" height="100" rx="14" fill="#1f3a6a"/>${waves(70, '#2f5f9e')}
  ${lantern(20, 62, 0.7)}${lantern(46, 52, 0.8)}${lantern(74, 64, 0.7)}${lantern(30, 30, 0.5)}${lantern(66, 26, 0.55)}`;

const leapingFishArt = (() => {
  const fish = (x, y, rot, c) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="14" ry="7" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M-12 0 L-22 -7 V7 Z" fill="${c}" stroke="${INK}" stroke-width="2"/><circle cx="7" cy="-2" r="2" fill="${INK}"/></g>`;
  return `${waves(78, '#4cc4ea')}${fish(30, 50, -30, '#cfd8e3')}${fish(64, 34, -20, '#bfe8ff')}${fish(50, 70, 20, '#cfd8e3')}
    <path d="M18 70 Q24 60 30 66 M70 60 Q76 52 80 58" stroke="#fff" stroke-width="3" fill="none"/>`;
})();

const froggy = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="12" ry="9" fill="#6cc46a" stroke="${INK}" stroke-width="2"/>
  <circle cx="-6" cy="-8" r="4.5" fill="#6cc46a" stroke="${INK}" stroke-width="2"/><circle cx="6" cy="-8" r="4.5" fill="#6cc46a" stroke="${INK}" stroke-width="2"/>
  <circle cx="-6" cy="-8" r="2" fill="${INK}"/><circle cx="6" cy="-8" r="2" fill="${INK}"/><path d="M-5 2 Q0 6 5 2" stroke="${INK}" stroke-width="1.6" fill="none"/></g>`;
const frogPolesArt = `${waves(86, '#4cc4ea')}
  <path d="M20 90 V24 M50 90 V16 M80 90 V24" stroke="#a8743a" stroke-width="5"/>
  <path d="M20 24 L36 30 L20 36 Z M50 16 L66 22 L50 28 Z M80 24 L96 30 L80 36 Z" fill="#ff8fb1" stroke="${INK}" stroke-width="2"/>
  ${froggy(20, 60, 0.8)}${froggy(80, 60, 0.8)}`;

const splashRingArt = `<ellipse cx="50" cy="70" rx="44" ry="18" fill="#4cc4ea"/>
  <ellipse cx="50" cy="70" rx="32" ry="12" fill="none" stroke="#fff" stroke-width="5"/>
  <ellipse cx="50" cy="70" rx="16" ry="6" fill="none" stroke="#fff" stroke-width="4"/>
  <path d="M30 56 Q26 36 34 30 M50 52 Q50 24 56 18 M70 56 Q76 36 70 28" stroke="#bfe8ff" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="34" cy="26" r="4" fill="#bfe8ff"/><circle cx="57" cy="14" r="4" fill="#bfe8ff"/><circle cx="69" cy="24" r="4" fill="#bfe8ff"/>`;

const lanternBoat = (x, y, s, c) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20 0 H20 L14 10 H-14 Z" fill="${c}" stroke="${INK}" stroke-width="2"/>${lantern(0, -14, 0.6)}</g>`;
const lanternBoatsArt = `${waves(76, '#2f5f9e')}${lanternBoat(24, 72, 1, '#ff8fb1')}${lanternBoat(56, 64, 1.1, '#ffd23f')}${lanternBoat(84, 76, 0.9, '#8be9c7')}`;

// ---------------------------------------------------------------- map

function riverWorld() {
  const r = seeded(17);
  let trees = '';
  for (let i = 0; i < 46; i++) {
    const x = r() * 2200;
    const y = r() * 2600;
    trees += `<circle cx="${x}" cy="${y}" r="${26 + r() * 26}" fill="${pick(['#4caf6a', '#3f9a5c', '#5cbf78'], i)}" opacity=".85"/>`;
  }
  let reeds = '';
  for (let i = 0; i < 40; i++) {
    const x = r() * 2200;
    const y = r() * 2600;
    reeds += `<path d="M${x} ${y} v-30 M${x + 6} ${y} v-24 M${x - 6} ${y} v-22" stroke="#6b9a3a" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
  }
  const river =
    'M250 120 C420 260 720 300 760 420 S320 700 460 800 S880 900 920 1010 S1300 780 1360 900 S1560 1250 1500 1360 S1000 1500 1060 1660 S1400 1900 1460 2010 S1800 2250 1920 2320 L2200 2400';
  return `
    <rect width="2200" height="2600" fill="#9fd67a"/>
    <path d="M0 0 H900 Q600 160 300 120 Q120 100 0 200 Z" fill="#7cb85a"/>
    ${trees}
    <path d="${river}" stroke="#4cc4ea" stroke-width="150" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${river}" stroke="#7fd8ff" stroke-width="70" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>
    <ellipse cx="1150" cy="900" rx="90" ry="40" fill="#9fd67a"/><ellipse cx="1280" cy="1780" rx="80" ry="36" fill="#9fd67a"/>
    <path d="M1700 2600 Q1800 2200 2200 2150 V2600 Z" fill="#3a9ad9"/>
    <path d="M1800 2500 q20 -10 40 0 M1950 2400 q20 -10 40 0 M2050 2520 q20 -10 40 0" stroke="#bfe8ff" stroke-width="6" fill="none"/>
    ${reeds}`;
}

function sceneBoat(i) {
  return svg(pick([speedboat, VEHICLES['paddle-boat'], VEHICLES['lily-raft'], VEHICLES['log-canoe']], i), '0 0 100 100');
}

export default {
  id: 'river',
  op: 'sub',
  kind: 'racing',
  name: 'River Run',
  tagline: 'River Boat Race',
  themeColor: '#2f8fd0',
  goWord: 'Splash!',
  keepGoing: 'Keep paddling!',
  stops: [
    { name: 'Otter Dock', icon: 'otter-dock' },
    { name: 'Log Rapids', icon: 'log-rapids' },
    { name: 'Duck Pond', icon: 'duck-pond' },
    { name: 'Lily Lagoon', icon: 'lily-lagoon' },
    { name: 'Beaver Dam', icon: 'beaver-dam' },
    { name: 'Misty Marsh', icon: 'misty-marsh' },
    { name: 'Big Falls', icon: 'big-falls' },
    { name: 'Old Mill', icon: 'old-mill' },
    { name: 'Lantern Bay', icon: 'lantern-bay' },
  ],
  phrases: {
    correct: ['Splashing!', 'Water-ific!', 'Full steam!'],
    miss: ['Keep floating!'],
  },
  burst: { kinds: ['bubble'], colors: ['#ffffff'] },
  sound: 'splashes',
  mascot: otter,
  parade: (i) => sceneBoat(i),

  scene(root, { reducedMotion }) {
    root.append(el('rv-water'));
    swayers(root, {
      count: 10,
      cls: 'rv-reed',
      height: [70, 150],
      width: 30,
      make: (_, h) =>
        `<svg viewBox="0 0 30 ${h}" aria-hidden="true" preserveAspectRatio="xMidYMax meet"><path d="M15 ${h} V10" stroke="#5b8f2a" stroke-width="5" stroke-linecap="round"/><ellipse cx="15" cy="14" rx="6" ry="14" fill="#8a5a34"/></svg>`,
    });
    crossers(root, { count: reducedMotion ? 2 : 4, reducedMotion, cls: 'rv-boat', make: sceneBoat, top: [56, 74], size: [60, 90], duration: [12, 20] });
    risers(root, { count: 10, reducedMotion, cls: 'uw-bubble', size: [6, 14] });
  },
  guide: { name: 'Splash', voice: 700 },
  playerIcon: svg(speedboat, '0 0 100 100'),
  counter: { shape: 'drop', colors: ['#2f8fd0', '#ff8a5a'] },

  map: {
    size: [2200, 2600],
    style: 'curve',
    trail: 'river',
    fog: '#5f8f6a',
    stops: [
      [300, 250],
      [750, 420],
      [450, 780],
      [900, 1000],
      [1350, 900],
      [1500, 1350],
      [1050, 1650],
      [1450, 2000],
      [1900, 2300],
    ],
    via: [[[560, 280]], [[600, 620]], [[640, 950]], [[1150, 1000]], [[1480, 1100]], [[1250, 1500]], [[1250, 1900]], [[1700, 2200]]],
    labels: ['right', 'right', 'left', 'left', 'right', 'right', 'left', 'left', 'left'],
    quests: [
      {
        stops: [
          [1150, 300],
          [1550, 380],
          [1900, 250],
        ],
      },
      {
        stops: [
          [550, 1250],
          [300, 1500],
          [250, 1800],
        ],
      },
      {
        stops: [
          [750, 2000],
          [550, 2300],
          [950, 2400],
        ],
      },
      {
        stops: [
          [2050, 1950],
          [1950, 1620],
          [2050, 1300],
        ],
      },
    ],
    world: riverWorld,
  },

  race: {
    vehicle: speedboat,
    vehicles: VEHICLES,
    marker: MARKERS.buoy('#ff6b4a'),
    road: {
      surface: '#3a9ad9',
      edge: '#7a5a32',
      line: 'rgba(255,255,255,.55)',
      side: '#7cb85a',
      lineStyle: 'wave',
      scenery: [
        '<path d="M50 96 V30" stroke="#5b8f2a" stroke-width="6"/><ellipse cx="50" cy="30" rx="8" ry="18" fill="#8a5a34"/>',
        '<circle cx="50" cy="60" r="30" fill="#4caf6a"/><circle cx="36" cy="48" r="16" fill="#5cbf78"/>',
        '<ellipse cx="50" cy="70" rx="26" ry="16" fill="#9aa6b2"/>',
      ],
    },
    finish: finishLine('#a8743a'),
    podium: ['#ffd23f', '#cfd8e3', '#e3a06a'],
    engine: 'putter',
  },

  story: {
    backdrops: {
      misty: { filter: 'brightness(.9) saturate(.6) blur(1px)', tint: 'rgba(220, 230, 240, .35)' },
      evening: { filter: 'brightness(.6) saturate(.9) hue-rotate(20deg)', tint: 'rgba(60, 40, 120, .2)' },
      festival: { filter: 'brightness(.75) saturate(1.3)', tint: 'rgba(255, 200, 80, .2)' },
    },
    props: {
      'sun-lantern': sunLanternArt,
      'lantern-dock': lanternDockArt,
      rapids: rapidsArt,
      dot: VEHICLES['paddle-boat'],
      fern: VEHICLES['lily-raft'],
      bramble: VEHICLES['log-canoe'],
      'dam-gate': damGateArt,
      fireflies: firefliesArt,
      'falls-rainbow': fallsRainbowArt,
      'water-wheel': waterWheelArt,
      'bay-lanterns': bayLanternsArt,
      // Bonus quest props
      'leaping-fish': leapingFishArt,
      'frog-poles': frogPolesArt,
      'splash-ring': splashRingArt,
      'lantern-boats': lanternBoatsArt,
    },
    actions: {
      'lantern-glows': { target: 'sun-lantern', anim: 'glow' },
      'gate-opens': { target: 'dam-gate', anim: 'grow' },
      'flies-glow': { target: 'fireflies', anim: 'glow' },
      'wheel-turns': { target: 'water-wheel', anim: 'spin' },
    },
    beats: {
      'zoom-across': { target: 'guide', anim: 'cross', ms: 1800 },
      bob: { target: 'guide', anim: 'float', ms: 1400 },
    },
  },

  music: {
    root: 63,
    scale: 'major',
    lead: 'steel',
    pad: 'glass',
    bass: 'round',
    drums: 'island',
    map: { bpm: 112, chords: [1, 5, 6, 4], melody: "5 . 3 5 1' . 6 5 | 3 . 5 . 2 . . . | 6 . 1' 6 5 3 1 . | 4 . 3 . 2 . 1 ." },
    levelBpm: 88,
    files: {},
  },
};
