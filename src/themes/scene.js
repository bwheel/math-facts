// Building blocks for the animated background scenes. Each theme's scene()
// combines these; the theme's stylesheet decides how the pieces look and
// style.css holds the shared motion (cross, rise, fall, sway, twinkle).

export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (arr, i) => arr[i % arr.length];

export function el(cls, html = '') {
  const d = document.createElement('div');
  d.className = cls;
  if (html) d.innerHTML = html;
  return d;
}

/** Things that travel across the screen: fish, rockets, clouds, trucks. */
export function crossers(root, { count, reducedMotion, make, cls = '', top = [12, 78], size = [36, 64], duration = [18, 32], alternate = true }) {
  for (let i = 0; i < count; i++) {
    const rev = alternate && i % 2 === 1;
    const d = el(`sc-cross${rev ? ' rev' : ''} ${cls}`, `<div class="sc-inner">${make(i)}</div>`);
    d.style.top = `${rand(...top)}%`;
    d.style.setProperty('--size', `${Math.round(rand(...size))}px`);
    d.style.animationDuration = `${rand(...duration)}s`;
    d.style.animationDelay = `${-rand(0, duration[1])}s`;
    if (reducedMotion) d.style.left = `${rand(5, 85)}%`;
    root.append(d);
  }
}

/** Things that float up from the bottom (bubbles, smoke, hearts). Skipped with reduced motion. */
/**
 * @param {HTMLElement} root
 * @param {{ count: number, reducedMotion?: boolean, cls: string, make?: (i: number) => string, size?: number[], duration?: number[], left?: number[] }} opts
 */
export function risers(root, { count, reducedMotion, cls, make = () => '', size = [6, 22], duration = [8, 18], left = [0, 100] }) {
  if (reducedMotion) return;
  for (let i = 0; i < count; i++) {
    const d = el(`sc-rise ${cls}`, make(i));
    const s = rand(...size);
    d.style.width = d.style.height = `${s}px`;
    d.style.left = `${rand(...left)}%`;
    d.style.animationDuration = `${rand(...duration)}s`;
    d.style.animationDelay = `${-rand(0, duration[1])}s`;
    d.style.setProperty('--drift', `${rand(-40, 40)}px`);
    root.append(d);
  }
}

/** Things that drift down from the top (leaves). Skipped with reduced motion. */
/**
 * @param {HTMLElement} root
 * @param {{ count: number, reducedMotion?: boolean, cls: string, make?: (i: number) => string, size?: number[], duration?: number[] }} opts
 */
export function fallers(root, { count, reducedMotion, cls, make = () => '', size = [14, 26], duration = [12, 20] }) {
  if (reducedMotion) return;
  for (let i = 0; i < count; i++) {
    const d = el(`sc-fall ${cls}`, make(i));
    const s = rand(...size);
    d.style.width = d.style.height = `${s}px`;
    d.style.left = `${rand(0, 100)}%`;
    d.style.animationDuration = `${rand(...duration)}s`;
    d.style.animationDelay = `${-rand(0, duration[1])}s`;
    d.style.setProperty('--drift', `${rand(-60, 60)}px`);
    root.append(d);
  }
}

/**
 * Plants and vines spread across the width that sway from their base.
 * from: 'bottom' (seaweed, ferns) or 'top' (hanging vines).
 * width: a fixed width, or a [min, max] range.
 * @param {HTMLElement} root
 * @param {{ count: number, cls: string, make: (i: number, h: number) => string, height?: number[], width?: number | number[], from?: 'bottom' | 'top' }} opts
 */
export function swayers(root, { count, cls, make, height = [90, 200], width = 40, from = 'bottom' }) {
  const bed = el(`sc-bed sc-bed-${from}`);
  for (let i = 0; i < count; i++) {
    const h = Math.round(rand(...height));
    const d = el(`sc-sway sc-sway-${from} ${cls}`, make(i, h));
    d.style.left = `${(i / count) * 100 + rand(-3, 3)}%`;
    d.style.height = `${h}px`;
    d.style.width = `${typeof width === 'number' ? width : Math.round(rand(...width))}px`;
    d.style.animationDuration = `${rand(3.5, 6)}s`;
    d.style.animationDelay = `${-rand(0, 5)}s`;
    bed.append(d);
  }
  root.append(bed);
}

/** Small things that twinkle in place (stars, sparkles). */
/**
 * @param {HTMLElement} root
 * @param {{ count: number, cls: string, make?: (i: number) => string, top?: number[], size?: number[] }} opts
 */
export function twinklers(root, { count, cls, make = () => '', top = [0, 70], size = [2, 5] }) {
  for (let i = 0; i < count; i++) {
    const d = el(`sc-twinkle ${cls}`, make(i));
    const s = rand(...size);
    d.style.width = d.style.height = `${s}px`;
    d.style.left = `${rand(0, 100)}%`;
    d.style.top = `${rand(...top)}%`;
    d.style.animationDuration = `${rand(1.6, 3.6)}s`;
    d.style.animationDelay = `${-rand(0, 3.6)}s`;
    root.append(d);
  }
}

/** A fixed piece of scenery. */
export function prop(root, cls, html, style = {}) {
  const d = el(`sc-prop ${cls}`, html);
  Object.assign(d.style, style);
  root.append(d);
  return d;
}

/** A seeded random generator, so map art comes out the same every time. */
export function seeded(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Wraps story-prop art (drawn on a 100×100 grid). */
export const propSVG = (body, vb = '0 0 100 100') => `<svg viewBox="${vb}" aria-hidden="true" focusable="false" class="prop-svg">${body}</svg>`;

/** Places a 100×100 prop drawing inside another one. */
export const place = (svgBody, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${svgBody}</g>`;
