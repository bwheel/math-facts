// Undersea: the default theme. An octopus guide, going deeper into the ocean.

import { mascot, svg } from '../ui/art.js';
import { crossers, el, pick, place, risers, seeded, swayers } from './scene.js';

const FISH_COLORS = [
  ['#ffd166', '#f4a261'],
  ['#ff9f68', '#e76f51'],
  ['#8be9c7', '#3cb48d'],
  ['#c3a6ff', '#8f6ae0'],
  ['#7fd8ff', '#3aa6d9'],
  ['#ff8fb1', '#e85a80'],
];

function fishSVG([body, fin]) {
  return svg(
    `<path d="M14 20 L2 10 L4 20 L2 30 Z" fill="${fin}"/>
     <ellipse cx="30" cy="20" rx="18" ry="12" fill="${body}"/>
     <path d="M26 9 Q32 3 38 10" fill="${fin}"/>
     <path d="M24 12 Q28 20 24 28" fill="none" stroke="${fin}" stroke-width="2" opacity=".6"/>
     <circle cx="40" cy="17" r="3.4" fill="#fff"/><circle cx="41" cy="17" r="1.8" fill="#1d2a4a"/>`,
    '0 0 50 40',
  );
}

function seaweedSVG(h, color) {
  return `<svg viewBox="0 0 40 ${h}" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
    <path d="M20 ${h} C 6 ${h * 0.8}, 34 ${h * 0.6}, 18 ${h * 0.4} S 30 ${h * 0.1}, 20 0"
      fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"/>
  </svg>`;
}

function octopus() {
  const tentacles = [
    'M36 70 C26 84 14 88 16 100 C17 106 25 106 26 100',
    'M48 74 C44 88 36 96 40 106 C42 111 49 109 48 104',
    'M60 76 C60 90 56 98 60 108 C62 112 68 110 66 105',
    'M72 74 C76 88 84 96 80 106 C78 111 71 109 72 104',
    'M84 70 C94 84 106 88 104 100 C103 106 95 106 94 100',
  ]
    .map((d, i) => `<path class="tent t${i + 1}" d="${d}"/>`)
    .join('');
  return mascot(`
    <g class="m-tentacles" fill="none" stroke="#ff7aa2" stroke-width="10" stroke-linecap="round">${tentacles}</g>
    <ellipse cx="60" cy="48" rx="35" ry="33" fill="#ff8fb1"/>
    <ellipse cx="60" cy="58" rx="30" ry="18" fill="#ff7aa2" opacity=".35"/>
    <ellipse cx="46" cy="30" rx="11" ry="6.5" fill="#fff" opacity=".4" transform="rotate(-20 46 30)"/>
    <circle cx="80" cy="30" r="3" fill="#ffc2d4"/>
    <circle cx="86" cy="40" r="2" fill="#ffc2d4"/>
    <g class="m-eyes-open">
      <circle cx="47" cy="50" r="9.5" fill="#fff"/>
      <circle cx="73" cy="50" r="9.5" fill="#fff"/>
      <g class="m-pupils">
        <circle cx="48" cy="52" r="5.5" fill="#1d2a4a"/>
        <circle cx="74" cy="52" r="5.5" fill="#1d2a4a"/>
        <circle cx="50" cy="49.5" r="2" fill="#fff"/>
        <circle cx="76" cy="49.5" r="2" fill="#fff"/>
      </g>
    </g>
    <g class="m-eyes-happy" fill="none" stroke="#1d2a4a" stroke-width="4.5" stroke-linecap="round">
      <path d="M39 53 Q47 42 55 53"/>
      <path d="M65 53 Q73 42 81 53"/>
    </g>
    <ellipse cx="36" cy="63" rx="6" ry="3.5" fill="#ff5f8f" opacity=".55"/>
    <ellipse cx="84" cy="63" rx="6" ry="3.5" fill="#ff5f8f" opacity=".55"/>
    <path class="m-mouth-smile" d="M52 65 Q60 73 68 65" fill="none" stroke="#1d2a4a" stroke-width="3.5" stroke-linecap="round"/>
    <path class="m-mouth-big" d="M49 63 Q60 80 71 63 Z" fill="#7a1f3d" stroke="#1d2a4a" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse class="m-mouth-o" cx="60" cy="68" rx="4.5" ry="5.5" fill="#7a1f3d" stroke="#1d2a4a" stroke-width="2"/>`);
}

