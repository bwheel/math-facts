// SVG shared by every theme: icons from the sprite, and the mascot face kit.
// Each theme's own mascot and scene art lives in src/themes/<id>.js.

export const svg = (body, vb = '0 0 24 24', extra = '') => `<svg viewBox="${vb}" aria-hidden="true" focusable="false" ${extra}>${body}</svg>`;

/**
 * Draws an icon from the sprite: assets/icons/<folder>/<name>.svg, inlined into
 * the page at build time (scripts/vite-plugin-icons.mjs). Icons are hidden from
 * screen readers; a button with only an icon keeps its own aria-label.
 * @param {string} id folder and name, e.g. 'ui/gear' or 'undersea/kelp-forest'
 * @param {string} [cls] extra classes
 */
export const icon = (id, cls = '') =>
  `<svg class="ic${cls ? ` ${cls}` : ''}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><use href="#icon-${id.replace('/', '-')}"/></svg>`;

/** A map stop's or quest's icon, named by the adventure (theme stops, quest heads in the story). */
export const stopIcon = (themeId, name) => icon(`${themeId}/${name}`, 'ic-color');

/** The UI icons. Each is one file in assets/icons/ui/. */
export const icons = {
  check: icon('ui/check'),
  cross: icon('ui/cross'),
  clock: icon('ui/clock'),
  star: icon('ui/star'),
  starEmpty: icon('ui/star-empty'),
  lock: icon('ui/lock'),
  unlock: icon('ui/unlock'),
  soundOn: icon('ui/sound-on'),
  soundOff: icon('ui/sound-off'),
  effects: icon('ui/effects'),
  effectsOff: icon('ui/effects-off'),
  backspace: icon('ui/backspace'),
  map: icon('ui/map'),
  replay: icon('ui/replay'),
  arrow: icon('ui/arrow'),
  play: icon('ui/play'),
  skip: icon('ui/skip'),
  book: icon('ui/book'),
  compass: icon('ui/compass'),
  trophy: icon('ui/trophy'),
  bolt: icon('ui/bolt'),
  flag: icon('ui/flag'),
  flame: icon('ui/flame', 'ic-color'),
  pause: icon('ui/pause'),
  gear: icon('ui/gear'),
  home: icon('ui/home'),
  music: icon('ui/music'),
  musicOff: icon('ui/music-off'),
  trash: icon('ui/trash'),
  back: icon('ui/back'),
  plus: icon('ui/plus'),
  minus: icon('ui/minus'),
  fullscreen: icon('ui/fullscreen'),
  fullscreenOff: icon('ui/fullscreen-off'),
  quit: icon('ui/quit'),
  trophyRace: icon('ui/trophy-race'),
  noTrophy: icon('ui/no-trophy'),
  checkeredFlag: icon('ui/checkered-flag'),
  flashCard: icon('ui/flash-card'),
  steerLeft: icon('ui/steer-left'),
  turbo: icon('ui/turbo'),
  steerRight: icon('ui/steer-right'),
};

/**
 * A race trophy badge: gold, silver or bronze, or the empty no-trophy mark.
 * @param {string | null | undefined} trophy
 */
export function trophyHTML(trophy) {
  return `<span class="trophy-badge t-${trophy ?? 'none'}">${trophy ? icons.trophyRace : icons.noTrophy}</span>`;
}

/**
 * The mascot face kit. Every mascot uses these parts so the shared mood CSS
 * (idle / happy / oops / cheer) can swap eyes and mouths the same way:
 * .m-eyes-open (with .m-pupils), .m-eyes-happy, .m-mouth-smile, .m-mouth-big
 * and .m-mouth-o.
 */
export function face({
  lx,
  rx,
  ey,
  er = 9,
  my,
  mx = (lx + rx) / 2,
  s = 1,
  ink = '#1d2a4a',
  mouth = '#7a1f3d',
  cheeks = null,
  cheekY = my - 2,
  cheekDx = (rx - lx) / 2 + er + 2,
}) {
  const pr = er * 0.58;
  const hr = er * 0.21;
  const arc = (x) => `M${x - er * 0.85} ${ey + 3} Q${x} ${ey - er * 0.8} ${x + er * 0.85} ${ey + 3}`;
  return `
    <g class="m-eyes-open">
      <circle cx="${lx}" cy="${ey}" r="${er}" fill="#fff"/>
      <circle cx="${rx}" cy="${ey}" r="${er}" fill="#fff"/>
      <g class="m-pupils">
        <circle cx="${lx + 1}" cy="${ey + 2}" r="${pr}" fill="#1d2a4a"/>
        <circle cx="${rx + 1}" cy="${ey + 2}" r="${pr}" fill="#1d2a4a"/>
        <circle cx="${lx + 1 + pr * 0.36}" cy="${ey + 2 - pr * 0.45}" r="${hr}" fill="#fff"/>
        <circle cx="${rx + 1 + pr * 0.36}" cy="${ey + 2 - pr * 0.45}" r="${hr}" fill="#fff"/>
      </g>
    </g>
    <g class="m-eyes-happy" fill="none" stroke="${ink}" stroke-width="${4.5 * Math.min(1, er / 9)}" stroke-linecap="round">
      <path d="${arc(lx)}"/><path d="${arc(rx)}"/>
    </g>
    ${
      cheeks
        ? `<ellipse cx="${mx - cheekDx}" cy="${cheekY}" rx="${6 * s}" ry="${3.5 * s}" fill="${cheeks}" opacity=".55"/>
           <ellipse cx="${mx + cheekDx}" cy="${cheekY}" rx="${6 * s}" ry="${3.5 * s}" fill="${cheeks}" opacity=".55"/>`
        : ''
    }
    <path class="m-mouth-smile" d="M${mx - 8 * s} ${my} Q${mx} ${my + 8 * s} ${mx + 8 * s} ${my}" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>
    <path class="m-mouth-big" d="M${mx - 11 * s} ${my - 2} Q${mx} ${my + 15 * s} ${mx + 11 * s} ${my - 2} Z" fill="${mouth}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse class="m-mouth-o" cx="${mx}" cy="${my + 3 * s}" rx="${4.5 * s}" ry="${5.5 * s}" fill="${mouth}" stroke="${ink}" stroke-width="2"/>`;
}

/** Wraps mascot art in the standard 120×120 mascot SVG. */
export function mascot(body) {
  return svg(`<g class="m-body">${body}</g>`, '0 0 120 120', 'class="mascot-svg"');
}
