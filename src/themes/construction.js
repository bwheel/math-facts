// Construction Site: a dump truck building its way up to the crane top.

import { face, mascot, svg } from '../ui/art.js';
import { crossers, pick, place, prop, seeded } from './scene.js';

const TRUCK_COLORS = [
  ['#ffc533', '#ff8c1a'],
  ['#ff6b4a', '#ffc533'],
  ['#4dabf7', '#ffc533'],
  ['#69db7c', '#ff8c1a'],
];

/** A dump truck driving right. */
function truckSVG([cab, bed]) {
  return svg(
    `<path d="M2 10 H34 L30 26 H6 Z" fill="${bed}"/>
     <path d="M10 14 H28" stroke="#1d2a4a" stroke-width="2" opacity=".25"/>
     <path d="M36 12 H48 Q54 12 56 20 L58 26 H36 Z" fill="${cab}"/>
     <path d="M41 15 H48 Q51 15 52 20 H41 Z" fill="#bfe8ff"/>
     <rect x="2" y="25" width="56" height="5" rx="2" fill="#5b6b7c"/>
     <g class="wheel"><circle cx="14" cy="32" r="6" fill="#2b2f3a"/><circle cx="14" cy="32" r="2.4" fill="#c9d4e0"/></g>
     <g class="wheel"><circle cx="46" cy="32" r="6" fill="#2b2f3a"/><circle cx="46" cy="32" r="2.4" fill="#c9d4e0"/></g>`,
    '0 0 60 40',
  );
}

function cloudSVG() {
  return svg(`<path d="M18 40 Q4 40 6 30 Q8 20 20 22 Q22 8 38 8 Q52 8 56 20 Q70 16 76 28 Q84 32 80 40 Z" fill="#fff" opacity=".9"/>`, '0 0 86 46');
}

const crane = svg(
  `<g stroke="#e8a317" stroke-width="5" fill="none">
     <path d="M40 400 V40 M64 400 V40"/>
     <path d="M40 360 L64 320 L40 280 L64 240 L40 200 L64 160 L40 120 L64 80 L40 40"/>
   </g>
   <rect x="20" y="28" width="300" height="16" fill="#ffc533"/>
   <path d="M30 44 L60 28 L90 44 L120 28 L150 44 L180 28 L210 44 L240 28 L270 44 L300 28" stroke="#e8a317" stroke-width="3" fill="none"/>
   <rect x="0" y="20" width="44" height="34" rx="4" fill="#5b6b7c"/>
   <rect x="66" y="44" width="34" height="30" rx="4" fill="#ffc533" stroke="#e8a317" stroke-width="3"/>
   <rect x="72" y="50" width="22" height="14" rx="2" fill="#bfe8ff"/>
   <g class="cr-hook">
     <path d="M260 44 V170" stroke="#2b2f3a" stroke-width="3"/>
     <path d="M252 170 H268 V180 Q268 196 256 192" stroke="#2b2f3a" stroke-width="5" fill="none" stroke-linecap="round"/>
     <rect x="226" y="196" width="68" height="16" rx="3" fill="#ff6b4a"/>
     <path d="M236 196 V212 M252 196 V212 M268 196 V212 M284 196 V212" stroke="#c7442a" stroke-width="2"/>
   </g>`,
  '0 0 340 400',
  'preserveAspectRatio="xMinYMax meet"',
);

const girders = svg(
  `<g fill="none" stroke="#ff6b4a" stroke-width="6">
     <path d="M10 220 V40 H190 V220 M10 100 H190 M10 160 H190 M70 40 V220 M130 40 V220"/>
   </g>
   <g fill="none" stroke="#c7442a" stroke-width="3">
     <path d="M10 40 L70 100 M70 40 L10 100 M130 100 L190 160 M190 100 L130 160 M70 160 L130 220 M130 160 L70 220"/>
   </g>`,
  '0 0 200 230',
  'preserveAspectRatio="xMaxYMax meet"',
);