// ---------------------------------------------------------------- music notes

/** A drawn eighth note, about s tall, its head's center at (x, y). */
const note = (x, y, s, fill) =>
  `<ellipse cx="${x}" cy="${y}" rx="${s * 0.26}" ry="${s * 0.2}" transform="rotate(-20 ${x} ${y})" fill="${fill}"/>
   <path d="M${x + s * 0.22} ${y - s * 0.05} V${y - s * 0.8} q${s * 0.08} ${s * 0.3} ${s * 0.34} ${s * 0.36}" fill="none" stroke="${fill}" stroke-width="${s * 0.1}" stroke-linecap="round"/>`;

/** Two beamed eighth notes, about s tall, the left head's center at (x, y). */
const notes = (x, y, s, fill) =>
  `<ellipse cx="${x}" cy="${y}" rx="${s * 0.22}" ry="${s * 0.17}" transform="rotate(-20 ${x} ${y})" fill="${fill}"/>
   <ellipse cx="${x + s * 0.6}" cy="${y - s * 0.12}" rx="${s * 0.22}" ry="${s * 0.17}" transform="rotate(-20 ${x + s * 0.6} ${y - s * 0.12})" fill="${fill}"/>
   <path d="M${x + s * 0.19} ${y} V${y - s * 0.78} L${x + s * 0.79} ${y - s * 0.9} V${y - s * 0.12}" fill="none" stroke="${fill}" stroke-width="${s * 0.1}" stroke-linejoin="round"/>
   <path d="M${x + s * 0.19} ${y - s * 0.78} L${x + s * 0.79} ${y - s * 0.9}" stroke="${fill}" stroke-width="${s * 0.2}"/>`;

// ---------------------------------------------------------------- story props (100×100)

const pearlArt = `
  <path d="M14 72 Q50 94 86 72 Q80 88 50 92 Q20 88 14 72 Z" fill="#f7a8c4" stroke="#e07aa0" stroke-width="2"/>
  <circle cx="50" cy="56" r="30" fill="#fff4c2" opacity=".35"/>
  <circle cx="50" cy="58" r="19" fill="#fffaf0" stroke="#efdcb4" stroke-width="2"/>
  <circle cx="44" cy="52" r="6" fill="#fff"/>`;

const glowSandArt = (() => {
  let dots = '';
  for (let i = 0; i < 10; i++) {
    const x = 6 + i * 9.6;
    const y = 66 - 16 * Math.sin(i * 0.8);
    dots += `<circle cx="${x}" cy="${y}" r="${4 + (i % 3)}" fill="#fff59d"/><circle cx="${x}" cy="${y}" r="9" fill="#fff59d" opacity=".25"/>`;
  }
  return `<ellipse cx="50" cy="82" rx="46" ry="10" fill="#f2d99c"/>${dots}`;
})();

const seahorseArt = `
  <path d="M58 22 Q72 18 72 30 Q72 38 63 40 Q74 52 70 64 Q66 78 55 80 Q46 82 48 90 Q50 97 59 95" fill="none" stroke="#ffb347" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M66 24 L86 22 L86 29 L68 32 Z" fill="#ffb347"/>
  <path d="M52 16 L56 8 L60 16 L64 9 L66 18" fill="#ff8f6b"/>
  <path d="M54 48 Q40 52 44 64" fill="none" stroke="#ff8f6b" stroke-width="6" stroke-linecap="round"/>
  <circle cx="63" cy="27" r="4" fill="#fff"/><circle cx="64" cy="27" r="2.3" fill="#1d2a4a"/>
  <ellipse cx="68" cy="35" rx="3.5" ry="2" fill="#ff7aa2" opacity=".6"/>`;

