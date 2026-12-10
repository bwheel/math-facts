import { icons } from './art.js';
import { setMuted, setSoundFlavor, sfx, unlockAudio } from './audio.js';
import { LEVELS, PASS_CORRECT, TIMER_SECONDS, nextLevel } from './levels.js';
import { STREAK_MILESTONES, createPhrasePicker, phrasesFor } from './phrases.js';
import { applyResult, buildDeck, summarize } from './round.js';
import { clearProgress, loadProgress, saveProgress } from './storage.js';
import { THEMES, getTheme, stopFor } from './themes/index.js';
import { DEFAULT_WEIGHT, updateWeight } from './weights.js';

const $ = (id) => document.getElementById(id);

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let reducedMotion = motionQuery.matches;

let progress = loadProgress();
setMuted(progress.muted);
let theme = getTheme(progress.theme);
let nextPhrase = createPhrasePicker(phrasesFor(theme));
/** The current theme's map stop (name and icon) for a level. */
const stop = (lvl) => stopFor(theme, lvl);

const screens = {
  map: $('screen-map'),
  game: $('screen-game'),
  results: $('screen-results'),
};
let currentScreen = null;

// ---------------------------------------------------------------- helpers

/** Restart a CSS animation class on an element. */
function replay(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth; // force reflow
  el.classList.add(cls);
}

const pending = new Set();
function later(fn, ms) {
  const id = setTimeout(() => {
    pending.delete(id);
    fn();
  }, ms);
  pending.add(id);
  return id;
}
function cancelPending() {
  for (const id of pending) clearTimeout(id);
  pending.clear();
}
const wait = (ms) => new Promise((resolve) => later(resolve, ms));

function fmtSeconds(ms) {
  return (ms / 1000).toFixed(1);
}

function starsHTML(n, total = 3) {
  let html = '';
  for (let i = 0; i < total; i++) {
    html += `<span class="star${i < n ? ' on' : ''}">${icons.star}</span>`;
  }
  return html;
}

// ---------------------------------------------------------------- mascot

const MOODS = ['idle', 'happy', 'oops', 'cheer'];
function setMood(el, mood) {
  el.classList.remove(...MOODS);
  void el.offsetWidth;
  el.classList.add(mood);
}

document.querySelectorAll('[data-mascot]').forEach((el) => el.classList.add('idle'));

// ---------------------------------------------------------------- mute

const muteBtn = $('mute-btn');
function renderMute() {
  muteBtn.innerHTML = progress.muted ? icons.soundOff : icons.soundOn;
  muteBtn.setAttribute('aria-pressed', String(progress.muted));
  muteBtn.setAttribute('aria-label', progress.muted ? 'Sound is off. Turn sound on' : 'Sound is on. Turn sound off');
  muteBtn.classList.toggle('is-muted', progress.muted);
}
muteBtn.addEventListener('click', () => {
  progress.muted = !progress.muted;
  setMuted(progress.muted);
  saveProgress(progress);
  renderMute();
  sfx.pop();
});

// ---------------------------------------------------------------- timer toggle

const timerBtn = $('timer-btn');
function renderTimerToggle() {
  const on = progress.timer;
  timerBtn.innerHTML = on ? icons.clock : icons.clockOff;
  timerBtn.setAttribute('aria-pressed', String(on));
  timerBtn.setAttribute('aria-label', on ? 'Timer is on. Turn timer off' : 'Timer is off. Turn timer on');
  timerBtn.classList.toggle('is-off', !on);
}
timerBtn.addEventListener('click', () => {
  progress.timer = !progress.timer;
  saveProgress(progress);
  renderTimerToggle();
  renderMap();
  sfx.pop();
});

// ---------------------------------------------------------------- confirm dialog

const confirmEl = $('confirm');
function confirmDialog(text, okLabel = 'Yes', cancelLabel = 'No') {
  if (typeof confirmEl.showModal !== 'function') {
    return Promise.resolve(window.confirm(text));
  }
  $('confirm-text').textContent = text;
  $('confirm-ok').textContent = okLabel;
  $('confirm-cancel').textContent = cancelLabel;
  confirmEl.returnValue = 'cancel';
  confirmEl.showModal();
  $('confirm-cancel').focus();
  return new Promise((resolve) => {
    confirmEl.addEventListener('close', () => resolve(confirmEl.returnValue === 'ok'), { once: true });
  });
}

