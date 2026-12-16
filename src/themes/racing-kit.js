// Building blocks for the six racing adventures: rival heads, vehicles,
// answer markers, finish lines and podiums. All art is SVG drawn on a
// 100×100 grid (like story props), seen from behind the racers, with each
// rider looking back over their shoulder so their face shows. A racing
// theme module puts these together (src/themes/<id>.js); the race screen
// (src/ui/race.js) draws them.

const INK = '#1d2a4a';
const TIRE = '#2b2d3a';

// ---------------------------------------------------------------- rider heads

const EARS = {
  long: (x, y, r, c, inner) =>
    `<ellipse cx="${x - r * 0.45}" cy="${y - r * 1.35}" rx="${r * 0.3}" ry="${r * 0.85}" fill="${c}" transform="rotate(-10 ${x - r * 0.45} ${y - r * 1.35})"/>
     <ellipse cx="${x + r * 0.45}" cy="${y - r * 1.35}" rx="${r * 0.3}" ry="${r * 0.85}" fill="${c}" transform="rotate(10 ${x + r * 0.45} ${y - r * 1.35})"/>
     <ellipse cx="${x - r * 0.45}" cy="${y - r * 1.3}" rx="${r * 0.14}" ry="${r * 0.6}" fill="${inner}" transform="rotate(-10 ${x - r * 0.45} ${y - r * 1.3})"/>
     <ellipse cx="${x + r * 0.45}" cy="${y - r * 1.3}" rx="${r * 0.14}" ry="${r * 0.6}" fill="${inner}" transform="rotate(10 ${x + r * 0.45} ${y - r * 1.3})"/>`,
  round: (x, y, r, c, inner) =>
    `<circle cx="${x - r * 0.75}" cy="${y - r * 0.75}" r="${r * 0.38}" fill="${c}"/><circle cx="${x + r * 0.75}" cy="${y - r * 0.75}" r="${r * 0.38}" fill="${c}"/>
     <circle cx="${x - r * 0.75}" cy="${y - r * 0.75}" r="${r * 0.2}" fill="${inner}"/><circle cx="${x + r * 0.75}" cy="${y - r * 0.75}" r="${r * 0.2}" fill="${inner}"/>`,
  mouse: (x, y, r, c, inner) =>
    `<circle cx="${x - r * 0.9}" cy="${y - r * 0.7}" r="${r * 0.6}" fill="${c}"/><circle cx="${x + r * 0.9}" cy="${y - r * 0.7}" r="${r * 0.6}" fill="${c}"/>
     <circle cx="${x - r * 0.9}" cy="${y - r * 0.7}" r="${r * 0.38}" fill="${inner}"/><circle cx="${x + r * 0.9}" cy="${y - r * 0.7}" r="${r * 0.38}" fill="${inner}"/>`,
  point: (x, y, r, c, inner) =>
    `<path d="M${x - r * 0.95} ${y - r * 0.3} L${x - r * 0.7} ${y - r * 1.45} L${x - r * 0.15} ${y - r * 0.85} Z M${x + r * 0.95} ${y - r * 0.3} L${x + r * 0.7} ${y - r * 1.45} L${x + r * 0.15} ${y - r * 0.85} Z" fill="${c}"/>
     <path d="M${x - r * 0.75} ${y - r * 0.55} L${x - r * 0.66} ${y - r * 1.15} L${x - r * 0.35} ${y - r * 0.8} Z M${x + r * 0.75} ${y - r * 0.55} L${x + r * 0.66} ${y - r * 1.15} L${x + r * 0.35} ${y - r * 0.8} Z" fill="${inner}"/>`,
  tufts: (x, y, r, c) =>
    `<path d="M${x - r * 0.85} ${y - r * 0.45} L${x - r * 0.75} ${y - r * 1.3} L${x - r * 0.25} ${y - r * 0.85} Z M${x + r * 0.85} ${y - r * 0.45} L${x + r * 0.75} ${y - r * 1.3} L${x + r * 0.25} ${y - r * 0.85} Z" fill="${c}"/>`,
  floppy: (x, y, r, c) =>
    `<ellipse cx="${x - r * 0.95}" cy="${y + r * 0.05}" rx="${r * 0.32}" ry="${r * 0.7}" fill="${c}" transform="rotate(18 ${x - r * 0.95} ${y})"/>
     <ellipse cx="${x + r * 0.95}" cy="${y + r * 0.05}" rx="${r * 0.32}" ry="${r * 0.7}" fill="${c}" transform="rotate(-18 ${x + r * 0.95} ${y})"/>`,
  antlers: (x, y, r) =>
    `<path d="M${x - r * 0.5} ${y - r * 0.8} L${x - r * 1.2} ${y - r * 1.7} M${x - r * 0.95} ${y - r * 1.38} L${x - r * 1.5} ${y - r * 1.2} M${x - r * 0.8} ${y - r * 1.2} L${x - r * 0.75} ${y - r * 1.8}
        M${x + r * 0.5} ${y - r * 0.8} L${x + r * 1.2} ${y - r * 1.7} M${x + r * 0.95} ${y - r * 1.38} L${x + r * 1.5} ${y - r * 1.2} M${x + r * 0.8} ${y - r * 1.2} L${x + r * 0.75} ${y - r * 1.8}"
        stroke="#c89a5a" stroke-width="${r * 0.22}" stroke-linecap="round" fill="none"/>
     <ellipse cx="${x - r * 1}" cy="${y - r * 0.35}" rx="${r * 0.42}" ry="${r * 0.2}" fill="#8a5a34"/><ellipse cx="${x + r * 1}" cy="${y - r * 0.35}" rx="${r * 0.42}" ry="${r * 0.2}" fill="#8a5a34"/>`,
  horns: (x, y, r, c) =>
    `<path d="M${x - r * 0.45} ${y - r * 0.8} Q${x - r * 0.9} ${y - r * 1.6} ${x - r * 1.3} ${y - r * 1.1} M${x + r * 0.45} ${y - r * 0.8} Q${x + r * 0.9} ${y - r * 1.6} ${x + r * 1.3} ${y - r * 1.1}" stroke="#e8dcc0" stroke-width="${r * 0.24}" stroke-linecap="round" fill="none"/>
     <ellipse cx="${x - r * 1.05}" cy="${y - r * 0.2}" rx="${r * 0.4}" ry="${r * 0.18}" fill="${c}"/><ellipse cx="${x + r * 1.05}" cy="${y - r * 0.2}" rx="${r * 0.4}" ry="${r * 0.18}" fill="${c}"/>`,
  cow: (x, y, r, c, inner) =>
    `<path d="M${x - r * 0.45} ${y - r * 0.8} q-${r * 0.15} -${r * 0.45} -${r * 0.45} -${r * 0.5} M${x + r * 0.45} ${y - r * 0.8} q${r * 0.15} -${r * 0.45} ${r * 0.45} -${r * 0.5}" stroke="#f3e6c6" stroke-width="${r * 0.2}" stroke-linecap="round" fill="none"/>
     <ellipse cx="${x - r * 1.1}" cy="${y - r * 0.3}" rx="${r * 0.45}" ry="${r * 0.22}" fill="${c}"/><ellipse cx="${x + r * 1.1}" cy="${y - r * 0.3}" rx="${r * 0.45}" ry="${r * 0.22}" fill="${c}"/>
     <ellipse cx="${x - r * 1.1}" cy="${y - r * 0.3}" rx="${r * 0.25}" ry="${r * 0.1}" fill="${inner}"/><ellipse cx="${x + r * 1.1}" cy="${y - r * 0.3}" rx="${r * 0.25}" ry="${r * 0.1}" fill="${inner}"/>`,
  bumps: (x, y, r, c) =>
    `<circle cx="${x - r * 0.5}" cy="${y - r * 0.75}" r="${r * 0.42}" fill="${c}"/><circle cx="${x + r * 0.5}" cy="${y - r * 0.75}" r="${r * 0.42}" fill="${c}"/>`,
  none: () => '',
};

