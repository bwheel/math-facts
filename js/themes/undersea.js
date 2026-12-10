// Undersea: the default theme. An octopus guide, going deeper into the ocean.

import { mascot, svg } from '../art.js';
import { crossers, el, pick, risers, swayers } from './scene.js';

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

export default {
  id: 'undersea',
  name: 'Undersea',
  tagline: 'Undersea Flash Cards',
  emoji: '🐙',
  themeColor: '#1679b8',
  goWord: 'Swim!',
  keepGoing: 'Keep swimming!',
  stops: [
    { name: 'Tide Pool', icon: '🐚' },
    { name: 'Kelp Forest', icon: '🌿' },
    { name: 'Coral Reef', icon: '🐠' },
    { name: 'Shipwreck', icon: '⚓' },
    { name: 'Twilight Zone', icon: '🦑' },
    { name: 'Deep Trench', icon: '🐡' },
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
};
