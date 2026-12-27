// Dinosaurs: a baby dinosaur hatchling stomping up to Dino Peak.

import { face, mascot, svg } from '../ui/art.js';
import { crossers, el, pick, place, prop, risers, seeded, swayers } from './scene.js';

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

// ---------------------------------------------------------------- story props (100×100)

const crackedEggArt = `
  <path d="M18 62 L28 52 L36 62 L46 50 L54 62 L64 52 L72 62 L82 54 Q84 92 50 92 Q16 92 18 62 Z" fill="#fff8e6" stroke="#e6d3a8" stroke-width="3" stroke-linejoin="round"/>
  <path d="M26 44 Q24 14 50 10 Q76 14 74 44 L66 38 L58 46 L50 36 L42 46 L34 38 Z" fill="#fff8e6" stroke="#e6d3a8" stroke-width="3" stroke-linejoin="round" transform="rotate(-24 50 30) translate(-14 -4)"/>
  <circle cx="34" cy="76" r="4" fill="#cfe9b8"/><circle cx="62" cy="80" r="5" fill="#cfe9b8"/>`;

const foot = (x, y, s, r = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="#8a5a3c">
     <ellipse cx="0" cy="8" rx="9" ry="11"/>
     <ellipse cx="-11" cy="-10" rx="4" ry="8" transform="rotate(-25 -11 -10)"/>
     <ellipse cx="0" cy="-14" rx="4" ry="8"/>
     <ellipse cx="11" cy="-10" rx="4" ry="8" transform="rotate(25 11 -10)"/>
   </g>`;
const footprintsArt = foot(22, 80, 1, 10) + foot(46, 56, 1.1, -5) + foot(72, 30, 1.2, 12);

const snapArt = `
  <path d="M6 64 Q20 52 40 54 L88 58 Q96 60 92 66 L70 70 Q40 78 14 72 Z" fill="#4caf50" stroke="#2e7d32" stroke-width="3" stroke-linejoin="round"/>
  <path d="M30 54 L34 46 L38 54 L42 46 L46 54 L50 46 L54 55" fill="#2e7d32"/>
  <path d="M70 66 L90 63" stroke="#2e7d32" stroke-width="2"/>
  <circle cx="66" cy="50" r="8" fill="#4caf50" stroke="#2e7d32" stroke-width="2"/>
  <circle cx="67" cy="49" r="4.5" fill="#fff"/><circle cx="68" cy="49" r="2.5" fill="#1d2a4a"/>
  <path d="M74 66 Q80 70 86 66" stroke="#1d2a4a" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M20 72 V82 M40 74 V84 M58 72 V82" stroke="#2e7d32" stroke-width="6" stroke-linecap="round"/>
  <path d="M0 84 Q25 78 50 84 T100 84" stroke="#4fa3c7" stroke-width="5" fill="none" opacity=".7"/>`;

const stonesArt = `
  <path d="M0 70 Q30 60 60 72 T100 66 V100 H0 Z" fill="#ff7a3c" opacity=".55"/>
  <ellipse cx="18" cy="78" rx="14" ry="7" fill="#7d7d8a" stroke="#4d4d5a" stroke-width="2"/>
  <ellipse cx="46" cy="66" rx="13" ry="6.5" fill="#7d7d8a" stroke="#4d4d5a" stroke-width="2"/>
  <ellipse cx="74" cy="76" rx="14" ry="7" fill="#7d7d8a" stroke="#4d4d5a" stroke-width="2"/>
  <ellipse cx="90" cy="56" rx="9" ry="5" fill="#7d7d8a" stroke="#4d4d5a" stroke-width="2"/>`;

const echoArt = `
  <g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round">
    <path d="M30 34 Q40 50 30 66" opacity=".9"/><path d="M44 24 Q60 50 44 76" opacity=".7"/>
    <path d="M58 14 Q80 50 58 86" opacity=".5"/><path d="M72 6 Q98 50 72 94" opacity=".3"/>
  </g>
  <circle cx="16" cy="50" r="7" fill="#fff"/>`;

const bigDino = (color, belly) => `
  <path d="M10 70 Q-6 70 -10 60 Q4 66 16 62 Z" fill="${color}"/>
  <ellipse cx="40" cy="64" rx="30" ry="20" fill="${color}"/>
  <ellipse cx="40" cy="70" rx="18" ry="10" fill="${belly}"/>
  <path d="M60 56 Q72 30 76 14" stroke="${color}" stroke-width="13" fill="none" stroke-linecap="round"/>
  <ellipse cx="82" cy="14" rx="12" ry="8" fill="${color}"/>
  <circle cx="85" cy="11" r="2.5" fill="#1d2a4a"/>
  <path d="M84 18 Q89 20 92 17" stroke="#1d2a4a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M24 80 V94 M36 82 V96 M48 82 V96 M58 78 V92" stroke="${color}" stroke-width="8" stroke-linecap="round"/>`;
const herdArt =
  place(bigDino('#5ab4e8', '#d6f0ff'), -4, 0, 0.62) + place(bigDino('#f59e5b', '#ffe6c9'), 40, 30, 0.6) + place(bigDino('#b48be8', '#efe3ff'), 10, 52, 0.45);
const mamaArt = bigDino('#5ab4e8', '#d6f0ff');

const triceratopsArt = `
  <path d="M14 66 Q2 64 0 56 Q10 60 18 58 Z" fill="#8fbf5a"/>
  <ellipse cx="42" cy="62" rx="28" ry="19" fill="#8fbf5a"/>
  <path d="M24 78 V92 M36 80 V94 M50 80 V94 M60 76 V90" stroke="#8fbf5a" stroke-width="8" stroke-linecap="round"/>
  <path d="M58 34 Q74 22 90 34 Q94 56 74 62 Q62 60 58 50 Z" fill="#e8a05a"/>
  <ellipse cx="74" cy="52" rx="15" ry="12" fill="#a6d46e"/>
  <path d="M70 42 L66 26 L74 40 Z M82 42 L86 26 L80 41 Z M86 54 L98 52 L88 58 Z" fill="#fff8e6" stroke="#d8c8a0" stroke-width="1.5"/>
  <circle cx="76" cy="49" r="2.6" fill="#1d2a4a"/>
  <path d="M80 58 Q84 61 88 58" stroke="#1d2a4a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <g fill="#d6456b"><circle cx="20" cy="88" r="4"/><circle cx="27" cy="92" r="4"/><circle cx="14" cy="93" r="4"/></g>`;

const pterosaurArt = `
  <path d="M50 48 Q30 20 2 30 Q24 40 34 56 Z" fill="#b48be8"/>
  <path d="M54 48 Q72 18 98 26 Q78 38 66 56 Z" fill="#b48be8"/>
  <ellipse cx="50" cy="54" rx="12" ry="9" fill="#c9a8f5"/>
  <path d="M52 44 Q58 30 70 30 L90 36 L68 42 Z" fill="#c9a8f5"/>
  <path d="M58 36 L50 26" stroke="#9a6fd6" stroke-width="4" stroke-linecap="round"/>
  <circle cx="64" cy="35" r="2.5" fill="#1d2a4a"/>
  <path d="M44 62 V70 M54 62 V70" stroke="#9a6fd6" stroke-width="3" stroke-linecap="round"/>
  <g stroke="#7fb5ff" stroke-width="2.5" stroke-linecap="round" opacity=".8"><path d="M14 72 l-3 8 M30 80 l-3 8 M72 76 l-3 8 M88 70 l-3 8"/></g>`;

const leafNestArt = `
  <ellipse cx="50" cy="74" rx="44" ry="16" fill="#7a5a3a"/>
  <g fill="#6fbf5a" stroke="#3f8f3a" stroke-width="2">
    <path d="M10 70 Q20 50 40 62 Q24 74 10 70 Z"/><path d="M90 70 Q80 50 60 62 Q76 74 90 70 Z"/>
    <path d="M30 62 Q44 40 58 58 Q44 70 30 62 Z"/><path d="M48 60 Q66 44 76 64 Q60 70 48 60 Z"/>
  </g>
  <ellipse cx="50" cy="72" rx="30" ry="8" fill="#a5d66e"/>
  <path d="M22 80 Q50 90 78 80" stroke="#5a3e24" stroke-width="3" fill="none"/>`;

// ---------------------------------------------------------------- quest props (100×100)

const dragonfly = (x, y, s, c) =>
  `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="-10" cy="-8" rx="14" ry="5" fill="#d6f6ff" opacity=".8" transform="rotate(-20 -10 -8)"/>
    <ellipse cx="10" cy="-8" rx="14" ry="5" fill="#d6f6ff" opacity=".8" transform="rotate(20 10 -8)"/>
    <ellipse cx="-9" cy="2" rx="12" ry="4" fill="#d6f6ff" opacity=".8" transform="rotate(15 -9 2)"/>
    <ellipse cx="9" cy="2" rx="12" ry="4" fill="#d6f6ff" opacity=".8" transform="rotate(-15 9 2)"/>
    <path d="M0 -10 V26" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="0" cy="-12" r="5" fill="${c}"/><circle cx="-2" cy="-13" r="1.5" fill="#1d2a4a"/><circle cx="2" cy="-13" r="1.5" fill="#1d2a4a"/>
  </g>`;
const dragonfliesArt = dragonfly(30, 34, 1.1, '#3aa6d9') + dragonfly(70, 26, 0.9, '#48c774') + dragonfly(58, 70, 1, '#9775fa');

const pad = (x, y, s) =>
  `<path d="M${x} ${y} L${x + 20 * s} ${y - 6 * s} A20 9 0 1 1 ${x + 20 * s} ${y + 4 * s} Z" fill="#5fae6e" stroke="#3f7f4c" stroke-width="2" transform="rotate(180 ${x} ${y})"/>`;
const lilyPadsArt = `
  <ellipse cx="50" cy="70" rx="48" ry="24" fill="#4aa3a8" opacity=".5"/>
  ${pad(30, 72, 1.1)}${pad(70, 62, 0.9)}${pad(56, 86, 0.8)}
  <g transform="translate(70 56)"><path d="M0 0 L-8 -10 L0 -6 L8 -10 Z M-6 -2 L-12 -10 L0 -4 Z M6 -2 L12 -10 L0 -4 Z" fill="#ff9fc1"/><circle cx="0" cy="-4" r="3" fill="#ffd166"/></g>`;

const echoRocksArt = `
  <path d="M6 96 L18 60 L34 52 L46 70 L44 96 Z" fill="#c98b5a" stroke="#8a5a32" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M40 96 L54 44 L72 34 L90 58 L94 96 Z" fill="#d9a06b" stroke="#8a5a32" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M58 58 L64 70 M78 52 L74 66" stroke="#8a5a32" stroke-width="2"/>
  <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85">
    <path d="M22 40 a10 10 0 0 1 0 -14"/><path d="M14 44 a18 18 0 0 1 0 -22"/>
    <path d="M70 22 a10 10 0 0 1 14 0"/><path d="M64 14 a18 18 0 0 1 26 0"/>
  </g>`;

const danceCircleArt = (() => {
  let prints = '';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    prints += foot(50 + Math.cos(a) * 34, 58 + Math.sin(a) * 26, 0.55, (a * 180) / Math.PI + 90);
  }
  return `<ellipse cx="50" cy="58" rx="44" ry="34" fill="#c9a86b" opacity=".45"/>${prints}
    <path d="M50 52 l4 10 h10 l-8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 h10z" fill="#ffd166" stroke="#c77d00" stroke-width="1.5"/>`;
})();

