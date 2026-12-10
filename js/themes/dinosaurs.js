// Dinosaurs: a baby dinosaur hatchling stomping up to Dino Peak.

import { face, mascot, svg } from '../art.js';
import { crossers, el, pick, prop, risers, swayers } from './scene.js';

const DINO_COLORS = [
  ['#6cc66c', '#f7b538'],
  ['#5ab4e8', '#ff8fb1'],
  ['#f59e5b', '#8be9c7'],
  ['#b48be8', '#ffd166'],
];

/** A little dino running right. */
function runnerSVG([body, spikes]) {
  return svg(
    `<path d="M20 24 Q6 22 2 14 Q10 26 24 30 Z" fill="${body}"/>
     <path d="M22 16 L26 10 L30 15 L34 9 L38 15 L42 10 L44 16" fill="${spikes}"/>
     <ellipse cx="32" cy="24" rx="14" ry="10" fill="${body}"/>
     <path class="leg l1" d="M26 30 V38" stroke="${body}" stroke-width="5" stroke-linecap="round"/>
     <path class="leg l2" d="M36 30 V38" stroke="${body}" stroke-width="5" stroke-linecap="round"/>
     <ellipse cx="48" cy="14" rx="10" ry="8" fill="${body}"/>
     <circle cx="51" cy="12" r="3" fill="#fff"/><circle cx="52" cy="12" r="1.6" fill="#1d2a4a"/>
     <path d="M50 18 Q54 20 57 17" stroke="#1d2a4a" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
    '0 0 60 40',
  );
}

function pterosaurSVG(color) {
  return svg(
    `<path class="wing" d="M30 18 Q16 2 2 8 Q14 12 22 22 Z M30 18 Q44 2 58 8 Q46 12 38 22 Z" fill="${color}"/>
     <ellipse cx="30" cy="20" rx="9" ry="5" fill="${color}"/>
     <path d="M36 18 L50 20 L37 23 Z" fill="#f7b538"/>
     <path d="M32 16 L24 10 L30 17 Z" fill="${color}"/>
     <circle cx="37" cy="18.5" r="1.6" fill="#1d2a4a"/>`,
    '0 0 60 30',
  );
}

function fernSVG(h, color) {
  let leaves = '';
  const n = Math.max(4, Math.round(h / 22));
  for (let i = 1; i <= n; i++) {
    const y = h - (i / (n + 1)) * h;
    const len = 18 * (1 - i / (n + 2)) + 6;
    leaves += `<path d="M20 ${y} Q${20 - len} ${y - 4} ${20 - len - 2} ${y - 12}" /><path d="M20 ${y} Q${20 + len} ${y - 4} ${20 + len + 2} ${y - 12}" />`;
  }
  return `<svg viewBox="-4 0 48 ${h}" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
    <g fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round">
      <path d="M20 ${h} Q18 ${h * 0.5} 22 4"/>${leaves}
    </g></svg>`;
}

function hatchling() {
  return mascot(`
    <path class="dn-tail" d="M40 88 Q14 92 10 76 Q22 84 40 78 Z" fill="#5bb35b"/>
    <ellipse cx="60" cy="84" rx="28" ry="20" fill="#6cc66c"/>
    <ellipse cx="60" cy="90" rx="16" ry="11" fill="#d6f5b0"/>
    <path d="M40 30 L44 16 L50 27 L56 12 L62 26 L68 12 L73 27 L80 17 L82 31" fill="#f7b538" stroke="#e09a1a" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="62" cy="48" rx="34" ry="27" fill="#7ad37a"/>
    <ellipse cx="50" cy="30" rx="10" ry="5" fill="#fff" opacity=".35" transform="rotate(-18 50 30)"/>
    <circle cx="62" cy="58" r="1.8" fill="#3b8a3b"/><circle cx="70" cy="58" r="1.8" fill="#3b8a3b"/>
    <path d="M36 78 Q30 74 30 68" stroke="#6cc66c" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M84 78 Q90 74 90 68" stroke="#6cc66c" stroke-width="7" stroke-linecap="round" fill="none"/>
    ${face({ lx: 50, rx: 76, ey: 44, er: 8.5, my: 64, mx: 63, cheeks: '#ff8f8f', cheekDx: 22, cheekY: 60 })}
    <path d="M22 94 L31 84 L40 94 L50 84 L60 94 L70 84 L80 94 L89 84 L98 94 Q98 116 60 116 Q22 116 22 94 Z" fill="#fff8e6" stroke="#e6d3a8" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="40" cy="104" r="3.5" fill="#cfe9b8"/><circle cx="74" cy="108" r="4.5" fill="#cfe9b8"/><circle cx="86" cy="100" r="2.5" fill="#cfe9b8"/>`);
}

const volcano = svg(
  `<path d="M0 180 L92 46 Q130 34 168 46 L260 180 Z" fill="#8a4f3f"/>
   <path d="M92 46 Q130 34 168 46 L150 70 Q130 60 110 72 Z" fill="#e8643c"/>
   <path d="M118 44 L112 80 L124 64 L130 92 L138 62 L148 78 L142 44 Z" fill="#ff9a4a"/>
   <path d="M40 180 L100 92 L120 180 Z" fill="#7a4434" opacity=".6"/>`,
  '0 0 260 180',
  'preserveAspectRatio="xMidYMax meet"',
);

const hills = svg(
  `<path d="M0 120 Q120 40 260 90 T520 70 T800 100 V160 H0 Z" fill="#7fb86a"/>
   <path d="M0 140 Q160 90 340 120 T800 120 V160 H0 Z" fill="#5c9a4a"/>`,
  '0 0 800 160',
  'preserveAspectRatio="none"',
);

export default {
  id: 'dinosaurs',
  name: 'Dinosaurs',
  tagline: 'Dino Flash Cards',
  emoji: '🦕',
  themeColor: '#d8623a',
  goWord: 'Stomp!',
  keepGoing: 'Keep stomping!',
  stops: [
    { name: 'Nest', icon: '🥚' },
    { name: 'Fern Forest', icon: '🌱' },
    { name: 'Swamp', icon: '🐊' },
    { name: 'Volcano', icon: '🌋' },
    { name: 'Canyon', icon: '🏜️' },
    { name: 'Dino Peak', icon: '🦕' },
  ],
  phrases: {
    correct: ['Dino-mite!', 'Roar-some!', 'Tricera-tops!'],
    miss: ['Keep stomping!'],
  },
  burst: { kinds: ['leaf', 'foot'], colors: ['#6cc66c', '#3fa34d', '#a3d977', '#f7b538', '#8a5a3c'] },
  sound: 'stomps',
  mascot: hatchling,
  parade: (i) => runnerSVG(pick(DINO_COLORS, i)),

  scene(root, { reducedMotion }) {
    root.append(el('dn-sun'));
    const v = prop(root, 'dn-volcano', volcano);
    risers(v, { count: 6, reducedMotion, cls: 'dn-smoke', size: [18, 36], duration: [6, 10], left: [44, 52] });
    prop(root, 'dn-hills', hills);
    crossers(root, {
      count: reducedMotion ? 2 : 3,
      reducedMotion,
      cls: 'dn-ptero',
      top: [8, 40],
      size: [56, 84],
      duration: [20, 30],
      make: (i) => pterosaurSVG(pick(['#7a5ad6', '#3c7f9e', '#a0522d'], i)),
    });
    swayers(root, {
      count: 10,
      cls: 'dn-fern',
      width: 48,
      height: [80, 170],
      make: (i, h) => fernSVG(h, pick(['#2f8f3f', '#3fa34d', '#26753a', '#4db35a'], i)),
    });
  },
};
