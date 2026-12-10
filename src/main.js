import { icons } from './ui/art.js';
import { setMuted, setSoundFlavor, sfx, unlockAudio } from './audio/audio.js';
import { playCutscene, POSE_CLASSES } from './ui/cutscene.js';
import { LEVELS, PASS_CORRECT, TIMER_SECONDS, nextLevel } from './game/levels.js';
import { playMusic, playSting } from './audio/music.js';
import { CPS } from './game/pacing.js';
import { STREAK_MILESTONES, createPhrasePicker, phrasesFor } from './story/phrases.js';
import { applyResult, buildDeck, summarize } from './game/round.js';
import { SCENE_IDS, firstUnpassed, isPassed, loadProgress, resetAdventure, saveProgress, sceneAfter } from './game/storage.js';
import { STORIES, STRATEGY_TEXT } from './story/stories.gen.js';
import { INTRO_EXAMPLES, fillTemplate, hintPlan, hintStrategy, introKey, levelStrategy } from './game/strategies.js';
import { THEMES, getTheme, stopFor } from './themes/index.js';
import { showText, typeLines } from './ui/typewriter.js';
import { playHintVisual, playIntroVisual } from './ui/visuals.js';
import { DEFAULT_WEIGHT, updateWeight } from './game/weights.js';
import { createWorldMap } from './ui/worldmap.js';

const $ = (id) => document.getElementById(id);
const LAST = LEVELS.length - 1;

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let reducedMotion = motionQuery.matches;

const progress = loadProgress();
setMuted(progress.muted);
let theme = getTheme(progress.adventure);
let story = STORIES[theme.id];
let nextPhrase = createPhrasePicker(phrasesFor(theme));
/** The current adventure's progress. */
const adv = () => progress.adventures[theme.id];
/** The current adventure's map stop (name and icon) for a level. */
const stop = (lvl) => stopFor(theme, lvl);
const save = () => saveProgress(progress);

const screens = {
  map: $('screen-map'),
  intro: $('screen-intro'),
  game: $('screen-game'),
  results: $('screen-results'),
};
let currentScreen = null;

// While a cutscene or the map's story steps run, map buttons wait.
const ui = { locked: false, quietUntil: 0 };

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

/** Typing that the next screen change should stop. */
const typers = new Set();
function type(items, opts = {}) {
  const t = typeLines(items, { pitch: theme.guide.voice, reduced: reducedMotion, ...opts });
  typers.add(t);
  t.done.then(() => typers.delete(t));
  return t;
}
function stopTyping() {
  for (const t of typers) t.finish();
  typers.clear();
}

// ---------------------------------------------------------------- guide poses

function setMood(el, mood) {
  el.classList.remove(...POSE_CLASSES);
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
  save();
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
  save();
  renderTimerToggle();
  worldMap.refresh({ timer: progress.timer });
  sfx.pop();
});

// ---------------------------------------------------------------- confirm dialog

const confirmEl = /** @type {HTMLDialogElement} */ ($('confirm'));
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
  stopTyping();
  for (const [key, el] of Object.entries(screens)) el.hidden = key !== name;
  currentScreen = name;
  document.body.dataset.screen = name;
  window.scrollTo(0, 0);
}

// ---------------------------------------------------------------- cutscenes

const sceneEl = $('scene');

/** Plays a cutscene of the current adventure and unlocks it. */
async function playScene(id) {
  const wasLocked = ui.locked;
  ui.locked = true;
  hideHello();
  await playCutscene({ theme, story, sceneId: id, reduced: reducedMotion, sceneEl });
  const a = adv();
  if (!a.seen.includes(id)) a.seen = SCENE_IDS.filter((s) => s === id || a.seen.includes(s));
  if (id === 'opening') a.openingSeen = true;
  if (id === 'ending') a.finished = true;
  save();
  ui.locked = wasLocked;
}

// ---------------------------------------------------------------- map

