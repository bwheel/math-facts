// Speedway: Zip the jackrabbit races a little red car across the desert to
// the Sunset Cup. A racing adventure: its levels are races (src/ui/race.js).

import { face, mascot, svg } from '../ui/art.js';
import { MARKERS, finishLine, head, riderArt } from './racing-kit.js';
import { crossers, el, pick, place, prop, seeded } from './scene.js';

const INK = '#1d2a4a';

function jackrabbit() {
  return mascot(`
    <g class="m-ears">
      <ellipse cx="44" cy="22" rx="9" ry="24" fill="#d9a066" transform="rotate(-12 44 22)"/>
      <ellipse cx="76" cy="22" rx="9" ry="24" fill="#d9a066" transform="rotate(12 76 22)"/>
      <ellipse cx="44" cy="24" rx="4.5" ry="17" fill="#ffc4b0" transform="rotate(-12 44 24)"/>
      <ellipse cx="76" cy="24" rx="4.5" ry="17" fill="#ffc4b0" transform="rotate(12 76 24)"/>
    </g>
    <ellipse cx="60" cy="98" rx="26" ry="18" fill="#d9a066"/>
    <ellipse cx="60" cy="102" rx="15" ry="12" fill="#fff1dc"/>
    <circle cx="60" cy="60" r="32" fill="#e2ad74"/>
    <ellipse cx="60" cy="74" rx="18" ry="12" fill="#fff1dc"/>
    <path d="M28 46 Q60 30 92 46 L90 52 Q60 40 30 52 Z" fill="#e8483f"/>
    <path d="M86 46 L104 40 L100 52 Z" fill="#e8483f"/>
    <ellipse cx="60" cy="66" rx="4" ry="3" fill="#7a3d2a"/>
    <path d="M44 70 H30 M44 74 L31 78 M76 70 H90 M76 74 L89 78" stroke="#8a5a34" stroke-width="1.6"/>
    ${face({ lx: 48, rx: 72, ey: 56, er: 8, my: 78, cheeks: '#ff8f7a' })}`);
}

// ---------------------------------------------------------------- racers

const RIDERS = {
  tilly: head({
    y: 34,
    r: 15,
    fur: '#8fbf6a',
    ears: 'none',
    back: '<ellipse cx="50" cy="52" rx="24" ry="12" fill="#7a5a32" stroke="#4f3a1f" stroke-width="2"/>',
  }),
  gus: head({ y: 40, r: 15, fur: '#5fd08a', ears: 'none', eyesUp: true, nose: '#2f7a4c' }),
  hoot: head({ y: 34, r: 15, fur: '#c8955c', muzzle: '#f3dcb8', ears: 'tufts', beak: '#ffb347' }),
};

const CAR = ['#e8483f', '#ffd23f'];
const raceCar = riderArt('raceCar', CAR);
const VEHICLES = {
  'dune-buggy': riderArt('duneBuggy', ['#ffb347', '#6b4a2a'], RIDERS.tilly),
  'go-kart': riderArt('goKart', ['#4cc4ea', '#2b5f9e'], RIDERS.gus),
  'rally-car': riderArt('rallyCar', ['#8f6ae0', '#ffd23f'], RIDERS.hoot),
};

// ---------------------------------------------------------------- story props (100×100)

const cactus = (x, y, s = 1, c = '#4caf6a') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V-46 Q0 -54 8 -54 Q16 -54 16 -46 V0 Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>
   <path d="M0 -24 H-8 Q-14 -24 -14 -32 V-40" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>
   <path d="M16 -18 H24 Q30 -18 30 -26 V-34" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/></g>`;

const checkered = (x, y, w, h, n = 4) => {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
  const cw = w / n;
  const ch = h / 2;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) s += `<rect x="${x + i * cw}" y="${y + j * ch}" width="${cw}" height="${ch}" fill="${INK}"/>`;
  return s;
};

const garageArt = `
  <path d="M8 92 V44 L50 18 L92 44 V92 Z" fill="#c98b4a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <rect x="20" y="52" width="60" height="40" fill="#5b3a22"/>
  ${place(raceCar, 22, 50, 0.56)}
  <path d="M30 34 H70" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;

