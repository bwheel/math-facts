// Strategy visuals, drawn in code (HTML, SVG and CSS). Each one animates a
// strategy step by step on one fact. With reduced motion the steps still come
// one after another, but nothing moves. Used large in level intros and small
// in miss hints.

import { sfx } from '../audio/audio.js';
import { PICK_TRICK, TRICKS, TRICK_ICONS, hintPlan } from '../game/strategies.js';
import { icon } from './art.js';

const SHAPES = {
  bubble: '<circle cx="12" cy="12" r="10" fill="var(--cc)"/><circle cx="8.5" cy="8" r="3" fill="#fff" opacity=".7"/>',
  star: '<path d="M12 1.5l3.1 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.3l-6.4 3.6 1.5-7.1L1.7 8.9l7.2-.8z" fill="var(--cc)" stroke="rgba(0,0,0,.2)" stroke-width="1"/>',
  foot: '<ellipse cx="12" cy="15.5" rx="6" ry="7" fill="var(--cc)"/><ellipse cx="5.5" cy="6" rx="2.6" ry="4.4" fill="var(--cc)" transform="rotate(-22 5.5 6)"/><ellipse cx="12" cy="3.8" rx="2.6" ry="4.4" fill="var(--cc)"/><ellipse cx="18.5" cy="6" rx="2.6" ry="4.4" fill="var(--cc)" transform="rotate(22 18.5 6)"/>',
  leaf: '<path d="M3 21C3 10 10 3 21 3c0 11-7 18-18 18z" fill="var(--cc)"/><path d="M4 20L17 7" stroke="rgba(0,0,0,.25)" stroke-width="1.6"/>',
  heart: '<path d="M12 21s-9-5.6-9-12a5 5 0 019-3 5 5 0 019 3c0 6.4-9 12-9 12z" fill="var(--cc)"/>',
  brick: '<rect x="2" y="5" width="20" height="14" rx="3" fill="var(--cc)"/><path d="M2 12h20M9 5v7M15 12v7" stroke="rgba(0,0,0,.22)" stroke-width="1.6"/>',
  // Racing adventures.
  wheel:
    '<circle cx="12" cy="12" r="10" fill="var(--cc)"/><circle cx="12" cy="12" r="4.5" fill="#fff" opacity=".8"/><circle cx="12" cy="12" r="1.8" fill="rgba(0,0,0,.3)"/>',
  drop: '<path d="M12 2C9 7 5 11 5 15a7 7 0 0014 0c0-4-4-8-7-13z" fill="var(--cc)"/><path d="M9 15a3 3 0 002 3" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/>',
  snowflake:
    '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" stroke="var(--cc)" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="12" r="3" fill="var(--cc)"/>',
  seed: '<ellipse cx="12" cy="13" rx="6.5" ry="9" fill="var(--cc)"/><path d="M12 5v16" stroke="rgba(0,0,0,.2)" stroke-width="1.4"/>',
  ball: '<circle cx="12" cy="12" r="10" fill="var(--cc)"/><path d="M4 8c5 2 11 2 16 0M4 16c5-2 11-2 16 0" stroke="#fff" stroke-width="1.8" fill="none" opacity=".8"/>',
  apple:
    '<path d="M12 7c-4-3-10 0-9 6 1 6 5 10 9 8 4 2 8-2 9-8 1-6-5-9-9-6z" fill="var(--cc)"/><path d="M12 7V3" stroke="#6b4428" stroke-width="2"/><path d="M13 4c2-2 5-2 6 0-2 1-4 1-6 0z" fill="#5cbf78"/>',
};

/** The counter shapes the adventures can pick (theme.counter.shape). */
export const COUNTER_SHAPES = Object.keys(SHAPES);