const worldMap = createWorldMap($('world-map'), {
  onPlay(level) {
    if (ui.locked || worldMap.busy || performance.now() < ui.quietUntil) return;
    showIntro(level);
  },
  async onRewatch(id) {
    if (ui.locked || worldMap.busy || performance.now() < ui.quietUntil) return;
    await playScene(id);
    if (currentScreen === 'map') {
      playMusic(theme, 'map');
      worldMap.show(theme, adv(), story, { timer: progress.timer });
    }
  },
  reduced: () => reducedMotion,
});

let mapRun = null;

async function showMap() {
  stopRound();
  show('map');
  setMood(document.querySelector('.mascot-map'), 'idle');
  worldMap.show(theme, adv(), story, { timer: progress.timer });
  playMusic(theme, 'map');
  if (!progress.adventure) return; // the first-launch picker decides
  mapRun ??= storySteps().finally(() => (mapRun = null));
  await mapRun;
}

/**
 * Whatever the story still owes the player, in order: the opening, the
 * cutscene for a level passed for the first time, then the map travel.
 */
async function storySteps() {
  ui.locked = true;
  try {
    let a = adv();
    if (!a.openingSeen) {
      await playScene('opening');
      playMusic(theme, 'map');
    }
    let endingNow = false;
    // Only chapters the player has reached: an upgraded record can have
    // stars on levels past the player icon, whose stories wait their turn.
    const reached = firstUnpassed(a);
    for (const lvl of LEVELS) {
      const id = sceneAfter(lvl);
      if (lvl.index < reached && isPassed(a, lvl) && !a.seen.includes(id)) {
        await playScene(id);
        if (id === 'ending') endingNow = true;
      }
    }
    if (currentScreen !== 'map') return;
    playMusic(theme, 'map');
    a = adv();
    const target = Math.min(firstUnpassed(a), LAST);
    if (a.at < target) {
      while (a.at < target && currentScreen === 'map') {
        const from = a.at;
        a.at = from + 1;
        save();
        await worldMap.travel(from);
      }
      ui.quietUntil = performance.now() + 400;
    } else {
      worldMap.show(theme, a, story, { timer: progress.timer });
    }
    if (endingNow) {
      await worldMap.popFinalProp();
      celebrateFinish();
    }
    worldMap.focusCurrent();
  } finally {
    ui.locked = false;
  }
}

function celebrateFinish() {
  const m = document.querySelector('.mascot-map');
  setMood(m, 'cheer');
  sfx.celebrate(3);
  burst(m, { count: 24, kind: 'sparkle', spread: 200 });
  parade(10);
}

const helloEl = $('hello');
/** @type {ReturnType<typeof setTimeout> | undefined} */
let helloTimer;
function sayHello() {
  clearTimeout(helloTimer);
  helloEl.hidden = false;
  replay(helloEl, 'show');
  type([{ el: helloEl, text: story.hello }]);
  const m = document.querySelector('.mascot-map');
  setMood(m, 'cheer');
  later(() => setMood(m, 'idle'), 1000);
  sfx.hello();
  burst(m, { count: 14 });
  helloTimer = setTimeout(hideHello, 6000);
}
function hideHello() {
  clearTimeout(helloTimer);
  helloEl.hidden = true;
}

$('reset-btn').addEventListener('click', async () => {
  if (ui.locked || worldMap.busy) return;
  const ok = await confirmDialog(`Start the ${theme.name} adventure over? Its stars, levels and story will be reset.`, 'Reset', 'Cancel');
  if (!ok) return;
  // Other adventures, weights, mute, timer and the chosen adventure are kept.
  resetAdventure(progress, theme.id);
  save();
  showMap();
});

// ---------------------------------------------------------------- level intro

const intro = {
  el: $('screen-intro'),
  level: $('intro-level'),
  title: $('intro-title'),
  mascot: $('intro-mascot'),
  story: $('intro-story'),
  trickName: $('intro-trick-name'),
  trick: $('intro-trick'),
  visual: $('intro-visual'),
  replayBtn: $('intro-replay'),
  start: $('intro-start'),
  state: null,
};
$('intro-back').innerHTML = icons.map;
$('intro-back').addEventListener('click', () => showMap());
intro.replayBtn.innerHTML = `${icons.replay}<span>Show me again</span>`;
intro.start.innerHTML = `<span>Start</span>${icons.play}`;