/**
 * A rider's head, looking back at the viewer.
 * @param {{ x?: number, y?: number, r?: number, fur: string, muzzle?: string, ears?: keyof typeof EARS,
 *   earIn?: string, nose?: string, beak?: string, bill?: string, eyesUp?: boolean, back?: string, front?: string,
 *   mask?: string, teeth?: boolean, beard?: string, spots?: string }} h
 */
export function head(h) {
  const { x = 50, y = 30, r = 16, fur, muzzle = null, ears = 'round', earIn = '#ffb3c4', nose = INK } = h;
  const ey = h.eyesUp ? y - r * 0.55 : y - r * 0.1;
  const ex = h.eyesUp ? r * 0.5 : r * 0.38;
  const er = h.eyesUp ? r * 0.3 : r * 0.24;
  const eyes = `
    ${h.eyesUp ? `<circle cx="${x - ex}" cy="${ey}" r="${er * 1.35}" fill="${fur}"/><circle cx="${x + ex}" cy="${ey}" r="${er * 1.35}" fill="${fur}"/>` : ''}
    <circle cx="${x - ex}" cy="${ey}" r="${er}" fill="#fff"/><circle cx="${x + ex}" cy="${ey}" r="${er}" fill="#fff"/>
    <circle cx="${x - ex + er * 0.15}" cy="${ey + er * 0.15}" r="${er * 0.58}" fill="${INK}"/><circle cx="${x + ex + er * 0.15}" cy="${ey + er * 0.15}" r="${er * 0.58}" fill="${INK}"/>
    <circle cx="${x - ex + er * 0.35}" cy="${ey - er * 0.15}" r="${er * 0.2}" fill="#fff"/><circle cx="${x + ex + er * 0.35}" cy="${ey - er * 0.15}" r="${er * 0.2}" fill="#fff"/>`;
  let mouth = `<path d="M${x - r * 0.22} ${y + r * 0.5} Q${x} ${y + r * 0.7} ${x + r * 0.22} ${y + r * 0.5}" stroke="${INK}" stroke-width="${r * 0.1}" fill="none" stroke-linecap="round"/>`;
  let snout = '';
  if (h.beak) {
    snout = `<path d="M${x - r * 0.22} ${y + r * 0.22} L${x + r * 0.22} ${y + r * 0.22} L${x} ${y + r * 0.6} Z" fill="${h.beak}" stroke="${INK}" stroke-width="${r * 0.05}" stroke-linejoin="round"/>`;
    mouth = '';
  } else if (h.bill) {
    snout = `<ellipse cx="${x}" cy="${y + r * 0.42}" rx="${r * 0.5}" ry="${r * 0.24}" fill="${h.bill}"/><path d="M${x - r * 0.4} ${y + r * 0.44} H${x + r * 0.4}" stroke="#c4641c" stroke-width="${r * 0.06}"/>`;
    mouth = '';
  } else {
    if (muzzle) snout += `<ellipse cx="${x}" cy="${y + r * 0.42}" rx="${r * 0.5}" ry="${r * 0.36}" fill="${muzzle}"/>`;
    snout += `<ellipse cx="${x}" cy="${y + r * 0.26}" rx="${r * 0.15}" ry="${r * 0.11}" fill="${nose}"/>`;
    if (h.teeth)
      snout += `<rect x="${x - r * 0.13}" y="${y + r * 0.55}" width="${r * 0.26}" height="${r * 0.26}" rx="${r * 0.04}" fill="#fff" stroke="${INK}" stroke-width="${r * 0.04}"/>`;
  }
  return `<g class="rider">
    ${h.back ?? ''}
    ${EARS[ears](x, y, r, fur, earIn)}
    <circle cx="${x}" cy="${y}" r="${r}" fill="${fur}"/>
    ${h.mask ? `<path d="M${x - r * 0.95} ${y - r * 0.1} Q${x} ${y - r * 0.55} ${x + r * 0.95} ${y - r * 0.1} Q${x} ${y + r * 0.35} ${x - r * 0.95} ${y - r * 0.1} Z" fill="${h.mask}"/>` : ''}
    ${h.spots ?? ''}
    ${eyes}${snout}${mouth}
    ${h.beard ? `<path d="M${x - r * 0.2} ${y + r * 0.85} L${x} ${y + r * 1.45} L${x + r * 0.2} ${y + r * 0.85} Z" fill="${h.beard}"/>` : ''}
    <ellipse cx="${x - r * 0.62}" cy="${y + r * 0.35}" rx="${r * 0.2}" ry="${r * 0.12}" fill="#ff7aa2" opacity=".45"/>
    <ellipse cx="${x + r * 0.62}" cy="${y + r * 0.35}" rx="${r * 0.2}" ry="${r * 0.12}" fill="#ff7aa2" opacity=".45"/>
    ${h.front ?? ''}
  </g>`;
}