// ---------------------------------------------------------------- screens

function show(name) {
  for (const [key, el] of Object.entries(screens)) el.hidden = key !== name;
  currentScreen = name;
  document.body.dataset.screen = name;
  window.scrollTo(0, 0);
}

// ---------------------------------------------------------------- level map

const mapStops = $('map-stops');
const mapLine = $('map-line');

function furthestUnlocked() {
  let last = LEVELS[0];
  for (const lvl of LEVELS) if (progress.unlocked.includes(lvl.id)) last = lvl;
  return last;
}

function renderMap() {
  mapStops.innerHTML = '';
  const current = furthestUnlocked();
  for (const lvl of LEVELS) {
    const unlocked = progress.unlocked.includes(lvl.id);
    const stars = progress.levels[lvl.id]?.stars ?? 0;
    const { name, icon } = stop(lvl);
    const li = document.createElement('li');
    li.className = `stop depth-${lvl.index}${lvl.index % 2 ? ' right' : ' left'}`;
    if (!unlocked) li.classList.add('locked');
    if (lvl.id === current.id) li.classList.add('current');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stop-btn';
    btn.disabled = !unlocked;
    btn.setAttribute(
      'aria-label',
      unlocked
        ? `Level ${lvl.num}, ${name}. ${lvl.name}.${progress.timer ? ` ${TIMER_SECONDS} seconds per card.` : ''} ${stars} of 3 stars.`
        : `Level ${lvl.num}, ${name}. Locked.`,
    );
    btn.innerHTML = `
      <span class="stop-circle">
        <span class="stop-icon">${unlocked ? icon : icons.lock}</span>
        <span class="stop-num">${lvl.num}</span>
      </span>
      <span class="stop-info">
        <span class="stop-name">${name}</span>
        <span class="stop-stars">${starsHTML(stars)}</span>
        <span class="stop-meta"><span class="chip">${lvl.chip}</span>${progress.timer ? `<span class="chip">${icons.clock}${TIMER_SECONDS}s</span>` : ''}</span>
      </span>`;
    btn.addEventListener('click', () => startLevel(lvl));
    li.append(btn);
    mapStops.append(li);
  }
  requestAnimationFrame(drawMapLine);
}

function drawMapLine() {
  if (currentScreen !== 'map') return;
  const wrap = mapLine.parentElement.getBoundingClientRect();
  const pts = [...mapStops.querySelectorAll('.stop-circle')].map((c) => {
    const r = c.getBoundingClientRect();
    return [r.left + r.width / 2 - wrap.left, r.top + r.height / 2 - wrap.top];
  });
  if (pts.length < 2) return;
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const my = (y0 + y1) / 2;
    d += ` C${x0},${my} ${x1},${my} ${x1},${y1}`;
  }
  mapLine.setAttribute('viewBox', `0 0 ${wrap.width} ${wrap.height}`);
  mapLine.innerHTML = `<path d="${d}"/>`;
}

