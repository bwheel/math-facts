// Outer Space: a little robot astronaut flying further from Earth.

import { face, mascot, svg } from '../ui/art.js';
import { crossers, el, pick, place, prop, seeded, twinklers } from './scene.js';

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

// ---------------------------------------------------------------- story props (100×100)

const fuelTankArt = `
  <rect x="30" y="16" width="40" height="70" rx="18" fill="#eef2f8" stroke="#9fb3cc" stroke-width="3"/>
  <rect x="38" y="40" width="24" height="38" rx="8" fill="#1d2a4a"/>
  <rect x="41" y="54" width="18" height="21" rx="5" fill="#48e5a0"/>
  <path d="M42 16 V8 H58 V16" fill="#ff6b6b"/>
  <path d="M30 86 L22 94 M70 86 L78 94" stroke="#9fb3cc" stroke-width="5" stroke-linecap="round"/>`;

const batteryArt = `
  <path d="M26 90 V18" stroke="#9fb3cc" stroke-width="4"/>
  <path d="M26 20 H58 L52 30 L58 40 H26 Z" fill="#ff6b6b"/>
  <circle cx="40" cy="30" r="5" fill="#ffd166"/>
  <ellipse cx="60" cy="90" rx="36" ry="8" fill="#b9c1d3"/>
  <rect x="48" y="50" width="30" height="38" rx="6" fill="#9b8cff" stroke="#6a5ad6" stroke-width="3"/>
  <rect x="57" y="44" width="12" height="7" rx="2" fill="#6a5ad6"/>
  <path d="M65 56 L57 70 H66 L60 82" stroke="#ffd166" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;

const roverArt = `
  <path d="M60 40 V24 M60 24 L72 16" stroke="#9fb3cc" stroke-width="3" stroke-linecap="round"/>
  <path d="M66 12 Q78 8 80 20 Z" fill="#ffd166" stroke="#e0a800" stroke-width="2"/>
  <rect x="20" y="40" width="62" height="28" rx="8" fill="#ff9f43" stroke="#c96f1a" stroke-width="3"/>
  <rect x="26" y="46" width="26" height="14" rx="5" fill="#1d2a4a"/>
  <circle cx="33" cy="53" r="3" fill="#7ff3ff"/><circle cx="45" cy="53" r="3" fill="#7ff3ff"/>
  <path d="M34 58 Q39 61 44 58" stroke="#7ff3ff" stroke-width="2" fill="none"/>
  <g fill="#2b2f3a"><circle cx="28" cy="78" r="9"/><circle cx="51" cy="78" r="9"/><circle cx="74" cy="78" r="9"/></g>
  <g fill="#c9d4e0"><circle cx="28" cy="78" r="3.5"/><circle cx="51" cy="78" r="3.5"/><circle cx="74" cy="78" r="3.5"/></g>`;

const antennaArt = `
  <path d="M50 92 V48" stroke="#9fb3cc" stroke-width="5" stroke-linecap="round"/>
  <path d="M22 44 Q50 70 78 44 Z" fill="#eef2f8" stroke="#9fb3cc" stroke-width="3"/>
  <path d="M50 52 L50 22" stroke="#9fb3cc" stroke-width="3"/>
  <circle cx="50" cy="18" r="6" fill="#48e5a0"/>
  <path d="M62 14 Q70 18 66 28 M70 8 Q82 18 74 32" stroke="#48e5a0" stroke-width="3" fill="none" stroke-linecap="round"/>`;

const shieldArt = `
  <path d="M50 8 L86 22 Q86 66 50 92 Q14 66 14 22 Z" fill="#7fd8ff" opacity=".3" stroke="#7fd8ff" stroke-width="4"/>
  <circle cx="36" cy="38" r="9" fill="#a1887f"/><circle cx="60" cy="34" r="11" fill="#8d6e63"/>
  <circle cx="48" cy="58" r="12" fill="#a1887f"/><circle cx="68" cy="56" r="7" fill="#8d6e63"/>
  <circle cx="40" cy="74" r="6" fill="#8d6e63"/>
  <path d="M30 22 Q40 16 50 18" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>`;

const starMapArt = `
  <rect x="12" y="18" width="76" height="62" rx="8" fill="#1d2a4a" stroke="#7fd8ff" stroke-width="3"/>
  <path d="M24 64 L40 40 L58 52 L76 28" stroke="#7fd8ff" stroke-width="2.5" fill="none" stroke-dasharray="4 4"/>
  <g fill="#ffd166"><circle cx="24" cy="64" r="4"/><circle cx="40" cy="40" r="4"/><circle cx="58" cy="52" r="4"/></g>
  <path d="M76 20 L78.5 26 L85 26.5 L80 30.5 L81.5 37 L76 33.5 L70.5 37 L72 30.5 L67 26.5 L73.5 26 Z" fill="#ff8fb1"/>
  <path d="M40 80 L34 92 M60 80 L66 92" stroke="#9fb3cc" stroke-width="4" stroke-linecap="round"/>`;

const crystalArt = `
  <path d="M50 8 L66 34 L50 92 L34 34 Z" fill="#c3a6ff" stroke="#8f6ae0" stroke-width="3" stroke-linejoin="round"/>
  <path d="M50 8 L56 34 L50 92 M34 34 H66" stroke="#8f6ae0" stroke-width="2" fill="none"/>
  <path d="M24 50 L32 62 L26 86 L18 62 Z M76 46 L84 60 L78 84 L70 60 Z" fill="#7fd8ff" stroke="#3aa6d9" stroke-width="2"/>`;

function miniBot(x, y, s, color) {
  return place(
    `<path d="M50 20 V8" stroke="#9fb3cc" stroke-width="4"/><circle cx="50" cy="7" r="5" fill="${color}"/>
     <rect x="20" y="20" width="60" height="46" rx="20" fill="#eef2f8" stroke="#9fb3cc" stroke-width="3"/>
     <rect x="28" y="28" width="44" height="30" rx="12" fill="#1d2a4a"/>
     <path d="M36 42 q5 -6 10 0 M54 42 q5 -6 10 0" stroke="#7ff3ff" stroke-width="3" fill="none" stroke-linecap="round"/>
     <path d="M42 50 Q50 56 58 50" stroke="#7ff3ff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
     <rect x="30" y="66" width="40" height="26" rx="10" fill="#dfe7f2" stroke="#9fb3cc" stroke-width="3"/>
     <path d="M20 70 L8 58 M80 70 L92 56" stroke="#c9d4e0" stroke-width="6" stroke-linecap="round"/>`,
    x,
    y,
    s,
  );
}
const familyArt = miniBot(0, 18, 0.55, '#ff6b6b') + miniBot(46, 10, 0.6, '#48e5a0') + miniBot(30, 54, 0.42, '#ffd166');

const oldRocketArt = `
  <path class="flame" d="M42 86 Q50 100 58 86 Z" fill="#ffb26b"/>
  <path d="M34 66 L20 84 L34 80 Z M66 66 L80 84 L66 80 Z" fill="#ff6b6b"/>
  <path d="M50 6 Q70 26 68 70 H32 Q30 26 50 6 Z" fill="#eef2f8" stroke="#9fb3cc" stroke-width="3"/>
  <circle cx="50" cy="38" r="9" fill="#3aa6d9" stroke="#9fb3cc" stroke-width="3"/>
  <path d="M38 56 L44 60 M58 52 L62 58" stroke="#c96f1a" stroke-width="3" stroke-linecap="round"/>
  <rect x="32" y="66" width="36" height="8" rx="3" fill="#9fb3cc"/>`;

const stationArt = `
  <rect x="8" y="34" width="22" height="32" fill="#3a6aa8" stroke="#7fd8ff" stroke-width="2.5"/>
  <rect x="70" y="34" width="22" height="32" fill="#3a6aa8" stroke="#7fd8ff" stroke-width="2.5"/>
  <path d="M8 50 H30 M70 50 H92 M19 34 V66 M81 34 V66" stroke="#7fd8ff" stroke-width="1.5"/>
  <rect x="28" y="45" width="44" height="10" rx="3" fill="#9fb3cc"/>
  <circle cx="50" cy="50" r="17" fill="#eef2f8" stroke="#9fb3cc" stroke-width="3"/>
  <circle cx="50" cy="50" r="7" fill="#3aa6d9"/>
  <path d="M50 33 V18" stroke="#9fb3cc" stroke-width="3"/><circle cx="50" cy="16" r="4" fill="#ff6b6b"/>
  <rect x="42" y="67" width="16" height="16" rx="4" fill="#dfe7f2" stroke="#9fb3cc" stroke-width="2.5"/>`;

const cometArt = `
  <path d="M60 40 Q20 10 2 14 Q16 30 4 40 Q22 44 6 60 Q30 58 60 62 Z" fill="#bff3ff" opacity=".55"/>
  <circle cx="66" cy="52" r="24" fill="#d6f6ff" stroke="#7fd8ff" stroke-width="3"/>
  <path d="M52 40 L58 46 M76 36 L72 44" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  <circle cx="59" cy="52" r="3.2" fill="#1d2a4a"/><circle cx="74" cy="52" r="3.2" fill="#1d2a4a"/>
  <path d="M60 61 Q66.5 67 73 61" stroke="#1d2a4a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="54" cy="60" rx="4" ry="2.4" fill="#ff8fb1" opacity=".6"/><ellipse cx="80" cy="60" rx="4" ry="2.4" fill="#ff8fb1" opacity=".6"/>`;