/** Hedgehog spikes, behind a head. */
export const spikes = (x, y, r, c) => {
  let d = '';
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (1.05 + (i / 10) * 0.9);
    const a1 = a - 0.13;
    const a2 = a + 0.13;
    d += `M${x + Math.cos(a1) * r * 0.9} ${y + Math.sin(a1) * r * 0.9} L${x + Math.cos(a) * r * 1.5} ${y + Math.sin(a) * r * 1.5} L${x + Math.cos(a2) * r * 0.9} ${y + Math.sin(a2) * r * 0.9} Z `;
  }
  return `<path d="${d}" fill="${c}"/>`;
};

// ---------------------------------------------------------------- vehicles

const wheel = (x, y, w = 13, h = 20) =>
  `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${w * 0.35}" fill="${TIRE}"/><rect x="${x - w / 2 + 2}" y="${y - h / 2 + 3}" width="${w - 4}" height="3" rx="1.5" fill="#4a4d5e"/>`;
const shine = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#fff" opacity=".35"/>`;
const light = (x, y, c = '#fff3a0') => `<circle cx="${x}" cy="${y}" r="4.2" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`;

/**
 * The vehicles, seen from behind. Each takes its colors [main, trim] and an
 * optional rider (a head() drawn above the seat). The player's vehicle has
 * no rider: its back carries the equation plate (drawn by the race screen).
 */