const coveredCarArt = `
  <path d="M8 88 Q10 50 50 44 Q90 50 92 88 Z" fill="#d9c7a0" stroke="${INK}" stroke-width="3"/>
  <path d="M24 84 Q30 60 44 54 M60 54 Q74 62 78 84" stroke="#b8a37a" stroke-width="3" fill="none"/>
  <circle cx="30" cy="40" r="4" fill="#e8dcc0" opacity=".8"/><circle cx="70" cy="34" r="3" fill="#e8dcc0" opacity=".8"/>`;

const cactusFlagArt = `${cactus(38, 96, 1.2)}<path d="M66 40 V12" stroke="${INK}" stroke-width="3"/>${checkered(66, 12, 26, 16, 4)}`;

const canyonArchArt = `
  <path d="M4 96 V40 Q4 14 30 14 H70 Q96 14 96 40 V96 H74 V52 Q74 36 50 36 Q26 36 26 52 V96 Z" fill="#d9663f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M10 30 H40 M60 24 H88 M8 60 H20 M80 70 H92" stroke="#b44a2a" stroke-width="3" stroke-linecap="round"/>`;

const meerkat = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cx="0" cy="-14" rx="9" ry="16" fill="#d9b27a" stroke="${INK}" stroke-width="2"/>
  <circle cx="0" cy="-34" r="8" fill="#d9b27a" stroke="${INK}" stroke-width="2"/>
  <ellipse cx="-3" cy="-35" rx="2.4" ry="2.4" fill="${INK}"/><ellipse cx="3" cy="-35" rx="2.4" ry="2.4" fill="${INK}"/>
  <ellipse cx="0" cy="-30" rx="2" ry="1.4" fill="${INK}"/>
  <path d="M-8 -16 L-16 -26 M8 -16 L16 -26" stroke="#d9b27a" stroke-width="4" stroke-linecap="round"/></g>`;
const pitCrewArt = `${meerkat(24, 96)}${meerkat(50, 92, 1.1)}${meerkat(76, 96)}
  <path d="M56 54 L70 40 M66 36 l8 -2 l2 8" stroke="#8a96a8" stroke-width="4" fill="none" stroke-linecap="round"/>`;

const mapArt = `<path d="M10 20 L36 12 L64 20 L90 12 V80 L64 88 L36 80 L10 88 Z" fill="#f3e3bd" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M36 12 V80 M64 20 V88" stroke="#c8b48a" stroke-width="2"/>
  <path d="M18 70 Q30 40 50 54 T82 30" stroke="#e8483f" stroke-width="3" fill="none" stroke-dasharray="4 4"/>
  <path d="M78 26 l8 8 M86 26 l-8 8" stroke="#e8483f" stroke-width="3"/>`;
const hootMapArt = `${place(VEHICLES['rally-car'], 0, 12, 0.88)}${place(mapArt, 56, 0, 0.44)}`;

const headlightsArt = (() => {
  let stars = '';
  const r = seeded(4);
  for (let i = 0; i < 12; i++) stars += `<circle cx="${r() * 100}" cy="${r() * 40}" r="${1 + r() * 2}" fill="#fff6c9"/>`;
  return `<rect width="100" height="100" rx="12" fill="#1e2350"/>${stars}
    <path d="M30 70 L0 100 H40 Z M70 70 L100 100 H60 Z" fill="#fff3a0" opacity=".45"/>
    ${place(raceCar, 22, 42, 0.56)}`;
})();

const mesaBridgeArt = `
  <path d="M0 96 V52 Q10 40 26 42 V96 Z M100 96 V48 Q90 38 74 42 V96 Z" fill="#d9663f" stroke="${INK}" stroke-width="2.5"/>
  <rect x="20" y="40" width="60" height="7" fill="#8a5a34" stroke="${INK}" stroke-width="2"/>
  <path d="M24 47 L34 72 L44 47 L54 72 L64 47 L74 72" stroke="#8a5a34" stroke-width="3" fill="none"/>
  <path d="M20 40 V30 M80 40 V30 M20 30 Q50 18 80 30" stroke="${INK}" stroke-width="2" fill="none"/>`;

const cupArt = `<path d="M30 18 H70 V36 Q70 58 50 60 Q30 58 30 36 Z" fill="#ffd23f" stroke="${INK}" stroke-width="3"/>
  <path d="M30 24 H18 Q16 42 32 46 M70 24 H82 Q84 42 68 46" stroke="#ffd23f" stroke-width="5" fill="none"/>
  <path d="M44 60 H56 V72 H44 Z" fill="#e0a800" stroke="${INK}" stroke-width="2.5"/>
  <rect x="32" y="72" width="36" height="12" rx="3" fill="#c97b2a" stroke="${INK}" stroke-width="2.5"/>
  <path d="M40 30 Q42 40 48 44" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>`;
const sunsetCupArt = `${place(VEHICLES['dune-buggy'], -4, 40, 0.5)}${place(VEHICLES['rally-car'], 54, 40, 0.5)}${place(cupArt, 18, -4, 0.64)}`;

const TIRE_COLORS = ['#2b2d3a', '#3a3d4e'];
const tireStackArt = (() => {
  let t = '';
  for (let i = 0; i < 4; i++)
    t += `<ellipse cx="50" cy="${86 - i * 17}" rx="30" ry="10" fill="${TIRE_COLORS[i % 2]}" stroke="${INK}" stroke-width="2.5"/><ellipse cx="50" cy="${86 - i * 17}" rx="13" ry="4" fill="#555a6a"/>`;
  return t;
})();

const geckoFlagsArt = (() => {
  let f = '';
  ['#5fd08a', '#ffd23f', '#5fd08a', '#ffd23f'].forEach((c, i) => {
    const x = 16 + i * 22;
    f += `<path d="M${x} 96 V30" stroke="${INK}" stroke-width="2.5"/><path d="M${x} 30 L${x + 18} 38 L${x} 46 Z" fill="${c}" stroke="${INK}" stroke-width="2"/>`;
  });
  return `${f}<g transform="translate(50 74)"><ellipse rx="14" ry="6" fill="#5fd08a"/><circle cx="14" cy="-2" r="6" fill="#5fd08a"/><path d="M-14 0 Q-26 -6 -30 4" stroke="#5fd08a" stroke-width="4" fill="none"/></g>`;
})();

const starBannerArt = `<path d="M8 30 Q50 46 92 30 V54 Q50 70 8 54 Z" fill="#3a3f8f" stroke="${INK}" stroke-width="3"/>
  <path d="M30 46 l3 6 6 1 -4 4 1 6 -6 -3 -6 3 1 -6 -4 -4 6 -1 Z M62 46 l3 6 6 1 -4 4 1 6 -6 -3 -6 3 1 -6 -4 -4 6 -1 Z" fill="#ffd23f"/>
  <path d="M70 20 L96 6" stroke="#fff6c9" stroke-width="3" stroke-linecap="round"/><circle cx="70" cy="20" r="5" fill="#ffd23f"/>
  <path d="M8 30 V96 M92 30 V96" stroke="${INK}" stroke-width="3"/>`;

const grandstandArt = (() => {
  let c = '';
  const r = seeded(9);
  for (let i = 0; i < 18; i++)
    c += `<rect x="${r() * 96}" y="${r() * 40}" width="4" height="7" fill="${pick(['#ff6b6b', '#ffd23f', '#4cc4ea', '#8be9c7', '#c3a6ff'], i)}" transform="rotate(${r() * 90} ${r() * 96} ${r() * 40})"/>`;
  return `<path d="M6 96 V60 L94 40 V96 Z" fill="#8a96a8" stroke="${INK}" stroke-width="3"/>
    <path d="M6 72 L94 54 M6 84 L94 68" stroke="${INK}" stroke-width="2"/>
    <g fill="#ffd23f"><circle cx="20" cy="62" r="5"/><circle cx="40" cy="58" r="5"/><circle cx="60" cy="54" r="5"/><circle cx="80" cy="50" r="5"/></g>${c}`;
})();

const dustDevilArt = `<path d="M30 20 Q70 18 72 26 Q62 34 36 34 Q30 40 64 44 Q66 52 42 54 Q40 60 58 64 Q56 72 48 74 Q46 82 52 90" stroke="#d9b27a" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>`;

// ---------------------------------------------------------------- map

function desertWorld() {
  const r = seeded(31);
  let cacti = '';
  for (let i = 0; i < 40; i++) cacti += cactus(r() * 2350, 120 + r() * 1950, 0.8 + r() * 0.8, pick(['#4caf6a', '#3f9a5c', '#5cbf78'], i));
  let rocks = '';
  for (let i = 0; i < 30; i++)
    rocks += `<ellipse cx="${r() * 2400}" cy="${r() * 2100}" rx="${8 + r() * 18}" ry="${5 + r() * 10}" fill="#c4743f" opacity=".5"/>`;
  const mesa = (x, y, w, h) =>
    `<path d="M${x} ${y} L${x + w * 0.12} ${y - h} H${x + w * 0.88} L${x + w} ${y} Z" fill="#d9663f" opacity=".85"/><path d="M${x + w * 0.15} ${y - h * 0.6} H${x + w * 0.85}" stroke="#b44a2a" stroke-width="6" opacity=".6"/>`;
  return `
    <defs><linearGradient id="sw-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d79a"/><stop offset="1" stop-color="#e9b26a"/></linearGradient></defs>
    <rect width="2400" height="2100" fill="url(#sw-sand)"/>
    ${mesa(1050, 560, 420, 160)}${mesa(80, 1050, 300, 140)}${mesa(1750, 1450, 380, 170)}${mesa(400, 2050, 360, 160)}${mesa(2000, 420, 300, 120)}
    <path d="M0 1180 Q400 1120 700 1200 T1400 1180" stroke="#e0a25a" stroke-width="40" fill="none" opacity=".5"/>
    ${rocks}${cacti}
    <g transform="translate(1550 1700)"><ellipse rx="300" ry="160" fill="#8a96a8"/><ellipse rx="230" ry="110" fill="#6b7a5a"/><ellipse rx="230" ry="110" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="20 20"/></g>
    <circle cx="2250" cy="160" r="90" fill="#ffd23f" opacity=".7"/>`;
}

// ---------------------------------------------------------------- scene

function sceneCar(i) {
  return svg(pick([raceCar, VEHICLES['dune-buggy'], VEHICLES['go-kart'], VEHICLES['rally-car']], i), '0 0 100 100');
}

export default {
  id: 'speedway',
  op: 'add',
  kind: 'racing',
  name: 'Speedway',
  tagline: 'Desert Speedway Race',
  themeColor: '#d9663f',
  goWord: 'Vroom!',
  keepGoing: 'Keep racing!',
  stops: [
    { name: 'Garage Town', icon: 'garage-town' },
    { name: 'Cactus Curve', icon: 'cactus-curve' },
    { name: 'Dune Drift', icon: 'dune-drift' },
    { name: 'Red Rock Canyon', icon: 'red-rock-canyon' },
    { name: 'Oasis Pit Stop', icon: 'oasis-pit-stop' },
    { name: 'Dust Devil Flats', icon: 'dust-devil-flats' },
    { name: 'Night Run', icon: 'night-run' },
    { name: 'Mesa Bridge', icon: 'mesa-bridge' },
    { name: 'Sunset Speedway', icon: 'sunset-speedway' },
  ],
  phrases: {
    correct: ['Full speed!', 'Zoom zoom!', 'Turbo!'],
    miss: ['Keep driving!'],
  },
  burst: { kinds: ['dust', 'sparkle'], colors: ['#ffd23f', '#ff8a1f', '#fff'] },
  sound: 'revs',
  mascot: jackrabbit,
  parade: (i) => sceneCar(i),

  scene(root, { reducedMotion }) {
    root.append(el('sw-sun'));
    prop(
      root,
      'sw-mesas',
      svg(
        '<path d="M0 200 L40 90 H260 L300 200 Z M380 200 L410 120 H560 L600 200 Z" fill="#c9562f"/><path d="M60 140 H240 M420 160 H560" stroke="#a8432a" stroke-width="10"/>',
        '0 0 600 200',
        'preserveAspectRatio="none"',
      ),
    );
    prop(root, 'sw-cacti', svg(`${cactus(30, 120, 1.4)}${cactus(240, 120, 1)}${cactus(420, 120, 1.6)}`, '0 0 480 120'));
    crossers(root, { count: reducedMotion ? 2 : 4, reducedMotion, cls: 'sw-car', make: sceneCar, top: [64, 86], size: [60, 90], duration: [9, 16] });
  },
  guide: { name: 'Zip', voice: 760 },
  playerIcon: svg(raceCar, '0 0 100 100'),
  counter: { shape: 'wheel', colors: ['#e8483f', '#ffb347'] },

  map: {
    size: [2400, 2100],
    style: 'curve',
    trail: 'road',
    fog: '#b9774a',
    stops: [
      [300, 300],
      [850, 230],
      [1450, 300],
      [1950, 650],
      [1450, 950],
      [850, 950],
      [350, 1300],
      [850, 1650],
      [1550, 1700],
    ],
    via: [[[580, 220]], [[1150, 300]], [[1850, 380]], [[1800, 950]], [[1150, 1000]], [[450, 1000]], [[450, 1650]], [[1200, 1750]]],
    labels: ['right', 'right', 'left', 'left', 'left', 'left', 'right', 'right', 'right'],
    quests: [
      {
        stops: [
          [650, 560],
          [380, 700],
          [150, 850],
        ],
      },
      {
        stops: [
          [2250, 850],
          [2280, 1150],
          [2050, 1250],
        ],
      },
      {
        stops: [
          [150, 1600],
          [250, 1900],
          [550, 2000],
        ],
      },
      {
        stops: [
          [1900, 1650],
          [2200, 1700],
          [2150, 1980],
        ],
      },
    ],
    world: desertWorld,
  },

  race: {
    vehicle: raceCar,
    vehicles: VEHICLES,
    marker: MARKERS.coneGate('#ff8a1f'),
    road: {
      surface: '#5b5d6a',
      edge: '#e8483f',
      line: '#ffd23f',
      side: '#e9b26a',
      scenery: [cactus(30, 100, 1.4), cactus(30, 100, 1), '<ellipse cx="50" cy="80" rx="30" ry="12" fill="#c4743f"/>'],
    },
    finish: finishLine(),
    podium: ['#ffd23f', '#cfd8e3', '#e3a06a'],
    engine: 'motor',
  },

  story: {
    backdrops: {
      dusty: { filter: 'sepia(.5) brightness(.95)' },
      night: { filter: 'brightness(.45) saturate(.8) hue-rotate(200deg)', tint: 'rgba(20, 30, 90, .25)' },
      sunset: { filter: 'saturate(1.3) hue-rotate(-12deg)', tint: 'rgba(255, 120, 60, .2)' },
    },
    props: {
      'covered-car': coveredCarArt,
      'race-car': garageArt,
      'cactus-flag': cactusFlagArt,
      tilly: VEHICLES['dune-buggy'],
      gus: VEHICLES['go-kart'],
      hoot: VEHICLES['rally-car'],
      'canyon-arch': canyonArchArt,
      'pit-crew': pitCrewArt,
      'race-map': mapArt,
      'hoot-map': hootMapArt,
      'dust-devil': dustDevilArt,
      headlights: headlightsArt,
      'mesa-bridge': mesaBridgeArt,
      cup: cupArt,
      'sunset-cup': sunsetCupArt,
      // Bonus quest props
      'tire-stack': tireStackArt,
      'gecko-flags': geckoFlagsArt,
      'star-banner': starBannerArt,
      grandstand: grandstandArt,
    },
    actions: {
      'car-shines': { target: 'race-car', anim: 'glow' },
      'map-blows': { target: 'race-map', anim: 'spin' },
      'devil-spins': { target: 'dust-devil', anim: 'spin' },
      'cup-shines': { target: 'cup', anim: 'glow' },
    },
    beats: {
      'drive-across': { target: 'guide', anim: 'cross', ms: 1800 },
      'rev-up': { target: 'guide', anim: 'wobble', ms: 1400 },
    },
  },

  music: {
    root: 57,
    scale: 'mixolydian',
    lead: 'guitar',
    pad: 'warm',
    bass: 'pluck',
    drums: 'claps',
    map: { bpm: 126, chords: [1, 4, 5, 4], melody: "1 . 3 5 6 5 3 1 | 4 . 6 1' 6 . 4 . | 5 . 7 2' 1' 7 5 . | 4 6 5 3 2 . 1 ." },
    levelBpm: 92,
    files: {},
  },
};