function showMap({ scrollToCurrent = false } = {}) {
  stopRound();
  show('map');
  renderMap();
  setMood(document.querySelector('.mascot-map'), 'idle');
  if (scrollToCurrent) {
    requestAnimationFrame(() => {
      mapStops.querySelector('.current')?.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }
}

window.addEventListener('resize', () => requestAnimationFrame(drawMapLine));

$('reset-btn').addEventListener('click', async () => {
  const ok = await confirmDialog('Reset all progress? Stars and unlocked levels will be cleared.', 'Reset', 'Cancel');
  if (!ok) return;
  const { muted, timer: timerOn, theme: themeId } = progress;
  progress = clearProgress();
  // Sound, timer and theme are device preferences, so keep them.
  progress.muted = muted;
  progress.timer = timerOn;
  progress.theme = themeId;
  saveProgress(progress);
  renderMap();
});

// ---------------------------------------------------------------- timer

const timerFill = $('timer-fill');
const timerEl = $('timer');

const timer = {
  limit: 0,
  spent: 0,
  startedAt: 0,
  running: false,
  active: false,
  raf: 0,
  onDone: null,

  start(limitMs, onDone) {
    this.cancel();
    this.limit = limitMs;
    this.spent = 0;
    this.onDone = onDone;
    this.active = true;
    this.render(1);
    this.resume();
  },
  elapsed() {
    return this.spent + (this.running ? performance.now() - this.startedAt : 0);
  },
  pause() {
    if (!this.running) return;
    this.spent = this.elapsed();
    this.running = false;
    cancelAnimationFrame(this.raf);
  },
  resume() {
    if (!this.active || this.running) return;
    this.startedAt = performance.now();
    this.running = true;
    // With no limit (timer off) it only measures time: nothing to draw.
    if (Number.isFinite(this.limit)) this.raf = requestAnimationFrame(this.tick);
  },
  /** Stops the timer and returns the time used, capped at the limit. */
  stop() {
    const used = Math.min(this.elapsed(), this.limit);
    this.cancel();
    return used;
  },
  cancel() {
    this.running = false;
    this.active = false;
    this.onDone = null;
    cancelAnimationFrame(this.raf);
  },
  tick: () => {
    const t = timer;
    if (!t.running) return;
    const e = t.elapsed();
    t.render(Math.max(0, 1 - e / t.limit));
    if (e >= t.limit) {
      const cb = t.onDone;
      t.cancel();
      cb?.();
    } else {
      t.raf = requestAnimationFrame(t.tick);
    }
  },
  render(frac) {
    timerFill.style.width = `${frac * 100}%`;
    const zone = frac > 0.5 ? 'green' : frac > 0.25 ? 'yellow' : 'red';
    if (timerEl.dataset.zone !== zone) timerEl.dataset.zone = zone;
  },
};

$('timer-icon').innerHTML = icons.clock;

document.addEventListener('visibilitychange', () => {
  if (document.hidden) timer.pause();
  else if (game.phase === 'answering' && !confirmEl.open) timer.resume();
});

// ---------------------------------------------------------------- game

const els = {
  level: $('game-level'),
  pips: $('pips'),
  streakBadge: $('streak-badge'),
  streakCount: $('streak-count'),
  mascot: $('game-mascot'),
  say: $('say'),
  card: $('card'),
  opA: $('op-a'),
  opB: $('op-b'),
  opSym: $('op-sym'),
  answer: $('answer'),
  given: $('given'),
  badge: $('card-badge'),
  pad: $('pad'),
  live: $('live'),
  countdown: $('countdown'),
  countdownWord: $('countdown-word'),
  fx: $('fx'),
  banner: $('streak-banner'),
};

let runCounter = 0;
let game = { phase: 'idle' };

function stopRound() {
  cancelPending();
  timer.cancel();
  els.countdown.hidden = true;
  game.phase = 'idle';
  runCounter++;
}

async function startLevel(level) {
  stopRound();
  const runId = runCounter;
  game = {
    level,
    deck: buildDeck(level, progress.weights),
    index: 0,
    results: [],
    streak: 0,
    input: '',
    phase: 'countdown',
    timed: progress.timer,
  };

  show('game');
  const time = game.timed ? `<span class="lt-time">${icons.clock}${TIMER_SECONDS}s</span>` : '';
  els.level.innerHTML = `<span class="lt-icon">${stop(level).icon}</span><span class="lt-num">${level.num}</span>${time}`;
  timerEl.hidden = !game.timed;
  els.level.setAttribute('aria-label', `Level ${level.num}, ${stop(level).name}`);
  els.pips.innerHTML = game.deck.map(() => '<li class="pip"></li>').join('');
  updateStreakBadge();
  els.card.className = 'card blank';
  els.opA.textContent = '';
  els.opB.textContent = '';
  els.answer.textContent = '';
  els.given.textContent = '';
  els.badge.innerHTML = '';
  els.say.classList.remove('show');
  setMood(els.mascot, 'idle');
  timer.render(1);

  await countdown(runId);
  if (runId !== runCounter) return;
  showCard();
}

async function countdown(runId) {
  const words = ['Ready…', 'Set…', theme.goWord];
  els.countdown.hidden = false;
  for (let i = 0; i < words.length; i++) {
    if (runId !== runCounter) return;
    els.countdownWord.textContent = words[i];
    els.countdown.dataset.step = String(i);
    replay(els.countdownWord, 'pop');
    sfx.countdown(i);
    await wait(i < 2 ? 800 : 700);
  }
  if (runId === runCounter) els.countdown.hidden = true;
}

function showCard() {
  const fact = game.deck[game.index];
  game.input = '';
  game.phase = 'answering';

  els.opA.textContent = fact.a;
  els.opB.textContent = fact.b;
  els.opSym.textContent = fact.symbol;
  els.given.textContent = '';
  els.badge.innerHTML = '';
  els.card.className = 'card';
  renderInput();
  replay(els.card, 'enter');
  setMood(els.mascot, 'idle');
  els.say.classList.remove('show');

  [...els.pips.children].forEach((p, i) => p.classList.toggle('current', i === game.index));
  els.live.textContent = `${fact.a} plus ${fact.b}`;

  // Timer off: no limit, but answer time is still measured.
  const limit = game.timed ? TIMER_SECONDS * 1000 : Infinity;
  timer.start(limit, () => resolveCard('timeout', limit));
  // A card can appear while the quit dialog is open or the tab is hidden.
  if (confirmEl.open || document.hidden) timer.pause();
}

function renderInput() {
  const empty = game.input === '';
  els.answer.textContent = empty ? '?' : game.input;
  els.answer.classList.toggle('placeholder', empty);
}

function pressDigit(d) {
  if (game.phase !== 'answering') return;
  if (game.input.length >= 2 && game.input !== '0') {
    replay(els.answer, 'nudge');
    return;
  }
  sfx.blip();
  game.input = game.input === '0' ? d : game.input + d;
  renderInput();
  replay(els.answer, 'typed');
}

function pressBackspace() {
  if (game.phase !== 'answering' || game.input === '') return;
  sfx.blip();
  game.input = game.input.slice(0, -1);
  renderInput();
}

function submit() {
  if (game.phase !== 'answering') return;
  if (game.input === '') {
    replay(els.answer, 'nudge');
    return;
  }
  const ms = timer.stop();
  const fact = game.deck[game.index];
  resolveCard(Number(game.input) === fact.answer ? 'correct' : 'incorrect', ms);
}

function resolveCard(outcome, ms) {
  if (game.phase !== 'answering') return;
  game.phase = 'feedback';
  timer.cancel();

  const fact = game.deck[game.index];
  // Slow means more than half the 10-second limit, with or without the timer.
  const limit = TIMER_SECONDS * 1000;
  game.results.push({ fact, outcome, ms, given: game.input });

  // Extra practice weighting.
  const w = updateWeight(progress.weights[fact.key], outcome, ms, limit);
  if (w === DEFAULT_WEIGHT) delete progress.weights[fact.key];
  else progress.weights[fact.key] = w;
  saveProgress(progress);

  const pip = els.pips.children[game.index];
  pip.classList.remove('current');
  pip.classList.add(outcome);
  pip.innerHTML = outcome === 'correct' ? icons.check : outcome === 'timeout' ? icons.clock : icons.cross;

  els.card.classList.add(outcome);
  els.badge.innerHTML = outcome === 'correct' ? icons.check : outcome === 'timeout' ? icons.clock : icons.cross;
  replay(els.badge, 'pop');

  let delay;
  if (outcome === 'correct') {
    game.streak += 1;
    replay(els.answer, 'bounce');
    sfx.correct();
    burst(els.card, { count: 16 });
    burst(els.answer, { count: 8, kind: 'sparkle', spread: 90 });
    setMood(els.mascot, 'happy');
    say(nextPhrase('correct'), 'good');
    els.live.textContent = 'Correct!';
    if (STREAK_MILESTONES[game.streak]) celebrateStreak(game.streak);
    delay = 600;
  } else {
    game.streak = 0;
    if (outcome === 'incorrect') {
      els.given.textContent = game.input;
      sfx.incorrect();
    } else {
      sfx.timeUp();
    }
    els.answer.textContent = fact.answer;
    els.answer.classList.remove('placeholder');
    replay(els.answer, 'reveal');
    setMood(els.mascot, 'oops');
    say(outcome === 'timeout' ? "Time's up!" : nextPhrase('miss'), 'soft');
    els.live.textContent = `${outcome === 'timeout' ? "Time's up." : 'Not quite.'} ${fact.a} plus ${fact.b} is ${fact.answer}.`;
    delay = 1500;
  }
  updateStreakBadge();

  later(advance, delay);
}

function advance() {
  game.index += 1;
  if (game.index >= game.deck.length) finishRound();
  else showCard();
}

function say(text, tone) {
  els.say.textContent = text;
  els.say.dataset.tone = tone;
  replay(els.say, 'show');
}

function updateStreakBadge() {
  const s = game.streak ?? 0;
  els.streakBadge.hidden = s < 3;
  els.streakCount.textContent = s;
  if (s >= 3) replay(els.streakBadge, 'pop');
}

function celebrateStreak(n) {
  later(() => sfx.streak(n), 180);
  const b = els.banner;
  b.innerHTML = `<span>🔥 ${STREAK_MILESTONES[n]}</span>`;
  b.className = `streak-banner s${n}`;
  replay(b, 'show');
  clearTimeout(celebrateStreak.hideId);
  celebrateStreak.hideId = setTimeout(() => b.classList.remove('show'), n >= 10 ? 2300 : 1600);
  setMood(els.mascot, n >= 5 ? 'cheer' : 'happy');
  if (!reducedMotion) {
    later(() => burst(b, { count: n >= 10 ? 40 : n >= 5 ? 24 : 12, kind: 'sparkle', spread: n >= 10 ? 320 : 200 }), 80);
    if (n >= 10) parade(12);
  }
}

// ---------------------------------------------------------------- effects

const SPARKLE_COLORS = ['#ffd166', '#ff8fb1', '#8be9c7', '#7fd8ff', '#c3a6ff', '#ffffff'];
const RISING = new Set(['bubble', 'dust']);

/**
 * Particles flying out from an element. Without a kind it uses the current
 * theme's burst (bubbles, stars, leaves…); 'sparkle' is the shared confetti.
 */
function burst(el, { count = 14, kind = null, spread = 140 } = {}) {
  if (reducedMotion) return;
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const kinds = kind ? [kind] : theme.burst.kinds;
  const colors = kind ? SPARKLE_COLORS : theme.burst.colors;
  for (let i = 0; i < count; i++) {
    const k = kinds[i % kinds.length];
    const p = document.createElement('span');
    p.className = `particle ${k}`;
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dist = spread * (0.5 + Math.random() * 0.6);
    p.style.left = `${cx}px`;
    p.style.top = `${cy}px`;
    p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    p.style.setProperty('--dy', `${Math.sin(angle) * dist - (RISING.has(k) ? 40 : 0)}px`);
    p.style.setProperty('--size', `${(k === 'bubble' ? 8 : 12) + Math.random() * 14}px`);
    p.style.setProperty('--rot', `${Math.round(Math.random() * 360 - 180)}deg`);
    p.style.setProperty('--c', colors[i % colors.length]);
    p.style.animationDelay = `${Math.random() * 80}ms`;
    els.fx.append(p);
    setTimeout(() => p.remove(), 1300);
  }
}

/** The big celebration: the theme's parade (fish, rockets, dinos…) races across. */
function parade(n) {
  if (reducedMotion) return;
  for (let i = 0; i < n; i++) {
    const f = document.createElement('div');
    f.className = 'parade';
    f.style.top = `${5 + Math.random() * 85}%`;
    f.style.setProperty('--size', `${40 + Math.random() * 50}px`);
    f.style.animationDelay = `${Math.random() * 500}ms`;
    f.style.animationDuration = `${1500 + Math.random() * 900}ms`;
    f.innerHTML = theme.parade(i);
    els.fx.append(f);
    setTimeout(() => f.remove(), 3200);
  }
}

// ---------------------------------------------------------------- results

const res = {
  mascot: $('results-mascot'),
  level: $('res-level'),
  title: $('res-title'),
  stars: $('res-stars'),
  pb: $('res-pb'),
  correct: $('res-correct'),
  timeout: $('res-timeout'),
  wrong: $('res-wrong'),
  status: $('res-status'),
  speed: $('res-speed'),
  best: $('res-best'),
  missedWrap: $('res-missed-wrap'),
  missed: $('res-missed'),
  again: $('btn-again'),
  next: $('btn-next'),
  map: $('btn-map'),
};

document.querySelectorAll('[data-icon]').forEach((el) => {
  el.innerHTML = icons[el.dataset.icon];
});
res.again.innerHTML = `${icons.replay}<span>Play Again</span>`;
res.next.innerHTML = `<span>Next Level</span>${icons.arrow}`;
res.map.innerHTML = `${icons.map}<span>Level Map</span>`;

function finishRound() {
  game.phase = 'done';
  const level = game.level;
  const summary = summarize(game.results);
  const info = applyResult(progress, level, summary);
  saveProgress(progress);
  renderResults(level, summary, info);
  show('results');

  setMood(res.mascot, summary.passed ? 'cheer' : 'happy');
  sfx.celebrate(summary.stars);
  if (summary.passed && !reducedMotion) {
    later(() => burst(res.stars, { count: 14 + summary.stars * 10, kind: 'sparkle', spread: 220 }), 300);
    if (summary.stars === 3) parade(10);
  }
}

function renderResults(level, summary, info) {
  const titles = ['Good try!', 'You passed!', 'Amazing!', 'Perfect!'];
  res.level.innerHTML = `${stop(level).icon} Level ${level.num} · ${stop(level).name}`;
  res.title.textContent = titles[summary.stars];

  res.stars.innerHTML = starsHTML(summary.stars);
  res.stars.setAttribute('aria-label', `${summary.stars} of 3 stars`);
  res.stars.setAttribute('role', 'img');
  [...res.stars.children].forEach((s, i) => (s.style.animationDelay = `${200 + i * 250}ms`));

  res.correct.textContent = summary.correct;
  res.timeout.textContent = summary.timedOut;
  res.timeout.closest('.count').hidden = !game.timed;
  res.wrong.textContent = summary.incorrect;

  res.pb.hidden = !info.newBest;
  res.pb.innerHTML = `${icons.trophy}<span>New personal best!</span>`;

  let status = '';
  if (info.unlocked) {
    status = `${icons.unlock}<span>${stop(info.unlocked).icon} ${stop(info.unlocked).name} unlocked!</span>`;
  } else if (summary.passed && !info.next) {
    status = `${icons.flag}<span>You reached ${stop(level).name}!</span>`;
  } else if (!summary.passed) {
    status = `${icons.flag}<span>Get ${PASS_CORRECT} ${icons.check} to pass. ${theme.keepGoing}</span>`;
  }
  res.status.innerHTML = status;
  res.status.hidden = !status;
  res.status.classList.toggle('passed', summary.passed);

  if (summary.avgMs != null) {
    res.speed.innerHTML = `${icons.bolt}<span><b>${fmtSeconds(summary.avgMs)}</b> seconds per card</span>`;
    res.speed.hidden = false;
  } else {
    res.speed.hidden = true;
  }

  const best = info.best;
  if (best && !info.newBest) {
    res.best.innerHTML = `${icons.trophy}<span>Best: ${best.correct} ${icons.check}${best.avgMs != null ? ` · ${fmtSeconds(best.avgMs)}s` : ''}</span>`;
    res.best.hidden = false;
  } else {
    res.best.hidden = true;
  }

  res.missed.innerHTML = summary.missed
    .map(
      (r) => `<li class="missed-item ${r.outcome}">
        <span class="mi-icon">${r.outcome === 'timeout' ? icons.clock : icons.cross}</span>
        <span class="mi-fact">${r.fact.a} ${r.fact.symbol} ${r.fact.b} = <b>${r.fact.answer}</b></span>
      </li>`,
    )
    .join('');
  res.missedWrap.hidden = summary.missed.length === 0;

  const next = nextLevel(level.id);
  const canNext = next && progress.unlocked.includes(next.id);
  res.next.hidden = !canNext;
  res.next.onclick = canNext ? () => startLevel(next) : null;
  res.again.onclick = () => startLevel(level);
}

res.map.addEventListener('click', () => showMap({ scrollToCurrent: true }));

// ---------------------------------------------------------------- number pad & keyboard

const PAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'ok'];
els.pad.innerHTML = PAD_KEYS.map((k) => {
  if (k === 'back') return `<button type="button" class="key key-back" data-key="back" aria-label="Delete">${icons.backspace}</button>`;
  if (k === 'ok') return `<button type="button" class="key key-ok" data-key="ok" aria-label="Check answer">${icons.check}</button>`;
  return `<button type="button" class="key" data-key="${k}">${k}</button>`;
}).join('');

function handleKey(k) {
  if (k === 'back') pressBackspace();
  else if (k === 'ok') submit();
  else pressDigit(k);
}

function flashKey(k) {
  const btn = els.pad.querySelector(`[data-key="${k}"]`);
  if (btn) replay(btn, 'pressed');
}

els.pad.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-key]');
  if (!btn) return;
  handleKey(btn.dataset.key);
  flashKey(btn.dataset.key);
});