function levelTag(el, level, timed) {
  const time = timed ? `<span class="lt-time">${icons.clock}${TIMER_SECONDS}s</span>` : '';
  el.innerHTML = `<span class="lt-icon">${stop(level).icon}</span><span class="lt-num">${level.num}</span><span class="lt-name">${stop(level).name}</span>${time}`;
  el.setAttribute('aria-label', `Level ${level.num}, ${stop(level).name}`);
}

function showIntro(level) {
  stopRound();
  show('intro');
  playMusic(theme, `level${level.num}`);
  levelTag(intro.level, level, progress.timer);
  intro.title.textContent = `Level ${level.num}, ${stop(level).name}: ${level.name}`;
  setMood(intro.mascot, 'happy');

  const strategy = levelStrategy(level);
  const text = STRATEGY_TEXT[strategy];
  intro.trickName.textContent = text.name;
  type([
    { el: intro.story, text: story.scenes[`level${level.num}`].intro },
    { el: intro.trick, text: text[introKey(level)] },
  ]);

  const firstPlay = !(adv().levels[level.id]?.plays > 0);
  const state = { level, firstPlay, demoDone: false, queued: false, demo: null };
  intro.state = state;
  intro.start.classList.remove('waiting');
  intro.start.querySelector('span').textContent = 'Start';
  const runDemo = () => {
    intro.replayBtn.hidden = true;
    state.demoDone = false;
    state.demo = playIntroVisual(intro.visual, strategy, { theme, text: STRATEGY_TEXT, examples: INTRO_EXAMPLES[level.set] });
    state.demo.done.then(() => {
      if (intro.state !== state) return;
      state.demoDone = true;
      intro.replayBtn.hidden = false;
      if (state.queued) beginRound();
    });
  };
  state.runDemo = runDemo;
  runDemo();
  intro.start.focus({ preventScroll: true });
}

function beginRound() {
  const state = intro.state;
  if (!state) return;
  intro.state = null;
  state.demo?.cancel();
  startRound(state.level);
}

intro.start.addEventListener('click', () => {
  const state = intro.state;
  if (!state) return;
  // On a level's first play the demo plays through once; on replays Start skips it.
  if (state.firstPlay && !state.demoDone) {
    state.queued = true;
    intro.start.classList.add('waiting');
    intro.start.querySelector('span').textContent = 'Get ready…';
    return;
  }
  stopTyping();
  beginRound();
});
intro.replayBtn.addEventListener('click', () => intro.state?.runDemo());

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
  hint: $('hint'),
  hintVisual: $('hint-visual'),
  hintText: $('hint-text'),
  hintOk: $('hint-ok'),
  hintMascot: $('hint-mascot'),
};
els.hintOk.innerHTML = `${icons.check}<span>Got it</span>`;

let runCounter = 0;
let game = { phase: 'idle' };
let hint = null;

function stopRound() {
  cancelPending();
  timer.cancel();
  closeHint();
  intro.state?.demo?.cancel();
  intro.state = null;
  els.countdown.hidden = true;
  game.phase = 'idle';
  runCounter++;
}

async function startRound(level) {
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
  playMusic(theme, `level${level.num}`);
  levelTag(els.level, level, game.timed);
  timerEl.hidden = !game.timed;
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

  // Extra practice weighting (shared by every adventure).
  const w = updateWeight(progress.weights[fact.key], outcome, ms, limit);
  if (w === DEFAULT_WEIGHT) delete progress.weights[fact.key];
  else progress.weights[fact.key] = w;
  save();

  const pip = els.pips.children[game.index];
  pip.classList.remove('current');
  pip.classList.add(outcome);
  pip.innerHTML = outcome === 'correct' ? icons.check : outcome === 'timeout' ? icons.clock : icons.cross;

  els.card.classList.add(outcome);
  els.badge.innerHTML = outcome === 'correct' ? icons.check : outcome === 'timeout' ? icons.clock : icons.cross;
  replay(els.badge, 'pop');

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
    updateStreakBadge();
    later(advance, 600);
    return;
  }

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
  updateStreakBadge();
  const runId = runCounter;
  later(() => runId === runCounter && openHint(fact, outcome), 550);
}