export const VEHICLES = {
  /** A little race car with a spoiler. */
  raceCar: ([main, trim], rider = '') => `
    ${wheel(16, 80, 15, 24)}${wheel(84, 80, 15, 24)}
    ${rider}
    <path d="M22 50 Q50 38 78 50 L88 86 Q50 96 12 86 Z" fill="${main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M32 52 Q50 44 68 52 L66 60 Q50 56 34 60 Z" fill="#bfe8ff" stroke="${INK}" stroke-width="2"/>
    <rect x="10" y="62" width="80" height="8" rx="3" fill="${trim}" stroke="${INK}" stroke-width="2"/>
    <path d="M18 62 V56 M82 62 V56" stroke="${INK}" stroke-width="3"/>
    ${light(22, 80, '#ff6b6b')}${light(78, 80, '#ff6b6b')}
    ${shine(28, 46, 18, 3)}`,
  /** A dune buggy with a roll cage and big wheels. */
  duneBuggy: ([main, trim], rider = '') => `
    ${wheel(14, 76, 18, 30)}${wheel(86, 76, 18, 30)}
    ${rider}
    <path d="M24 70 V38 Q50 26 76 38 V70" stroke="${trim}" stroke-width="5" fill="none" stroke-linejoin="round"/>
    <path d="M20 62 H80 L84 88 Q50 96 16 88 Z" fill="${main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="50" cy="76" r="7" fill="${trim}" stroke="${INK}" stroke-width="2"/>
    ${light(28, 72, '#ff6b6b')}${light(72, 72, '#ff6b6b')}`,
  /** A tiny go-kart with a big bumper. */
  goKart: ([main, trim], rider = '') => `
    ${wheel(18, 84, 15, 18)}${wheel(82, 84, 15, 18)}
    ${rider}
    <path d="M26 58 H74 L78 84 H22 Z" fill="${main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="14" y="84" width="72" height="8" rx="4" fill="${trim}" stroke="${INK}" stroke-width="2"/>
    <path d="M34 66 H66" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="50" cy="74" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/>`,
  /** A boxy rally car with roof lights. */
  rallyCar: ([main, trim], rider = '') => `
    ${wheel(14, 80, 15, 22)}${wheel(86, 80, 15, 22)}
    <path d="M24 46 H76 L80 60 H20 Z" fill="${main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    ${rider}
    <path d="M28 48 H72 L74 58 H26 Z" fill="#bfe8ff" stroke="${INK}" stroke-width="2"/>
    <rect x="30" y="38" width="40" height="7" rx="3" fill="${trim}" stroke="${INK}" stroke-width="2"/>
    ${light(38, 41.5)}${light(50, 41.5)}${light(62, 41.5)}
    <rect x="12" y="58" width="76" height="30" rx="8" fill="${main}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M12 70 H88" stroke="${trim}" stroke-width="6"/>
    ${light(22, 80, '#ff6b6b')}${light(78, 80, '#ff6b6b')}`,
  /** A small speedboat with a windshield, kicking up spray. */
  speedboat: ([main, trim], rider = '') => `
    <path d="M8 88 Q20 80 30 90 Q40 80 50 90 Q60 80 70 90 Q80 80 92 88" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>
    ${rider}
    <path d="M30 46 Q50 38 70 46 L72 56 H28 Z" fill="#bfe8ff" stroke="${INK}" stroke-width="2" opacity=".9"/>
    <path d="M12 54 H88 L80 82 Q50 92 20 82 Z" fill="${main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M14 62 H86" stroke="${trim}" stroke-width="6"/>
    <rect x="44" y="80" width="12" height="10" rx="3" fill="#6b7380" stroke="${INK}" stroke-width="2"/>`,
  /** A paddle boat with a turning wheel at the back. */
  paddleBoat: ([main, trim], rider = '') => `
    ${rider}
    <path d="M14 56 H86 L80 82 Q50 90 20 82 Z" fill="${main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <g class="spin-wheel"><circle cx="50" cy="80" r="14" fill="${trim}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M50 66 V94 M36 80 H64 M40 70 L60 90 M60 70 L40 90" stroke="${INK}" stroke-width="2.5"/></g>
    <circle cx="50" cy="80" r="4" fill="${INK}"/>`,
  /** A raft made of a big lily pad, with a flower. */
  lilyRaft: ([main, trim], rider = '') => `
    <ellipse cx="50" cy="80" rx="44" ry="16" fill="${main}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M50 80 L50 64 L58 66 Z" fill="#7ec96a"/>
    <path d="M50 80 L20 74 M50 80 L80 74 M50 80 L32 92 M50 80 L68 92" stroke="#3f8f3c" stroke-width="2"/>
    ${rider}
    <g transform="translate(76 70)"><circle r="7" fill="${trim}"/><circle r="3" fill="#ffe066"/></g>`,
  /** A canoe carved from a log. */
  logCanoe: ([main, trim], rider = '') => `
    ${rider}
    <path d="M10 66 Q50 58 90 66 Q86 88 50 90 Q14 88 10 66 Z" fill="${main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="50" cy="66" rx="34" ry="6" fill="${trim}"/>
    <path d="M20 76 Q50 72 80 76 M24 83 Q50 80 76 83" stroke="${INK}" stroke-width="1.6" fill="none" opacity=".5"/>
    <path d="M84 40 L70 92" stroke="#c89a5a" stroke-width="4" stroke-linecap="round"/><ellipse cx="68" cy="94" rx="5" ry="8" fill="#c89a5a" transform="rotate(15 68 94)"/>`,
  /** A snowboard, seen from behind: the board and two boots. */
  snowboard: ([main, trim], rider = '') => `
    <path d="M10 76 Q50 66 90 76 Q92 86 86 90 Q50 98 14 90 Q8 86 10 76 Z" fill="${main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M16 82 Q50 75 84 82" stroke="${trim}" stroke-width="5" fill="none"/>
    ${rider}
    <rect x="24" y="66" width="14" height="14" rx="4" fill="#3a4a5e" stroke="${INK}" stroke-width="2"/>
    <rect x="62" y="66" width="14" height="14" rx="4" fill="#3a4a5e" stroke="${INK}" stroke-width="2"/>`,
  /** Two skis and two poles. */
  skis: ([main, trim], rider = '') => `
    <path d="M30 98 V58 M70 98 V58" stroke="${main}" stroke-width="11" stroke-linecap="round"/>
    <path d="M30 98 V58 M70 98 V58" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".3"/>
    <path d="M14 94 L22 56 M86 94 L78 56" stroke="#6b7380" stroke-width="3" stroke-linecap="round"/>
    <circle cx="15" cy="88" r="4" fill="none" stroke="#6b7380" stroke-width="2"/><circle cx="85" cy="88" r="4" fill="none" stroke="#6b7380" stroke-width="2"/>
    ${rider}
    <rect x="23" y="70" width="14" height="12" rx="4" fill="${trim}" stroke="${INK}" stroke-width="2"/>
    <rect x="63" y="70" width="14" height="12" rx="4" fill="${trim}" stroke="${INK}" stroke-width="2"/>`,
  /** A wooden toboggan with a curled front. */
  toboggan: ([main, trim], rider = '') => `
    ${rider}
    <rect x="16" y="62" width="68" height="28" rx="8" fill="${main}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M16 70 H84 M16 78 H84" stroke="${INK}" stroke-width="1.6" opacity=".4"/>
    <path d="M20 62 Q20 50 30 52 M80 62 Q80 50 70 52" stroke="${trim}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M14 66 Q8 76 14 86 M86 66 Q92 76 86 86" stroke="${trim}" stroke-width="4" fill="none"/>`,
  /** A sled with shiny runners. */
  sled: ([main, trim], rider = '') => `
    <path d="M18 96 V84 M82 96 V84" stroke="${trim}" stroke-width="5" stroke-linecap="round"/>
    <path d="M10 96 H90" stroke="${trim}" stroke-width="5" stroke-linecap="round"/>
    ${rider}
    <path d="M14 64 H86 L82 86 H18 Z" fill="${main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M24 74 H76" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`,
  /** A hot-air balloon: the envelope above, the basket below. */
  balloon: ([main, trim]) => `
    <path d="M50 4 C20 4 10 30 22 50 L36 68 H64 L78 50 C90 30 80 4 50 4 Z" fill="${main}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M50 4 C38 14 36 40 42 68 M50 4 C62 14 64 40 58 68" stroke="${trim}" stroke-width="6" fill="none"/>
    <path d="M36 68 L38 76 M64 68 L62 76" stroke="${INK}" stroke-width="2"/>
    <rect x="30" y="74" width="40" height="22" rx="4" fill="#c98b4a" stroke="${INK}" stroke-width="2.5"/>
    <path d="M30 82 H70 M38 74 V96 M50 74 V96 M62 74 V96" stroke="#9a6430" stroke-width="1.6"/>`,
  /** A little balloon with a teacup for a basket. */
  teacup: ([main, trim], rider = '') => `
    <path d="M50 4 C28 4 20 24 30 40 L40 50 H60 L70 40 C80 24 72 4 50 4 Z" fill="${main}" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="40" cy="20" r="4" fill="#fff" opacity=".7"/><circle cx="60" cy="26" r="3" fill="#fff" opacity=".7"/>
    <path d="M40 50 L36 62 M60 50 L64 62" stroke="${INK}" stroke-width="2"/>
    ${rider}
    <path d="M22 66 H78 Q76 94 50 94 Q24 94 22 66 Z" fill="${trim}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M78 70 Q92 72 86 84 Q82 88 74 84" stroke="${INK}" stroke-width="2.5" fill="${trim}"/>
    <path d="M28 74 Q50 80 72 74" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>`,
  /** A glider made from a big leaf. */
  leafGlider: ([main, trim], rider = '') => `
    <path d="M4 72 Q30 50 50 66 Q70 50 96 72 Q70 84 50 76 Q30 84 4 72 Z" fill="${main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M8 72 Q30 66 50 72 Q70 66 92 72" stroke="${trim}" stroke-width="2" fill="none"/>
    ${rider}
    <path d="M42 76 Q50 98 58 76" fill="${trim}" stroke="${INK}" stroke-width="2"/>`,
  /** A big bubble with a rider inside. */
  bubble: ([main, trim], rider = '') => `
    ${rider}
    <circle cx="50" cy="52" r="42" fill="${main}" opacity=".35" stroke="${trim}" stroke-width="3"/>
    <path d="M24 34 Q34 18 52 16" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>
    <circle cx="72" cy="28" r="4" fill="#fff" opacity=".8"/>`,
  /** A BMX bike, seen from behind, with a number board. */
  bmx: ([main, trim], rider = '') => `
    <rect x="44" y="64" width="12" height="34" rx="5" fill="${TIRE}"/>
    ${rider}
    <path d="M24 46 Q50 54 76 46" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M50 50 V70" stroke="${main}" stroke-width="7"/>
    <rect x="34" y="58" width="32" height="12" rx="4" fill="${main}" stroke="${INK}" stroke-width="2"/>
    <circle cx="20" cy="45" r="4" fill="${trim}"/><circle cx="80" cy="45" r="4" fill="${trim}"/>`,
  /** A kick scooter. */
  scooter: ([main, trim], rider = '') => `
    <rect x="44" y="84" width="12" height="14" rx="5" fill="${TIRE}"/>
    ${rider}
    <path d="M30 42 H70 M50 42 V84" stroke="${main}" stroke-width="6" stroke-linecap="round"/>
    <rect x="30" y="80" width="40" height="8" rx="4" fill="${trim}" stroke="${INK}" stroke-width="2"/>
    <circle cx="28" cy="42" r="5" fill="${trim}"/><circle cx="72" cy="42" r="5" fill="${trim}"/>`,
  /** A pair of roller skates. */
  skates: ([main, trim], rider = '') => `
    ${rider}
    <path d="M22 70 H42 V88 H18 Q18 76 22 70 Z M58 70 H78 Q82 76 82 88 H58 Z" fill="${main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M24 76 H40 M60 76 H76" stroke="#fff" stroke-width="2.5"/>
    <circle cx="24" cy="93" r="5" fill="${trim}" stroke="${INK}" stroke-width="2"/><circle cx="37" cy="93" r="5" fill="${trim}" stroke="${INK}" stroke-width="2"/>
    <circle cx="63" cy="93" r="5" fill="${trim}" stroke="${INK}" stroke-width="2"/><circle cx="76" cy="93" r="5" fill="${trim}" stroke="${INK}" stroke-width="2"/>`,
  /** A skateboard, seen from behind. */
  skateboard: ([main, trim], rider = '') => `
    ${rider}
    <path d="M10 80 Q12 72 20 72 H80 Q88 72 90 80 Z" fill="${main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="18" y="80" width="10" height="14" rx="4" fill="${trim}" stroke="${INK}" stroke-width="2"/>
    <rect x="72" y="80" width="10" height="14" rx="4" fill="${trim}" stroke="${INK}" stroke-width="2"/>
    <path d="M28 87 H72" stroke="#6b7380" stroke-width="4"/>`,
  /** A little steam engine, seen from behind: its cab, with smoke ahead. */
  steamEngine: ([main, trim], rider = '') => `
    <circle class="puff" cx="50" cy="12" r="9" fill="#fff" opacity=".85"/><circle class="puff" cx="38" cy="8" r="6" fill="#fff" opacity=".7"/>
    <rect x="44" y="18" width="12" height="18" rx="2" fill="#3a3a48" stroke="${INK}" stroke-width="2"/>
    <rect x="38" y="14" width="24" height="7" rx="3" fill="${trim}" stroke="${INK}" stroke-width="2"/>
    ${rider}
    <path d="M16 40 H84 V48 H16 Z" fill="${trim}" stroke="${INK}" stroke-width="2.5"/>
    <rect x="20" y="48" width="60" height="38" rx="4" fill="${main}" stroke="${INK}" stroke-width="2.5"/>
    <rect x="10" y="84" width="80" height="8" rx="3" fill="#3a3a48"/>
    ${wheel(22, 92, 12, 10)}${wheel(78, 92, 12, 10)}`,
  /** A boxy freight engine. */
  freightEngine: ([main, trim], rider = '') => `
    ${rider}
    <path d="M16 46 H84 L86 88 H14 Z" fill="${main}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="28" y="52" width="44" height="12" rx="3" fill="#bfe8ff" stroke="${INK}" stroke-width="2"/>
    <path d="M14 72 H86" stroke="${trim}" stroke-width="7"/>
    ${light(24, 80, '#ff6b6b')}${light(76, 80, '#ff6b6b')}
    <rect x="10" y="88" width="80" height="6" rx="3" fill="#3a3a48"/>`,
  /** A milk train car with churns. */
  milkTrain: ([main, trim], rider = '') => `
    ${rider}
    <rect x="14" y="58" width="72" height="30" rx="6" fill="${main}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M14 66 H86" stroke="${trim}" stroke-width="4"/>
    <g fill="#e8eef5" stroke="${INK}" stroke-width="2"><path d="M22 58 V48 Q22 44 26 44 H32 Q36 44 36 48 V58 Z"/><path d="M64 58 V48 Q64 44 68 44 H74 Q78 44 78 48 V58 Z"/></g>
    <rect x="10" y="88" width="80" height="6" rx="3" fill="#3a3a48"/>`,
  /** A handcar with a pump lever. */
  handcar: ([main, trim], rider = '') => `
    <path d="M20 40 L80 54" stroke="${trim}" stroke-width="5" stroke-linecap="round"/>
    <path d="M50 47 V70" stroke="${INK}" stroke-width="4"/>
    ${rider}
    <rect x="14" y="68" width="72" height="18" rx="4" fill="${main}" stroke="${INK}" stroke-width="2.5"/>
    ${wheel(22, 90, 14, 10)}${wheel(78, 90, 14, 10)}`,
};

