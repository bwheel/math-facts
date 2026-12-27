// The race screen: the road and its three lanes, the answer rows coming down,
// steering, turbo, the rivals, the speedometer and place badge, and the finish line.
// It draws and times a race on its own pausable clock. The flow around it
// (intro, countdown, sounds, weights, results) is in main.js, which it calls
// back through `hooks`. See docs/SPEC.md, Races.

import { factText } from '../game/facts.js';
import { LANES, LANE_NAMES, PLACE_NAMES, PLACE_WORDS, ROWS_PER_RACE, placeFor, rowSpeech } from '../game/race.js';
import { podiumSVG } from '../themes/racing-kit.js';

/** Where the vehicle sits, as a fraction of the road's height. */
export const VEHICLE_Y = 0.78;
/** The gap after a correct row, and the answer flash after a miss (ms). */
export const GAP_MS = 1000;
export const FLASH_MS = 1100;
/** A lane change (ms). */
export const LANE_MS = 150;
/** The finish: the line comes down, then the rivals cross (ms). */
const FINISH_MS = 1400;
const AFTER_FINISH_MS = 1100;
const SWIPE_PX = 30;
/** How long a rival takes to drive past (ms). */
const PASS_MS = 1100;
/** Where ahead rivals sit (top % by rank) and behind rivals (top %). */
const AHEAD_TOP = [3, 9, 15];
const BEHIND_TOP = 90;
/**
 * Turbo: while the player holds it down, the row rushes down at this many
 * times its speed; let go and it eases back. Steering still works on the way.
 * It never carries into the next row: each row starts at its own speed, and
 * a new press is needed, so every new equation can be read before it moves fast.
 */
export const TURBO = 5;
/** How quickly the speed eases into and out of turbo (ms). */
const TURBO_EASE_MS = 120;
/** After a correct turbo row, the gap before the next row is shorter. */
const TURBO_GAP_MS = 500;
/** Each miss drops the speed a notch (1 is full speed). */
export const speedFor = (misses) => 1 - Math.min(3, misses) * 0.18;

const SCENERY_TILE = 520; // px: the scenery repeats every tile

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** The speedometer: an arc with a needle (rotated by CSS from --speed). */
const SPEEDO = `<svg viewBox="0 0 100 60" aria-hidden="true">
  <path d="M10 54 A40 40 0 0 1 90 54" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" opacity=".25"/>
  <path d="M10 54 A40 40 0 0 1 30 19" fill="none" stroke="#ff6b6b" stroke-width="8" stroke-linecap="round"/>
  <path d="M30 19 A40 40 0 0 1 70 19" fill="none" stroke="#ffd23f" stroke-width="8"/>
  <path d="M70 19 A40 40 0 0 1 90 54" fill="none" stroke="#5cbf78" stroke-width="8" stroke-linecap="round"/>
  <g class="speedo-needle"><path d="M50 54 L50 18" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></g>
  <circle cx="50" cy="54" r="6" fill="currentColor"/>
</svg>`;

/**
 * @typedef {{ fact: any, lane: number, answers: number[] }} Row
 * @typedef {{ name: string, art: string, pass: string[], cheer: string[] }} Rival
 * @typedef {{
 *   onRowStart?: (row: Row, index: number) => void,
 *   onRowEnd?: (result: { fact: any, lane: number, given: number, outcome: 'correct' | 'incorrect' }, index: number, misses: number) => void,
 *   onLane?: (lane: number, dir: number) => void,
 *   onEdge?: () => void,
 *   onPass?: (rival: Rival, place: number) => void,
 *   onFinishLine?: () => void,
 *   onFinish?: (results: any[]) => void,
 *   onTurbo?: (on: boolean) => void,
 *   speak?: (text: string) => void,
 * }} RaceHooks
 */

/**
 * Builds the race inside its screen.
 * @param {{ road: HTMLElement, hud: HTMLElement }} els
 * @param {RaceHooks} hooks
 */