// ---------------------------------------------------------------- miss hints

const HINT_AUTO_MS = 6000;

function openHint(fact, outcome) {
  game.phase = 'hint';
  const plan = hintPlan(fact, hintStrategy(fact, game.level));
  const template = STRATEGY_TEXT[plan.strategy][plan.variant];
  const text = fillTemplate(template, plan);
  els.hint.hidden = false;
  els.pad.classList.add('covered');
  replay(els.hint, 'show');
  setMood(els.hintMascot, 'thinking');
  els.live.textContent = `${outcome === 'timeout' ? "Time's up." : 'Not quite.'} ${fact.a} plus ${fact.b} is ${fact.answer}. ${text}`;
  const typer = type([{ el: els.hintText, text }], { cps: CPS.hint });
  const visual = playHintVisual(els.hintVisual, plan, { theme });
  const auto = setTimeout(() => closeHint(true), HINT_AUTO_MS);
  hint = { typer, visual, auto };
  els.hintOk.focus({ preventScroll: true });
}

/** Closes the hint; with advance, the round moves on to the next card. */
function closeHint(advanceRound = false) {
  if (!hint) return;
  clearTimeout(hint.auto);
  hint.typer.finish();
  hint.visual.cancel();
  hint = null;
  els.hint.hidden = true;
  els.pad.classList.remove('covered');
  els.hintVisual.innerHTML = '';
  if (advanceRound && game.phase === 'hint') advance();
}

els.hintOk.addEventListener('click', () => closeHint(true));

function advance() {
  game.index += 1;
  if (game.index >= game.deck.length) finishRound();
  else showCard();
}

function say(text, tone) {
  els.say.dataset.tone = tone;
  replay(els.say, 'show');
  type([{ el: els.say, text }], { cps: CPS.phrase });
}

function updateStreakBadge() {
  const s = game.streak ?? 0;
  els.streakBadge.hidden = s < 3;
  els.streakCount.textContent = s;
  if (s >= 3) replay(els.streakBadge, 'pop');
}