const starCloudArt = (() => {
  let out = `<circle cx="40" cy="54" r="28" fill="#ff8fd6" opacity=".3"/><circle cx="62" cy="46" r="30" fill="#c3a6ff" opacity=".35"/><circle cx="52" cy="62" r="24" fill="#7fd8ff" opacity=".25"/>`;
  const pts = [
    [30, 40, 5],
    [52, 30, 4],
    [72, 38, 6],
    [44, 58, 4],
    [66, 62, 5],
    [36, 72, 3],
    [80, 54, 3],
    [58, 48, 3],
  ];
  for (const [x, y, k] of pts)
    out += `<path d="M${x} ${y - k * 1.6} L${x + k * 0.5} ${y - k * 0.5} L${x + k * 1.6} ${y} L${x + k * 0.5} ${y + k * 0.5} L${x} ${y + k * 1.6} L${x - k * 0.5} ${y + k * 0.5} L${x - k * 1.6} ${y} L${x - k * 0.5} ${y - k * 0.5} Z" fill="#fff6b0"/>`;
  return out;
})();

// ---------------------------------------------------------------- quest props (100×100)

const pod = (x, y, c) =>
  `<rect x="${x - 9}" y="${y - 15}" width="18" height="30" rx="9" fill="#eef2f8" stroke="#9fb3cc" stroke-width="2.5"/><rect x="${x - 9}" y="${y - 3}" width="18" height="6" fill="${c}"/><circle cx="${x}" cy="${y - 8}" r="3" fill="#7fd8ff"/>`;