const cones = svg(
  `${[20, 70, 120]
    .map(
      (x) => `<path d="M${x} 60 L${x + 12} 10 H${x + 18} L${x + 30} 60 Z" fill="#ff8c1a"/>
              <path d="M${x + 7} 32 H${x + 23} L${x + 25} 42 H${x + 5} Z" fill="#fff"/>
              <rect x="${x - 4}" y="58" width="38" height="6" rx="2" fill="#e0701a"/>`,
    )
    .join('')}`,
  '0 0 170 66',
);

function dumpTruck() {
  return mascot(`
    <path d="M6 34 L58 28 L62 80 H14 Z" fill="#ff8c1a" stroke="#d96b0b" stroke-width="3" stroke-linejoin="round"/>
    <path d="M14 46 L58 42 M16 60 L60 57" stroke="#d96b0b" stroke-width="3" opacity=".6"/>
    <rect x="56" y="30" width="56" height="58" rx="12" fill="#ffc533" stroke="#e8a317" stroke-width="3"/>
    <rect x="62" y="22" width="44" height="12" rx="5" fill="#ff8c1a"/>
    <circle cx="84" cy="22" r="4" fill="#ff6b4a"/>
    <rect x="62" y="38" width="44" height="28" rx="9" fill="#bfe8ff" stroke="#e8a317" stroke-width="2"/>
    <path d="M66 42 L74 42 L66 50 Z" fill="#fff" opacity=".7"/>
    <rect x="8" y="84" width="104" height="8" rx="4" fill="#5b6b7c"/>
    <g class="m-wheel"><circle cx="32" cy="96" r="15" fill="#2b2f3a"/><circle cx="32" cy="96" r="6" fill="#c9d4e0"/><path d="M32 82 V88 M32 104 V110 M18 96 H24 M40 96 H46" stroke="#4a5160" stroke-width="3"/></g>
    <g class="m-wheel"><circle cx="90" cy="96" r="15" fill="#2b2f3a"/><circle cx="90" cy="96" r="6" fill="#c9d4e0"/><path d="M90 82 V88 M90 104 V110 M76 96 H82 M98 96 H104" stroke="#4a5160" stroke-width="3"/></g>
    ${face({ lx: 75, rx: 94, ey: 53, er: 7, my: 74, mx: 84.5, s: 0.8, cheeks: '#ff8f5a', cheekDx: 19, cheekY: 72 })}`);
}

// ---------------------------------------------------------------- story props (100×100)

const rocksArt = `
  <ellipse cx="50" cy="88" rx="46" ry="8" fill="#b98b5a" opacity=".6"/>
  <path d="M10 86 Q8 64 24 60 Q40 58 42 74 Q44 86 10 86 Z" fill="#8a8f99" stroke="#5c616b" stroke-width="3"/>
  <path d="M40 86 Q38 50 62 46 Q84 46 86 70 Q88 86 40 86 Z" fill="#9aa0aa" stroke="#5c616b" stroke-width="3"/>
  <path d="M70 88 Q70 76 80 76 Q92 78 92 88 Z" fill="#8a8f99" stroke="#5c616b" stroke-width="3"/>`;

const conesSignArt = `
  <path d="M60 92 V44" stroke="#5b6b7c" stroke-width="5"/>
  <rect x="38" y="18" width="46" height="32" rx="5" fill="#ffc533" stroke="#1d2a4a" stroke-width="3"/>
  <path d="M48 42 l6 -14 l6 14 M66 42 v-14 l8 14 v-14" stroke="#1d2a4a" stroke-width="3" fill="none" stroke-linejoin="round"/>
  ${[6, 72].map((x) => `<path d="M${x} 90 L${x + 9} 56 H${x + 15} L${x + 24} 90 Z" fill="#ff8c1a"/><path d="M${x + 5} 74 H${x + 19}" stroke="#fff" stroke-width="5"/>`).join('')}`;

