// The adventure map: a world bigger than the screen with its own layout,
// a main path between the nine level stops, a bonus quest branch off four
// of them, fog past the next stop, a player icon, story and quest props, a
// camera that frames the player's stop and the next one, drag to look back,
// and the travel animations.
//
// Map nodes are stop ids: add1…add9 on the main path, q1s1…q4s3 on the
// branches. A path segment is named by the stop it leads to.

import { icons, stopIcon, trophyHTML } from './art.js';
import { sfx } from '../audio/audio.js';
import { LEVELS } from '../game/levels.js';
import { QUESTS, branchIndex, getRound, getStop } from '../game/quests.js';
import { TROPHY_NAMES } from '../game/race.js';
import { isPassed } from '../game/storage.js';
import { propSVG } from '../themes/scene.js';
import { stopFor } from '../themes/index.js';

const Z_MAX = 1;
const Z_MIN = 0.3;
const STOP_HOLE = 300; // fog hole radius around a revealed stop
const BONUS_HOLE = 240;
const PATH_HOLE = 190;
const LAST = LEVELS.length - 1;
const QUEST_LAST = 2;

const NS = 'http://www.w3.org/2000/svg';

function starsHTML(n) {
  let html = '';
  for (let i = 0; i < 3; i++) html += i < n ? `<span class="star on">${icons.star}</span>` : `<span class="star">${icons.starEmpty}</span>`;
  return html;
}