const supplyPodsArt = `
  <circle cx="50" cy="50" r="34" fill="none" stroke="#9fb3cc" stroke-width="7"/>
  <circle cx="50" cy="50" r="12" fill="#3a6aa8" stroke="#7fd8ff" stroke-width="3"/>
  <path d="M50 38 V16 M50 62 V84 M38 50 H16 M62 50 H84" stroke="#9fb3cc" stroke-width="4"/>
  ${pod(50, 12, '#ff6b6b')}${pod(88, 50, '#ffd166')}${pod(50, 88, '#48e5a0')}${pod(12, 50, '#c3a6ff')}`;

const rallyFlagArt = `
  <path d="M2 96 Q30 70 56 84 Q78 94 98 76 V100 H2 Z" fill="#e0603a"/>
  <path d="M30 90 V12" stroke="#d9deea" stroke-width="4" stroke-linecap="round"/>
  <rect x="32" y="12" width="44" height="30" fill="#fff"/>
  <path d="M32 12 h11 v10 h-11z M54 12 h11 v10 h-11z M43 22 h11 v10 h-11z M65 22 h11 v10 h-11z M32 32 h11 v10 h-11z M54 32 h11 v10 h-11z" fill="#1d2a4a"/>
  <circle cx="74" cy="70" r="6" fill="#b84a2a"/><circle cx="16" cy="88" r="4" fill="#b84a2a"/>`;

