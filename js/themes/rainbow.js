// Magic Rainbow: a unicorn sparkling up to the Sky Castle.

import { face, mascot, svg } from '../art.js';
import { crossers, pick, prop, risers, twinklers } from './scene.js';

const RAINBOW = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#9775fa'];

/** A shooting star with a rainbow tail, flying right. */
function rainbowStarSVG(i) {
  const tail = RAINBOW.map((c, k) => `<path d="M0 ${8 + k * 4} H40" stroke="${c}" stroke-width="4" stroke-linecap="round" opacity="${0.5 + k * 0.08}"/>`).join('');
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
  RAINBOW.map((c, k) => `<path d="M${20 + k * 14} 300 A${280 - k * 14} ${280 - k * 14} 0 0 1 ${580 - k * 14} 300" fill="none" stroke="${c}" stroke-width="14"/>`).join(''),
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
    { name: 'Rainbow Bridge', icon: '🌈' },
    { name: 'Crystal Cave', icon: '💎' },
    { name: 'Cloud Island', icon: '☁️' },
    { name: 'Star Garden', icon: '⭐' },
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
};
