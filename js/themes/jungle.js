// Jungle Safari: a monkey swinging from the river bank up to the mountain top.

import { face, mascot, svg } from '../art.js';
import { crossers, fallers, pick, swayers } from './scene.js';

const BUTTERFLY_COLORS = [
  ['#ffb703', '#fb5607'],
  ['#3a86ff', '#8ecae6'],
  ['#ff5d8f', '#ffc2d4'],
  ['#9b5de5', '#f15bb5'],
  ['#06d6a0', '#ffd166'],
];

/** A butterfly seen from above, flying right. */
function butterflySVG([outer, inner]) {
  return svg(
    `<g class="wing">
       <path d="M24 20 C18 4 4 2 4 12 C4 20 14 22 24 20 Z" fill="${outer}"/>
       <path d="M24 20 C18 36 4 38 4 28 C4 22 14 20 24 20 Z" fill="${outer}"/>
       <circle cx="12" cy="12" r="3.5" fill="${inner}"/><circle cx="12" cy="28" r="3" fill="${inner}"/>
     </g>
     <ellipse cx="26" cy="20" rx="8" ry="2.6" fill="#3d2b1f"/>
     <path d="M33 19 Q38 14 40 12 M33 21 Q38 26 40 28" stroke="#3d2b1f" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
    '0 0 44 40',
  );
}

function vineSVG(h) {
  let leaves = '';
  for (let y = 24; y < h - 6; y += 26) {
    const side = (y / 26) % 2 ? 1 : -1;
    leaves += `<path d="M20 ${y} q${10 * side} -4 ${16 * side} 4 q${-8 * side} 6 ${-16 * side} -4 Z" fill="#4caf50"/>`;
  }
  return `<svg viewBox="0 0 40 ${h}" aria-hidden="true" preserveAspectRatio="xMidYMin meet">
    <path d="M20 0 C 10 ${h * 0.3}, 30 ${h * 0.6}, 20 ${h}" fill="none" stroke="#2e7d32" stroke-width="5" stroke-linecap="round"/>
    ${leaves}</svg>`;
}

function bigLeafSVG(h, color) {
  return `<svg viewBox="0 0 60 ${h}" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
    <path d="M30 ${h} Q28 ${h * 0.55} 30 ${h * 0.45}" stroke="#1f6b35" stroke-width="5" fill="none"/>
    <path d="M30 ${h * 0.5} C2 ${h * 0.42} 0 ${h * 0.12} 30 4 C60 ${h * 0.12} 58 ${h * 0.42} 30 ${h * 0.5} Z" fill="${color}"/>
    <path d="M30 ${h * 0.5} V10" stroke="#1f6b35" stroke-width="2.5" opacity=".6"/></svg>`;
}

function monkey() {
  return mascot(`
    <path class="jg-tail" d="M78 104 Q108 106 104 80 Q100 68 92 74" fill="none" stroke="#8b5a2b" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="60" cy="102" rx="22" ry="15" fill="#8b5a2b"/>
    <ellipse cx="60" cy="104" rx="13" ry="10" fill="#f2c79b"/>
    <circle cx="22" cy="50" r="14" fill="#8b5a2b"/><circle cx="22" cy="50" r="8" fill="#f2c79b"/>
    <circle cx="98" cy="50" r="14" fill="#8b5a2b"/><circle cx="98" cy="50" r="8" fill="#f2c79b"/>
    <circle cx="60" cy="52" r="36" fill="#8b5a2b"/>
    <path d="M52 18 Q56 8 64 12 Q58 14 60 20" fill="#6e4420"/>
    <ellipse cx="49" cy="50" rx="14" ry="15" fill="#f2c79b"/>
    <ellipse cx="71" cy="50" rx="14" ry="15" fill="#f2c79b"/>
    <ellipse cx="60" cy="68" rx="24" ry="16" fill="#f2c79b"/>
    <circle cx="56" cy="62" r="1.8" fill="#6e4420"/><circle cx="64" cy="62" r="1.8" fill="#6e4420"/>
    ${face({ lx: 49, rx: 71, ey: 50, er: 7.5, my: 70, cheeks: '#ff8f8f', cheekDx: 17, cheekY: 66, s: 0.95 })}`);
}

export default {
  id: 'jungle',
  name: 'Jungle Safari',
  tagline: 'Jungle Flash Cards',
  emoji: '🐒',
  themeColor: '#2b7d45',
  goWord: 'Swing!',
  keepGoing: 'Keep swinging!',
  stops: [
    { name: 'River Bank', icon: '🐸' },
    { name: 'Tall Grass', icon: '🌾' },
    { name: 'Waterfall', icon: '💧' },
    { name: 'Treetops', icon: '🌴' },
    { name: 'Hidden Temple', icon: '🏛️' },
    { name: 'Mountain Top', icon: '🏔️' },
  ],
  phrases: {
    correct: ['Wild!', 'Jungle-tastic!', 'Go bananas!'],
    miss: ['You toucan do it!', 'Keep swinging!'],
  },
  burst: { kinds: ['butterfly', 'leaf'], colors: ['#ffb703', '#ff5d8f', '#3a86ff', '#9b5de5', '#06d6a0', '#7bd36b'] },
  sound: 'chirps',
  mascot: monkey,
  parade: (i) => butterflySVG(pick(BUTTERFLY_COLORS, i)),

  scene(root, { reducedMotion }) {
    swayers(root, { count: 8, cls: 'jg-vine', from: 'top', height: [120, 300], make: (_, h) => vineSVG(h) });
    swayers(root, {
      count: 8,
      cls: 'jg-leaf',
      width: [60, 90],
      height: [110, 200],
      make: (i, h) => bigLeafSVG(h, pick(['#2e9e4f', '#3cb45c', '#1f8a42', '#56c26e'], i)),
    });
    crossers(root, {
      count: reducedMotion ? 3 : 5,
      reducedMotion,
      cls: 'jg-butterfly',
      size: [40, 60],
      duration: [16, 26],
      make: (i) => butterflySVG(pick(BUTTERFLY_COLORS, i)),
    });
    fallers(root, { count: 8, reducedMotion, cls: 'jg-falling' });
  },
};