function counter(theme, colorIndex) {
  const s = document.createElement('span');
  s.className = `ctr c${colorIndex}`;
  s.style.setProperty('--cc', theme.counter.colors[colorIndex - 1]);
  s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${SHAPES[theme.counter.shape] ?? SHAPES.bubble}</svg>`;
  return s;
}

function div(cls, html = '') {
  const d = document.createElement('div');
  d.className = cls;
  if (html) d.innerHTML = html;
  return d;
}

function animateIn(el, cls, instant) {
  if (instant) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

/** A two-row, five-column ten-frame. */
function tenFrame() {
  const f = div('tf');
  for (let i = 0; i < 10; i++) f.append(div('tf-cell'));
  return f;
}
const cells = (frame) => [...frame.children];
const filled = (frame) => cells(frame).filter((c) => c.firstChild);
const empty = (frame) => cells(frame).filter((c) => !c.firstChild);

/** The equation line under a visual. */
function equation(root, text) {
  let eq = root.querySelector('.vis-eq');
  if (!eq) {
    eq = div('vis-eq');
    root.append(eq);
  }
  eq.innerHTML = text;
  return eq;
}
const ans = (n) => `<b class="vis-ans">${n}</b>`;

// ---------------------------------------------------------------- step builders
// Each returns a list of steps: { run(instant), wait }.

/**
 * A number line from lo to hi with a marker on it.
 * @returns {{ board: HTMLElement, ticks: HTMLElement[], marker: HTMLElement, moveTo: (n: number, move: 'land' | 'hop', instant?: boolean) => void }}
 */
function numberLine(theme, lo, hi) {
  const line = div('nl');
  const ticks = [];
  for (let n = lo; n <= hi; n++) {
    const t = div('nl-tick', `<span>${n}</span>`);
    t.dataset.n = String(n);
    ticks.push(t);
    line.append(t);
  }
  const marker = div('nl-marker');
  marker.append(counter(theme, 1));
  const board = div('vis-board vis-nl');
  board.append(line, marker);
  const moveTo = (n, move, instant = false) => {
    marker.style.opacity = '1';
    const t = ticks[n - lo];
    marker.style.left = `${t.offsetLeft + t.offsetWidth / 2}px`;
    ticks.forEach((x) => x.classList.toggle('on', Number(x.dataset.n) === n));
    marker.classList.remove('land', 'hop');
    animateIn(marker, move, instant);
  };
  return { board, ticks, marker, moveTo };
}

function countOnSteps(root, plan, theme) {
  const { big, sum, small } = plan;
  const { board, marker, moveTo } = numberLine(theme, Math.max(0, big - 2), Math.min(20, sum + 1));
  const steps = [
    {
      run() {
        root.append(board);
        equation(root, `${plan.a} + ${plan.b} = ?`);
        marker.style.opacity = '0';
      },
      wait: 300,
    },
    {
      run(instant) {
        moveTo(big, 'land', instant);
        if (!instant) sfx.drop(0);
      },
      wait: 900,
    },
  ];
  for (let h = 1; h <= small; h++) {
    steps.push({
      run(instant) {
        moveTo(big + h, 'hop', instant);
        if (!instant) sfx.hop(h);
      },
      wait: 800,
    });
  }
  steps.push({ run: () => equation(root, `${plan.a} + ${plan.b} = ${ans(sum)}`), wait: 900 });
  return steps;
}

function tenFrameSteps(root, plan, theme) {
  const f = tenFrame();
  const board = div('vis-board');
  board.append(f);
  const steps = [
    {
      run: () => {
        root.append(board);
        return equation(root, `${plan.a} + ${plan.b} = ?`);
      },
      wait: 250,
    },
  ];
  let count = 0;
  for (const [n, color] of [
    [plan.a, 1],
    [plan.b, 2],
  ]) {
    for (let i = 0; i < n; i++) {
      steps.push({
        run(instant) {
          const c = counter(theme, color);
          cells(f)[count].append(c);
          count++;
          animateIn(c, 'drop', instant);
          equation(root, `${plan.a} + ${plan.b} = <span class="vis-count">${count}</span>`);
          if (!instant) sfx.drop(count);
        },
        wait: 260,
      });
    }
    steps[steps.length - 1].wait = 600;
  }
  steps.push({ run: () => equation(root, `${plan.a} + ${plan.b} = ${ans(plan.sum)}`), wait: 900 });
  return steps;
}

function doublesSteps(root, plan, theme) {
  const n = plan.small;
  const board = div('vis-board vis-twins');
  const row1 = div('twin-row');
  const row2 = div('twin-row');
  board.append(row1, row2);
  const steps = [
    {
      run: () => {
        root.append(board);
        return equation(root, `${plan.a} + ${plan.b} = ?`);
      },
      wait: 250,
    },
  ];
  steps.push({
    run(instant) {
      for (let i = 0; i < n; i++) row1.append(counter(theme, 1));
      animateIn(row1, 'slide-l', instant);
      if (!instant) sfx.drop(0);
    },
    wait: 650,
  });
  steps.push({
    run(instant) {
      for (let i = 0; i < n; i++) row2.append(counter(theme, 2));
      animateIn(row2, 'slide-r', instant);
      equation(root, `${n} + ${n} = ${ans(n * 2)}`);
      if (!instant) sfx.drop(2);
    },
    wait: 1000,
  });
  if (plan.a !== plan.b) {
    steps.push({
      run(instant) {
        const extra = counter(theme, 2);
        extra.classList.add('extra');
        extra.dataset.plus = '+1';
        row2.append(extra);
        animateIn(extra, 'pop', instant);
        equation(root, `${n} + ${n} + 1 = ${ans(plan.sum)}`);
        if (!instant) sfx.fill();
      },
      wait: 900,
    });
  }
  steps.push({ run: () => equation(root, `${plan.a} + ${plan.b} = ${ans(plan.sum)}`), wait: 900 });
  return steps;
}

function addTenSteps(root, plan, theme) {
  const board = div('vis-board vis-frames');
  const ten = tenFrame();
  const other = tenFrame();
  board.append(other);
  const nine = plan.strategy === 'addNine';
  const steps = [
    {
      run(instant) {
        root.append(board);
        for (let i = 0; i < plan.other; i++) cells(other)[i].append(counter(theme, 2));
        equation(root, `${plan.a} + ${plan.b} = ?`);
        if (!instant) sfx.drop(1);
      },
      wait: 800,
    },
    {
      run(instant) {
        for (const c of cells(ten)) c.append(counter(theme, 1));
        board.prepend(ten);
        animateIn(ten, 'slide-l', instant);
        equation(root, `10 + ${plan.other} = ${nine ? plan.ten : ans(plan.sum)}`);
        if (!instant) sfx.fill();
      },
      wait: 1200,
    },
  ];
  if (nine) {
    steps.push({
      run(instant) {
        const last = filled(ten).pop();
        if (instant) last.firstChild.remove();
        else {
          last.firstChild.classList.add('float-away');
          setTimeout(() => last.firstChild?.remove(), 700);
          sfx.hop(0);
        }
        equation(root, `${plan.ten} − 1 = ${ans(plan.sum)}`);
      },
      wait: 1100,
    });
  }
  steps.push({ run: () => equation(root, `${plan.a} + ${plan.b} = ${ans(plan.sum)}`), wait: 900 });
  return steps;
}

function makeTenSteps(root, plan, theme) {
  const board = div('vis-board vis-frames');
  const f1 = tenFrame();
  const f2 = tenFrame();
  board.append(f1, f2);
  const steps = [
    {
      run(instant) {
        root.append(board);
        for (let i = 0; i < plan.big; i++) cells(f1)[i].append(counter(theme, 1));
        for (let i = 0; i < plan.small; i++) cells(f2)[i].append(counter(theme, 2));
        equation(root, `${plan.big} + ${plan.small} = ?`);
        if (!instant) sfx.drop(1);
      },
      wait: 1000,
    },
  ];
  for (let i = 0; i < plan.move; i++) {
    steps.push({
      run(instant) {
        const from = filled(f2).pop();
        const to = empty(f1)[0];
        const c = from.firstChild;
        const a = from.getBoundingClientRect();
        const b = to.getBoundingClientRect();
        to.append(c);
        if (!instant) {
          c.style.setProperty('--fx', `${a.left - b.left}px`);
          c.style.setProperty('--fy', `${a.top - b.top}px`);
          animateIn(c, 'hop-over', false);
          sfx.hop(i);
        }
      },
      wait: 650,
    });
  }
  steps.push({
    run(instant) {
      equation(root, `10 + ${plan.rest} = ${ans(plan.sum)}`);
      animateIn(f1, 'full', instant);
      if (!instant) sfx.fill();
    },
    wait: 1100,
  });
  steps.push({ run: () => equation(root, `${plan.a} + ${plan.b} = ${ans(plan.sum)}`), wait: 900 });
  return steps;
}

// Subtraction.

/** The problem, e.g. "15 − 8 = ", with what follows it. */
const minus = (plan, after) => `${plan.a} − ${plan.b} = ${after}`;

/** The first step of a subtraction visual: the starting number is on the board. */
function startStep(root, board, plan, wait = 900) {
  return {
    run(instant) {
      root.append(board);
      equation(root, minus(plan, '?'));
      if (!instant) sfx.drop(1);
    },
    wait,
  };
}
const answerStep = (root, plan) => ({ run: () => equation(root, minus(plan, ans(plan.answer))), wait: 900 });

/** Puts n counters in a frame. */
function fill(frame, n, theme, color) {
  for (let i = 0; i < n; i++) cells(frame)[i].append(counter(theme, color));
}

/** The last counter in a frame floats away. Its cell counts as empty right away. */
function takeOne(frame, instant) {
  const c = /** @type {HTMLElement} */ (
    filled(frame)
      .map((cell) => cell.firstChild)
      .filter((x) => !(/** @type {HTMLElement} */ (x).classList.contains('float-away')))
      .pop()
  );
  if (instant) {
    c.remove();
    return;
  }
  c.classList.add('float-away');
  setTimeout(() => c.remove(), 700);
}

/** Slides a row or a whole frame off the board. It keeps its room, so nothing else jumps. */
function slideOff(el, instant) {
  el.classList.add('gone');
  animateIn(el, 'slide-off', instant);
}

function countBackSteps(root, plan, theme) {
  const { a, answer, hops } = plan;
  const { board, marker, moveTo } = numberLine(theme, Math.max(0, answer - 1), Math.min(20, a + 1));
  marker.style.opacity = '0';
  const steps = [
    { ...startStep(root, board, plan, 300) },
    {
      run(instant) {
        moveTo(a, 'land', instant);
        if (!instant) sfx.drop(0);
      },
      wait: 900,
    },
  ];
  for (let h = 1; h <= hops; h++) {
    steps.push({
      run(instant) {
        moveTo(a - h, 'hop', instant);
        if (!instant) sfx.hop(hops - h);
      },
      wait: 800,
    });
  }
  return [...steps, answerStep(root, plan)];
}

function countUpSteps(root, plan, theme) {
  const { a, b, hops } = plan;
  const lo = Math.max(0, b - 1);
  const { board, ticks, marker, moveTo } = numberLine(theme, lo, Math.min(20, a + 1));
  marker.style.opacity = '0';
  for (const n of [a, b]) ticks[n - lo].classList.add('mark');
  const steps = [
    startStep(root, board, plan, 800),
    {
      run(instant) {
        moveTo(b, 'land', instant);
        if (!instant) sfx.drop(0);
      },
      wait: 900,
    },
  ];
  for (let h = 1; h <= hops; h++) {
    steps.push({
      run(instant) {
        moveTo(b + h, 'hop', instant);
        // The hops are the answer, so they are counted there.
        equation(root, minus(plan, `<span class="vis-count">${h}</span>`));
        if (!instant) sfx.hop(h);
      },
      wait: 800,
    });
  }
  return [...steps, answerStep(root, plan)];
}

/** Twin rows (and one extra when the numbers are near twins). The row taken away slides off. */
function thinkDoublesSteps(root, plan, theme) {
  const { a, b, answer } = plan;
  const n = Math.min(b, answer);
  const board = div('vis-board vis-twins');
  const row1 = div('twin-row');
  const row2 = div('twin-row');
  for (let i = 0; i < n; i++) {
    row1.append(counter(theme, 1));
    row2.append(counter(theme, 2));
  }
  board.append(row1, row2);
  const steps = [
    {
      run(instant) {
        root.append(board);
        animateIn(row1, 'slide-l', instant);
        animateIn(row2, 'slide-r', instant);
        equation(root, `${n} + ${n} = ${n * 2}`);
        if (!instant) sfx.drop(1);
      },
      wait: 1000,
    },
  ];
  if (b !== answer) {
    steps.push({
      run(instant) {
        const extra = counter(theme, 2);
        extra.classList.add('extra');
        extra.dataset.plus = '+1';
        row2.append(extra);
        animateIn(extra, 'pop', instant);
        equation(root, `${n} + ${n} + 1 = ${a}`);
        if (!instant) sfx.fill();
      },
      wait: 1000,
    });
  }
  steps.push({ run: () => equation(root, minus(plan, '?')), wait: 700 });
  steps.push({
    run(instant) {
      slideOff(b > answer ? row2 : row1, instant);
      if (!instant) sfx.hop(0);
    },
    wait: 900,
  });
  return [...steps, answerStep(root, plan)];
}

function frameTakeAwaySteps(root, plan, theme) {
  const { a, b, answer } = plan;
  const f = tenFrame();
  const board = div('vis-board');
  board.append(f);
  fill(f, a, theme, 1);
  const steps = [startStep(root, board, plan)];
  for (let i = 0; i < b; i++) {
    steps.push({
      run(instant) {
        takeOne(f, instant);
        if (!instant) sfx.hop(b - i);
      },
      wait: i === b - 1 ? 800 : 300,
    });
  }
  for (let i = 0; i < answer; i++) {
    steps.push({
      run(instant) {
        animateIn(cells(f)[i].firstChild, 'pop', instant);
        equation(root, minus(plan, `<span class="vis-count">${i + 1}</span>`));
        if (!instant) sfx.drop(i);
      },
      wait: 260,
    });
  }
  return [...steps, answerStep(root, plan)];
}

/** A full ten next to the ones that make a number from 10 to 20. */
function tenAndOnes(plan, theme) {
  const board = div('vis-board vis-frames');
  const ten = tenFrame();
  const ones = tenFrame();
  fill(ten, 10, theme, 1);
  fill(ones, plan.a - 10, theme, 2);
  board.append(ten, ones);
  return { board, ten, ones };
}

function tensAndOnesSteps(root, plan, theme) {
  const { board, ten, ones } = tenAndOnes(plan, theme);
  return [
    startStep(root, board, plan),
    { run: () => equation(root, `${plan.a} = 10 + ${plan.ones}`), wait: 1000 },
    {
      run(instant) {
        slideOff(plan.variant === 'hintTen' ? ten : ones, instant);
        equation(root, minus(plan, '?'));
        if (!instant) sfx.hop(0);
      },
      wait: 900,
    },
    answerStep(root, plan),
  ];
}

function takeTenSteps(root, plan, theme) {
  const { board, ten, ones } = tenAndOnes(plan, theme);
  return [
    startStep(root, board, plan),
    {
      run(instant) {
        slideOff(ten, instant);
        equation(root, `${plan.a} − 10 = ${plan.less}`);
        if (!instant) sfx.hop(0);
      },
      wait: 1200,
    },
    {
      run(instant) {
        const c = counter(theme, 1);
        empty(ones)[0].append(c);
        animateIn(c, 'float-back', instant);
        equation(root, `${plan.less} + 1 = ${ans(plan.answer)}`);
        if (!instant) sfx.fill();
      },
      wait: 1200,
    },
    answerStep(root, plan),
  ];
}

function stopAtTenSteps(root, plan, theme) {
  const { board, ten, ones } = tenAndOnes(plan, theme);
  const steps = [startStep(root, board, plan)];
  const leave = (frame, n) => {
    for (let i = 0; i < n; i++) {
      steps.push({
        run(instant) {
          takeOne(frame, instant);
          if (!instant) sfx.hop(n - i);
        },
        wait: i === n - 1 ? 700 : 300,
      });
    }
  };
  leave(ones, plan.ones);
  steps.push({
    run(instant) {
      equation(root, `${plan.a} − ${plan.ones} = 10 <span class="vis-stop">Stop at 10!</span>`);
      animateIn(ten, 'full', instant);
      if (!instant) sfx.fill();
    },
    wait: 1200,
  });
  steps.push({ run: () => equation(root, `10 − ${plan.rest} = ?`), wait: 500 });
  leave(ten, plan.rest);
  steps.push({ run: () => equation(root, `10 − ${plan.rest} = ${ans(plan.answer)}`), wait: 900 });
  return [...steps, answerStep(root, plan)];
}

/** Every trick of one operation. */
function trickCardSteps(root, tricks, text) {
  const board = div('vis-board vis-cards');
  const steps = [{ run: () => root.append(board), wait: 100 }];
  tricks.forEach((id, k) => {
    steps.push({
      run(instant) {
        board.innerHTML = '';
        const card = div(
          'trick-card',
          `<span class="trick-icon" aria-hidden="true">${icon(`strategies/${TRICK_ICONS[id]}`, 'ic-color')}</span>
           <b class="trick-name">${text[id]?.name ?? id}</b>
           <span class="trick-line">${text[id]?.card ?? ''}</span>`,
        );
        board.append(card);
        animateIn(card, 'flip', instant);
        if (!instant) sfx.drop(k);
      },
      wait: 1100,
    });
  });
  steps.push({
    run() {
      board.innerHTML = tricks
        .map(
          (id) =>
            `<span class="trick-mini" title="${text[id]?.name ?? id}"><span aria-hidden="true">${icon(`strategies/${TRICK_ICONS[id]}`, 'ic-color')}</span><b>${text[id]?.name ?? id}</b></span>`,
        )
        .join('');
      board.classList.add('all');
    },
    wait: 600,
  });
  return steps;
}

const BUILDERS = {
  countOn: countOnSteps,
  doubles: doublesSteps, // twins
  doublesPlusOne: doublesSteps, // twins for the smaller number, then one more
  tenFrame: tenFrameSteps,
  addTen: addTenSteps, // a full ten slides in
  addNine: addTenSteps, // a full ten slides in, then one floats away
  makeTen: makeTenSteps,
  countBack: countBackSteps,
  countUp: countUpSteps,
  thinkDoubles: thinkDoublesSteps, // twins, and one slides off
  thinkDoublesPlusOne: thinkDoublesSteps, // twins and one more
  frameTakeAway: frameTakeAwaySteps,
  tensAndOnes: tensAndOnesSteps,
  takeTen: takeTenSteps,
  stopAtTen: stopAtTenSteps,
};

// ---------------------------------------------------------------- runner

function run(steps, { speed = 1 } = {}) {
  let i = 0;
  let timer = null;
  let stopped = false;
  let paused = false;
  let due = 0; // when the next step runs
  let left = 0; // time left on the current step while paused
  let resolve;
  const done = new Promise((r) => (resolve = r));
  const schedule = (ms) => {
    due = performance.now() + ms;
    timer = setTimeout(next, ms);
  };
  const next = () => {
    if (stopped || paused) return;
    if (i >= steps.length) {
      stopped = true;
      resolve();
      return;
    }
    const s = steps[i++];
    s.run(false);
    schedule((s.wait ?? 500) * speed);
  };
  // Start on the next frame so the board is laid out before anything moves.
  requestAnimationFrame(next);
  return {
    done,
    /** Jump to the end state. */
    finish() {
      if (stopped) return;
      clearTimeout(timer);
      while (i < steps.length) steps[i++].run(true);
      stopped = true;
      resolve();
    },
    cancel() {
      clearTimeout(timer);
      stopped = true;
      resolve();
    },
    /** Hold on the current step (the pause menu is open). */
    pause() {
      if (stopped || paused) return;
      paused = true;
      clearTimeout(timer);
      left = Math.max(0, due - performance.now());
    },
    resume() {
      if (stopped || !paused) return;
      paused = false;
      schedule(left);
    },
  };
}

/**
 * The intro demo: each { strategy, facts } in turn (introDemo in
 * strategies.js), e.g. a level's strategy on its example facts, or both of a
 * bonus quest's strategies. root is emptied first.
 * Returns { done, finish(), cancel(), pause(), resume() }.
 */
export function playIntroVisual(root, parts, { theme, text }) {
  root.innerHTML = '';
  const steps = [];
  parts.forEach(({ strategy, facts }, p) => {
    const clear = (k) =>
      steps.push({
        run: () => {
          root.innerHTML = '';
          root.dataset.strategy = strategy;
        },
        wait: k === 0 && p === 0 ? 0 : 50,
      });
    const op = Object.keys(PICK_TRICK).find((o) => PICK_TRICK[o] === strategy);
    if (op) {
      clear(0);
      steps.push(...trickCardSteps(root, TRICKS[op], text));
      return;
    }
    facts.forEach((fact, k) => {
      const plan = hintPlan(fact, strategy);
      clear(k);
      steps.push(...BUILDERS[strategy](root, plan, theme));
    });
  });
  root.dataset.strategy = parts[0]?.strategy ?? '';
  return run(steps);
}

/** A small hint visual for one fact. Returns { done, finish(), cancel() }. */
export function playHintVisual(root, plan, { theme }) {
  root.innerHTML = '';
  root.dataset.strategy = plan.strategy;
  return run(BUILDERS[plan.strategy](root, plan, theme), { speed: 0.6 });
}