/** SVG path data through a list of points, in the map's path style. */
export function pathThrough(pts, style) {
  if (style === 'road') return `M${pts.map((p) => p.join(' ')).join(' L')}`;
  if (style === 'arc') {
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

/** SVG path data for one segment of the main path (stop i to stop i + 1). */
export function segmentPath(map, i) {
  return pathThrough([map.stops[i], ...(map.via[i] ?? []), map.stops[i + 1]], map.style);
}

/** SVG path data for a quest branch segment leading to its stop s (0–2). */
export function branchPath(map, qi, s) {
  const b = map.quests[qi];
  const from = s === 0 ? map.stops[branchIndex(QUESTS[qi])] : b.stops[s - 1];
  return pathThrough([from, ...(b.via?.[s] ?? []), b.stops[s]], map.style);
}

/** Where a stop sits on the map. */
export function stopPos(map, id) {
  const s = getStop(id);
  return s.kind === 'level' ? map.stops[s.index] : map.quests[s.quest - 1].stops[s.index];
}

/** The stop before this one: back along the branch, then down the main path. */
function parentOf(id) {
  const s = getStop(id);
  if (s.kind === 'level') return s.index > 0 ? LEVELS[s.index - 1].id : null;
  return s.index > 0 ? `q${s.quest}s${s.index}` : LEVELS[branchIndex(QUESTS[s.quest - 1])].id;
}

/** The following stop on the same path, or null at its end. */
function followingId(id) {
  const s = getStop(id);
  if (s.kind === 'level') return s.index < LAST ? LEVELS[s.index + 1].id : null;
  return s.index < QUEST_LAST ? `q${s.quest}s${s.stop + 1}` : null;
}

/** SVG path data for the segment that leads to a stop. */
function segD(map, id) {
  const s = getStop(id);
  return s.kind === 'level' ? segmentPath(map, s.index - 1) : branchPath(map, s.quest - 1, s.index);
}

/** The stops between two stops, along the paths: [from, …, to]. */
export function route(fromId, toId) {
  const chain = (id) => {
    const out = [];
    for (let n = id; n; n = parentOf(n)) out.push(n);
    return out;
  };
  const up = chain(fromId);
  const down = chain(toId);
  const meet = up.find((n) => down.includes(n));
  return [...up.slice(0, up.indexOf(meet) + 1), ...down.slice(0, down.indexOf(meet)).reverse()];
}

/** Which side of its stop a label goes: the map's choice, or toward the middle. */
function labelSide(map, id) {
  const s = getStop(id);
  const [x] = stopPos(map, id);
  const chosen = s.kind === 'level' ? map.labels?.[s.index] : map.quests[s.quest - 1].labels?.[s.index];
  return chosen ?? (x > map.size[0] * 0.55 ? 'left' : 'right');
}

/** The map prop that appears at a main stop once its chapter's cutscene is unlocked. */
function propAt(story, adv, i) {
  const sceneId = i === LAST ? 'ending' : `after${i + 1}`;
  if (!adv.seen.includes(sceneId)) return null;
  return story.scenes[sceneId]?.unlocks ?? null;
}

/** A quest's prop, once its ending has been seen. */
function questPropOf(story, adv, qi) {
  const id = `quest${qi + 1}ending`;
  return adv.seen.includes(id) ? (story.scenes[id]?.unlocks ?? null) : null;
}

/** Where a quest's prop stands: the map's choice, or along the branch's first segment. */
function questPropPos(map, qi) {
  const b = map.quests[qi];
  if (b.prop) return b.prop;
  const [x0, y0] = map.stops[branchIndex(QUESTS[qi])];
  const [x1, y1] = b.via?.[0]?.[0] ?? b.stops[0];
  return [Math.round(x0 + (x1 - x0) * 0.45), Math.round(y0 + (y1 - y0) * 0.45)];
}

/**
 * What the map shows: how far along the main path (at) and each branch the
 * travel has gone, where the player icon is, and props held back for a pop.
 */
function stateOf(adv) {
  return { at: adv.at, branches: adv.branches.map((b) => ({ ...b })), icon: adv.icon, hide: new Set() };
}

export function createWorldMap(viewport, { onPlay, onRewatch, reduced }) {
  const world = document.createElement('div');
  world.className = 'wm-world';
  viewport.append(world);

  let ctx = null; // { theme, adv, story }
  let view = null; // the state last drawn
  let cam = { cx: 0, cy: 0, z: 1 };
  let bounds = null; // revealed area the camera may look over
  /** @type {Map<string, HTMLElement>} */
  let stopEls = new Map();
  /** @type {Map<string, SVGPathElement>} */
  let segEls = new Map();
  let player = null;
  let busy = null; // the running animation

  // ---------------------------------------------------------------- camera

  function screen() {
    const r = viewport.getBoundingClientRect();
    const head = document.querySelector('.map-header')?.getBoundingClientRect();
    const top = head ? Math.max(0, head.bottom - r.top) + 8 : 0;
    return { w: r.width, h: r.height, top, bottom: 8 };
  }

  function applyCamera(ms = 0) {
    const { w, h, top, bottom } = screen();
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
  function extents(id) {
    const card = /** @type {HTMLElement | null | undefined} */ (stopEls.get(id)?.querySelector('.wm-stop-card'));
    const w = card?.offsetWidth || 300;
    const h = card?.offsetHeight || 120;
    const right = labelSide(ctx.theme.map, id) === 'right';
    const top = id === view?.icon ? -170 : -h / 2; // room for the player icon
    return { l: right ? -70 : 70 - w, r: right ? w - 70 : 70, t: top, b: h / 2 + 10 };
  }

  /** Frame one or two stops (the player's and the next), cards and all. */
  function frame(ids, { zoomOut = 1, ms = 0 } = {}) {
    if (!ctx) return;
    const map = ctx.theme.map;
    const all = [...new Set(ids.filter(Boolean))];
    const { w, h, top, bottom } = screen();
    const m = Math.min(24, w * 0.04);
    const availW = w - 2 * m;
    const availH = h - top - bottom - 2 * m;
    const span = (list, z, axis) => {
      let lo = Infinity;
      let hi = -Infinity;
      for (const id of list) {
        const e = extents(id);
        const p = stopPos(map, id)[axis] * z;
        lo = Math.min(lo, p + (axis ? e.t : e.l));
        hi = Math.max(hi, p + (axis ? e.b : e.r));
      }
      return { lo, hi, size: hi - lo };
    };
    const fits = (list, z) => span(list, z, 0).size <= availW && span(list, z, 1).size <= availH;
    // The largest zoom (up to 1) that fits them all; else just the first.
    let list = all;
    let z = Z_MAX;
    if (!fits(list, z)) {
      let lo = Z_MIN;
      let hi = Z_MAX;
      if (!fits(list, lo)) {
        list = [all[0]];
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

  /** The stop after a stop, if the map shows it. */
  function shownNext(id) {
    const n = followingId(id);
    return n && stopEls.has(n) ? n : null;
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

  /** The name and icon of a quest, from the story file. */
  function questInfo(num) {
    const q = ctx.story.scenes[`quest${num}`];
    return { name: q?.name ?? `Bonus ${num}`, icon: q ? stopIcon(ctx.theme.id, q.icon) : icons.bolt };
  }

  function rewatchRow(list) {
    if (!list.length) return '';
    return `<span class="wm-rewatch-row">${list
      .map(
        ([id, text, label]) => `<button type="button" class="wm-rewatch" data-scene="${id}" aria-label="${label}">${icons.play}<span>${text}</span></button>`,
      )
      .join('')}</span>`;
  }

  /** One stop's element. flags: { locked, next, current }. */
  function stopEl(id, { locked, next, current }) {
    const { adv } = ctx;
    const map = ctx.theme.map;
    const stop = getRound(ctx.theme.op, id);
    const [x, y] = stopPos(map, id);
    const passed = isPassed(adv, stop);
    // A racing adventure shows the stop's best trophy where a story adventure shows stars.
    const racing = ctx.theme.kind === 'racing';
    const stars = adv.levels[id]?.stars ?? 0;
    const trophy = adv.levels[id]?.trophy ?? null;
    const starText = racing ? (trophy ? `${TROPHY_NAMES[trophy]} trophy` : 'No trophy yet') : `${stars} ${stars === 1 ? 'star' : 'stars'}`;
    const score = racing ? `<span class="stop-trophy">${trophyHTML(trophy)}</span>` : `<span class="stop-stars">${starsHTML(stars)}</span>`;
    const per = racing ? 'row' : 'card';
    const side = labelSide(map, id);
    const li = document.createElement('li');
    li.dataset.id = id;
    li.dataset.side = side;
    li.style.left = `${x}px`;
    li.style.top = `${y}px`;
    if (passed) li.classList.add('passed');
    if (next) li.classList.add('next');
    if (current && !passed) li.classList.add('current');

    let circle;
    let info;
    let label;
    const rewatch = [];
    if (stop.kind === 'level') {
      const i = stop.index;
      const { name, icon } = stopFor(ctx.theme, stop);
      li.className += ` wm-stop stop-${i + 1}`;
      if (i === LAST) li.classList.add('final');
      if (i === 0 && adv.seen.includes('opening')) rewatch.push(['opening', 'Beginning', 'Watch the beginning of the story again']);
      if (passed && i < LAST && adv.seen.includes(`after${i + 1}`)) rewatch.push([`after${i + 1}`, 'Story', `Watch the ${name} story again`]);
      if (i === LAST && adv.seen.includes('ending')) rewatch.push(['ending', 'Ending', 'Watch the ending again']);
      label = locked ? `Level ${stop.num}, ${name}. Locked.` : `Level ${stop.num}, ${name}. ${stop.name}. ${starText}.`;
      circle = `<span class="stop-icon">${stopIcon(ctx.theme.id, icon)}</span><span class="stop-num">${stop.num}</span>`;
      info = `<span class="stop-name">${name}</span>
        ${locked ? '' : score}
        <span class="stop-meta"><span class="chip">${stop.chip}</span></span>`;
    } else {
      const { name, icon } = questInfo(stop.quest);
      li.className += ` wm-stop wm-bonus quest-${stop.quest}`;
      if (stop.index === 0 && adv.seen.includes(`quest${stop.quest}opening`)) {
        rewatch.push([`quest${stop.quest}opening`, 'Story', `Watch the ${name} story again`]);
      }
      if (stop.index === QUEST_LAST && adv.seen.includes(`quest${stop.quest}ending`)) {
        rewatch.push([`quest${stop.quest}ending`, 'Ending', `Watch the ${name} ending again`]);
      }
      const setName = stop.set ? stop.name : 'A random fact set';
      const where = `Bonus quest, ${name}, stop ${stop.stop}.`;
      label = locked ? `${where} Locked.` : `${where} ${stop.seconds} seconds per ${per}. ${setName}. ${starText}.`;
      circle = `<span class="stop-icon">${icon}</span><span class="stop-num">${stop.stop}</span><span class="stop-bonus">${icons.bolt}</span>`;
      info = `<span class="stop-name">${name}</span>
        ${locked ? '' : score}
        <span class="stop-meta"><span class="chip chip-bonus">${icons.bolt}Bonus</span><span class="chip chip-time">${icons.clock}${stop.seconds}s</span><span class="chip">${stop.chip}</span></span>`;
    }

    li.innerHTML = `
      <div class="wm-scaled">
        <div class="wm-stop-card ${side}">
          <button type="button" class="wm-stop-btn" ${locked ? 'disabled' : ''} aria-label="${label}">
            <span class="stop-circle">${circle}${locked ? `<span class="stop-lock">${icons.lock}</span>` : ''}</span>
            <span class="stop-info">${info}</span>
          </button>
          ${rewatchRow(rewatch)}
        </div>
      </div>`;
    if (!locked) li.querySelector('.wm-stop-btn').addEventListener('click', () => onPlay(id));
    for (const b of /** @type {NodeListOf<HTMLElement>} */ (li.querySelectorAll('.wm-rewatch'))) b.addEventListener('click', () => onRewatch(b.dataset.scene));
    return li;
  }

  function propEl([x, y], id, cls) {
    const d = document.createElement('div');
    d.className = `wm-prop ${cls}`;
    d.dataset.prop = id;
    d.style.left = `${x}px`;
    d.style.top = `${y}px`;
    d.innerHTML = `<div class="wm-scaled"><div class="wm-prop-art">${propSVG(ctx.theme.story.props[id])}</div></div>`;
    return d;
  }

  function mainPropEl(i, id) {
    return propEl(ctx.theme.map.stops[i], id, `wm-prop-${labelSide(ctx.theme.map, LEVELS[i].id)}`);
  }

  function questPropEl(qi, id) {
    return propEl(questPropPos(ctx.theme.map, qi), id, 'wm-prop-quest');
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

  function segEl(id, cls) {
    const p = document.createElementNS(NS, 'path');
    const s = getStop(id);
    p.setAttribute('class', `wm-seg ${cls}${s.kind === 'quest' ? ' branch' : ''}`);
    p.setAttribute('d', segD(ctx.theme.map, id));
    p.dataset.to = id;
    return p;
  }

  /**
   * The stops a state shows, each with its flags, in drawing order. A path
   * shows its passed stops, its current stop and the next one behind a mist.
   */
  function shownStops(state) {
    const out = [];
    const mainShown = Math.min(state.at + 1, LAST);
    for (let i = 0; i <= mainShown; i++) {
      out.push({ id: LEVELS[i].id, locked: i > state.at, next: i === state.at + 1, current: i === state.at });
    }
    QUESTS.forEach((q, qi) => {
      const b = state.branches[qi];
      if (!b.shown) return;
      for (let s = 0; s <= Math.min(b.at + 1, QUEST_LAST); s++) {
        out.push({ id: `q${q.num}s${s + 1}`, locked: s > b.at, next: s === b.at + 1, current: s === b.at });
      }
    });
    return out;
  }

  /** Builds the whole map for a state. */
  function draw(state = stateOf(ctx.adv)) {
    view = state;
    const { theme, adv, story } = ctx;
    const map = theme.map;
    const [W, H] = map.size;

    world.style.width = `${W}px`;
    world.style.height = `${H}px`;
    viewport.style.setProperty('--fog', map.fog);
    viewport.dataset.trail = map.trail ?? 'dots';

    world.innerHTML = `
      <svg class="wm-art" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${map.world()}</svg>
      <svg class="wm-path" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
        <defs>
          <linearGradient id="wm-rainbow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#ff6b6b"/><stop offset=".2" stop-color="#ffa94d"/><stop offset=".4" stop-color="#ffd43b"/>
            <stop offset=".6" stop-color="#69db7c"/><stop offset=".8" stop-color="#4dabf7"/><stop offset="1" stop-color="#9775fa"/>
          </linearGradient>
        </defs>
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

    const shown = shownStops(state);
    const pathSvg = world.querySelector('.wm-path');
    const holes = world.querySelector('.wm-holes');
    const stopsEl = world.querySelector('.wm-stops');
    const pts = [];
    stopEls = new Map();
    segEls = new Map();

    // Branch paths first, so the main path draws over where they meet.
    const ordered = [...shown.filter((s) => s.id.startsWith('q')), ...shown.filter((s) => !s.id.startsWith('q'))];
    for (const s of ordered) {
      if (!parentOf(s.id)) continue;
      const seg = segEl(s.id, s.locked ? 'ahead' : 'done');
      pathSvg.append(seg);
      segEls.set(s.id, seg);
    }
    for (const s of shown) {
      const [x, y] = stopPos(map, s.id);
      holes.append(holeCircle(x, y, s.id.startsWith('q') ? BONUS_HOLE : STOP_HOLE));
      pts.push([x, y]);
      const el = stopEl(s.id, s);
      stopEls.set(s.id, el);
      stopsEl.append(el);
    }
    for (const seg of segEls.values()) {
      for (const [x, y] of samplePath(seg)) {
        holes.append(holeCircle(x, y, PATH_HOLE));
        pts.push([x, y]);
      }
    }
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    bounds = { minx: Math.min(...xs) - 120, maxx: Math.max(...xs) + 120, miny: Math.min(...ys) - 120, maxy: Math.max(...ys) + 120 };

    const propsEl = world.querySelector('.wm-props');
    for (let i = 0; i <= Math.min(state.at, LAST); i++) {
      const id = propAt(story, adv, i);
      if (id && !state.hide.has(`m${i}`)) propsEl.append(mainPropEl(i, id));
    }
    QUESTS.forEach((_, qi) => {
      const id = questPropOf(story, adv, qi);
      if (id && state.branches[qi].shown && !state.hide.has(`q${qi}`)) propsEl.append(questPropEl(qi, id));
    });

    player = world.querySelector('.wm-player');
    movePlayer(...stopPos(map, state.icon));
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

  // ---------------------------------------------------------------- animations

  /**
   * Runs an animation that a tap on the map skips to its end. body gets
   * { sleep, skipped } and draws the final state itself when it finishes;
   * when skipped, finish() draws it instead.
   */
  function skippable(body, finish) {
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
    const onTap = () => {
      skipped = true;
      for (const h of [...hooks]) h();
    };
    viewport.addEventListener('pointerdown', onTap);
    viewport.classList.add('traveling');
    const promise = body({ sleep, skipped: () => skipped });
    busy = promise.finally(() => {
      viewport.removeEventListener('pointerdown', onTap);
      viewport.classList.remove('traveling');
      if (skipped) finish();
      busy = null;
    });
    return busy;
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

  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const fade = (el) => el?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' });

  /** Arrows run along a path segment. */
  async function runArrows(seg, skipped) {
    const len = seg.getTotalLength();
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
      skipped,
    );
    arrows.remove();
  }

  /**
   * The travel animation along a path, from a stop to the next one after it
   * is passed for the first time. ctx.adv must already be updated (at, or the
   * branch's at, moved on; the icon on the new stop). Tapping skips it.
   */
  function travel(fromId, toId) {
    const from = getStop(fromId);
    const map = ctx.theme.map;
    const afterId = followingId(toId);
    const pre = stateOf(ctx.adv);
    pre.icon = fromId;
    if (from.kind === 'level') {
      pre.at = from.index;
      pre.hide.add(`m${from.index}`);
    } else {
      pre.branches[from.quest - 1].at = from.index;
    }
    const propId = from.kind === 'level' ? propAt(ctx.story, ctx.adv, from.index) : null;
    const finalFrame = () => frame([toId, afterId]);

    return skippable(
      async ({ sleep, skipped }) => {
        draw(pre);
        frame([fromId, toId]);

        if (reduced()) {
          draw();
          finalFrame();
          fade(player);
          if (afterId) fade(stopEls.get(afterId));
          fade(world.querySelector('.wm-holes'));
          if (propId) fade(world.querySelector(`.wm-prop[data-prop="${propId}"]`));
          if (afterId === LEVELS[LAST].id) sfx.fanfare();
          else sfx.shimmer();
          await sleep(700);
          return;
        }

        // 1. Zoom out a little to show the path ahead.
        await sleep(250);
        if (!skipped()) frame([fromId, toId], { zoomOut: 0.82, ms: 650 });
        if (!skipped()) await sleep(650);

        const seg = segEls.get(toId);
        const len = seg?.getTotalLength() ?? 0;

        // 2. Arrows run along the path.
        if (!skipped() && seg) await runArrows(seg, skipped);

        // 3. The player icon travels to the new stop.
        if (!skipped() && seg) {
          sfx.travel(1.3);
          player.classList.add('moving');
          await animateFor(
            1300,
            (t) => {
              const p = seg.getPointAtLength(easeInOut(t) * len);
              movePlayer(p.x, p.y);
            },
            skipped,
          );
          player.classList.remove('moving');
          seg.classList.replace('ahead', 'done');
        }

        // 4. The fog rolls back and the following stop appears behind the mist.
        if (!skipped()) {
          stopEls.get(toId)?.classList.remove('next');
          if (afterId) {
            const path = segEl(afterId, 'ahead appear');
            world.querySelector('.wm-path').append(path);
            const holes = world.querySelector('.wm-holes');
            const big = afterId.startsWith('q') ? BONUS_HOLE : STOP_HOLE;
            const grow = [holeCircle(...stopPos(map, afterId), 1)];
            for (const [x, y] of samplePath(path)) grow.push(holeCircle(x, y, 1));
            grow.forEach((c) => holes.append(c));
            const el = stopEl(afterId, { locked: true, next: true, current: false });
            el.classList.add('appear');
            world.querySelector('.wm-stops').append(el);
            applyCamera(0);
            if (afterId === LEVELS[LAST].id) {
              sfx.fanfare();
              el.classList.add('goal-reveal');
            } else sfx.shimmer();
            await animateFor(
              900,
              (t) => {
                grow.forEach((c, k) => c.setAttribute('r', String((k === 0 ? big : PATH_HOLE) * Math.min(1, t * 1.2))));
              },
              skipped,
            );
          }
        }

        // 5. The chapter's story prop pops onto the map at the stop just passed.
        if (!skipped() && propId) {
          const el = mainPropEl(from.index, propId);
          el.classList.add('pop');
          world.querySelector('.wm-props').append(el);
          applyCamera(0);
          sfx.propPop();
          await sleep(700);
        }

        // 6. Zoom back in on the new stop.
        draw();
        if (!skipped()) {
          frame([toId, afterId], { ms: 700 });
          await sleep(700);
        }
      },
      () => {
        draw();
        finalFrame();
      },
    );
  }

  /**
   * A quest's branch draws itself out from its stop on the main path, and
   * its first stop sparkles in. ctx.adv must already show the branch.
   */
  function revealBranch(qi) {
    const q = QUESTS[qi];
    const fromId = q.after;
    const firstId = `q${q.num}s1`;
    const pre = stateOf(ctx.adv);
    pre.branches[qi] = { shown: false, at: 0 };
    const back = () => frame([ctx.adv.icon, shownNext(ctx.adv.icon)]);

    return skippable(
      async ({ sleep, skipped }) => {
        draw(pre);
        frame([fromId, firstId], { zoomOut: 0.9, ms: reduced() ? 0 : 600 });
        await sleep(reduced() ? 0 : 650);

        const full = segEl(firstId, 'done');
        full.style.visibility = 'hidden';
        const pathSvg = world.querySelector('.wm-path');
        pathSvg.prepend(full);
        const len = full.getTotalLength();
        const grow = document.createElementNS(NS, 'path');
        grow.setAttribute('class', 'wm-seg done branch');
        pathSvg.prepend(grow);
        const holes = world.querySelector('.wm-holes');
        const pathHoles = samplePath(full).map(([x, y]) => holeCircle(x, y, 1));
        pathHoles.forEach((c) => holes.append(c));

        // The branch draws itself out.
        if (!reduced()) {
          await animateFor(
            900,
            (t) => {
              const pts = [];
              for (let s = 0; s <= t * len; s += 12) pts.push(full.getPointAtLength(s));
              grow.setAttribute('d', pts.length ? `M${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L')}` : '');
              pathHoles.forEach((c, k) => c.setAttribute('r', String(k / pathHoles.length <= t ? PATH_HOLE : 1)));
            },
            skipped,
          );
        }

        // Its first stop sparkles in, with the next one behind the mist.
        if (!skipped()) {
          draw();
          for (const id of [firstId, `q${q.num}s2`]) {
            const el = stopEls.get(id);
            el?.classList.add('appear', 'sparkle');
            if (reduced()) fade(el);
          }
          frame([fromId, firstId], { zoomOut: 0.9 });
          sfx.bonus();
          await sleep(reduced() ? 700 : 1300);
        }
        draw();
        if (!skipped()) {
          frame([ctx.adv.icon, shownNext(ctx.adv.icon)], { ms: 700 });
          await sleep(700);
        }
      },
      () => {
        draw();
        back();
      },
    );
  }

  /** Pops the final stop's prop after the ending (no travel). */
  async function popFinalProp() {
    const state = stateOf(ctx.adv);
    state.hide.add(`m${LAST}`);
    draw(state);
    frame([LEVELS[LAST].id]);
    const id = propAt(ctx.story, ctx.adv, LAST);
    if (!id) return;
    await new Promise((r) => setTimeout(r, 400));
    const el = mainPropEl(LAST, id);
    el.classList.add('pop');
    world.querySelector('.wm-props').append(el);
    applyCamera(0);
    sfx.propPop();
  }

  /** Pops a quest's prop where its branch leaves the main path, after its ending. */
  async function popQuestProp(qi) {
    const state = stateOf(ctx.adv);
    state.hide.add(`q${qi}`);
    draw(state);
    frame([QUESTS[qi].after, `q${qi + 1}s1`]);
    const id = questPropOf(ctx.story, ctx.adv, qi);
    if (!id) return;
    await new Promise((r) => setTimeout(r, 400));
    const el = questPropEl(qi, id);
    el.classList.add('pop');
    world.querySelector('.wm-props').append(el);
    applyCamera(0);
    sfx.propPop();
    await new Promise((r) => setTimeout(r, 700));
  }

  /**
   * Moves the player icon from one stop to another along the paths (about
   * 1–2 seconds; tapping skips). ctx.adv.icon must already be the new stop.
   */
  function moveIcon(fromId, toId) {
    const steps = route(fromId, toId);
    const pre = stateOf(ctx.adv);
    pre.icon = fromId;
    return skippable(
      async ({ sleep, skipped }) => {
        draw(pre);
        const legs = [];
        for (let k = 1; k < steps.length; k++) {
          const a = steps[k - 1];
          const b = steps[k];
          const forward = parentOf(b) === a;
          const seg = segEls.get(forward ? b : a);
          if (seg) legs.push({ seg, len: seg.getTotalLength(), forward });
        }
        const total = legs.reduce((s, l) => s + l.len, 0);
        if (reduced() || !total) {
          draw();
          frame([toId, shownNext(toId)]);
          fade(player);
          await sleep(reduced() ? 400 : 0);
          return;
        }
        const ms = Math.min(2000, Math.max(1000, total * 1.1));
        frame([toId, shownNext(toId)], { ms });
        sfx.travel(ms / 1000);
        player.classList.add('moving');
        await animateFor(
          ms,
          (t) => {
            let d = easeInOut(t) * total;
            for (const leg of legs) {
              if (d <= leg.len || leg === legs[legs.length - 1]) {
                const u = Math.min(d, leg.len);
                const p = leg.seg.getPointAtLength(leg.forward ? u : leg.len - u);
                movePlayer(p.x, p.y);
                break;
              }
              d -= leg.len;
            }
          },
          skipped,
        );
        player.classList.remove('moving');
        draw();
        if (!skipped()) await sleep(150);
      },
      () => {
        draw();
        frame([toId, shownNext(toId)]);
      },
    );
  }

  window.addEventListener('resize', () => {
    if (!ctx || busy) return;
    clampCam();
    applyCamera(0);
  });

  return {
    /** Draws the map for an adventure's progress and frames the player icon. */
    show(theme, adv, story) {
      ctx = { theme, adv, story };
      draw();
      frame([adv.icon, shownNext(adv.icon)]);
    },
    travel,
    revealBranch,
    popFinalProp,
    popQuestProp,
    moveIcon,
    get busy() {
      return !!busy;
    },
    /** Focus the stop the player icon stands on. */
    focusCurrent() {
      const el = /** @type {HTMLElement | null} */ (stopEls.get(view?.icon)?.querySelector('.wm-stop-btn'));
      el?.focus({ preventScroll: true });
    },
  };
}