// ---------------------------------------------------------------- map

const footprintIcon = svg(
  `<g fill="#6e4423" stroke="#fff" stroke-width="2.5">
     <ellipse cx="30" cy="38" rx="12" ry="15"/>
     <ellipse cx="15" cy="14" rx="5.5" ry="10" transform="rotate(-25 15 14)"/>
     <ellipse cx="30" cy="9" rx="5.5" ry="10"/>
     <ellipse cx="45" cy="14" rx="5.5" ry="10" transform="rotate(25 45 14)"/>
   </g>`,
  '0 0 60 56',
);

function dinoWorld() {
  const r = seeded(5);
  let ferns = '';
  for (let i = 0; i < 26; i++) {
    const x = 420 + r() * 480;
    const y = 840 + r() * 260;
    ferns += `<path d="M${x} ${y} q-14 -40 -40 -50 M${x} ${y} q14 -40 40 -50 M${x} ${y} v-60" stroke="${pick(['#2f8f3f', '#3fa34d', '#26753a'], i)}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  }
  let bushes = '';
  for (let i = 0; i < 7; i++) {
    const x = 900 + r() * 340;
    const y = 1000 + r() * 160;
    bushes += `<circle cx="${x}" cy="${y}" r="${34 + r() * 20}" fill="#3f8f3f"/>`;
    for (let k = 0; k < 4; k++) bushes += `<circle cx="${x + (r() - 0.5) * 50}" cy="${y + (r() - 0.5) * 40}" r="6" fill="#d6456b"/>`;
  }
  let reeds = '';
  for (let i = 0; i < 14; i++) {
    const x = 1240 + r() * 460;
    reeds += `<path d="M${x} ${1330} v-${50 + r() * 50}" stroke="#4a7a3a" stroke-width="6" stroke-linecap="round"/>`;
  }
  let rain = '';
  for (let i = 0; i < 30; i++) {
    const x = 1720 + r() * 380;
    const y = 640 + r() * 300;
    rain += `<path d="M${x} ${y} l-8 22" stroke="#6f9ad6" stroke-width="4" stroke-linecap="round" opacity=".6"/>`;
  }
  return `
    <defs><linearGradient id="dn-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffb980"/><stop offset=".5" stop-color="#ffd9a6"/><stop offset="1" stop-color="#ffe9c4"/>
    </linearGradient></defs>
    <rect width="3800" height="1500" fill="url(#dn-sky)"/>
    <circle cx="300" cy="260" r="110" fill="#fff3c4" opacity=".8"/>
    <path d="M3000 1500 L3460 160 L3680 600 L3800 1500 Z" fill="#a37a63"/>
    <path d="M3400 330 L3460 160 L3540 320 L3500 300 L3470 340 L3440 300 Z" fill="#fff"/>
    <path d="M0 1150 Q300 900 640 1000 T1100 1100 Q1300 1250 1480 1230 T1900 1000 T2400 1150 T2900 1150 T3400 1000 L3800 1100 V1500 H0 Z" fill="#7fb86a"/>
    <path d="M0 1260 Q400 1150 800 1240 T1600 1260 T2400 1250 T3200 1260 L3800 1240 V1500 H0 Z" fill="#5c9a4a"/>
    <ellipse cx="1480" cy="1300" rx="260" ry="70" fill="#5f8f6a"/>
    <ellipse cx="1480" cy="1300" rx="220" ry="50" fill="#6fa6a0" opacity=".8"/>
    ${reeds}${ferns}${bushes}
    <ellipse cx="1900" cy="620" rx="190" ry="60" fill="#9aa6b8" opacity=".75"/>
    <ellipse cx="1820" cy="590" rx="110" ry="50" fill="#aab4c4" opacity=".75"/>
    ${rain}
    <path d="M2320 1100 L2460 800 Q2520 780 2580 800 L2720 1100 Z" fill="#8a4f3f"/>
    <path d="M2460 800 Q2520 780 2580 800 L2560 830 Q2520 815 2480 832 Z" fill="#e8643c"/>
    <circle cx="2510" cy="700" r="40" fill="#bbb" opacity=".5"/><circle cx="2550" cy="640" r="55" fill="#ccc" opacity=".4"/>
    <path d="M2700 1500 L2780 1020 L2850 1500 Z M2950 1500 L3010 1060 L3070 1500 Z" fill="#c9774a" opacity=".8"/>
    <path d="M3080 960 Q3120 860 3220 860 Q3300 880 3300 960 Z" fill="#8a7a66"/>
    <path d="M140 1110 Q220 1060 300 1110 Z" fill="#b48a5a"/>`;
}

export default {
  id: 'dinosaurs',
  op: 'sub',
  name: 'Dinosaurs',
  tagline: 'Dino Flash Cards',
  themeColor: '#d8623a',
  goWord: 'Stomp!',
  keepGoing: 'Keep stomping!',
  stops: [
    { name: 'Nest', icon: 'nest' },
    { name: 'Fern Forest', icon: 'fern-forest' },
    { name: 'Berry Bushes', icon: 'berry-bushes' },
    { name: 'Swamp', icon: 'swamp' },
    { name: 'Rainy Hills', icon: 'rainy-hills' },
    { name: 'Volcano', icon: 'volcano' },
    { name: 'Canyon', icon: 'canyon' },
    { name: 'Lookout Rock', icon: 'lookout-rock' },
    { name: 'Dino Peak', icon: 'dino-peak' },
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
  guide: { name: 'Pip', voice: 760 },
  playerIcon: footprintIcon,
  counter: { shape: 'foot', colors: ['#3fa34d', '#e8890c'] },

  map: {
    size: [3800, 1500],
    // Left to right over hills, down into the swamp, past the volcano, then switchbacks up the peak.
    stops: [
      [220, 1060],
      [640, 960],
      [1060, 1050],
      [1480, 1230],
      [1900, 1000],
      [2320, 1110],
      [2760, 1180],
      [3180, 900],
      [3460, 330],
    ],
    via: [
      [[430, 980]],
      [[850, 1000]],
      [[1270, 1160]],
      [[1690, 1140]],
      [[2110, 1060]],
      [[2540, 1160]],
      [[2980, 1080]],
      [
        [3400, 790],
        [3220, 650],
        [3420, 500],
      ],
    ],
    style: 'curve',
    fog: '#5a3b2c',
    // Bonus quests take trails up side hills.
    quests: [
      {
        stops: [
          [560, 680],
          [760, 480],
          [560, 280],
        ],
      },
      {
        stops: [
          [1400, 900],
          [1600, 700],
          [1400, 500],
        ],
      },
      {
        stops: [
          [2560, 860],
          [2360, 640],
          [2160, 440],
        ],
        labels: ['left', 'left', 'left'],
      },
      {
        stops: [
          [3600, 620],
          [3600, 900],
          [3600, 1180],
        ],
        labels: ['left', 'left', 'left'],
      },
    ],
    world: dinoWorld,
  },

  story: {
    backdrops: {
      forest: { filter: 'hue-rotate(-20deg) saturate(1.2)' },
      swamp: { filter: 'hue-rotate(-50deg) brightness(.8) saturate(.8)' },
      volcano: { filter: 'brightness(.75) saturate(1.3)', tint: 'rgba(200, 50, 20, .2)' },
      canyon: { filter: 'sepia(.4) saturate(1.3)' },
      rain: { filter: 'brightness(.8) saturate(.7) hue-rotate(15deg)', tint: 'rgba(90, 120, 170, .18)' },
      peak: { filter: 'brightness(1.12) saturate(1.2)', tint: 'rgba(255, 180, 200, .15)' },
    },
    props: {
      'cracked-egg': crackedEggArt,
      footprints: footprintsArt,
      triceratops: triceratopsArt,
      snap: snapArt,
      pterosaur: pterosaurArt,
      'stepping-stones': stonesArt,
      echo: echoArt,
      'leaf-nest': leafNestArt,
      mama: mamaArt,
      herd: herdArt,
      // Bonus quest props
      dragonflies: dragonfliesArt,
      'lily-pads': lilyPadsArt,
      'echo-rocks': echoRocksArt,
      'dance-circle': danceCircleArt,
    },
    actions: {
      'egg-wobbles': { target: 'cracked-egg', anim: 'shake' },
      'prints-glow': { target: 'footprints', anim: 'glow' },
      'snap-smiles': { target: 'snap', anim: 'bounce' },
      'stones-glow': { target: 'stepping-stones', anim: 'glow' },
      'echo-rings': { target: 'echo', anim: 'grow' },
      'herd-stomps': { target: 'herd', anim: 'bounce' },
      'trike-nods': { target: 'triceratops', anim: 'bounce' },
      'ptero-swoops': { target: 'pterosaur', anim: 'float' },
      'nest-appears': { target: 'leaf-nest', anim: 'grow' },
    },
    beats: {
      'stomp-across': { target: 'guide', anim: 'cross', ms: 2000 },
      rumble: { target: 'scene', anim: 'shake', ms: 1600 },
    },
  },

  music: {
    root: 57,
    scale: 'major',
    lead: 'brass',
    pad: 'warm',
    bass: 'tuba',
    drums: 'tribal',
    map: { bpm: 96, chords: [1, 4, 1, 5], melody: "1 . 1 3 5 . 3 . | 4 . 6 . 1' . 6 . | 5 . 3 . 1 . 3 5 | 2 . 5, . 2 . . ." },
    levelBpm: 76,
    files: {},
  },
};