/** @type {ReturnType<typeof setTimeout> | undefined} */
let streakHideTimer;
function celebrateStreak(n) {
  later(() => sfx.streak(n), 180);
  const b = els.banner;
  b.innerHTML = `<span>🔥 ${STREAK_MILESTONES[n]}</span>`;
  b.className = `streak-banner s${n}`;
  replay(b, 'show');
  clearTimeout(streakHideTimer);
  streakHideTimer = setTimeout(() => b.classList.remove('show'), n >= 10 ? 2300 : 1600);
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
 * adventure's burst (bubbles, stars, leaves…); 'sparkle' is the shared confetti.
 */
function burst(el, { count = 14, kind = null, spread = 140 } = {}) {
  if (reducedMotion || !el) return;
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

/** The big celebration: the adventure's parade (fish, rockets, dinos…) races across. */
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
  line: $('res-line'),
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
  story: $('btn-story'),
  again: $('btn-again'),
  next: $('btn-next'),
  map: $('btn-map'),
};

/** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-icon]')).forEach((el) => {
  el.innerHTML = icons[el.dataset.icon];
});
res.story.innerHTML = `${icons.book}<span>Continue the story</span>`;
res.again.innerHTML = `${icons.replay}<span>Play Again</span>`;
res.next.innerHTML = `<span>Next Level</span>${icons.arrow}`;
res.map.innerHTML = `${icons.map}<span>Map</span>`;

function finishRound() {
  game.phase = 'done';
  const level = game.level;
  const summary = summarize(game.results);
  const info = applyResult(adv(), level, summary);
  save();
  renderResults(level, summary, info);
  show('results');
  type([{ el: res.line, text: story.scenes[`level${level.num}`][summary.passed ? 'pass' : 'retry'] }]);

  setMood(res.mascot, summary.passed ? 'cheer' : 'happy');
  playSting(theme, summary.passed);
  sfx.celebrate(summary.stars);
  if (summary.passed && !reducedMotion) {
    later(() => burst(res.stars, { count: 14 + summary.stars * 10, kind: 'sparkle', spread: 220 }), 300);
    if (summary.stars === 3) parade(10);
  }
  let focus = res.again;
  if (info.firstPass) focus = res.story;
  else if (summary.passed) focus = res.next.hidden ? res.map : res.next;
  focus.focus({ preventScroll: true });
}

function renderResults(level, summary, info) {
  const titles = ['Good try!', 'You passed!', 'Amazing!', 'Perfect!'];
  res.level.innerHTML = `${stop(level).icon} Level ${level.num} · ${stop(level).name}`;
  res.title.textContent = titles[summary.stars];
  showText(res.line, '');

  res.stars.innerHTML = starsHTML(summary.stars);
  res.stars.setAttribute('aria-label', `${summary.stars} of 3 stars`);
  res.stars.setAttribute('role', 'img');
  [.../** @type {HTMLCollectionOf<HTMLElement>} */ (res.stars.children)].forEach((s, i) => (s.style.animationDelay = `${200 + i * 250}ms`));

  res.correct.textContent = summary.correct;
  res.timeout.textContent = summary.timedOut;
  /** @type {HTMLElement} */ (res.timeout.closest('.count')).hidden = !game.timed;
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

  // Continue the story: only after a level is passed for the first time.
  res.story.hidden = !info.firstPass;
  res.again.classList.toggle('primary', !summary.passed);
  const actions = res.again.parentElement;
  if (!summary.passed) actions.prepend(res.again);
  else actions.insertBefore(res.again, res.next);

  const next = nextLevel(level.id);
  const canNext = next && adv().unlocked.includes(next.id) && adv().seen.includes(sceneAfter(level));
  res.next.hidden = !canNext;
  res.next.onclick = canNext ? () => showIntro(next) : null;
  res.again.onclick = () => showIntro(level);
}

res.story.addEventListener('click', () => showMap());
res.map.addEventListener('click', () => showMap());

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
  const btn = /** @type {HTMLElement} */ (/** @type {Element} */ (e.target).closest('[data-key]'));
  if (!btn) return;
  handleKey(btn.dataset.key);
  flashKey(btn.dataset.key);
});

document.addEventListener('keydown', (e) => {
  if (confirmEl.open || picker.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (document.body.classList.contains('in-cutscene')) return;
  if (currentScreen === 'intro' && e.key === 'Escape') {
    e.preventDefault();
    showMap();
    return;
  }
  if (currentScreen !== 'game') return;
  if (e.key === 'Escape') {
    e.preventDefault();
    askQuit();
    return;
  }
  if (hint) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      closeHint(true);
    }
    return;
  }
  let k = null;
  if (/^[0-9]$/.test(e.key)) k = e.key;
  else if (e.key === 'Backspace' || e.key === 'Delete') k = 'back';
  else if (e.key === 'Enter') k = 'ok';
  if (!k) return;
  e.preventDefault(); // also stops Enter from clicking a focused button
  handleKey(k);
  flashKey(k);
});

// Browsers need a user gesture before audio (and music) can play.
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
    showMap();
  } else if (game.phase === 'answering' && !document.hidden) {
    timer.resume();
  }
}
quitBtn.addEventListener('click', askQuit);

// ---------------------------------------------------------------- adventures

const adventureBtn = $('adventure-btn');
const picker = /** @type {HTMLDialogElement} */ ($('picker'));
const pickerGrid = $('picker-grid');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const favicon = /** @type {HTMLLinkElement | null} */ (document.querySelector('link[rel="icon"]'));

function buildScene() {
  sceneEl.innerHTML = '';
  sceneEl.style.filter = '';
  theme.scene(sceneEl, { reducedMotion });
}