const crabArt = `
  <path d="M30 76 L18 88 M36 80 L28 94 M70 76 L82 88 M64 80 L72 94" stroke="#e8553a" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="50" cy="70" rx="27" ry="17" fill="#ff6b4a"/>
  <path d="M42 56 V44 M58 56 V44" stroke="#ff6b4a" stroke-width="4"/>
  <circle cx="42" cy="42" r="6" fill="#fff"/><circle cx="58" cy="42" r="6" fill="#fff"/>
  <circle cx="43" cy="43" r="3" fill="#1d2a4a"/><circle cx="59" cy="43" r="3" fill="#1d2a4a"/>
  <path d="M42 74 Q50 80 58 74" stroke="#7a1f1f" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M26 64 Q14 62 14 52" stroke="#ff6b4a" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M8 48 Q14 40 20 48 Q14 52 8 48 Z" fill="#ff6b4a"/>`;

const lanternArt = `
  <circle cx="50" cy="44" r="30" fill="#fff3a0" opacity=".3"/>
  <path d="M50 18 V26" stroke="#9c7b4a" stroke-width="3"/>
  <path d="M30 56 Q50 10 70 56 Z" fill="#ffe08a" stroke="#e0a85a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M40 54 L46 32 M50 54 V28 M60 54 L54 32" stroke="#e0a85a" stroke-width="2"/>
  <circle cx="50" cy="46" r="7" fill="#fffbe0"/>`;

const crabLanternArt = `${crabArt}${place(lanternArt, 58, 6, 0.55)}<path d="M74 62 Q84 54 82 40" stroke="#ff6b4a" stroke-width="6" fill="none" stroke-linecap="round"/>`;

const chestArt = `
  <path d="M18 52 L26 24 H74 L82 52 Z" fill="#b8763a" stroke="#6e3f17" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="50" cy="52" rx="30" ry="8" fill="#ffd23f"/>
  <circle cx="38" cy="48" r="5" fill="#ffe680"/><circle cx="58" cy="47" r="5" fill="#ffe680"/>
  <rect x="58" y="30" width="28" height="10" rx="5" fill="#f3e3bd" stroke="#b89a60" stroke-width="2" transform="rotate(-18 72 35)"/>
  <rect x="18" y="52" width="64" height="34" rx="4" fill="#a0632d" stroke="#6e3f17" stroke-width="3"/>
  <path d="M18 64 H82" stroke="#6e3f17" stroke-width="3"/>
  <rect x="44" y="58" width="12" height="14" rx="2" fill="#ffd23f" stroke="#6e3f17" stroke-width="2"/>`;

const jelly = (x, y, c) => `
  <path d="M${x - 9} ${y + 2} q-3 10 0 18 M${x} ${y + 2} q4 12 0 24 M${x + 9} ${y + 2} q-3 10 0 18" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="${x}" cy="${y - 6}" r="18" fill="${c}" opacity=".25"/>
  <path d="M${x - 14} ${y + 2} Q${x} ${y - 26} ${x + 14} ${y + 2} Z" fill="${c}"/>
  <circle cx="${x - 5}" cy="${y - 5}" r="2" fill="#1d2a4a"/><circle cx="${x + 5}" cy="${y - 5}" r="2" fill="#1d2a4a"/>`;
const jellyArt = jelly(20, 44, '#ff9fd6') + jelly(50, 36, '#b79cff') + jelly(80, 48, '#8fe3ff');