const gem = (x, y, s, c) =>
  `<path d="M${x} ${y - 14 * s} L${x + 12 * s} ${y} L${x} ${y + 16 * s} L${x - 12 * s} ${y} Z" fill="${c}" stroke="#fff" stroke-width="2"/><path d="M${x - 12 * s} ${y} H${x + 12 * s} M${x} ${y - 14 * s} V${y + 16 * s}" stroke="#fff" stroke-width="1" opacity=".6"/>`;
const crystalStackArt = `
  <ellipse cx="50" cy="94" rx="36" ry="6" fill="#7fd8ff" opacity=".35"/>
  <circle cx="50" cy="50" r="40" fill="#c3a6ff" opacity=".15"/>
  ${gem(32, 74, 1.1, '#8fe3ff')}${gem(68, 74, 1.1, '#ff9fd6')}${gem(50, 70, 1.3, '#c3a6ff')}${gem(41, 42, 1, '#ffd166')}${gem(60, 40, 1, '#48e5a0')}${gem(50, 16, 0.9, '#8fe3ff')}`;

const shoot = (x, y, s, c) =>
  `<path d="M${x} ${y} L${x - 40 * s} ${y + 22 * s}" stroke="${c}" stroke-width="${6 * s}" stroke-linecap="round" opacity=".45"/>${place(`<path d="M50 6 L61 38 L95 38 L67 58 L78 92 L50 71 L22 92 L33 58 L5 38 L39 38 Z" fill="${c}"/>`, x - 14 * s, y - 14 * s, 0.28 * s)}`;
const shootingStarsArt = shoot(84, 18, 1.2, '#ffd166') + shoot(62, 52, 1, '#ff9fd6') + shoot(88, 74, 0.8, '#8fe3ff');

// ---------------------------------------------------------------- map

const W = 3200;
const C = W / 2; // Earth sits in the middle of the world
const spiral = (t) => {
  const a = ((-100 + t * 60) * Math.PI) / 180;
  const r = 280 + t * 155;
  return [Math.round(C + r * Math.cos(a)), Math.round(C + r * Math.sin(a))];
};

const mapRocket = svg(
  `<g transform="rotate(-45 30 30)">
     <path d="M24 44 Q30 58 36 44 Z" fill="#ffb26b"/>
     <path d="M22 36 L14 48 L22 46 Z M38 36 L46 48 L38 46 Z" fill="#ff6b6b"/>
     <path d="M30 4 Q42 16 40 44 H20 Q18 16 30 4 Z" fill="#eef2f8" stroke="#6b7f96" stroke-width="2.5"/>
     <circle cx="30" cy="24" r="6" fill="#3aa6d9" stroke="#6b7f96" stroke-width="2"/>
   </g>`,
  '0 0 60 60',
);