document.addEventListener('keydown', (e) => {
  if (confirmEl.open || picker.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (currentScreen !== 'game') return;
  let k = null;
  if (/^[0-9]$/.test(e.key)) k = e.key;
  else if (e.key === 'Backspace' || e.key === 'Delete') k = 'back';
  else if (e.key === 'Enter') k = 'ok';
  else if (e.key === 'Escape') {
    e.preventDefault();
    askQuit();
    return;
  }
  if (!k) return;
  e.preventDefault(); // also stops Enter from clicking a focused button
  handleKey(k);
  flashKey(k);
});

// Browsers need a user gesture before audio can play.
const unlock = () => unlockAudio();
document.addEventListener('pointerdown', unlock, { capture: true });
document.addEventListener('keydown', unlock, { capture: true });

// ---------------------------------------------------------------- quit

const quitBtn = $('quit-btn');
quitBtn.innerHTML = icons.map;

async function askQuit() {
  if (game.phase === 'idle' || game.phase === 'done') return showMap();
  timer.pause();
  const ok = await confirmDialog('Leave this round and go to the map?', 'Leave', 'Keep playing');
  if (ok) {
    showMap({ scrollToCurrent: true });
  } else if (game.phase === 'answering' && !document.hidden) {
    timer.resume();
  }
}
quitBtn.addEventListener('click', askQuit);

// ---------------------------------------------------------------- themes

const sceneEl = $('scene');
const themeBtn = $('theme-btn');
const picker = $('picker');
const pickerGrid = $('picker-grid');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const favicon = document.querySelector('link[rel="icon"]');

function buildScene() {
  sceneEl.innerHTML = '';
  theme.scene(sceneEl, { reducedMotion });
}

function applyTheme(next) {
  theme = next;
  document.body.dataset.theme = theme.id;
  themeMeta?.setAttribute('content', theme.themeColor);
  if (favicon) {
    const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">${theme.emoji}</text></svg>`;
    favicon.href = `data:image/svg+xml,${encodeURIComponent(icon)}`;
  }
  document.querySelectorAll('[data-mascot]').forEach((el) => {
    el.innerHTML = theme.mascot();
  });
  $('map-subtitle').textContent = theme.tagline;
  themeBtn.setAttribute('aria-label', `Change theme. Now: ${theme.name}`);
  setSoundFlavor(theme.sound);
  nextPhrase = createPhrasePicker(phrasesFor(theme));
  buildScene();
  if (currentScreen === 'map') renderMap();
}

function openPicker() {
  pickerGrid.innerHTML = THEMES.map(
    (t) => `<button type="submit" class="theme-tile" value="${t.id}" data-theme="${t.id}"
        aria-pressed="${t.id === theme.id}" aria-label="${t.name}">
        <span class="tile-mascot mascot idle" aria-hidden="true">${t.mascot()}</span>
        <span class="tile-name" aria-hidden="true">${t.name}</span>
        <span class="tile-check" aria-hidden="true">${icons.check}</span>
      </button>`,
  ).join('');
  picker.returnValue = '';
  if (typeof picker.showModal === 'function') picker.showModal();
  else picker.setAttribute('open', '');
  pickerGrid.querySelector('[aria-pressed="true"]')?.focus();
}

picker.addEventListener('close', () => {
  const chosen = THEMES.find((t) => t.id === picker.returnValue);
  // The first time, closing without choosing keeps the default.
  if (!chosen && progress.theme) return;
  const next = chosen ?? theme;
  progress.theme = next.id;
  saveProgress(progress);
  if (next !== theme) applyTheme(next);
  if (chosen) {
    const m = document.querySelector('.mascot-map');
    setMood(m, 'cheer');
    later(() => setMood(m, 'idle'), 1000);
    sfx.hello();
    burst(m, { count: 14 });
  }
  themeBtn.focus();
});

themeBtn.innerHTML += `<span class="theme-badge" aria-hidden="true">${icons.palette}</span>`;
themeBtn.addEventListener('click', openPicker);
$('picker-close').innerHTML = icons.cross;

// ---------------------------------------------------------------- boot

function applyMotionPreference() {
  reducedMotion = motionQuery.matches;
  document.body.classList.toggle('reduced-motion', reducedMotion);
  buildScene();
}
motionQuery.addEventListener?.('change', applyMotionPreference);

document.body.classList.toggle('reduced-motion', reducedMotion);
applyTheme(theme);
renderMute();
renderTimerToggle();
showMap();
if (!progress.theme) openPicker();