const anglerArt = `
  <path d="M58 40 Q64 14 84 16" stroke="#4a3c75" stroke-width="3" fill="none"/>
  <circle cx="84" cy="16" r="14" fill="#fff3a0" opacity=".35"/>
  <circle cx="84" cy="16" r="7" fill="#fff3a0"/>
  <path d="M22 60 L6 46 V74 Z" fill="#4a3c75"/>
  <ellipse cx="52" cy="60" rx="31" ry="25" fill="#6a5aa0"/>
  <path d="M44 84 L50 94 L56 84" fill="#4a3c75"/>
  <circle cx="64" cy="54" r="9" fill="#fff"/><circle cx="65" cy="56" r="5" fill="#1d2a4a"/><circle cx="67" cy="53" r="1.8" fill="#fff"/>
  <path d="M62 72 Q70 77 78 70" stroke="#2b2148" stroke-width="3" fill="none" stroke-linecap="round"/>
  <ellipse cx="76" cy="64" rx="5" ry="3" fill="#ff8fb1" opacity=".6"/>`;

const turtleArt = `
  <path d="M22 66 L10 78 M78 66 L90 78 M30 50 L16 42 M70 50 L84 42" stroke="#5fae6e" stroke-width="9" stroke-linecap="round"/>
  <ellipse cx="50" cy="60" rx="32" ry="22" fill="#5fae6e"/>
  <path d="M20 58 Q50 18 80 58 Z" fill="#8a6a3e" stroke="#5c4424" stroke-width="3" stroke-linejoin="round"/>
  <path d="M38 52 L44 36 L56 36 L62 52 Z M30 56 L38 40 M70 56 L62 40" fill="none" stroke="#5c4424" stroke-width="2.5"/>
  <ellipse cx="86" cy="56" rx="12" ry="10" fill="#6cbf7b"/>
  <circle cx="90" cy="53" r="3" fill="#1d2a4a"/>
  <path d="M88 61 Q92 63 95 60" stroke="#1d2a4a" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M83 47 Q88 44 94 47" stroke="#3f7f4c" stroke-width="2" fill="none"/>`;

const bubblesArt = (() => {
  let b = '<path d="M30 96 Q34 82 46 80 Q58 80 62 92 Z" fill="#6b5a7a"/><path d="M40 84 Q46 76 52 84" fill="#ff9f68" opacity=".7"/>';
  const pts = [
    [46, 70, 7],
    [52, 56, 5],
    [42, 44, 8],
    [54, 30, 6],
    [44, 18, 9],
    [60, 12, 4],
    [36, 60, 4],
  ];
  for (const [x, y, r] of pts)
    b += `<circle cx="${x}" cy="${y}" r="${r}" fill="#bff3ff" opacity=".5" stroke="#fff" stroke-width="1.5"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 4}" fill="#fff"/>`;
  return b;
})();

const whaleArt = `
  <path d="M10 46 Q4 34 12 26 Q16 38 24 42 Z" fill="#4d7fc4"/>
  <path d="M14 48 Q20 24 54 24 Q90 24 92 54 Q92 76 60 78 Q30 80 20 64 Z" fill="#5b93d9"/>
  <path d="M22 62 Q52 78 88 60 Q86 74 60 77 Q34 78 22 62 Z" fill="#cfe6ff"/>
  <path d="M46 66 Q52 74 58 66" stroke="#3a6aa8" stroke-width="2" fill="none"/>
  <circle cx="74" cy="48" r="4" fill="#1d2a4a"/><circle cx="75.5" cy="46.5" r="1.4" fill="#fff"/>
  <path d="M76 60 Q82 64 88 58" stroke="#1d2a4a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M60 22 Q56 10 50 8 M60 22 Q64 10 70 8" stroke="#bff3ff" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${note(84, 20, 14, '#fff59d')}${notes(90, 36, 11, '#fff59d')}`;

const pearlAnglerArt = `${place(anglerArt, 0, 8, 0.8)}${place(pearlArt, 52, 34, 0.6)}`;

// ---------------------------------------------------------------- quest props (100×100)