function spaceWorld() {
  const r = seeded(11);
  let stars = '';
  for (let i = 0; i < 360; i++) {
    stars += `<circle cx="${Math.round(r() * W)}" cy="${Math.round(r() * W)}" r="${(0.8 + r() * 2.4).toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.7).toFixed(2)}"/>`;
  }
  const near = (i, d) => {
    const [x, y] = spiral(i);
    const a = Math.atan2(y - C, x - C);
    return [Math.round(x + d * Math.cos(a)), Math.round(y + d * Math.sin(a))];
  };
  const [sx, sy] = near(1, 170);
  const [mx, my] = near(2, 170);
  const [rx, ry] = near(3, 180);
  const [ax, ay] = near(4, 0);
  const [cx, cy] = near(5, 190);
  const [px, py] = near(6, 220);
  const [dx, dy] = near(7, 190);
  const [gx, gy] = near(8, 180);
  let rocks = '';
  for (let i = 0; i < 18; i++) {
    const a = r() * Math.PI * 2;
    const d = 60 + r() * 200;
    rocks += `<circle cx="${Math.round(ax + d * Math.cos(a))}" cy="${Math.round(ay + d * Math.sin(a))}" r="${Math.round(6 + r() * 16)}" fill="#8d6e63" opacity=".8"/>`;
  }
  return `
    <rect width="${W}" height="${W}" fill="#0e0b33"/>
    <circle cx="${C}" cy="${C}" r="1100" fill="#2a1f6e" opacity=".35"/>
    <circle cx="${dx}" cy="${dy}" r="200" fill="#ff8fd6" opacity=".14"/>
    <circle cx="${dx - 60}" cy="${dy + 40}" r="130" fill="#c3a6ff" opacity=".16"/>
    <circle cx="${gx}" cy="${gy}" r="260" fill="#ff8fb1" opacity=".12"/>
    ${stars}
    <circle cx="${C}" cy="${C}" r="120" fill="#3a8fe0"/>
    <path d="M${C - 80} ${C - 40} q40 -30 70 0 q20 30 -10 50 q-40 10 -60 -50 Z M${C + 20} ${C + 30} q50 -20 70 20 q-20 40 -60 20 Z" fill="#48c774"/>
    <circle cx="${C}" cy="${C}" r="130" fill="none" stroke="#7fd8ff" stroke-width="8" opacity=".4"/>
    <circle cx="${mx}" cy="${my}" r="70" fill="#d9deea"/><circle cx="${mx - 20}" cy="${my - 15}" r="14" fill="#b9c1d3"/><circle cx="${mx + 25}" cy="${my + 20}" r="18" fill="#b9c1d3"/>
    <circle cx="${rx}" cy="${ry}" r="80" fill="#e0603a"/><circle cx="${rx + 20}" cy="${ry - 25}" r="16" fill="#b84a2a"/><circle cx="${rx - 30}" cy="${ry + 20}" r="11" fill="#b84a2a"/>
    <g transform="translate(${sx} ${sy})" opacity=".9">
      <rect x="-90" y="-14" width="180" height="28" rx="8" fill="#9fb3cc"/>
      <rect x="-150" y="-40" width="56" height="80" fill="#3a6aa8" stroke="#7fd8ff" stroke-width="4"/>
      <rect x="94" y="-40" width="56" height="80" fill="#3a6aa8" stroke="#7fd8ff" stroke-width="4"/>
      <circle r="34" fill="#eef2f8" stroke="#9fb3cc" stroke-width="5"/>
    </g>
    ${rocks}
    <g transform="translate(${cx} ${cy}) rotate(30)" opacity=".9">
      <path d="M-30 -20 Q-180 0 -30 20 Z" fill="#bff3ff" opacity=".45"/>
      <circle r="38" fill="#d6f6ff" stroke="#7fd8ff" stroke-width="5"/>
    </g>
    <ellipse cx="${px}" cy="${py}" rx="190" ry="44" fill="none" stroke="#ffd59e" stroke-width="16" opacity=".8" transform="rotate(-18 ${px} ${py})"/>
    <circle cx="${px}" cy="${py}" r="100" fill="#ffb26b"/>
    <path d="M${px - 90} ${py - 20} Q${px} ${py - 40} ${px + 92} ${py - 10}" stroke="#f08a4b" stroke-width="14" fill="none" opacity=".6"/>
    <g transform="translate(${gx} ${gy})" opacity=".85">
      <path d="M0 0 C60 -80 160 -20 120 60 C80 130 -60 110 -90 30 C-110 -40 -20 -90 30 -60" fill="none" stroke="#c3a6ff" stroke-width="22" stroke-linecap="round" opacity=".6"/>
      <circle r="40" fill="#fff6d6"/>
    </g>`;
}