function applyTheme(next) {
  theme = next;
  story = STORIES[theme.id];
  document.body.dataset.theme = theme.id;
  document.title = `${story.title} · Math Facts Adventures`;
  themeMeta?.setAttribute('content', theme.themeColor);
  if (favicon) {
    const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">${theme.emoji}</text></svg>`;
    favicon.href = `data:image/svg+xml,${encodeURIComponent(icon)}`;
  }
  document.querySelectorAll('[data-mascot]').forEach((el) => {
    el.innerHTML = theme.mascot();
  });
  $('map-title').textContent = story.title;
  $('map-subtitle').textContent = story.goal;
  adventureBtn.setAttribute('aria-label', `Pick an adventure. Now: ${theme.name}, ${story.title}`);
  setSoundFlavor(theme.sound);
  nextPhrase = createPhrasePicker(phrasesFor(theme));
  buildScene();
}

function progressPath(a) {
  return LEVELS.map((l) => `<i class="${isPassed(a, l) ? 'lit' : ''}"></i>`).join('');
}

function openPicker() {
  if (ui.locked || worldMap.busy) return;
  hideHello();
  pickerGrid.innerHTML = THEMES.map((t) => {
    const a = progress.adventures[t.id];
    const s = STORIES[t.id];
    const passed = LEVELS.filter((l) => isPassed(a, l)).length;
    const current = t.id === theme.id;
    return `<div class="adv-tile" data-theme="${t.id}">
      <button type="submit" class="adv-pick" value="${t.id}" aria-pressed="${current}"
        aria-label="${t.name}: ${s.title}. ${passed} of ${LEVELS.length} stops.${a.finished ? ' Finished!' : ''}${current ? ' Playing now.' : ''}">
        <span class="tile-mascot mascot idle" aria-hidden="true">${t.mascot()}</span>
        <span class="tile-name" aria-hidden="true">${t.name}</span>
        <span class="tile-title" aria-hidden="true">${s.title}</span>
        <span class="tile-path" aria-hidden="true">${progressPath(a)}</span>
        <span class="tile-check" aria-hidden="true">${icons.check}</span>
        ${a.finished ? `<span class="tile-trophy" aria-hidden="true">${icons.trophy}</span>` : ''}
      </button>
      ${a.finished ? `<button type="submit" class="tile-rewatch" value="ending:${t.id}" aria-label="Watch the ${t.name} ending again">${icons.play}<span>Ending</span></button>` : ''}
    </div>`;
  }).join('');
  picker.returnValue = '';
  if (typeof picker.showModal === 'function') picker.showModal();
  else picker.setAttribute('open', '');
  /** @type {HTMLElement | null} */ (pickerGrid.querySelector('[aria-pressed="true"]'))?.focus();
}

picker.addEventListener('close', async () => {
  const value = picker.returnValue;
  const [what, id] = value.startsWith('ending:') ? ['ending', value.slice(7)] : ['pick', value];
  const chosen = THEMES.find((t) => t.id === id);
  const firstTime = !progress.adventure;
  if (!chosen && !firstTime) {
    adventureBtn.focus();
    return;
  }
  // The first time, closing without choosing keeps Undersea.
  const next = chosen ?? theme;
  const switched = next !== theme;
  progress.adventure = next.id;
  save();
  if (switched) applyTheme(next);
  if (what === 'ending') {
    await showMapQuiet();
    await playScene('ending');
    playMusic(theme, 'map');
    worldMap.show(theme, adv(), story, { timer: progress.timer });
    return;
  }
  const started = adv().openingSeen;
  await showMap();
  if (started && (switched || chosen)) sayHello();
  adventureBtn.focus({ preventScroll: true });
});

/** Shows the map without running pending story steps. */
async function showMapQuiet() {
  stopRound();
  show('map');
  worldMap.show(theme, adv(), story, { timer: progress.timer });
}

adventureBtn.insertAdjacentHTML('beforeend', `<span class="adventure-badge" aria-hidden="true">${icons.compass}</span>`);
adventureBtn.addEventListener('click', openPicker);
$('picker-close').innerHTML = icons.cross;
$('cs-skip').innerHTML = `<span>Skip</span>${icons.skip}`;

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
if (!progress.adventure) openPicker();