export function createRace(els, hooks) {
  const { road, hud } = els;
  road.innerHTML = `
    <div class="race-scenery rs-left" aria-hidden="true"><div class="rs-tile"></div></div>
    <div class="race-track">
      <div class="race-surface" aria-hidden="true"></div>
      <div class="race-lines" aria-hidden="true"><i></i><i></i></div>
      <div class="race-glow" aria-hidden="true"></div>
      <div class="race-speedlines" aria-hidden="true">${'<i></i>'.repeat(8)}</div>
      <div class="race-rivals" aria-hidden="true"></div>
      <div class="race-finish" aria-hidden="true" hidden></div>
      <div class="race-row" aria-hidden="true"></div>
      <div class="race-vehicle" aria-hidden="true">
        <div class="rv-trail"></div>
        <div class="rv-body"></div>
        <div class="rv-plate"><span class="rv-eq"></span></div>
        <div class="race-bubble"></div>
      </div>
    </div>
    <div class="race-scenery rs-right" aria-hidden="true"><div class="rs-tile"></div></div>`;
  hud.innerHTML = `
    <div class="race-place" role="img"><span class="rp-num">1st</span></div>
    <div class="race-speedo">${SPEEDO}</div>
    <div class="race-count"></div>`;

  const $ = (sel, el = road) => /** @type {HTMLElement} */ (el.querySelector(sel));
  const track = $('.race-track');
  const rowEl = $('.race-row');
  const vehicle = $('.race-vehicle');
  const body = $('.rv-body');
  const plate = $('.rv-plate');
  const eq = $('.rv-eq');
  const trail = $('.rv-trail');
  const glow = $('.race-glow');
  const rivalsEl = $('.race-rivals');
  const finishEl = $('.race-finish');
  const bubble = $('.race-bubble');
  const tiles = [$('.rs-left .rs-tile'), $('.rs-right .rs-tile')];
  const placeEl = $('.race-place', hud);
  const placeNum = $('.rp-num', hud);
  const countEl = $('.race-count', hud);

  /** @type {any} */
  let s = idleState();
  let raf = 0;
  let last = 0;
  let size = { h: 600, w: 400, marker: 100 };

  function idleState() {
    return {
      phase: 'idle', // idle, ready, row, gap, finish, done
      running: false,
      t: 0, // the race clock (ms): stops while paused
      rows: [],
      index: 0,
      rowStart: 0,
      progress: 0, // how far the current row has come down (1 is at the vehicle)
      rate: 1, // the row's speed now (1 is the stop's row time; up to TURBO)
      turbo: false,
      held: new Set(), // what is holding turbo down: 'key', 'button', 'swipe'
      rowMs: 12000,
      gapEnd: 0,
      lane: 1,
      results: [],
      misses: 0,
      streak: 0,
      scroll: 0,
      rivals: [],
      ahead: [],
      behind: [],
      timers: [],
      reduced: false,
      drag: null,
      finishAt: 0,
    };
  }

  function measure() {
    size = { h: track.clientHeight || 600, w: track.clientWidth || 400, marker: rowEl.offsetHeight || 100 };
  }
  const resizer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
  resizer?.observe(track);

  /** Runs fn after ms of race time (so it waits while paused). */
  function after(ms, fn) {
    s.timers.push({ at: s.t + ms, fn });
  }

  // ------------------------------------------------------------ drawing

  function laneLeft(lane) {
    return `${((lane + 0.5) * 100) / LANES}%`;
  }

  function setLane(lane, dir = 0) {
    s.lane = lane;
    vehicle.style.left = laneLeft(lane);
    glow.style.left = laneLeft(lane);
    if (dir && !s.reduced) {
      vehicle.classList.remove('tilt-left', 'tilt-right');
      void vehicle.offsetWidth;
      vehicle.classList.add(dir < 0 ? 'tilt-left' : 'tilt-right');
      setTimeout(() => vehicle.classList.remove('tilt-left', 'tilt-right'), LANE_MS + 60);
    }
  }

  function renderHud() {
    const place = placeFor(s.misses);
    placeNum.textContent = PLACE_NAMES[place - 1];
    placeEl.dataset.place = String(place);
    placeEl.setAttribute('aria-label', `${PLACE_NAMES[place - 1]} place`);
    const shown = Math.min(s.index + 1, s.rows.length || ROWS_PER_RACE);
    countEl.textContent = `Row ${shown} of ${s.rows.length || ROWS_PER_RACE}`;
    road.style.setProperty('--speed', String(speedFor(s.misses)));
    hud.style.setProperty('--speed', String(speedFor(s.misses)));
  }

  function flipPlace() {
    placeEl.classList.remove('flip');
    void placeEl.offsetWidth;
    placeEl.classList.add('flip');
  }

  function buildScenery(scenery) {
    tiles.forEach((tile, side) => {
      const rng = seeded(side ? 97 : 41);
      let html = '';
      for (let copy = 0; copy < 2; copy++) {
        for (let i = 0; i < 5; i++) {
          const art = scenery[(i + side) % scenery.length];
          const y = copy * SCENERY_TILE + i * (SCENERY_TILE / 5) + rng() * 30;
          const x = 5 + rng() * 45;
          const sz = 60 + rng() * 40;
          html += `<svg class="rs-item" viewBox="0 0 100 100" style="top:${y}px;left:${x}%;width:${sz}px;height:${sz}px">${art}</svg>`;
        }
      }
      tile.innerHTML = html;
    });
  }

  function buildRivals() {
    rivalsEl.innerHTML = s.rivals
      .map(
        (r, i) => `<div class="race-rival" data-i="${i}" style="left:${laneLeft(i)};top:${BEHIND_TOP}%">
          <svg viewBox="0 0 100 100">${r.art}</svg><span class="rr-bubble"></span></div>`,
      )
      .join('');
  }

  const rivalEl = (r) => /** @type {HTMLElement} */ (rivalsEl.children[s.rivals.indexOf(r)]);

  /** Places the rivals: ahead ones in the top strip by rank, behind ones at the bottom. */
  function placeRivals() {
    const extra = Math.max(0, s.misses - 3);
    s.ahead.forEach((r, k) => {
      rivalEl(r).style.top = `${Math.max(0.5, AHEAD_TOP[k] - extra * 1.2)}%`;
      rivalEl(r).classList.add('ahead');
    });
    s.behind.forEach((r) => {
      rivalEl(r).style.top = `${BEHIND_TOP}%`;
    });
  }

  function rivalSay(r, text) {
    const b = /** @type {HTMLElement} */ (rivalEl(r).querySelector('.rr-bubble'));
    b.textContent = text;
    b.classList.remove('show');
    void b.offsetWidth;
    b.classList.add('show');
    after(1800, () => b.classList.remove('show'));
  }

  /** The next rival in line drives past the player, in a lane beside them. */
  function passPlayer() {
    const r = s.behind.shift();
    if (!r) return;
    const el = rivalEl(r);
    const lanes = [0, 1, 2].filter((l) => l !== s.lane);
    const lane = lanes.sort((a, b) => Math.abs(a - s.lane) - Math.abs(b - s.lane))[0];
    s.ahead.push(r);
    const line = r.pass[(s.misses - 1) % r.pass.length];
    if (s.reduced) {
      el.classList.add('fade');
      setTimeout(() => {
        el.style.left = laneLeft(lane);
        placeRivals();
        el.classList.remove('fade');
      }, 300);
    } else {
      el.classList.add('no-lane-move');
      el.style.left = laneLeft(lane);
      void el.offsetWidth;
      el.classList.remove('no-lane-move');
      el.classList.add('passing');
      placeRivals();
      setTimeout(() => el.classList.remove('passing'), PASS_MS);
    }
    rivalSay(r, line);
    hooks.onPass?.(r, placeFor(s.misses));
  }

  // ------------------------------------------------------------ rows

  function startRow() {
    const row = s.rows[s.index];
    s.phase = 'row';
    s.rowStart = s.t;
    s.progress = 0;
    s.rate = 1;
    s.held.clear();
    setTurbo(false);
    rowEl.className = 'race-row';
    rowEl.innerHTML = row.answers.map((n, l) => `<div class="rm" data-lane="${l}"><svg viewBox="0 0 100 100">${s.marker}</svg><b>${n}</b></div>`).join('');
    eq.textContent = factText(row.fact);
    plate.className = 'rv-plate';
    renderHud();
    measure();
    hooks.speak?.(rowSpeech(row));
    hooks.onRowStart?.(row, s.index);
  }

  /** The row reaches the vehicle: the lane it is in is the answer. */
  function resolveRow() {
    const row = s.rows[s.index];
    if (s.drag) s.lane = laneAtX(s.drag.x);
    const lane = s.lane;
    const given = row.answers[lane];
    const outcome = /** @type {'correct' | 'incorrect'} */ (lane === row.lane ? 'correct' : 'incorrect');
    const result = { fact: row.fact, lane, given, outcome };
    s.results.push(result);
    s.phase = 'gap';
    const hit = /** @type {HTMLElement} */ (rowEl.children[lane]);
    hit.classList.add(outcome === 'correct' ? 'hit' : 'bumped');
    rowEl.classList.add('passed');
    if (outcome === 'correct') {
      s.streak += 1;
      plate.classList.add('good');
      vehicle.classList.remove('boost');
      void vehicle.offsetWidth;
      vehicle.classList.add('boost');
      road.classList.remove('boosting');
      void road.offsetWidth;
      road.classList.add('boosting');
      after(600, () => road.classList.remove('boosting'));
      s.gapEnd = s.t + (s.turbo ? TURBO_GAP_MS : GAP_MS);
    } else {
      // A miss ends turbo at once: the answer flash gets its full time.
      s.held.clear();
      setTurbo(false);
      s.streak = 0;
      s.misses += 1;
      eq.textContent = `${factText(row.fact)} = ${row.fact.answer}`;
      plate.classList.add('flash');
      vehicle.classList.remove('bump', 'boost');
      void vehicle.offsetWidth;
      vehicle.classList.add('bump');
      if (s.misses <= 3) {
        flipPlace();
        after(250, passPlayer);
      } else {
        placeRivals();
      }
      renderHud();
      s.gapEnd = s.t + FLASH_MS + 200;
    }
    hooks.onRowEnd?.(result, s.index, s.misses);
  }

  function endGap() {
    s.index += 1;
    if (s.index < s.rows.length) {
      startRow();
      return;
    }
    // The finish line comes down to the vehicle; the rivals cross in place order.
    s.phase = 'finish';
    s.finishAt = s.t;
    rowEl.innerHTML = '';
    eq.textContent = '';
    plate.className = 'rv-plate empty';
    finishEl.hidden = false;
    countEl.textContent = 'Finish!';
    hooks.onFinishLine?.();
    s.rivals.forEach((r) => {
      const place = s.ahead.includes(r) ? s.ahead.indexOf(r) : s.ahead.length + 1 + s.behind.indexOf(r);
      after(FINISH_MS - 300 + place * 180, () => rivalEl(r).classList.add('crossing'));
    });
    after(FINISH_MS + AFTER_FINISH_MS, () => {
      s.phase = 'done';
      s.running = false;
      for (const r of s.rivals) if (r.cheer.length) rivalSay(r, r.cheer[0]);
      hooks.onFinish?.(s.results);
    });
  }

  // ------------------------------------------------------------ the loop

  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(100, now - (last || now));
    last = now;
    if (!s.running) return;
    s.t += dt;

    // Turbo eases in and out, so the row never jumps.
    s.rate += ((s.turbo ? TURBO : 1) - s.rate) * Math.min(1, dt / TURBO_EASE_MS);

    // Road and scenery scroll at the speed the rows come down (stopped with reduced motion).
    const travel = size.h * VEHICLE_Y + size.marker / 2;
    if (!s.reduced) {
      s.scroll += (dt * s.rate * travel) / s.rowMs;
      road.style.setProperty('--scroll', `${s.scroll.toFixed(1)}px`);
      const y = (s.scroll % SCENERY_TILE) - SCENERY_TILE;
      for (const tile of tiles) tile.style.transform = `translateY(${y.toFixed(1)}px)`;
    }

    if (s.phase === 'row' || s.phase === 'gap') {
      s.progress += (dt * s.rate) / s.rowMs;
      const p = s.progress;
      const center = -size.marker / 2 + p * travel;
      rowEl.style.transform = `translateY(${(center - size.marker / 2).toFixed(1)}px)`;
      if (s.phase === 'row' && p >= 1) resolveRow();
      if (s.phase === 'gap' && s.t >= s.gapEnd) endGap();
    }
    if (s.phase === 'finish') {
      const p = Math.min(1, (s.t - s.finishAt) / FINISH_MS);
      const y = -40 + p * (size.h * VEHICLE_Y + 40);
      finishEl.style.transform = `translateY(${y.toFixed(1)}px)`;
    }
    const due = s.timers.filter((tm) => s.t >= tm.at);
    if (due.length) {
      s.timers = s.timers.filter((tm) => s.t < tm.at);
      for (const tm of due) tm.fn();
    }
  }

  // ------------------------------------------------------------ steering

  const canSteer = () => s.running && s.phase === 'row';

  /** Turns turbo on or off: the speed lines stretch, the needle shakes at the top. */
  function setTurbo(on) {
    if (s.turbo === on) return;
    s.turbo = on;
    road.classList.toggle('turbo', on);
    hud.classList.toggle('turbo', on);
    vehicle.classList.toggle('turbo', on);
    hooks.onTurbo?.(on);
  }

  /**
   * Turbo held down (on) or let go (off) by one input. It stays on while any
   * input holds it. A press only counts while a row is coming down.
   * Returns true when this press turned turbo on.
   * @param {boolean} on
   * @param {string} [src]
   */
  function turbo(on, src = 'button') {
    if (!on) {
      s.held.delete(src);
      if (!s.held.size) setTurbo(false);
      return false;
    }
    if (!canSteer()) return false;
    s.held.add(src);
    if (s.turbo) return false;
    setTurbo(true);
    return true;
  }

  /** Moves one lane left (-1) or right (1). */
  function steer(dir) {
    if (!canSteer()) return false;
    const lane = s.lane + dir;
    if (lane < 0 || lane >= LANES) {
      vehicle.classList.remove('edge');
      void vehicle.offsetWidth;
      vehicle.classList.add('edge');
      hooks.onEdge?.();
      return false;
    }
    setLane(lane, dir);
    laneChanged(dir);
    return true;
  }

  function laneChanged(dir) {
    const row = s.rows[s.index];
    hooks.onLane?.(s.lane, dir);
    if (row) hooks.speak?.(`${LANE_NAMES[s.lane]}, ${row.answers[s.lane]}`);
  }

  function laneAtX(clientX) {
    const r = track.getBoundingClientRect();
    const lane = Math.floor(((clientX - r.left) / r.width) * LANES);
    return Math.max(0, Math.min(LANES - 1, lane));
  }

  road.addEventListener('pointerdown', (e) => {
    if (!s.running || e.button > 0) return;
    const onVehicle = vehicle.contains(/** @type {Node} */ (e.target));
    s.pointer = { x0: e.clientX, y0: e.clientY, t0: performance.now(), id: e.pointerId };
    if (onVehicle && canSteer()) {
      s.drag = { x: e.clientX, from: s.lane };
      vehicle.classList.add('dragging');
      road.setPointerCapture?.(e.pointerId);
    }
  });
  road.addEventListener('pointermove', (e) => {
    const p = s.pointer;
    if (!s.drag && p && p.id === e.pointerId && !p.turbo) {
      // A swipe up holds turbo until the finger lifts.
      const dx = e.clientX - p.x0;
      const dy = e.clientY - p.y0;
      if (-dy > SWIPE_PX && -dy > Math.abs(dx) && turbo(true, 'swipe')) {
        p.turbo = true;
        road.setPointerCapture?.(e.pointerId);
      }
    }
    if (!s.drag) return;
    s.drag.x = e.clientX;
    const r = track.getBoundingClientRect();
    const x = Math.max(0, Math.min(r.width, e.clientX - r.left));
    vehicle.style.left = `${x}px`;
    const lane = laneAtX(e.clientX);
    glow.style.left = laneLeft(lane);
  });
  const endPointer = (e) => {
    const p = s.pointer;
    s.pointer = null;
    if (s.drag) {
      const lane = laneAtX(s.drag.x);
      const from = s.lane;
      s.drag = null;
      vehicle.classList.remove('dragging');
      setLane(lane);
      if (lane !== from) laneChanged(lane - from);
      return;
    }
    if (p?.turbo) {
      turbo(false, 'swipe');
      return;
    }
    if (!p || e.type === 'pointercancel') return;
    const dx = e.clientX - p.x0;
    const dy = e.clientY - p.y0;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      steer(Math.sign(dx));
    } else if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      const r = track.getBoundingClientRect();
      steer(e.clientX < r.left + r.width / 2 ? -1 : 1);
    }
  };
  road.addEventListener('pointerup', endPointer);
  road.addEventListener('pointercancel', endPointer);

  // ------------------------------------------------------------ the race

  return {
    bubble,
    vehicle,
    /** The answer marker in a lane of the current row (for bursts). */
    marker: (lane) => /** @type {HTMLElement | null} */ (rowEl.children[lane] ?? null),
    get phase() {
      return s.phase;
    },
    get lane() {
      return s.lane;
    },
    get misses() {
      return s.misses;
    },
    get turboOn() {
      return s.turbo;
    },
    get results() {
      return s.results;
    },

    /**
     * Lines up a race: the road in the adventure's colors, the vehicle in the
     * middle lane, the rivals just behind.
     * @param {{ theme: any, rows: Row[], rivals: Rival[], rowMs: number, reducedMotion: boolean }} opts
     */
    setup({ theme, rows, rivals, rowMs, reducedMotion }) {
      this.stop();
      s = idleState();
      s.rows = rows;
      s.rowMs = rowMs;
      s.rivals = rivals;
      s.behind = [...rivals];
      s.reduced = reducedMotion;
      s.phase = 'ready';
      s.marker = theme.race.marker;
      const r = theme.race.road;
      road.dataset.lines = r.lineStyle ?? 'dash';
      road.style.setProperty('--road', r.surface);
      road.style.setProperty('--edge', r.edge);
      road.style.setProperty('--line', r.line);
      road.style.setProperty('--side', r.side);
      road.style.setProperty('--scroll', '0px');
      road.classList.toggle('still', reducedMotion);
      road.classList.remove('paused', 'boosting', 'turbo');
      hud.classList.remove('turbo');
      body.innerHTML = `<svg viewBox="0 0 100 100">${theme.race.vehicle}</svg>`;
      finishEl.innerHTML = theme.race.finish;
      finishEl.hidden = true;
      finishEl.style.transform = '';
      rowEl.innerHTML = '';
      rowEl.style.transform = 'translateY(-200px)';
      eq.textContent = '';
      plate.className = 'rv-plate empty';
      bubble.classList.remove('show');
      vehicle.className = 'race-vehicle';
      trail.className = 'rv-trail';
      buildScenery(r.scenery);
      buildRivals();
      setLane(1);
      renderHud();
      measure();
      last = 0;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    },

    /** Go! The first row starts at the top of the road. */
    start() {
      if (s.phase !== 'ready') return;
      s.running = true;
      startRow();
    },

    /** Pause: the road, row and rivals freeze; the answers and equation hide. */
    pause() {
      s.running = false;
      s.held.clear();
      setTurbo(false);
      road.classList.add('paused');
      vehicle.classList.add('paused');
    },
    /** After the "Ready… Go!" that follows a pause. */
    resume() {
      if (s.phase === 'idle' || s.phase === 'done') return;
      road.classList.remove('paused');
      vehicle.classList.remove('paused');
      last = 0;
      s.running = s.phase !== 'ready';
    },
    steer,
    turbo,

    /** A streak boost: 1 glowing trail, 2 flames or sparkles, 3 a rainbow trail. */
    streak(level) {
      trail.className = 'rv-trail';
      void trail.offsetWidth;
      trail.classList.add(`trail-${level}`);
      after(level === 3 ? 2400 : 1800, () => trail.classList.remove(`trail-${level}`));
    },

    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
      setTurbo(false);
      s.running = false;
      s.timers = [];
      if (s.phase !== 'idle') s.phase = 'idle';
    },

    /** Ends a stopped race with this many misses (demo mode), so the standings match its result. */
    settle(misses) {
      s.misses = misses;
      s.ahead = s.rivals.slice(0, misses);
      s.behind = s.rivals.slice(misses);
    },

    /** A spoken summary of the place, for the live region. */
    placeSpeech() {
      return `${PLACE_WORDS[placeFor(s.misses) - 1]} place`;
    },

    /** The racers in finishing order: the rivals who passed, the player, then the rest. */
    standings() {
      return [
        ...s.ahead.map((r) => ({ name: r.name, art: r.art, player: false })),
        { name: 'You', art: null, player: true },
        ...s.behind.map((r) => ({ name: r.name, art: r.art, player: false })),
      ];
    },
  };
}

/**
 * The results podium: the four racers in place order, the player's vehicle on
 * the step it earned (or beside the podium in 4th), and the trophy above it.
 * @param {any} theme
 * @param {{ name: string, art: string | null, player: boolean }[]} standings
 * @param {string | null} trophyIcon the trophy's icon markup (or the no-trophy icon)
 * @param {string | null} trophy 'gold', 'silver', 'bronze' or null
 */
export function podiumHTML(theme, standings, trophyIcon, trophy) {
  const spots = ['p1', 'p2', 'p3', 'p4'];
  const racers = standings
    .map((r, i) => {
      const art = r.player ? theme.race.vehicle : r.art;
      return `<div class="pod-racer ${spots[i]}${r.player ? ' you' : ''}">
        ${r.player ? `<span class="pod-trophy t-${trophy ?? 'none'}">${trophyIcon}</span>` : ''}
        <svg viewBox="0 0 100 100" aria-hidden="true">${art}</svg>
        <span class="pod-name">${r.name}</span>
      </div>`;
    })
    .join('');
  return `<div class="podium" aria-hidden="true"><div class="pod-steps">${podiumSVG(theme.race.podium)}</div>${racers}</div>`;
}
