// Outer Space: a little robot astronaut flying further from Earth.

import { face, mascot, svg } from '../art.js';
import { crossers, el, pick, prop, twinklers } from './scene.js';

const ROCKET_COLORS = [
  ['#ff6b6b', '#ffd166'],
  ['#7fd8ff', '#ff9f43'],
  ['#c3a6ff', '#ffd166'],
  ['#8be9c7', '#ff8fb1'],
];

/** A rocket pointing right, with a flickering flame. */
function rocketSVG([fin, flame]) {
  return svg(
    `<path class="flame" d="M14 20 L0 14 Q4 20 0 26 Z" fill="${flame}"/>
     <path d="M18 10 L10 4 L12 14 Z M18 30 L10 36 L12 26 Z" fill="${fin}"/>
     <path d="M12 12 H36 Q50 14 56 20 Q50 26 36 28 H12 Z" fill="#eef2f8"/>
     <path d="M44 14.5 Q52 16 56 20 Q52 24 44 25.5 Z" fill="${fin}"/>
     <circle cx="32" cy="20" r="5" fill="#3aa6d9" stroke="#9fb3cc" stroke-width="2"/>
     <path d="M12 12 V28" stroke="${fin}" stroke-width="3"/>`,
    '0 0 60 40',
  );
}

function robot() {
  return mascot(`
    <g class="m-antenna">
      <path d="M60 26 V14" stroke="#9fb3cc" stroke-width="4" stroke-linecap="round"/>
      <circle cx="60" cy="11" r="6" fill="#ff6b6b"/>
      <circle cx="58" cy="9" r="2" fill="#fff" opacity=".7"/>
    </g>
    <path d="M40 92 Q30 98 28 106" stroke="#c9d4e3" stroke-width="8" stroke-linecap="round" fill="none"/>
    <path d="M80 92 Q90 98 92 106" stroke="#c9d4e3" stroke-width="8" stroke-linecap="round" fill="none"/>
    <rect x="38" y="82" width="44" height="30" rx="12" fill="#dfe7f2" stroke="#9fb3cc" stroke-width="3"/>
    <rect x="49" y="90" width="22" height="12" rx="4" fill="#1d2a4a"/>
    <circle cx="55" cy="96" r="2.5" fill="#48e5a0"/><circle cx="65" cy="96" r="2.5" fill="#ffd166"/>
    <circle cx="19" cy="52" r="8" fill="#ff9f43" stroke="#c96f1a" stroke-width="2"/>
    <circle cx="101" cy="52" r="8" fill="#ff9f43" stroke="#c96f1a" stroke-width="2"/>
    <rect x="20" y="22" width="80" height="62" rx="28" fill="#eef2f8" stroke="#9fb3cc" stroke-width="3"/>
    <rect x="29" y="32" width="62" height="42" rx="17" fill="#1d2a4a"/>
    <path d="M36 38 Q44 34 54 35" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".25" fill="none"/>
    ${face({ lx: 47, rx: 73, ey: 51, er: 8, my: 63, ink: '#7ff3ff', mouth: '#7ff3ff', cheeks: '#ff7aa2', cheekDx: 21, cheekY: 62, s: 0.9 })}`);
}

const ringedPlanet = svg(
  `<ellipse cx="60" cy="60" rx="56" ry="14" fill="none" stroke="#ffd59e" stroke-width="7" opacity=".75" transform="rotate(-18 60 60)"/>
   <circle cx="60" cy="60" r="34" fill="#ffb26b"/>
   <path d="M30 50 Q60 42 92 52 M28 66 Q60 60 92 70" stroke="#f08a4b" stroke-width="6" fill="none" opacity=".6"/>
   <path d="M4 66 Q60 88 116 54" fill="none" stroke="#ffd59e" stroke-width="7" opacity=".9" transform="rotate(-4 60 60)"/>`,
  '0 0 120 120',
);

const moon = svg(
  `<circle cx="60" cy="60" r="56" fill="#d9deea"/>
   <circle cx="40" cy="44" r="12" fill="#b9c1d3"/><circle cx="78" cy="70" r="16" fill="#b9c1d3"/>
   <circle cx="50" cy="86" r="7" fill="#b9c1d3"/><circle cx="84" cy="34" r="6" fill="#b9c1d3"/>`,
  '0 0 120 120',
);

export default {
  id: 'space',
  name: 'Outer Space',
  tagline: 'Space Flash Cards',
  emoji: '🚀',
  themeColor: '#1a1650',
  goWord: 'Blast off!',
  keepGoing: 'Keep flying!',
  stops: [
    { name: 'Launch Pad', icon: '🚀' },
    { name: 'Moon', icon: '🌙' },
    { name: 'Mars', icon: '🔴' },
    { name: 'Asteroid Belt', icon: '☄️' },
    { name: 'Ringed Planet', icon: '🪐' },
    { name: 'Far Galaxy', icon: '🌌' },
  ],
  phrases: {
    correct: ['Out of this world!', 'Stellar!', 'Rocket power!'],
    miss: ['Keep flying!'],
  },
  burst: { kinds: ['star'], colors: ['#ffd166', '#ffffff', '#7ff3ff', '#ffb26b', '#c3a6ff'] },
  sound: 'zaps',
  mascot: robot,
  parade: (i) => rocketSVG(pick(ROCKET_COLORS, i)),

  scene(root, { reducedMotion }) {
    root.append(el('sp-nebula'));
    twinklers(root, { count: 60, cls: 'sp-star', top: [0, 100], size: [2, 5] });
    prop(root, 'sp-planet', ringedPlanet);
    prop(root, 'sp-moon', moon);
    if (!reducedMotion) {
      root.append(el('sp-shoot'));
      root.append(el('sp-shoot sp-shoot-2'));
    }
    crossers(root, {
      count: reducedMotion ? 2 : 3,
      reducedMotion,
      cls: 'sp-rocket',
      size: [48, 76],
      duration: [16, 26],
      make: (i) => rocketSVG(pick(ROCKET_COLORS, i)),
    });
  },
};