const kelpFlagsArt = (() => {
  let flags = '';
  ['#ff6b6b', '#ffd166', '#8be9c7', '#c3a6ff', '#ff9f68'].forEach((c, i) => {
    const x = 24 + i * 13;
    const y = 27 + Math.sin((i / 4) * Math.PI) * 8;
    flags += `<path d="M${x - 5} ${y} L${x + 5} ${y} L${x} ${y + 13} Z" fill="${c}"/>`;
  });
  return `
  <path d="M14 98 Q4 72 16 50 T12 10" stroke="#2c9c5a" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M86 98 Q96 72 84 50 T88 10" stroke="#2c9c5a" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M14 24 Q50 42 86 24" stroke="#fff" stroke-width="2.5" fill="none"/>${flags}
  <rect x="20" y="86" width="60" height="10" fill="#fff"/>
  <path d="M20 86 h10 v5 h-10z M40 86 h10 v5 h-10z M60 86 h10 v5 h-10z M30 91 h10 v5 h-10z M50 91 h10 v5 h-10z M70 91 h10 v5 h-10z" fill="#1d2a4a"/>`;
})();

const shellPileArt = `
  <ellipse cx="50" cy="90" rx="44" ry="8" fill="#f2d99c"/>
  <path d="M14 88 Q16 62 34 60 Q52 62 54 88 Z" fill="#ffb4c8" stroke="#e07aa0" stroke-width="2"/>
  <path d="M34 62 L22 88 M34 62 L30 88 M34 62 L38 88 M34 62 L46 88" stroke="#e07aa0" stroke-width="2"/>
  <path d="M48 88 Q50 58 70 56 Q90 58 90 88 Z" fill="#ffe0a3" stroke="#d9a441" stroke-width="2"/>
  <path d="M70 58 L56 88 M70 58 L66 88 M70 58 L76 88 M70 58 L84 88" stroke="#d9a441" stroke-width="2"/>
  <path d="M34 58 Q30 36 50 34 Q70 36 66 58 Z" fill="#c3e4ff" stroke="#6fa8dc" stroke-width="2"/>
  <path d="M50 36 L40 58 M50 36 L50 58 M50 36 L60 58" stroke="#6fa8dc" stroke-width="2"/>
  <path d="M62 28 a9 9 0 1 1 -2 -12 a5 5 0 1 1 -4 6" fill="none" stroke="#ff9f68" stroke-width="4" stroke-linecap="round"/>`;

const noteBubble = (x, y, r, kind) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#bff3ff" opacity=".55" stroke="#fff" stroke-width="2"/><circle cx="${x - r / 2.6}" cy="${y - r / 2.6}" r="${r / 5}" fill="#fff"/>${kind === 2 ? notes(x - r * 0.38, y + r * 0.35, r * 1.1, '#3a6aa8') : note(x - r * 0.1, y + r * 0.35, r * 1.1, '#3a6aa8')}`;
const noteBubblesArt = noteBubble(30, 66, 18, 1) + noteBubble(66, 44, 22, 2) + noteBubble(40, 22, 13, 1) + noteBubble(80, 82, 11, 1);

const reefLightsArt = (() => {
  let lights = '';
  [
    [18, 40],
    [34, 22],
    [52, 34],
    [70, 18],
    [86, 36],
    [44, 56],
    [76, 58],
  ].forEach(([x, y], i) => {
    const c = pick(['#fff59d', '#8fe3ff', '#ff9fd6'], i);
    lights += `<circle cx="${x}" cy="${y}" r="11" fill="${c}" opacity=".3"/><circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`;
  });
  return `
  <path d="M10 96 V70 M10 80 l-8 -12 M10 76 l10 -14 M50 96 V64 M50 78 l-12 -14 M50 72 l12 -16 M88 96 V72 M88 82 l10 -12 M88 78 l-10 -12" stroke="#ff7fa8" stroke-width="7" fill="none" stroke-linecap="round"/>
  ${lights}`;
})();

// ---------------------------------------------------------------- map

