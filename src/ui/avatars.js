// Avatars for the twelve preset save names (game/saves.js), drawn in code.
// Each is a round badge with a friendly face; 100×100 viewBox.

const eyes = (y = 50, dx = 13, r = 5) =>
  `<circle cx="${50 - dx}" cy="${y}" r="${r}" fill="#2a1a12"/><circle cx="${50 + dx}" cy="${y}" r="${r}" fill="#2a1a12"/>` +
  `<circle cx="${50 - dx + 1.6}" cy="${y - 1.8}" r="${r * 0.35}" fill="#fff"/><circle cx="${50 + dx + 1.6}" cy="${y - 1.8}" r="${r * 0.35}" fill="#fff"/>`;
const smile = (y = 64, w = 9) => `<path d="M${50 - w} ${y}q${w} ${w * 0.8} ${w * 2} 0" fill="none" stroke="#2a1a12" stroke-width="3" stroke-linecap="round"/>`;
const cheeks = (y = 60, dx = 22, c = '#ff8fa3') =>
  `<circle cx="${50 - dx}" cy="${y}" r="5" fill="${c}" opacity=".55"/><circle cx="${50 + dx}" cy="${y}" r="5" fill="${c}" opacity=".55"/>`;

/** Face drawings by preset id. */
const FACES = {
  // A comet-riding captain: helmet with a star.
  comet: {
    bg: '#2d3a8c',
    art: `<path d="M12 32q28 6 32 20" stroke="#ffd166" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/>
      <circle cx="54" cy="56" r="27" fill="#ffd9b3"/>
      <path d="M26 52a28 28 0 0 1 56 0z" fill="#ef476f"/><rect x="24" y="48" width="60" height="7" rx="3" fill="#c9184a"/>
      <path d="M54 28l3 7 7 .5-5.5 4.5 2 7-6.5-4-6.5 4 2-7-5.5-4.5 7-.5z" fill="#ffd166"/>
      <g transform="translate(4 12)">${eyes(50, 11, 4.5)}${smile(62, 8)}</g>${cheeks(70, 18)}`,
  },
  bear: {
    bg: '#5a8f3a',
    art: `<circle cx="27" cy="30" r="11" fill="#8b5a2b"/><circle cx="73" cy="30" r="11" fill="#8b5a2b"/>
      <circle cx="27" cy="30" r="5" fill="#d9a066"/><circle cx="73" cy="30" r="5" fill="#d9a066"/>
      <circle cx="50" cy="55" r="29" fill="#8b5a2b"/><ellipse cx="50" cy="66" rx="13" ry="10" fill="#d9a066"/>
      ${eyes(50, 12, 4.5)}<ellipse cx="50" cy="61" rx="5" ry="3.6" fill="#2a1a12"/>${smile(67, 5)}`,
  },
  fox: {
    bg: '#264653',
    art: `<path d="M22 20l12 22-16 4z" fill="#f4772e"/><path d="M78 20L66 42l16 4z" fill="#f4772e"/>
      <path d="M20 44q30-26 60 0q2 30-30 38q-32-8-30-38z" fill="#f4772e"/>
      <path d="M30 58q20 6 20 24q-16-2-20-24zM70 58q-20 6-20 24q16-2 20-24z" fill="#fff"/>
      ${eyes(52, 13, 4.5)}<circle cx="50" cy="74" r="4" fill="#2a1a12"/>
      <path d="M44 88l6-6 6 6" fill="none" stroke="#ffd166" stroke-width="3"/>`,
  },
  owl: {
    bg: '#5bc0eb',
    art: `<circle cx="80" cy="20" r="10" fill="#ffd166"/>
      <path d="M24 26l10 12M76 26L66 38" stroke="#a0522d" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="50" cy="58" rx="28" ry="28" fill="#c97b3d"/>
      <circle cx="37" cy="52" r="11" fill="#fff4d6"/><circle cx="63" cy="52" r="11" fill="#fff4d6"/>
      ${eyes(52, 13, 5.5)}<path d="M46 62l4 7 4-7z" fill="#ffb703"/>
      <path d="M36 76q14 8 28 0" fill="none" stroke="#fff4d6" stroke-width="3"/>`,
  },
  cat: {
    bg: '#9b5de5',
    art: `<circle cx="20" cy="28" r="6" fill="#fff" opacity=".5"/><circle cx="82" cy="72" r="5" fill="#fff" opacity=".5"/>
      <path d="M24 22l8 24-18 2zM76 22l-8 24 18 2z" fill="#ff9e5e"/>
      <ellipse cx="50" cy="58" rx="29" ry="26" fill="#ff9e5e"/>
      <path d="M50 32v8M42 34l2 7M58 34l-2 7" stroke="#e76f2b" stroke-width="3" stroke-linecap="round"/>
      ${eyes(54, 12, 4.5)}<path d="M47 62h6l-3 3z" fill="#ff5d8f"/>
      <path d="M44 68q3 3 6 0q3 3 6 0" fill="none" stroke="#2a1a12" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M20 60h12M20 66l12-2M80 60H68M80 66l-12-2" stroke="#2a1a12" stroke-width="1.6"/>`,
  },
  pup: {
    bg: '#118ab2',
    art: `<path d="M74 14l-8 14h7l-6 12" fill="none" stroke="#ffd166" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="25" cy="50" rx="10" ry="20" fill="#7a4b2a" transform="rotate(15 25 50)"/>
      <ellipse cx="75" cy="50" rx="10" ry="20" fill="#7a4b2a" transform="rotate(-15 75 50)"/>
      <circle cx="50" cy="56" r="26" fill="#f2d0a4"/><circle cx="62" cy="47" r="9" fill="#e0b27e"/>
      ${eyes(51, 11, 4.5)}<ellipse cx="50" cy="63" rx="6" ry="4.5" fill="#2a1a12"/>
      <path d="M50 67v4M43 72q7 6 14 0" fill="none" stroke="#2a1a12" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M47 73q3 7 6 0" fill="#ff5d8f"/>`,
  },
  penguin: {
    bg: '#90e0ef',
    art: `<ellipse cx="50" cy="58" rx="30" ry="30" fill="#22223b"/>
      <path d="M30 56q0-18 20-18t20 18q0 22-20 26q-20-4-20-26z" fill="#fff"/>
      ${eyes(54, 10, 4)}<path d="M44 62l6 6 6-6z" fill="#ffb703"/>${cheeks(64, 16)}
      <circle cx="80" cy="84" r="6" fill="#adb5bd"/><circle cx="88" cy="78" r="4" fill="#ced4da"/>`,
  },
  zebra: {
    bg: '#ffb703',
    art: `<path d="M30 24l6 14M70 24l-6 14" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
      <path d="M44 16l6 14 6-14" fill="#22223b"/>
      <ellipse cx="50" cy="56" rx="24" ry="30" fill="#fff"/>
      <path d="M28 44q10 2 12 8M72 44q-10 2-12 8M27 58q8 0 12 4M73 58q-8 0-12 4M40 30q10 4 20 0" stroke="#22223b" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${eyes(52, 11, 4)}<ellipse cx="50" cy="74" rx="14" ry="10" fill="#bdb2ff"/>
      <circle cx="45" cy="74" r="2" fill="#22223b"/><circle cx="55" cy="74" r="2" fill="#22223b"/>`,
  },
  moose: {
    bg: '#e76f51',
    art: `<path d="M30 34q-14-2-18-16q8 4 10 0q4 6 8 2q2 8 6 6M70 34q14-2 18-16q-8 4-10 0q-4 6-8 2q-2 8-6 6" fill="#e9c46a" stroke="#d4a537" stroke-width="2"/>
      <ellipse cx="50" cy="56" rx="22" ry="26" fill="#8d5524"/>
      <ellipse cx="50" cy="72" rx="16" ry="11" fill="#b5803f"/>
      ${eyes(50, 10, 4)}<circle cx="45" cy="72" r="2.4" fill="#2a1a12"/><circle cx="55" cy="72" r="2.4" fill="#2a1a12"/>
      <path d="M22 80q6-6 10 0M78 80q-6-6-10 0" fill="#c1121f"/>`,
  },
  crab: {
    bg: '#06d6a0',
    art: `<path d="M36 40V24M64 40V24" stroke="#e63946" stroke-width="4"/>
      <circle cx="36" cy="22" r="7" fill="#fff"/><circle cx="64" cy="22" r="7" fill="#fff"/>
      <circle cx="37" cy="22" r="3.5" fill="#2a1a12"/><circle cx="65" cy="22" r="3.5" fill="#2a1a12"/>
      <path d="M18 46q-10-10-2-20q4 8 10 6q2 8-8 14zM82 46q10-10 2-20q-4 8-10 6q-2 8 8 14z" fill="#e63946"/>
      <ellipse cx="50" cy="60" rx="30" ry="22" fill="#e63946"/>
      <path d="M24 72l-8 10M30 76l-6 10M76 72l8 10M70 76l6 10" stroke="#e63946" stroke-width="4" stroke-linecap="round"/>
      ${smile(62, 10)}${cheeks(58, 20, '#ffd6a5')}`,
  },
  sprout: {
    bg: '#8ac926',
    art: `<path d="M50 34V16" stroke="#2b9348" stroke-width="4"/>
      <path d="M50 20q-18-8-22 4q12 8 22-4zM50 18q16-12 24 0q-12 10-24 0z" fill="#55a630"/>
      <circle cx="50" cy="60" r="26" fill="#ffd166"/>
      <path d="M26 54h48" stroke="#ef476f" stroke-width="8"/><path d="M74 54l10-6v14z" fill="#ef476f"/>
      ${eyes(54, 11, 4)}${smile(68, 7)}${cheeks(66, 18)}`,
  },
  snail: {
    bg: '#ff99c8',
    art: `<path d="M10 80q30-6 60-4" stroke="#fff" stroke-width="4" opacity=".5" fill="none" stroke-linecap="round"/>
      <path d="M14 82q0-12 14-12h44q14 0 14 12z" fill="#a7c957"/>
      <circle cx="44" cy="54" r="24" fill="#bc6c25"/>
      <path d="M44 54m-4 0a4 4 0 1 1 8 0a9 9 0 1 1-18 0a14 14 0 1 1 28 0a19 19 0 1 1-38 0" fill="none" stroke="#fefae0" stroke-width="3"/>
      <path d="M76 70V50M84 70l2-20" stroke="#a7c957" stroke-width="4"/>
      <circle cx="76" cy="48" r="4" fill="#2a1a12"/><circle cx="86" cy="48" r="4" fill="#2a1a12"/>
      <path d="M74 64q5 4 10 0" fill="none" stroke="#2a1a12" stroke-width="2.5" stroke-linecap="round"/>`,
  },
};

/** The avatar for a preset id, as an inline SVG string. */
export function avatarSVG(id) {
  const face = FACES[id] ?? FACES.comet;
  return `<svg class="avatar" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <circle cx="50" cy="50" r="48" fill="${face.bg}"/><circle cx="50" cy="50" r="46" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>${face.art}</svg>`;
}

/** Every preset id with an avatar (tests check each preset has one). */
export const AVATAR_IDS = Object.keys(FACES);