const foundationArt = `
  <path d="M10 70 L50 52 L90 70 L50 88 Z" fill="#b0b8c4" stroke="#6b7480" stroke-width="3" stroke-linejoin="round"/>
  <path d="M10 70 V78 L50 96 L90 78 V70" fill="#8a929e" stroke="#6b7480" stroke-width="3" stroke-linejoin="round"/>
  <path d="M30 61 L70 79 M50 52 V88 M70 61 L30 79" stroke="#6b7480" stroke-width="2" opacity=".5"/>
  <path d="M24 64 V40 M50 52 V26 M76 64 V40" stroke="#ff6b4a" stroke-width="4"/>`;

const bridgeArt = `
  <path d="M0 76 Q50 70 100 76 V100 H0 Z" fill="#4dabf7"/>
  <path d="M6 86 q8 -4 16 0 M60 90 q8 -4 16 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>
  <rect x="0" y="50" width="100" height="10" fill="#8a929e" stroke="#5c616b" stroke-width="2"/>
  <path d="M10 60 Q50 92 90 60" fill="none" stroke="#ff6b4a" stroke-width="5"/>
  <path d="M30 60 V74 M50 60 V78 M70 60 V74" stroke="#ff6b4a" stroke-width="3"/>
  <path d="M0 50 L20 30 L40 50 L60 30 L80 50 L100 30" fill="none" stroke="#ffc533" stroke-width="4"/>`;

const tunnelArt = `
  <path d="M0 96 Q10 30 50 24 Q90 30 100 96 Z" fill="#7fb86a"/>
  <path d="M26 96 V64 Q50 40 74 64 V96 Z" fill="#2b2f3a"/>
  <path d="M26 96 V64 Q50 40 74 64 V96" fill="none" stroke="#9aa0aa" stroke-width="5"/>
  <g fill="#ffe066"><circle cx="36" cy="60" r="4"/><circle cx="50" cy="52" r="4"/><circle cx="64" cy="60" r="4"/></g>
  <g fill="#ffe066" opacity=".3"><circle cx="36" cy="60" r="9"/><circle cx="50" cy="52" r="9"/><circle cx="64" cy="60" r="9"/></g>`;

const towerArt = `
  <rect x="30" y="20" width="40" height="76" fill="#d9a066" stroke="#9a6233" stroke-width="3"/>
  <path d="M30 40 H70 M30 58 H70 M30 76 H70" stroke="#9a6233" stroke-width="2"/>
  <g fill="#bfe8ff"><rect x="38" y="46" width="8" height="8"/><rect x="54" y="46" width="8" height="8"/><rect x="38" y="64" width="8" height="8"/><rect x="54" y="64" width="8" height="8"/></g>
  <path d="M26 20 L50 4 L74 20 Z" fill="#ff6b4a" stroke="#c7442a" stroke-width="3" stroke-linejoin="round"/>
  <rect x="42" y="82" width="16" height="14" fill="#6e4420"/>`;

const clockArt = `
  <circle cx="50" cy="50" r="40" fill="#fffdf5" stroke="#9a6233" stroke-width="6"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
    .map((i) => {
      const a = (i * Math.PI) / 6;
      return `<circle cx="${(50 + 31 * Math.sin(a)).toFixed(1)}" cy="${(50 - 31 * Math.cos(a)).toFixed(1)}" r="${i % 3 ? 2 : 3.5}" fill="#1d2a4a"/>`;
    })
    .join('')}
  <path d="M50 50 V24 M50 50 L66 58" stroke="#1d2a4a" stroke-width="5" stroke-linecap="round"/>
  <circle cx="50" cy="50" r="4" fill="#ff6b4a"/>`;

const brickStackArt = (() => {
  let out = '<rect x="10" y="86" width="80" height="8" rx="2" fill="#9c6b3f"/>';
  const rows = [
    [14, 72, 4],
    [22, 58, 3],
    [30, 44, 2],
    [38, 30, 1],
  ];
  for (const [x, y, n] of rows) {
    for (let i = 0; i < n; i++) out += `<rect x="${x + i * 18}" y="${y}" width="17" height="13" rx="2" fill="#d9603b" stroke="#8a3520" stroke-width="2"/>`;
  }
  return out;
})();