export default {
  id: 'space',
  op: 'sub',
  name: 'Outer Space',
  tagline: 'Space Flash Cards',
  themeColor: '#1a1650',
  goWord: 'Blast off!',
  keepGoing: 'Keep flying!',
  stops: [
    { name: 'Launch Pad', icon: 'launch-pad' },
    { name: 'Space Station', icon: 'space-station' },
    { name: 'Moon', icon: 'moon' },
    { name: 'Mars', icon: 'mars' },
    { name: 'Asteroid Belt', icon: 'asteroid-belt' },
    { name: 'Ice Comet', icon: 'ice-comet' },
    { name: 'Ringed Planet', icon: 'ringed-planet' },
    { name: 'Star Cloud', icon: 'star-cloud' },
    { name: 'Far Galaxy', icon: 'far-galaxy' },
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
  guide: { name: 'Bolt', voice: 900 },
  playerIcon: mapRocket,
  counter: { shape: 'star', colors: ['#ffb703', '#7f5af0'] },

  map: {
    size: [W, W],
    // A spiral outward from Earth along a dotted orbit trail.
    stops: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(spiral),
    labels: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((t) => (spiral(t)[0] > C ? 'right' : 'left')), // pointing out from Earth
    via: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [spiral(i + 0.33), spiral(i + 0.66)]),
    style: 'curve',
    fog: '#0b0826',
    // Bonus quests circle little moons off the orbit trail.
    quests: [
      {
        stops: [
          [2350, 1100],
          [2700, 1250],
          [2700, 1580],
        ],
        labels: ['right', 'right', 'left'],
      },
      {
        stops: [
          [1550, 2700],
          [1850, 2950],
          [2250, 2750],
        ],
        labels: ['right', 'right', 'right'],
      },
      {
        stops: [
          [1000, 300],
          [700, 450],
          [400, 300],
        ],
        labels: ['left', 'left', 'left'],
      },
      {
        stops: [
          [2900, 2450],
          [3050, 2750],
          [2800, 2950],
        ],
        labels: ['left', 'left', 'left'],
      },
    ],
    world: spaceWorld,
  },

  story: {
    backdrops: {
      moon: { filter: 'saturate(.45) brightness(.95)' },
      mars: { filter: 'sepia(.5) hue-rotate(-25deg) saturate(1.6)' },
      asteroids: { filter: 'brightness(.65)' },
      rings: { filter: 'hue-rotate(40deg) saturate(1.2)' },
      ice: { filter: 'hue-rotate(-30deg) saturate(.8) brightness(1.1)' },
      'star-cloud': { filter: 'hue-rotate(70deg) saturate(1.3)', tint: 'rgba(255, 160, 220, .12)' },
      home: { filter: 'brightness(1.15) saturate(1.3)', tint: 'rgba(255, 200, 120, .16)' },
    },
    props: {
      'old-rocket': oldRocketArt,
      'fuel-tank': fuelTankArt,
      station: stationArt,
      battery: batteryArt,
      rover: roverArt,
      antenna: antennaArt,
      shield: shieldArt,
      comet: cometArt,
      crystal: crystalArt,
      'star-map': starMapArt,
      'star-cloud': starCloudArt,
      'bolt-family': familyArt,
      // Bonus quest props
      'supply-pods': supplyPodsArt,
      'rally-flag': rallyFlagArt,
      'crystal-stack': crystalStackArt,
      'shooting-stars': shootingStarsArt,
    },
    actions: {
      'rocket-shakes': { target: 'old-rocket', anim: 'shake' },
      'tank-fills': { target: 'fuel-tank', anim: 'glow' },
      'battery-glows': { target: 'battery', anim: 'glow' },
      'shield-up': { target: 'shield', anim: 'grow' },
      'crystal-shines': { target: 'crystal', anim: 'glow' },
      'map-lights': { target: 'star-map', anim: 'glow' },
      'family-waves': { target: 'bolt-family', anim: 'bounce' },
      'station-spins': { target: 'station', anim: 'spin' },
      'comet-glows': { target: 'comet', anim: 'glow' },
      'cloud-sparkles': { target: 'star-cloud', anim: 'glow' },
    },
    beats: {
      'fly-across': { target: 'guide', anim: 'cross', ms: 2000 },
      'blast-off': { target: 'guide', anim: 'rise', ms: 1800 },
      'rocket-wobble': { target: 'guide', anim: 'wobble', ms: 1500 },
    },
  },

  music: {
    root: 62,
    scale: 'mixolydian',
    lead: 'synth',
    pad: 'synth',
    bass: 'synth',
    drums: 'synth',
    map: { bpm: 112, chords: [1, 4, 7, 4], melody: "1 3 5 1' 5 3 1 3 | 4 6 1' 6 4 6 1' 6 | 7, 2 4 7 4 2 7, 2 | 4 6 1' 6 5 . 3 ." },
    levelBpm: 84,
    files: {},
  },
};