/** A vehicle with its rider, as SVG markup (100×100). */
export function riderArt(vehicle, colors, riderHead) {
  return VEHICLES[vehicle](colors, riderHead);
}

// ---------------------------------------------------------------- race scenery

/** An answer marker: drawn under its number (the race screen writes the number on top). */
export const MARKERS = {
  coneGate: (c) => `
    <path d="M6 92 L16 50 L26 92 Z M74 92 L84 50 L94 92 Z" fill="#ff8a1f" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M10 76 H22 M78 76 H90" stroke="#fff" stroke-width="5"/>
    <rect x="12" y="20" width="76" height="54" rx="12" fill="${c}" stroke="${INK}" stroke-width="3"/>
    <rect x="18" y="26" width="64" height="42" rx="8" fill="#fff"/>`,
  buoy: (c) => `
    <ellipse cx="50" cy="90" rx="40" ry="8" fill="#fff" opacity=".5"/>
    <path d="M14 56 Q14 30 50 30 Q86 30 86 56 L80 86 Q50 96 20 86 Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M17 70 Q50 80 83 70" stroke="#fff" stroke-width="7" fill="none"/>
    <circle cx="50" cy="52" r="24" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M50 30 V18" stroke="${INK}" stroke-width="3"/><circle cx="50" cy="14" r="5" fill="#ffe066" stroke="${INK}" stroke-width="2"/>`,
  slalomFlag: (c) => `
    <path d="M14 96 V8 M86 96 V8" stroke="#6b7380" stroke-width="5" stroke-linecap="round"/>
    <rect x="14" y="14" width="72" height="56" rx="6" fill="${c}" stroke="${INK}" stroke-width="3"/>
    <rect x="21" y="20" width="58" height="44" rx="6" fill="#fff"/>
    <ellipse cx="50" cy="94" rx="40" ry="5" fill="#fff" opacity=".7"/>`,
  cloud: (c) => `
    <path d="M18 76 Q2 74 6 58 Q8 44 24 46 Q24 24 46 24 Q62 18 72 34 Q94 32 94 54 Q100 74 80 76 Z" fill="#fff" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>
    <ellipse cx="50" cy="54" rx="30" ry="18" fill="#fff"/>`,
  parkSign: (c) => `
    <path d="M10 94 L30 72 H70 L90 94 Z" fill="#a8743a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M50 72 V60" stroke="${INK}" stroke-width="4"/>
    <rect x="12" y="10" width="76" height="54" rx="10" fill="${c}" stroke="${INK}" stroke-width="3"/>
    <rect x="18" y="16" width="64" height="42" rx="7" fill="#fff"/>`,
  signal: (c) => `
    <rect x="44" y="56" width="12" height="40" fill="#5b6270" stroke="${INK}" stroke-width="2"/>
    <rect x="14" y="8" width="72" height="56" rx="12" fill="#3a3a48" stroke="${INK}" stroke-width="3"/>
    <circle cx="26" cy="20" r="5" fill="${c}"/><circle cx="74" cy="20" r="5" fill="${c}"/>
    <rect x="22" y="22" width="56" height="36" rx="8" fill="#fff"/>`,
};

