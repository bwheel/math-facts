// The adventure map: a world bigger than the screen with its own layout,
// a path between stops, fog past the next stop, a player icon, story props,
// a camera that frames the player's stop and the next one, drag to look back,
// and the travel animation after a level is passed for the first time.

import { icons } from './art.js';
import { sfx } from '../audio/audio.js';
import { LEVELS, TIMER_SECONDS } from '../game/levels.js';
import { isPassed } from '../game/storage.js';
import { propSVG } from '../themes/scene.js';
import { stopFor } from '../themes/index.js';

const Z_MAX = 1;
const Z_MIN = 0.3;
const STOP_HOLE = 300; // fog hole radius around a revealed stop
const PATH_HOLE = 190;
const LAST = LEVELS.length - 1;

const NS = 'http://www.w3.org/2000/svg';

function starsHTML(n) {
  let html = '';
  for (let i = 0; i < 3; i++) html += `<span class="star${i < n ? ' on' : ''}">${icons.star}</span>`;
  return html;
}

/** SVG path data for one segment of the route. */
export function segmentPath(map, i) {
  const pts = [map.stops[i], ...(map.via[i] ?? []), map.stops[i + 1]];
  if (map.style === 'road') return `M${pts.map((p) => p.join(' ')).join(' L')}`;
  if (map.style === 'arc') {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let k = 1; k < pts.length; k++) {
      const [x0, y0] = pts[k - 1];
      const [x1, y1] = pts[k];
      const lift = Math.hypot(x1 - x0, y1 - y0) * 0.38;
      d += ` Q${(x0 + x1) / 2} ${Math.min(y0, y1) - lift} ${x1} ${y1}`;
    }
    return d;
  }
  // Smooth curve through the points (Catmull-Rom as cubic Béziers).
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let k = 0; k < pts.length - 1; k++) {
    const p0 = pts[k - 1] ?? pts[k];
    const p1 = pts[k];
    const p2 = pts[k + 1];
    const p3 = pts[k + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/** Which side of its stop a label goes: the map's choice, or toward the middle. */
function labelSide(map, i) {
  return map.labels?.[i] ?? (map.stops[i][0] > map.size[0] * 0.55 ? 'left' : 'right');
}

/** The map prop that appears at a stop once its chapter's cutscene is unlocked. */
function propAt(story, adv, i) {
  const sceneId = i === LAST ? 'ending' : `after${i + 1}`;
  if (!adv.seen.includes(sceneId)) return null;
  return story.scenes[sceneId]?.unlocks ?? null;
}

export function createWorldMap(viewport, { onPlay, onRewatch, reduced }) {
  const world = document.createElement('div');
  world.className = 'wm-world';
  viewport.append(world);

  let ctx = null; // { theme, adv, story, timer }
  let cam = { cx: 0, cy: 0, z: 1 };
  let bounds = null; // revealed area the camera may look over
  let segEls = [];
  let stopEls = [];
  let player = null;
  let busy = null; // the running travel animation

  // ---------------------------------------------------------------- camera

  function view() {
    const r = viewport.getBoundingClientRect();
    const head = document.querySelector('.map-header')?.getBoundingClientRect();
    const foot = document.querySelector('.map-footer')?.getBoundingClientRect();
    const top = head ? Math.max(0, head.bottom - r.top) + 8 : 0;
    const bottom = foot ? Math.max(0, r.bottom - foot.top) + 8 : 0;
    return { w: r.width, h: r.height, top, bottom };
  }

  function applyCamera(ms = 0) {
    const { w, h, top, bottom } = view();
    const sx = w / 2;
    const sy = top + (h - top - bottom) / 2;
    const tx = sx - cam.cx * cam.z;
    const ty = sy - cam.cy * cam.z;
    const trans = ms && !reduced() ? `transform ${ms}ms cubic-bezier(.45,.05,.3,1)` : 'none';
    world.style.transition = trans;
    world.style.transform = `translate(${tx}px, ${ty}px) scale(${cam.z})`;
    const inv = `scale(${(1 / cam.z).toFixed(4)})`;
    for (const el of /** @type {NodeListOf<HTMLElement>} */ (world.querySelectorAll('.wm-scaled'))) {
      el.style.transition = trans;
      el.style.transform = inv;
    }
  }

  function clampCam() {
    if (!bounds) return;
    cam.cx = Math.min(bounds.maxx, Math.max(bounds.minx, cam.cx));
    cam.cy = Math.min(bounds.maxy, Math.max(bounds.miny, cam.cy));
  }

  /**
   * The screen-space box around a stop's card (relative to the stop's point).
   * Cards keep their screen size at any zoom, so they are measured as is.
   */
  function extents(i) {
    const card = stopEls[i]?.querySelector('.wm-stop-card');
    const w = card?.offsetWidth ?? 300;
    const h = card?.offsetHeight ?? 120;
    const right = labelSide(ctx.theme.map, i) === 'right';
    const top = i === ctx.adv.at ? -170 : -h / 2; // room for the player icon
    return { l: right ? -70 : 70 - w, r: right ? w - 70 : 70, t: top, b: h / 2 + 10 };
  }

  /** Frame stops i and j (the player's stop and the next one), cards and all. */
  function frame(i, j = i, { zoomOut = 1, ms = 0 } = {}) {
    if (!ctx) return;
    const { stops } = ctx.theme.map;
    const ids = [...new Set([i, Math.min(j, LAST)])];
    const { w, h, top, bottom } = view();
    const m = Math.min(24, w * 0.04);
    const availW = w - 2 * m;
    const availH = h - top - bottom - 2 * m;
    const span = (list, z, axis) => {
      let lo = Infinity;
      let hi = -Infinity;
      for (const k of list) {
        const e = extents(k);
        const p = stops[k][axis] * z;
        lo = Math.min(lo, p + (axis ? e.t : e.l));
        hi = Math.max(hi, p + (axis ? e.b : e.r));
      }
      return { lo, hi, size: hi - lo };
    };
    const fits = (list, z) => span(list, z, 0).size <= availW && span(list, z, 1).size <= availH;
    // The largest zoom (up to 1) that fits both stops; else just the player's stop.
    let list = ids;
    let z = Z_MAX;
    if (!fits(list, z)) {
      let lo = Z_MIN;
      let hi = Z_MAX;
      if (!fits(list, lo)) {
        list = [i];
        lo = hi = Math.max(Z_MIN, Math.min(Z_MAX, z));
      }
      for (let n = 0; n < 20 && hi - lo > 0.002; n++) {
        const mid = (lo + hi) / 2;
        if (fits(list, mid)) lo = mid;
        else hi = mid;
      }
      z = lo;
    }
    z = Math.max(Z_MIN, z * zoomOut);
    const sx = span(list, z, 0);
    const sy = span(list, z, 1);
    // cam.cx is the world point at the middle of the free screen area.
    cam = { cx: (sx.lo + sx.hi) / 2 / z, cy: (sy.lo + sy.hi) / 2 / z, z };
    applyCamera(ms);
  }

  // ---------------------------------------------------------------- drag to look around

  let drag = null;
  let dragged = false;
  viewport.addEventListener('pointerdown', (e) => {
    if (busy || e.button > 0) return;
    drag = { x: e.clientX, y: e.clientY, cx: cam.cx, cy: cam.cy, id: e.pointerId };
    dragged = false;
  });
  viewport.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) < 10) return;
    if (!dragged) {
      dragged = true;
      viewport.setPointerCapture?.(e.pointerId);
      viewport.classList.add('dragging');
    }
    cam.cx = drag.cx - dx / cam.z;
    cam.cy = drag.cy - dy / cam.z;
    clampCam();
    applyCamera(0);
  });
  const endDrag = () => {
    drag = null;
    viewport.classList.remove('dragging');
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);
  // A drag is not a tap: don't press the stop under the finger.
  viewport.addEventListener(
    'click',
    (e) => {
      if (dragged) {
        e.stopPropagation();
        e.preventDefault();
        dragged = false;
      }
    },
    true,
  );
  viewport.addEventListener(
    'wheel',
    (e) => {
      if (busy || !ctx) return;
      e.preventDefault();
      cam.cx += e.deltaX / cam.z;
      cam.cy += e.deltaY / cam.z;
      clampCam();
      applyCamera(0);
    },
    { passive: false },
  );

  // ---------------------------------------------------------------- drawing

  function stopLabel(lvl, adv) {
    const { name } = stopFor(ctx.theme, lvl);
    const stars = adv.levels[lvl.id]?.stars ?? 0;
    const starText = `${stars} ${stars === 1 ? 'star' : 'stars'}`;
    return `Level ${lvl.num}, ${name}. ${lvl.name}.${ctx.timer ? ` ${TIMER_SECONDS} seconds per card.` : ''} ${starText}.`;
  }

  function stopEl(i, { at, next, adv }) {
    const lvl = LEVELS[i];
    const { name, icon } = stopFor(ctx.theme, lvl);
    const [x, y] = ctx.theme.map.stops[i];
    const passed = isPassed(adv, lvl);
    const locked = i > at;
    const li = document.createElement('li');
    li.className = `wm-stop stop-${i + 1}`;
    if (passed) li.classList.add('passed');
    if (i === next) li.classList.add('next');
    if (i === at && !passed) li.classList.add('current');
    if (i === LAST) li.classList.add('final');
    li.style.left = `${x}px`;
    li.style.top = `${y}px`;
    const side = labelSide(ctx.theme.map, i);
    li.dataset.side = side;

    const stars = adv.levels[lvl.id]?.stars ?? 0;
    const rewatch = [];
    if (i === 0 && adv.seen.includes('opening')) rewatch.push(['opening', 'Beginning', 'Watch the beginning of the story again']);
    if (passed && i < LAST && adv.seen.includes(`after${i + 1}`)) rewatch.push([`after${i + 1}`, 'Story', `Watch the ${name} story again`]);
    if (i === LAST && adv.seen.includes('ending')) rewatch.push(['ending', 'Ending', 'Watch the ending again']);

    li.innerHTML = `
      <div class="wm-scaled">
        <div class="wm-stop-card ${side}">
          <button type="button" class="wm-stop-btn" ${locked ? 'disabled' : ''}
            aria-label="${locked ? `Level ${lvl.num}, ${name}. Locked.` : stopLabel(lvl, adv)}">
            <span class="stop-circle">
              <span class="stop-icon">${icon}</span>
              <span class="stop-num">${lvl.num}</span>
              ${locked ? `<span class="stop-lock">${icons.lock}</span>` : ''}
            </span>
            <span class="stop-info">
              <span class="stop-name">${name}</span>
              ${locked ? '' : `<span class="stop-stars">${starsHTML(stars)}</span>`}
              <span class="stop-meta"><span class="chip">${lvl.chip}</span>${ctx.timer ? `<span class="chip">${icons.clock}${TIMER_SECONDS}s</span>` : ''}</span>
            </span>
          </button>
          ${
            rewatch.length
              ? `<span class="wm-rewatch-row">${rewatch
                  .map(
                    ([id, text, label]) =>
                      `<button type="button" class="wm-rewatch" data-scene="${id}" aria-label="${label}">${icons.play}<span>${text}</span></button>`,
                  )
                  .join('')}</span>`
              : ''
          }
        </div>
      </div>`;
    if (!locked) li.querySelector('.wm-stop-btn').addEventListener('click', () => onPlay(lvl));
    for (const b of /** @type {NodeListOf<HTMLElement>} */ (li.querySelectorAll('.wm-rewatch'))) b.addEventListener('click', () => onRewatch(b.dataset.scene));
    return li;
  }

  function propEl(i, id) {
    const [x, y] = ctx.theme.map.stops[i];
    const side = labelSide(ctx.theme.map, i);
    const d = document.createElement('div');
    d.className = `wm-prop wm-prop-${side}`;
    d.dataset.prop = id;
    d.style.left = `${x}px`;
    d.style.top = `${y}px`;
    d.innerHTML = `<div class="wm-scaled"><div class="wm-prop-art">${propSVG(ctx.theme.story.props[id])}</div></div>`;
    return d;
  }

  function samplePath(path, step = 70) {
    const len = path.getTotalLength();
    const pts = [];
    for (let s = 0; s <= len; s += step) {
      const p = path.getPointAtLength(s);
      pts.push([p.x, p.y]);
    }
    return pts;
  }

  function holeCircle(x, y, r) {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', x);
    c.setAttribute('cy', y);
    c.setAttribute('r', r);
    c.setAttribute('fill', 'url(#wm-hole)');
    return c;
  }

  /** Builds the whole map for a state. opts.at overrides where the player is. */
  function draw({ at = ctx.adv.at, hideProp = -1 } = {}) {
    const { theme, adv, story } = ctx;
    const map = theme.map;
    const [W, H] = map.size;
    const next = at < LAST ? at + 1 : null;
    const shown = next ?? at; // the last stop that is visible

    world.style.width = `${W}px`;
    world.style.height = `${H}px`;
    viewport.style.setProperty('--fog', map.fog);
    viewport.dataset.trail = map.trail ?? 'dots';

    const segs = [];
    for (let i = 0; i < shown; i++) {
      segs.push(`<path class="wm-seg ${i < at ? 'done' : 'ahead'}" data-seg="${i}" d="${segmentPath(map, i)}"/>`);
    }
    world.innerHTML = `
      <svg class="wm-art" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${map.world()}</svg>
      <svg class="wm-path" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
        <defs>
          <linearGradient id="wm-rainbow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#ff6b6b"/><stop offset=".2" stop-color="#ffa94d"/><stop offset=".4" stop-color="#ffd43b"/>
            <stop offset=".6" stop-color="#69db7c"/><stop offset=".8" stop-color="#4dabf7"/><stop offset="1" stop-color="#9775fa"/>
          </linearGradient>
        </defs>
        ${segs.join('')}
      </svg>
      <div class="wm-props"></div>
      <ol class="wm-stops"></ol>
      <svg class="wm-fog" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
        <defs>
          <radialGradient id="wm-hole"><stop offset="0" stop-color="#000"/><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
          <radialGradient id="wm-puff"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
          <mask id="wm-fogmask" maskUnits="userSpaceOnUse" x="-400" y="-400" width="${W + 800}" height="${H + 800}">
            <rect x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="#fff"/>
            <g class="wm-holes"></g>
          </mask>
        </defs>
        <g mask="url(#wm-fogmask)">
          <rect class="wm-fog-fill" x="-400" y="-400" width="${W + 800}" height="${H + 800}"/>
          <g class="wm-fog-puffs">${fogPuffs(W, H)}</g>
        </g>
      </svg>
      <div class="wm-player"><div class="wm-scaled"><div class="wm-player-icon">${theme.playerIcon}</div></div></div>`;

    segEls = [...world.querySelectorAll('.wm-seg')];
    const holes = world.querySelector('.wm-holes');
    const pts = [];
    for (let i = 0; i <= shown; i++) {
      const [x, y] = map.stops[i];
      holes.append(holeCircle(x, y, STOP_HOLE));
      pts.push([x, y]);
    }
    for (const seg of segEls) {
      for (const [x, y] of samplePath(seg)) {
        holes.append(holeCircle(x, y, PATH_HOLE));
        pts.push([x, y]);
      }
    }
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    bounds = { minx: Math.min(...xs) - 120, maxx: Math.max(...xs) + 120, miny: Math.min(...ys) - 120, maxy: Math.max(...ys) + 120 };

    const stopsEl = world.querySelector('.wm-stops');
    stopEls = [];
    for (let i = 0; i <= shown; i++) {
      const el = stopEl(i, { at, next, adv });
      stopEls[i] = el;
      stopsEl.append(el);
    }
    const propsEl = world.querySelector('.wm-props');
    for (let i = 0; i <= Math.min(at, LAST); i++) {
      const id = propAt(story, adv, i);
      if (id && i !== hideProp) propsEl.append(propEl(i, id));
    }

    player = world.querySelector('.wm-player');
    movePlayer(...map.stops[at]);
    applyCamera(0);
  }

  function movePlayer(x, y) {
    player.style.left = `${x}px`;
    player.style.top = `${y}px`;
  }

  function fogPuffs(W, H) {
    let s = '';
    let seed = 17;
    const r = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < Math.round((W * H) / 90000); i++) {
      s += `<circle cx="${Math.round(r() * W)}" cy="${Math.round(r() * H)}" r="${Math.round(80 + r() * 160)}"/>`;
    }
    return s;
  }

  // ---------------------------------------------------------------- travel

  /**
   * The travel animation from stop `from` to the next. adv.at must already be
   * from + 1. Tapping skips to the end. Resolves when done.
   */
  function travel(from) {
    const to = from + 1;
    const after = to < LAST ? to + 1 : null;
    let skipped = false;
    const hooks = new Set();
    const sleep = (ms) =>
      /** @type {Promise<void>} */ (
        new Promise((res) => {
          const t = setTimeout(done, ms);
          function done() {
            clearTimeout(t);
            hooks.delete(done);
            res();
          }
          hooks.add(done);
        })
      );
    const skip = () => {
      skipped = true;
      for (const h of [...hooks]) h();
    };
    const onTap = () => skip();
    viewport.addEventListener('pointerdown', onTap);
    viewport.classList.add('traveling');

    const promise = (async () => {
      draw({ at: from, hideProp: from });
      frame(from, to);
      const propId = propAt(ctx.story, ctx.adv, from);

      if (reduced()) {
        draw();
        frame(to, after ?? to);
        const fade = (el) => el?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' });
        fade(player);
        fade(stopEls[after]);
        fade(world.querySelector('.wm-holes'));
        if (propId) fade(world.querySelector(`.wm-prop[data-prop="${propId}"]`));
        if (after === LAST) sfx.fanfare();
        else sfx.shimmer();
        await sleep(700);
        return;
      }

      // 1. Zoom out a little to show the path ahead.
      await sleep(250);
      if (!skipped) frame(from, to, { zoomOut: 0.82, ms: 650 });
      if (!skipped) await sleep(650);

      const seg = segEls[from];
      const len = seg?.getTotalLength() ?? 0;

      // 2. Arrows run along the path.
      if (!skipped && seg) {
        const arrows = document.createElementNS(NS, 'g');
        arrows.setAttribute('class', 'wm-arrows');
        const marks = [0, 1, 2].map(() => {
          const p = document.createElementNS(NS, 'path');
          p.setAttribute('d', 'M-14 -16 L10 0 L-14 16 L-6 0 Z');
          arrows.append(p);
          return p;
        });
        world.querySelector('.wm-path').append(arrows);
        await animateFor(
          950,
          (t) => {
            marks.forEach((m, k) => {
              const u = Math.min(1, Math.max(0, t * 1.35 - k * 0.17));
              const a = seg.getPointAtLength(u * len);
              const b = seg.getPointAtLength(Math.min(len, u * len + 2));
              const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
              m.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${ang})`);
              m.style.opacity = u > 0 && u < 1 ? '1' : '0';
            });
          },
          () => skipped,
        );
        arrows.remove();
      }

      // 3. The player icon travels to the new stop.
      if (!skipped && seg) {
        sfx.travel(1.3);
        player.classList.add('moving');
        await animateFor(
          1300,
          (t) => {
            const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
            const p = seg.getPointAtLength(e * len);
            movePlayer(p.x, p.y);
          },
          () => skipped,
        );
        player.classList.remove('moving');
        seg.classList.replace('ahead', 'done');
      }

      // 4. The fog rolls back and the following stop appears behind the mist.
      if (!skipped) {
        stopEls[to]?.classList.remove('next');
        if (after != null) {
          const map = ctx.theme.map;
          const segD = segmentPath(map, to);
          const path = document.createElementNS(NS, 'path');
          path.setAttribute('class', 'wm-seg ahead appear');
          path.setAttribute('d', segD);
          world.querySelector('.wm-path').append(path);
          const holes = world.querySelector('.wm-holes');
          const grow = [holeCircle(...map.stops[after], 1)];
          for (const [x, y] of samplePath(path)) grow.push(holeCircle(x, y, 1));
          grow.forEach((c) => holes.append(c));
          const el = stopEl(after, { at: to, next: after, adv: ctx.adv });
          el.classList.add('appear');
          world.querySelector('.wm-stops').append(el);
          applyCamera(0);
          if (after === LAST) {
            sfx.fanfare();
            el.classList.add('goal-reveal');
          } else sfx.shimmer();
          await animateFor(
            900,
            (t) => {
              grow.forEach((c, k) => c.setAttribute('r', String((k === 0 ? STOP_HOLE : PATH_HOLE) * Math.min(1, t * 1.2))));
            },
            () => skipped,
          );
        }
      }

      // 5. The chapter's story prop pops onto the map at the stop just passed.
      if (!skipped && propId) {
        const el = propEl(from, propId);
        el.classList.add('pop');
        world.querySelector('.wm-props').append(el);
        applyCamera(0);
        sfx.propPop();
        await sleep(700);
      }

      // 6. Zoom back in on the new stop.
      draw();
      if (!skipped) {
        frame(to, after ?? to, { ms: 700 });
        await sleep(700);
      }
    })();

    busy = promise.finally(() => {
      viewport.removeEventListener('pointerdown', onTap);
      viewport.classList.remove('traveling');
      if (skipped) {
        draw();
        frame(to, after ?? to);
      }
      busy = null;
    });
    return busy;
  }

  /** Pops the final stop's prop after the ending (no travel). */
  async function popFinalProp() {
    draw({ hideProp: LAST });
    frame(LAST);
    const id = propAt(ctx.story, ctx.adv, LAST);
    if (!id) return;
    await new Promise((r) => setTimeout(r, 400));
    const el = propEl(LAST, id);
    el.classList.add('pop');
    world.querySelector('.wm-props').append(el);
    applyCamera(0);
    sfx.propPop();
  }

  function animateFor(ms, fn, stop) {
    /** @type {Promise<void>} */
    const done = new Promise((res) => {
      const t0 = performance.now();
      const tick = (now) => {
        if (stop()) return res();
        const t = Math.min(1, (now - t0) / ms);
        fn(t);
        if (t < 1) requestAnimationFrame(tick);
        else res();
      };
      requestAnimationFrame(tick);
    });
    return done;
  }

  window.addEventListener('resize', () => {
    if (!ctx || busy) return;
    clampCam();
    applyCamera(0);
  });

  return {
    /** Draws the map for an adventure's progress and frames the player. */
    show(theme, adv, story, { timer }) {
      ctx = { theme, adv, story, timer };
      draw();
      frame(adv.at, adv.at < LAST ? adv.at + 1 : adv.at);
    },
    refresh({ timer }) {
      if (!ctx) return;
      ctx.timer = timer;
      const keep = { ...cam };
      draw();
      cam = keep;
      applyCamera(0);
    },
    travel,
    popFinalProp,
    get busy() {
      return !!busy;
    },
    focusCurrent() {
      const el = /** @type {HTMLElement | null} */ (
        world.querySelector('.wm-stop.current .wm-stop-btn') ?? world.querySelector('.wm-stop:not(.next) .wm-stop-btn')
      );
      el?.focus({ preventScroll: true });
    },
  };
}
