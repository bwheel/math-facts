// Construction Site: a dump truck building its way up to the crane top.

import { face, mascot, svg } from '../art.js';
import { crossers, pick, prop } from './scene.js';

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
  return svg(
    `<path d="M18 40 Q4 40 6 30 Q8 20 20 22 Q22 8 38 8 Q52 8 56 20 Q70 16 76 28 Q84 32 80 40 Z" fill="#fff" opacity=".9"/>`,
    '0 0 86 46',
  );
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

export default {
  id: 'construction',
  name: 'Construction Site',
  tagline: 'Builder Flash Cards',
  emoji: '🚧',
  themeColor: '#2f7fc4',
  goWord: 'Build!',
  keepGoing: 'Keep building!',
  stops: [
    { name: 'Dirt Lot', icon: '🚧' },
    { name: 'Dig Site', icon: '⛏️' },
    { name: 'Bridge', icon: '🌉' },
    { name: 'Tunnel', icon: '🚇' },
    { name: 'Tower', icon: '🏢' },
    { name: 'Crane Top', icon: '🏗️' },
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
};