const submarine = svg(
  `<path d="M8 34 Q8 22 26 22 H46 Q62 22 62 34 Q62 46 46 46 H26 Q8 46 8 34 Z" fill="#ffd23f" stroke="#c98f00" stroke-width="2.5"/>
   <rect x="28" y="12" width="15" height="12" rx="4" fill="#ffd23f" stroke="#c98f00" stroke-width="2.5"/>
   <path d="M36 12 V5 H43" stroke="#6b7c8f" stroke-width="3" fill="none" stroke-linecap="round"/>
   <circle cx="24" cy="34" r="5.5" fill="#bfe8ff" stroke="#c98f00" stroke-width="2"/>
   <circle cx="39" cy="34" r="5.5" fill="#bfe8ff" stroke="#c98f00" stroke-width="2"/>
   <path d="M8 30 L1 24 V44 L8 38 Z" fill="#ff8c1a"/>`,
  '0 0 66 52',
);

/** Rocky side caves where the bonus quest branches go. */
function sideCaves() {
  return [
    [1190, 720],
    [1190, 1440],
    [1190, 2720],
    [1220, 3240],
  ]
    .map(
      ([
        x,
        y,
      ]) => `<path d="M${x - 360} ${y + 330} Q${x - 400} ${y - 300} ${x} ${y - 330} Q${x + 420} ${y - 300} ${x + 380} ${y + 330} Z" fill="#06213f" opacity=".35"/>
      <path d="M${x - 360} ${y + 330} Q${x - 330} ${y + 250} ${x - 260} ${y + 270} M${x + 380} ${y + 330} Q${x + 330} ${y + 240} ${x + 270} ${y + 270}" stroke="#4a3c5a" stroke-width="24" fill="none" stroke-linecap="round" opacity=".6"/>`,
    )
    .join('');
}

function reefWorld() {
  const r = seeded(7);
  let kelp = '';
  for (let i = 0; i < 26; i++) {
    const x = 40 + r() * 1620;
    const y = 440 + r() * 320;
    const h = 120 + r() * 140;
    kelp += `<path d="M${x} ${y + h} q-18 -${h / 3} 4 -${h / 2} t-4 -${h / 2}" stroke="#2c9c5a" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/>`;
  }
  let coral = '';
  for (let i = 0; i < 22; i++) {
    const x = 40 + r() * 1620;
    const y = 1280 + r() * 240;
    const c = pick(['#ff7fa8', '#ffb347', '#c3a6ff', '#ff9f68'], i);
    coral += `<path d="M${x} ${y} v-40 m0 18 l-16 -22 m16 10 l14 -26" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>`;
  }
  let vents = '';
  for (const [x, y] of [
    [120, 1800],
    [560, 1830],
    [860, 1760],
  ]) {
    vents += `<path d="M${x - 40} ${y + 40} L${x - 14} ${y - 30} H${x + 14} L${x + 40} ${y + 40} Z" fill="#4a3c5a" opacity=".75"/>`;
    for (let k = 0; k < 6; k++) vents += `<circle cx="${x + (r() - 0.5) * 30}" cy="${y - 50 - k * 40}" r="${4 + r() * 7}" fill="#bff3ff" opacity=".35"/>`;
  }
  let glow = '';
  for (let i = 0; i < 60; i++) glow += `<circle cx="${r() * 1700}" cy="${2500 + r() * 1000}" r="${2 + r() * 4}" fill="#bff3ff" opacity="${0.2 + r() * 0.4}"/>`;
  return `
    <defs><linearGradient id="uw-depth" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8fe7fb"/><stop offset=".1" stop-color="#3cb6e6"/>
      <stop offset=".4" stop-color="#1772b4"/><stop offset=".7" stop-color="#0c3d73"/><stop offset="1" stop-color="#04122a"/>
    </linearGradient></defs>
    <rect width="1700" height="3500" fill="url(#uw-depth)"/>
    <path d="M0 30 Q60 10 120 30 T240 30 T360 30 T480 30 T600 30 T720 30 T840 30 T960 30 T1080 30 T1200 30 T1320 30 T1440 30 T1560 30 T1680 30 T1800 30 V0 H0 Z" fill="#fff" opacity=".5"/>
    <circle cx="840" cy="-20" r="90" fill="#fff6b0" opacity=".6"/>
    <path d="M120 0 L60 600 L200 600 Z M520 0 L460 700 L600 700 Z M860 0 L820 520 L920 520 Z M1300 0 L1240 640 L1380 640 Z" fill="#fff" opacity=".07"/>
    <path d="M120 330 Q200 290 300 320 Q420 350 480 330 V380 H120 Z" fill="#f2d99c" opacity=".8"/>
    <circle cx="170" cy="330" r="10" fill="#ff9fc1"/><circle cx="440" cy="340" r="8" fill="#ffd166"/>
    ${kelp}
    <path d="M60 1110 Q90 960 220 950 Q330 960 360 1060 Q370 1110 340 1120 H70 Z" fill="#6f7d8c" opacity=".7"/>
    <path d="M120 1010 Q170 980 220 1000" stroke="#8d9cab" stroke-width="8" fill="none" opacity=".6"/>
    ${coral}${vents}
    <g opacity=".55" transform="translate(800 2120) rotate(-12)">
      <path d="M-140 0 Q-120 60 0 60 Q120 60 140 0 Z" fill="#4a3424"/>
      <path d="M-20 0 V-150 M-20 -130 H40" stroke="#4a3424" stroke-width="10"/>
      <path d="M-20 -140 Q20 -110 -20 -60" fill="#e8e0d0" opacity=".5"/>
    </g>
    <path d="M620 2440 Q660 2340 820 2350 Q960 2360 990 2440 Q960 2500 820 2500 Q680 2500 620 2440 Z M600 2440 L540 2400 L560 2470 Z" fill="#0b2f5c" opacity=".55"/>
    ${glow}
    <path d="M0 3000 Q140 3150 90 3500 H0 Z M1700 2950 Q1560 3150 1630 3500 H1700 Z" fill="#020a1a" opacity=".8"/>
    ${sideCaves()}`;
}