const steamrollerArt = `
  <rect x="8" y="78" width="88" height="6" rx="3" fill="#5b6b7c"/>
  <rect x="44" y="30" width="34" height="32" rx="4" fill="#ffd43b" stroke="#c99a00" stroke-width="3"/>
  <rect x="50" y="36" width="20" height="14" rx="3" fill="#a5d8ff" stroke="#c99a00" stroke-width="2"/>
  <path d="M40 26 H82" stroke="#c99a00" stroke-width="5" stroke-linecap="round"/>
  <rect x="30" y="54" width="56" height="16" rx="4" fill="#ffd43b" stroke="#c99a00" stroke-width="3"/>
  <rect x="6" y="50" width="34" height="28" rx="14" fill="#7f8fa6" stroke="#4a5a6c" stroke-width="3"/>
  <circle cx="74" cy="72" r="10" fill="#2b2f3a"/><circle cx="74" cy="72" r="4" fill="#c9d4e0"/>
  <path d="M12 60 H34 M12 68 H34" stroke="#4a5a6c" stroke-width="2" opacity=".6"/>`;

const paintFlagsArt = `
  <path d="M4 14 Q50 30 96 14" stroke="#5b6b7c" stroke-width="2" fill="none"/>
  <path d="M12 17 L18 32 L24 20 Z" fill="#ff6b6b"/><path d="M30 22 L36 37 L42 24 Z" fill="#ffd43b"/>
  <path d="M48 24 L54 39 L60 24 Z" fill="#4dabf7"/><path d="M66 22 L72 37 L78 20 Z" fill="#69db7c"/>
  <path d="M82 18 L88 32 L94 15 Z" fill="#c3a6ff"/>
  <rect x="12" y="56" width="28" height="34" rx="3" fill="#dfe7f2" stroke="#7f8fa6" stroke-width="2.5"/>
  <path d="M12 60 H40 V66 Q34 72 30 66 Q24 74 20 66 Q16 70 12 66 Z" fill="#ff6b6b"/>
  <rect x="48" y="62" width="24" height="28" rx="3" fill="#dfe7f2" stroke="#7f8fa6" stroke-width="2.5"/>
  <path d="M48 66 H72 V71 Q66 76 62 71 Q56 78 52 71 L48 72 Z" fill="#4dabf7"/>
  <path d="M78 90 L86 58 L92 60 L84 90 Z" fill="#9c6b3f"/><path d="M84 52 L94 55 L92 62 L84 59 Z" fill="#ffd43b"/>`;

