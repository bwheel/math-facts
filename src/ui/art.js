// Inline SVG art shared by every theme: icons and the mascot face kit.
// Each theme's own mascot and scene art lives in src/themes/<id>.js.

export const svg = (body, vb = '0 0 24 24', extra = '') => `<svg viewBox="${vb}" aria-hidden="true" focusable="false" ${extra}>${body}</svg>`;

const stroke = 'fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';

export const icons = {
  check: svg(`<path d="M5 12.5l4.5 4.5L19 7.5" ${stroke}/>`),
  cross: svg(`<path d="M7 7l10 10M17 7L7 17" ${stroke}/>`),
  clock: svg(
    `<circle cx="12" cy="13" r="8" ${stroke} stroke-width="2.5"/><path d="M12 9v4l2.5 2" ${stroke} stroke-width="2.5"/><path d="M9 2.5h6" ${stroke} stroke-width="2.5"/>`,
  ),
  clockOff: svg(
    `<circle cx="12" cy="13" r="8" ${stroke} stroke-width="2.5"/><path d="M12 9v4l2.5 2" ${stroke} stroke-width="2.5"/><path d="M9 2.5h6" ${stroke} stroke-width="2.5"/><path d="M3.5 4.5l17 17" ${stroke} stroke-width="2.6"/>`,
  ),
  star: svg(
    `<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`,
  ),
  lock: svg(`<rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 018 0v2.5" ${stroke} stroke-width="2.6"/>`),
  unlock: svg(`<rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 017.6-1.7" ${stroke} stroke-width="2.6"/>`),
  soundOn: svg(
    `<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" ${stroke} stroke-width="2.4"/>`,
  ),
  soundOff: svg(`<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" ${stroke} stroke-width="2.4"/>`),
  backspace: svg(
    `<path d="M9 5h10.5A1.5 1.5 0 0121 6.5v11a1.5 1.5 0 01-1.5 1.5H9l-6-7z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M11.5 9.5l5 5M16.5 9.5l-5 5" ${stroke} stroke-width="2.4"/>`,
  ),
  map: svg(
    `<path d="M3 6.5l5.5-2.5 7 2.5L21 4v13.5l-5.5 2.5-7-2.5L3 20z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/><path d="M8.5 4v13.5M15.5 6.5V20" stroke="currentColor" stroke-width="2.3"/>`,
  ),
  replay: svg(`<path d="M4.5 12a7.5 7.5 0 102.2-5.3" ${stroke} stroke-width="2.6"/><path d="M4 3.5v4.5h4.5" ${stroke} stroke-width="2.6"/>`),
  arrow: svg(`<path d="M4 12h15M13 6l6 6-6 6" ${stroke}/>`),
  play: svg(`<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`),
  skip: svg(`<path d="M5 6v12l8-6zM13 6v12l8-6z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`),
  book: svg(
    `<path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/><path d="M12 6v13.5" stroke="currentColor" stroke-width="2.3"/>`,
  ),
  compass: svg(`<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="currentColor"/>`),
  trophy: svg(
    `<path d="M7 4h10v5a5 5 0 01-10 0z" fill="currentColor"/><path d="M7 6H4v1.5A3.5 3.5 0 007.5 11M17 6h3v1.5a3.5 3.5 0 01-3.5 3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 14v3.5M8 20.5h8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`,
  ),
  bolt: svg(`<path d="M13.5 2L5 13.5h6L10 22l9-12h-6z" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/>`),
  palette: svg(
    `<path d="M12 3a9 9 0 100 18c1.4 0 2-1 2-2 0-1.5-1.5-1.8-1.5-3.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 004-4c0-4-4-7-9-7z" fill="#fff" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="7.5" cy="11" r="1.7" fill="#ff6b6b"/><circle cx="9.5" cy="7" r="1.7" fill="#ffc533"/><circle cx="14.5" cy="7" r="1.7" fill="#2ec16b"/><circle cx="17.5" cy="11" r="1.7" fill="#3aa6d9"/>`,
  ),
  flag: svg(`<path d="M6 21V4" ${stroke} stroke-width="2.4"/><path d="M6 4.5h11l-2.5 4 2.5 4H6" fill="currentColor"/>`),
  pause: svg(
    `<rect x="6" y="5" width="4.2" height="14" rx="1.6" fill="currentColor"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.6" fill="currentColor"/>`,
  ),
  gear: svg(
    `<path d="M10.3 2.5h3.4l.5 2.6 1.8.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.8 2.6.5v3.4l-2.6.5-.8 1.8 1.5 2.2-2.4 2.4-2.2-1.5-1.8.8-.5 2.6h-3.4l-.5-2.6-1.8-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.8-2.6-.5v-3.4l2.6-.5.8-1.8-1.5-2.2 2.4-2.4 2.2 1.5 1.8-.8z" fill="currentColor"/><circle cx="12" cy="12" r="3.4" fill="#fff"/>`,
  ),
  home: svg(`<path d="M3.5 11.5L12 4l8.5 7.5" ${stroke} stroke-width="2.6"/><path d="M6 10v10h4.5v-5.5h3V20H18V10" fill="currentColor"/>`),
  music: svg(
    `<path d="M9 17.5V5.5l11-2.5v12" ${stroke} stroke-width="2.4"/><circle cx="6.5" cy="17.5" r="3" fill="currentColor"/><circle cx="17.5" cy="15" r="3" fill="currentColor"/>`,
  ),
  musicOff: svg(
    `<path d="M9 17.5V5.5l11-2.5v12" ${stroke} stroke-width="2.4"/><circle cx="6.5" cy="17.5" r="3" fill="currentColor"/><circle cx="17.5" cy="15" r="3" fill="currentColor"/><path d="M3.5 3.5l17 17" ${stroke} stroke-width="2.6"/>`,
  ),
  trash: svg(`<path d="M4.5 6.5h15M9.5 6.5V4h5v2.5" ${stroke} stroke-width="2.4"/><path d="M6.5 6.5l1 14h9l1-14" fill="currentColor"/>`),
  back: svg(`<path d="M20 12H5M11 6l-6 6 6 6" ${stroke}/>`),
  plus: svg(`<path d="M12 5v14M5 12h14" ${stroke}/>`),
};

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