/** A checkered finish banner, 100 wide. */
export function finishLine(poles = '#6b7380') {
  let squares = '';
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) squares += `<rect x="${i * 10}" y="${j * 10}" width="10" height="10" fill="${INK}"/>`;
  }
  return `<svg viewBox="0 -24 100 44" preserveAspectRatio="none" aria-hidden="true"><path d="M2 20 V-22 M98 20 V-22" stroke="${poles}" stroke-width="3"/><rect x="0" y="0" width="100" height="20" fill="#fff"/>${squares}</svg>`;
}

/** The podium: three steps (2nd, 1st, 3rd from left), in the adventure's colors. */
export function podiumSVG([gold, silver, bronze] = ['#ffd23f', '#cfd8e3', '#e3a06a']) {
  return `<svg viewBox="0 0 300 120" aria-hidden="true" class="podium-steps">
    <rect x="4" y="40" width="96" height="80" rx="6" fill="${silver}" stroke="${INK}" stroke-width="3"/>
    <rect x="102" y="10" width="96" height="110" rx="6" fill="${gold}" stroke="${INK}" stroke-width="3"/>
    <rect x="200" y="62" width="96" height="58" rx="6" fill="${bronze}" stroke="${INK}" stroke-width="3"/>
    <g fill="${INK}" opacity=".85">
      <path d="M144 34 l8 -6 v40 h-8 z"/>
      <path d="M40 64 q12 -8 20 0 q4 8 -14 22 h18 v6 h-28 v-4 q24 -18 14 -22 q-6 -2 -10 4 z"/>
      <path d="M238 82 q10 -8 20 -2 q6 6 -4 12 q12 4 4 14 q-10 6 -20 -2 l4 -4 q8 6 12 0 q2 -6 -8 -6 v-4 q8 0 6 -6 q-4 -4 -10 2 z"/>
    </g>
  </svg>`;
}

/** Road stripes and scenery for a race (see ui/race.js), with the theme's colors. */
export function roadSpec({ surface, edge, line, side, lineStyle = 'dash', scenery }) {
  return { surface, edge, line, side, lineStyle, scenery };
}