const burst = (x, y, c) =>
  [0, 1, 2, 3, 4, 5, 6, 7]
    .map((i) => {
      const a = (i * Math.PI) / 4;
      return `<path d="M${x + 6 * Math.cos(a)} ${y + 6 * Math.sin(a)} L${(x + 16 * Math.cos(a)).toFixed(1)} ${(y + 16 * Math.sin(a)).toFixed(1)}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
    })
    .join('');
const fireworksArt = burst(24, 26, '#ff6b6b') + burst(74, 20, '#ffd43b') + burst(52, 56, '#4dabf7') + burst(20, 72, '#69db7c') + burst(80, 70, '#c3a6ff');
const clockFireworksArt = place(fireworksArt, 0, -6, 1) + place(towerArt, 22, 26, 0.6) + place(clockArt, 37, 28, 0.26);

// ---------------------------------------------------------------- quest props (100×100)

const tarpArt = `
  <path d="M8 76 Q50 92 92 76 V90 Q50 100 8 90 Z" fill="#8a5a32"/>
  <path d="M10 70 Q30 40 50 46 Q70 40 90 70 Q50 84 10 70 Z" fill="#3b8de0" stroke="#1c5fa8" stroke-width="3" stroke-linejoin="round"/>
  <path d="M30 52 Q36 66 30 76 M50 48 V80 M70 52 Q64 66 70 76" stroke="#1c5fa8" stroke-width="2" fill="none"/>
  <path d="M10 70 L4 92 M90 70 L96 92" stroke="#ffd43b" stroke-width="3"/>
  <g fill="#74c0fc">${[16, 34, 62, 82].map((x, i) => `<path d="M${x} ${8 + (i % 2) * 10} q-4 8 0 12 q4 -4 0 -12z"/>`).join('')}</g>`;

const tallBricksArt = (() => {
  let bricks = '';
  for (let r = 0; r < 8; r++) {
    const y = 88 - r * 11;
    const off = r % 2 ? 6 : 0;
    for (let c = 0; c < 2; c++)
      bricks += `<rect x="${32 + off + c * 18}" y="${y}" width="17" height="10" rx="1.5" fill="${r % 3 === 0 ? '#c0582f' : '#d9693c'}" stroke="#8a3a1c" stroke-width="1.5"/>`;
  }
  return `<ellipse cx="50" cy="98" rx="30" ry="3" fill="#000" opacity=".2"/>${bricks}
    <path d="M78 10 V30 M70 20 H86" stroke="#ffd43b" stroke-width="4" stroke-linecap="round"/>`;
})();

const elevatorArt = `
  <rect x="26" y="4" width="48" height="94" fill="#ced4da" stroke="#868e96" stroke-width="3"/>
  <path d="M38 4 V98 M62 4 V98" stroke="#adb5bd" stroke-width="2"/>
  <path d="M50 4 V30" stroke="#495057" stroke-width="2.5"/>
  <rect x="30" y="30" width="40" height="38" rx="3" fill="#ffd43b" stroke="#e67700" stroke-width="3"/>
  <rect x="35" y="36" width="13" height="26" fill="#fff3bf" stroke="#e67700" stroke-width="2"/>
  <rect x="52" y="36" width="13" height="26" fill="#fff3bf" stroke="#e67700" stroke-width="2"/>
  <path d="M84 28 l6 -8 6 8 z M84 40 l6 8 6 -8 z" fill="#2f9e44"/>
  <rect x="40" y="74" width="9" height="9" fill="#d9693c" stroke="#8a3a1c" stroke-width="1.5"/><rect x="51" y="74" width="9" height="9" fill="#a0632d" stroke="#6e3f17" stroke-width="1.5"/>`;

const stringLightsArt = (() => {
  let bulbs = '';
  ['#ff6b6b', '#ffd43b', '#69db7c', '#4dabf7', '#c3a6ff', '#ff922b'].forEach((c, i) => {
    const x = 18 + i * 13;
    const y = 30 + Math.sin(((i + 0.5) / 6) * Math.PI) * 16;
    bulbs += `<circle cx="${x}" cy="${y + 6}" r="9" fill="${c}" opacity=".3"/><ellipse cx="${x}" cy="${y + 6}" rx="4" ry="5.5" fill="${c}"/>`;
  });
  return `<path d="M8 96 V20 M92 96 V20" stroke="#868e96" stroke-width="5" stroke-linecap="round"/>
    <path d="M8 24 Q50 58 92 24" stroke="#343a40" stroke-width="2" fill="none"/>${bulbs}`;
})();

// ---------------------------------------------------------------- map

const hardHat = svg(
  `<path d="M6 40 Q6 14 30 12 Q54 14 54 40 Z" fill="#ffc533" stroke="#c98f00" stroke-width="3"/>
   <path d="M26 12 H34 V38 H26 Z" fill="#ffd966" stroke="#c98f00" stroke-width="2"/>
   <rect x="2" y="38" width="56" height="9" rx="4.5" fill="#ffb000" stroke="#c98f00" stroke-width="3"/>`,
  '0 0 60 52',
);

function townWorld() {
  const r = seeded(13);
  let houses = '';
  const spots = [
    [420, 1500],
    [1100, 1600],
    [1420, 1560],
    [2000, 1600],
    [300, 900],
    [480, 560],
    [1060, 560],
    [180, 300],
    [2280, 1080],
    [1000, 260],
    [1400, 300],
    [300, 1150],
  ];
  spots.forEach(([x, y], i) => {
    const c = pick(['#ff8f8f', '#ffc078', '#91a7ff', '#8ce99a', '#faa2c1'], i);
    houses += `<rect x="${x - 50}" y="${y - 40}" width="100" height="80" rx="6" fill="${c}" stroke="#5b6b7c" stroke-width="4"/>
      <path d="M${x - 50} ${y} H${x + 50}" stroke="#5b6b7c" stroke-width="3" opacity=".4"/>`;
  });
  let trees = '';
  for (let i = 0; i < 52; i++) {
    const x = r() * 2400;
    const y = r() * 1900;
    if (y > 1240 && y < 1440) continue;
    trees += `<circle cx="${x}" cy="${y}" r="${18 + r() * 14}" fill="${pick(['#40c057', '#2f9e44', '#69db7c'], i)}" opacity=".9"/>`;
  }
  let bricks = '';
  for (const [x, y] of [
    [520, 950],
    [560, 1080],
    [880, 950],
  ]) {
    for (let k = 0; k < 3; k++) bricks += `<rect x="${x}" y="${y + k * 22}" width="70" height="20" rx="3" fill="#d9603b" stroke="#8a3520" stroke-width="3"/>`;
  }
  return `
    <rect width="2400" height="1900" fill="#a9d98b"/>
    ${trees}
    <path d="M0 1260 Q600 1360 1200 1300 T2400 1280 V1420 Q1800 1440 1200 1430 T0 1400 Z" fill="#4dabf7"/>
    <path d="M100 1330 q30 -10 60 0 M1000 1360 q30 -10 60 0 M1700 1340 q30 -10 60 0" stroke="#fff" stroke-width="5" fill="none" opacity=".6"/>
    <ellipse cx="1250" cy="1020" rx="250" ry="170" fill="#74b65f"/>
    <ellipse cx="1250" cy="1000" rx="170" ry="110" fill="#8bc879"/>
    <rect x="1580" y="140" width="760" height="640" rx="30" fill="#e9ddc4" stroke="#c9b48a" stroke-width="6"/>
    <circle cx="1950" cy="420" r="60" fill="#a5d8ff" stroke="#c9b48a" stroke-width="6"/>
    <rect x="100" y="1610" width="260" height="180" rx="20" fill="#c9a26b" opacity=".8"/>
    <rect x="460" y="920" width="500" height="200" rx="16" fill="#d8c3a5" opacity=".7"/>
    ${bricks}${houses}`;
}

export default {
  id: 'construction',
  op: 'add',
  name: 'Construction Site',
  tagline: 'Builder Flash Cards',
  themeColor: '#2f7fc4',
  goWord: 'Build!',
  keepGoing: 'Keep building!',
  stops: [
    { name: 'Dirt Lot', icon: 'dirt-lot' },
    { name: 'Dig Site', icon: 'dig-site' },
    { name: 'Bridge', icon: 'bridge' },
    { name: 'Brick Yard', icon: 'brick-yard' },
    { name: 'Tunnel', icon: 'tunnel' },
    { name: 'Main Street', icon: 'main-street' },
    { name: 'Tower', icon: 'tower' },
    { name: 'Paint Shop', icon: 'paint-shop' },
    { name: 'Crane Top', icon: 'crane-top' },
  ],
  phrases: {
    correct: ['Nailed it!', 'Rock solid!', 'Built it!'],
    miss: ['Keep building!'],
  },
  burst: { kinds: ['brick', 'dust'], colors: ['#ff6b4a', '#e0701a', '#c7442a', '#ffc533'] },
  sound: 'clanks',
  mascot: dumpTruck,
  parade: (i) => truckSVG(pick(TRUCK_COLORS, i)),

  scene(root, { reducedMotion }) {
    crossers(root, {
      count: 3,
      reducedMotion,
      cls: 'cs-cloud',
      alternate: false,
      top: [4, 34],
      size: [90, 150],
      duration: [45, 70],
      make: () => cloudSVG(),
    });
    prop(root, 'cs-crane', crane);
    prop(root, 'cs-girders', girders);
    prop(root, 'cs-cones', cones);
    crossers(root, {
      count: reducedMotion ? 1 : 2,
      reducedMotion,
      cls: 'cs-truck',
      top: [88, 91],
      size: [70, 96],
      duration: [14, 22],
      make: (i) => truckSVG(pick(TRUCK_COLORS, i)),
    });
  },
  guide: { name: 'Dusty', voice: 520 },
  playerIcon: hardHat,
  counter: { shape: 'brick', colors: ['#e8590c', '#1c7ed6'] },

  map: {
    size: [2400, 1900],
    // A top-down town: roads with right-angle turns, over the river, through the hill, into the town square.
    stops: [
      [230, 1700],
      [720, 1700],
      [720, 1340],
      [720, 1020],
      [1250, 1020],
      [1750, 1020],
      [1750, 620],
      [2150, 620],
      [2150, 280],
    ],
    via: [[], [], [], [], [], [], [], []],
    style: 'road',
    fog: '#5f6b52',
    // Bonus quests turn down side streets.
    quests: [
      {
        stops: [
          [1100, 1720],
          [1450, 1560],
          [1800, 1720],
        ],
        labels: ['right', 'right', 'right'],
      },
      {
        stops: [
          [360, 1020],
          [360, 700],
          [360, 400],
        ],
        labels: ['right', 'right', 'right'],
      },
      {
        stops: [
          [1750, 300],
          [1350, 300],
          [1000, 300],
        ],
        labels: ['left', 'left', 'left'],
      },
      {
        stops: [
          [2300, 900],
          [2300, 1200],
          [2300, 1500],
        ],
        via: [
          [
            [2330, 300],
            [2330, 700],
          ],
        ],
        labels: ['left', 'left', 'left'],
      },
    ],
    world: townWorld,
  },

  story: {
    backdrops: {
      dusty: { filter: 'sepia(.45) saturate(1.1)' },
      river: { filter: 'hue-rotate(15deg) saturate(1.1)' },
      tunnel: { filter: 'brightness(.45)' },
      evening: { filter: 'brightness(.85) saturate(1.2)', tint: 'rgba(255, 150, 80, .18)' },
      festival: { filter: 'brightness(.55) hue-rotate(20deg) saturate(1.3)', tint: 'rgba(30, 20, 90, .25)' },
    },
    props: {
      rocks: rocksArt,
      'cones-sign': conesSignArt,
      foundation: foundationArt,
      bridge: bridgeArt,
      bricks: brickStackArt,
      'tunnel-lights': tunnelArt,
      steamroller: steamrollerArt,
      tower: towerArt,
      'paint-flags': paintFlagsArt,
      clock: clockArt,
      fireworks: fireworksArt,
      'clock-fireworks': clockFireworksArt,
      // Bonus quest props
      tarp: tarpArt,
      'tall-bricks': tallBricksArt,
      elevator: elevatorArt,
      'string-lights': stringLightsArt,
    },
    actions: {
      'rocks-roll': { target: 'rocks', anim: 'exit' },
      'sign-up': { target: 'cones-sign', anim: 'bounce' },
      'foundation-set': { target: 'foundation', anim: 'grow' },
      'bridge-builds': { target: 'bridge', anim: 'grow' },
      'lights-on': { target: 'tunnel-lights', anim: 'glow' },
      'tower-grows': { target: 'tower', anim: 'grow' },
      'clock-ticks': { target: 'clock', anim: 'spin' },
      'fireworks-burst': { target: 'fireworks', anim: 'grow' },
      'bricks-stack': { target: 'bricks', anim: 'grow' },
      'roller-rolls': { target: 'steamroller', anim: 'enter' },
      'flags-wave': { target: 'paint-flags', anim: 'bounce' },
    },
    beats: {
      'drive-across': { target: 'guide', anim: 'cross', ms: 2000 },
      'dump-load': { target: 'guide', anim: 'wobble', ms: 1400 },
    },
  },

  music: {
    root: 60,
    scale: 'major',
    lead: 'pluck',
    pad: 'warm',
    bass: 'synth',
    drums: 'clank',
    map: { bpm: 108, chords: [1, 4, 5, 4], melody: "1 . 1 . 5 . 3 . | 4 . 4 . 6 . 4 . | 5 . 5 . 7 . 2' . | 1' . 5 . 3 . 1 ." },
    levelBpm: 82,
    files: {},
  },
};