export default {
  id: 'undersea',
  op: 'add',
  name: 'Undersea',
  tagline: 'Undersea Flash Cards',
  themeColor: '#1679b8',
  goWord: 'Swim!',
  keepGoing: 'Keep swimming!',
  stops: [
    { name: 'Tide Pool', icon: 'tide-pool' },
    { name: 'Kelp Forest', icon: 'kelp-forest' },
    { name: 'Turtle Rock', icon: 'turtle-rock' },
    { name: 'Coral Reef', icon: 'coral-reef' },
    { name: 'Bubble Vents', icon: 'bubble-vents' },
    { name: 'Shipwreck', icon: 'shipwreck' },
    { name: 'Whale Pass', icon: 'whale-pass' },
    { name: 'Twilight Zone', icon: 'twilight-zone' },
    { name: 'Deep Trench', icon: 'deep-trench' },
  ],
  phrases: {
    correct: ['Fin-tastic!', 'Whale done!', 'Splash-tastic!'],
    miss: ['Keep swimming!'],
  },
  burst: { kinds: ['bubble'], colors: ['#ffffff'] },
  sound: 'bubbles',
  mascot: octopus,
  parade: (i) => fishSVG(pick(FISH_COLORS, i)),

  scene(root, { reducedMotion }) {
    root.append(el('uw-rays'));
    swayers(root, {
      count: 9,
      cls: 'uw-seaweed',
      make: (i, h) => seaweedSVG(h, pick(['#2fbf71', '#21a663', '#4cd68a', '#1f8f58'], i)),
    });
    crossers(root, {
      count: reducedMotion ? 3 : 5,
      reducedMotion,
      cls: 'uw-fish',
      make: (i) => fishSVG(pick(FISH_COLORS, i)),
    });
    risers(root, { count: 18, reducedMotion, cls: 'uw-bubble', size: [6, 22] });
  },
  guide: { name: 'Ollie', voice: 640 },
  playerIcon: submarine,
  counter: { shape: 'bubble', colors: ['#3aa6d9', '#ff7aa2'] },

  map: {
    size: [1700, 3500],
    // Labels as on the old 1000-wide map; the side caves are to the right.
    labels: ['right', 'left', 'right', 'left', 'right', 'left', 'right', 'left', 'right'],
    // A dive downward: zigzag from the surface to the trench.
    stops: [
      [300, 260],
      [690, 620],
      [320, 980],
      [690, 1340],
      [330, 1700],
      [680, 2060],
      [330, 2420],
      [680, 2780],
      [520, 3200],
    ],
    via: [[[520, 420]], [[520, 800]], [[520, 1160]], [[520, 1520]], [[520, 1880]], [[520, 2240]], [[520, 2600]], [[620, 3000]]],
    style: 'curve',
    fog: '#0a2340',
    // Bonus quests go off into side caves.
    quests: [
      {
        stops: [
          [1010, 470],
          [1200, 700],
          [1390, 930],
        ],
      },
      {
        stops: [
          [1010, 1190],
          [1200, 1420],
          [1390, 1650],
        ],
      },
      {
        stops: [
          [1010, 2470],
          [1200, 2700],
          [1390, 2930],
        ],
        via: [[[640, 2600]]],
      },
      {
        stops: [
          [1000, 3330],
          [1230, 3170],
          [1450, 3360],
        ],
        via: [[[760, 3330]]],
      },
    ],
    world: reefWorld,
  },

  story: {
    backdrops: {
      'reef-dim': { filter: 'brightness(.55) saturate(.7)' },
      deep: { filter: 'brightness(.4) saturate(.8) hue-rotate(15deg)' },
      trench: { filter: 'brightness(.22) saturate(.6)' },
      'reef-glow': { filter: 'brightness(1.1) saturate(1.25)', tint: 'rgba(255, 236, 160, .18)' },
    },
    props: {
      pearl: pearlArt,
      'glow-sand': glowSandArt,
      seahorse: seahorseArt,
      turtle: turtleArt,
      'crab-lantern': crabLanternArt,
      bubbles: bubblesArt,
      chest: chestArt,
      whale: whaleArt,
      jellyfish: jellyArt,
      anglerfish: anglerArt,
      'pearl-angler': pearlAnglerArt,
      // Bonus quest props
      'kelp-flags': kelpFlagsArt,
      'shell-pile': shellPileArt,
      'note-bubbles': noteBubblesArt,
      'reef-lights': reefLightsArt,
    },
    actions: {
      'pearl-fades': { target: 'pearl', anim: 'fade' },
      'pearl-shines': { target: 'pearl', anim: 'glow' },
      'sand-glows': { target: 'glow-sand', anim: 'glow' },
      'chest-opens': { target: 'chest', anim: 'grow' },
      'jellies-glow': { target: 'jellyfish', anim: 'glow' },
      'angler-shy': { target: 'anglerfish', anim: 'shake' },
      'bubbles-rise': { target: 'bubbles', anim: 'float' },
      'whale-sings': { target: 'whale', anim: 'bounce' },
    },
    beats: {
      'swim-across': { target: 'guide', anim: 'cross', ms: 2000 },
      'swim-down': { target: 'guide', anim: 'sink', ms: 1600 },
    },
  },

  music: {
    root: 65,
    scale: 'major',
    lead: 'marimba',
    pad: 'glass',
    bass: 'round',
    drums: 'bubbly',
    map: { bpm: 100, chords: [1, 6, 4, 5], melody: "5 . 3 5 6 5 3 . | 1' . 6 . 5 . 3 . | 4 . 6 . 1' 6 4 . | 5 . 2 . 5 4 2 ." },
    levelBpm: 80,
    files: {},
  },
};
