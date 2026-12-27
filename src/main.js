import { icons, stopIcon, trophyHTML } from './ui/art.js';
import { engine, setSoundFlavor, setSoundSettings, sfx, unlockAudio } from './audio/audio.js';
import { playCutscene, POSE_CLASSES } from './ui/cutscene.js';
import { factSpeech, factText, operation } from './game/facts.js';
import { LEVELS, PASS_CORRECT, nextLevel, slowAfterMs } from './game/levels.js';
import { holdMusic, playMusic, playSting, playTitleMusic, setMusicLevel } from './audio/music.js';
import { CPS } from './game/pacing.js';
import { STREAK_MILESTONES, createPhrasePicker, phrasesFor } from './story/phrases.js';
import { applyResult, buildDeck, summarize } from './game/round.js';
import { DEMO_MISSES, applyDemoQuery, demoAdventure, demoOn, demoResults, demoStorage, startDemo, stopDemo } from './game/demo.js';
import {
  QUEST_SCENE_IDS,
  SCENE_IDS,
  bonusPassed,
  branchReady,
  defaultAdventure,
  firstUnpassed,
  goldCount,
  isPassed,
  loadRecord,
  newSave,
  questDone,
  questFrontier,
  resetAdventure,
  saveRecord,
  sceneAfter,
} from './game/storage.js';
import { QUESTS, QUEST_STOPS, drawRandomLevel, getRound, getStop, nextQuestStop, questRound, stopsOf } from './game/quests.js';
import { getPreset, takenPresets } from './game/saves.js';
import { STORIES, STRATEGY_TEXT } from './story/stories.gen.js';
import { fillTemplate, hintPlan, hintStrategy, introDemo, introTrick } from './game/strategies.js';
import { DEFAULT_THEME_ID, RACING_THEMES, STORY_THEMES, THEMES, getTheme, isRacing, stopFor } from './themes/index.js';
import { PLACE_NAMES, TROPHY_NAMES, buildRows, raceWeight, rowSeconds, summarizeRace, trophyFor } from './game/race.js';
import { createRace, podiumHTML, speedFor } from './ui/race.js';
import { showText, typeLines } from './ui/typewriter.js';
import { isDesktop, isFullscreen, quit, registerOffline, setFullscreen } from './platform/index.js';
import { playHintVisual, playIntroVisual } from './ui/visuals.js';
import { DEFAULT_WEIGHT, updateWeight } from './game/weights.js';
import { createWorldMap } from './ui/worldmap.js';
import { arrowNav, nameGridHTML, slotTileHTML, titleGuidesHTML } from './ui/menus.js';
import { avatarSVG } from './ui/avatars.js';

const $ = (id) => document.getElementById(id);
const LAST = LEVELS.length - 1;

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let reducedMotion = motionQuery.matches;

// Demo mode has a record of its own, so the real one is never touched.
const demoRest = applyDemoQuery(window.location.search);
if (demoRest !== null) window.history.replaceState(null, '', window.location.pathname + demoRest + window.location.hash);
const isDemo = demoOn();

// The device's record: settings plus four save slots.
const record = isDemo ? loadRecord(demoStorage()) : loadRecord();
/** Every save goes through here, so it lands in the record being played. */
const persist = () => (isDemo ? saveRecord(record, demoStorage()) : saveRecord(record));
setSoundSettings(record.settings);
/** The save being played. */
/** @type {ReturnType<typeof newSave> | null} */
let cur = null;

const lastPlayed = () => record.slots.filter(Boolean).sort((a, b) => b.played - a.played)[0] ?? null;
let theme = getTheme(lastPlayed()?.adventure ?? DEFAULT_THEME_ID);
let story = STORIES[theme.id];
let nextPhrase = createPhrasePicker(phrasesFor(theme));
/** The current adventure's progress in the current save. */
const adv = () => cur.adventures[theme.id];
const save = () => {
  if (cur) cur.played = Date.now();
  persist();
};

const screens = {
  title: $('screen-title'),
  load: $('screen-load'),
  new: $('screen-new'),
  map: $('screen-map'),
  intro: $('screen-intro'),
  game: $('screen-game'),
  race: $('screen-race'),
  results: $('screen-results'),
};
const MENU_SCREENS = new Set(['title', 'load', 'new']);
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

// Round timers that the pause menu holds: each remembers its time left.
const pending = new Map(); // id -> { fn, due, left, handle }
let pendingId = 0;
let paused = false;
function later(fn, ms) {
  const id = ++pendingId;
  const run = () => {
    pending.delete(id);
    fn();
  };
  const entry = { run, due: performance.now() + ms, left: ms, handle: undefined };
  if (!paused) entry.handle = setTimeout(run, ms);
  pending.set(id, entry);
  return id;
}
function cancelLater(id) {
  const e = pending.get(id);
  if (!e) return;
  clearTimeout(e.handle);
  pending.delete(id);
}
function cancelPending() {
  for (const e of pending.values()) clearTimeout(e.handle);
  pending.clear();
}
function holdPending() {
  const now = performance.now();
  for (const e of pending.values()) {
    clearTimeout(e.handle);
    e.left = Math.max(0, e.due - now);
  }
}
function releasePending() {
  const now = performance.now();
  for (const e of pending.values()) {
    e.due = now + e.left;
    e.handle = setTimeout(e.run, e.left);
  }
}
const wait = (ms) => new Promise((resolve) => later(resolve, ms));

function fmtSeconds(ms) {
  return (ms / 1000).toFixed(1);
}

function starsHTML(n, total = 3) {
  let html = '';
  for (let i = 0; i < total; i++) {
    html += i < n ? `<span class="star on">${icons.star}</span>` : `<span class="star">${icons.starEmpty}</span>`;
  }
  return html;
}

/** Typing that the next screen change should stop. */
const typers = new Set();
function type(items, opts = {}) {
  const t = typeLines(items, { pitch: theme.guide.voice, reduced: reducedMotion, ...opts });
  typers.add(t);
  t.done.then(() => typers.delete(t));
  if (paused) t.pause();
  return t;
}
function stopTyping() {
  for (const t of typers) t.finish();
  typers.clear();
}

// ---------------------------------------------------------------- stops

/** A quest's name and icon from the story. */
const questHead = (num) => story.scenes[`quest${num}`];

/** What a stop (level or quest stop) is called in the current adventure. */
function stopInfo(s) {
  if (s.kind === 'quest') {
    const q = questHead(s.quest);
    return { icon: stopIcon(theme.id, q.icon), name: q.name, title: `${q.name}, stop ${s.stop}`, short: `Stop ${s.stop}` };
  }
  const m = stopFor(theme, s);
  return { icon: stopIcon(theme.id, m.icon), name: m.name, title: `Level ${s.num}, ${m.name}`, short: String(s.num) };
}

/** The story lines of a stop: intro, pass and retry (flash cards), or intro, gold, silver, bronze and retry (races). */
function stopLines(s) {
  return story.scenes[s.kind === 'quest' ? `quest${s.quest}stop${s.stop}` : `level${s.num}`];
}

/** The music track of a stop. */
const trackOf = (s) => (s.kind === 'quest' ? `quest${s.quest}s${s.stop}` : `${isRacing(theme) ? 'race' : 'level'}${s.num}`);

/** How quiet a race loop starts in the intro, before it rises on "Go!". */
const RACE_INTRO_LEVEL = 0.45;

// ---------------------------------------------------------------- guide poses

function setMood(el, mood) {
  el.classList.remove(...POSE_CLASSES);
  void el.offsetWidth;
  el.classList.add(mood);
}

document.querySelectorAll('[data-mascot]').forEach((el) => el.classList.add('idle'));

// ---------------------------------------------------------------- quick mute

const muteBtn = $('mute-btn');
function renderMute() {
  const muted = record.settings.muted;
  muteBtn.innerHTML = muted ? icons.soundOff : icons.soundOn;
  muteBtn.setAttribute('aria-pressed', String(muted));
  muteBtn.setAttribute('aria-label', muted ? 'Sound is muted. Turn sound back on' : 'Sound is on. Mute all sound');
  muteBtn.classList.toggle('is-muted', muted);
}
muteBtn.addEventListener('click', () => {
  record.settings.muted = !record.settings.muted;
  setSoundSettings(record.settings);
  persist();
  renderMute();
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
  if (name !== 'results' && currentScreen === 'results') closeResHint();
  const wasMenu = MENU_SCREENS.has(currentScreen);
  for (const [key, el] of Object.entries(screens)) el.hidden = key !== name;
  currentScreen = name;
  document.body.dataset.screen = name;
  if (MENU_SCREENS.has(name)) {
    playTitleMusic();
    if (wasMenu) sfx.page();
  }
  window.scrollTo(0, 0);
}

// ---------------------------------------------------------------- title screen

const titleGuides = $('title-guides');
titleGuides.innerHTML = titleGuidesHTML();
$('title-new').innerHTML = `${icons.plus}<span>New Game</span>`;
$('title-settings').innerHTML = `${icons.gear}<span>Settings</span>`;
$('title-quit').innerHTML = `${icons.quit}<span>Quit</span>`;
$('title-quit').hidden = !isDesktop; // the browser has no Quit button
const titleMenu = $('title-menu');
arrowNav(titleMenu, '.menu-btn');

// The welcome step: the title scene with only a Play button. Its tap is the
// gesture browsers need before sound, so the title music starts with the menu.
const startBtn = $('title-start');
startBtn.innerHTML = `${icons.play}<span>Play</span>`;
let welcomed = false;

/** Leaves the welcome step for the title menu. */
function openTitleMenu() {
  if (welcomed) return;
  welcomed = true;
  startBtn.hidden = true;
  titleMenu.hidden = false;
  sfx.page();
  $('title-new').focus({ preventScroll: true });
}
// A tap anywhere on the welcome step counts, not only on the button.
screens.title.addEventListener('click', () => openTitleMenu());

/** The six guides take turns waving. */
let waveTimer = 0;
let waveAt = 0;
function startWaves() {
  clearInterval(waveTimer);
  const guides = [...titleGuides.querySelectorAll('.mascot')];
  const wave = () => {
    guides.forEach((g, i) => g.parentElement.classList.toggle('waving', i === waveAt));
    setMood(guides[waveAt], 'cheer');
    const was = guides[(waveAt + guides.length - 1) % guides.length];
    setMood(was, 'idle');
    waveAt = (waveAt + 1) % guides.length;
  };
  wave();
  waveTimer = window.setInterval(wave, 1800);
}

function showTitle() {
  closeDialogs();
  stopRound();
  hideHello();
  cur = null;
  show('title');
  const any = record.slots.some(Boolean);
  const load = /** @type {HTMLButtonElement} */ ($('title-load'));
  load.disabled = !any;
  load.innerHTML = any ? `${icons.book}<span>Load</span>` : `${icons.book}<span>Load</span><small>No saved games yet</small>`;
  load.setAttribute('aria-label', any ? 'Load a saved game' : 'Load. No saved games yet');
  startWaves();
  (welcomed ? $('title-new') : startBtn).focus({ preventScroll: true });
}

$('title-new').addEventListener('click', () => showNewGame());
$('title-load').addEventListener('click', () => showLoad());
$('title-settings').addEventListener('click', () => openSettings('title'));
$('title-quit').addEventListener('click', () => quitGame());

// ---------------------------------------------------------------- desktop app

/** Desktop only. Closes the app straight away: progress is already saved. A round in play is dropped, as Back to map does. */
function quitGame() {
  if (!isDesktop) return;
  stopRound();
  quit();
}

let fullscreenOn = false;
/** Desktop only: F11 or the settings switch. The window remembers it between launches. */
async function toggleFullscreen() {
  if (!isDesktop) return;
  fullscreenOn = !(await isFullscreen());
  await setFullscreen(fullscreenOn);
  if (settingsEl.open) renderSettings();
}

// F11 and Ctrl+Q work on every screen, menus and dialogs included.
document.addEventListener(
  'keydown',
  (e) => {
    if (!isDesktop) return;
    if (e.key === 'F11') {
      e.preventDefault();
      toggleFullscreen();
    } else if (e.ctrlKey && !e.altKey && !e.metaKey && e.key.toLowerCase() === 'q') {
      e.preventDefault();
      quitGame();
    }
  },
  { capture: true },
);

// ---------------------------------------------------------------- load

const loadSlots = $('load-slots');
$('load-back').innerHTML = icons.back;
$('load-back').addEventListener('click', () => showTitle());

function renderLoad() {
  loadSlots.innerHTML = record.slots.map((s, i) => slotTileHTML(s, i, 'load')).join('');
}

function showLoad() {
  clearInterval(waveTimer);
  renderLoad();
  show('load');
  /** @type {HTMLElement | null} */ (loadSlots.querySelector('.slot-pick:not([disabled])'))?.focus({ preventScroll: true });
}

loadSlots.addEventListener('click', async (e) => {
  const target = /** @type {Element} */ (e.target);
  const del = /** @type {HTMLElement | null} */ (target.closest('[data-delete]'));
  if (del) {
    const i = Number(del.dataset.delete);
    const s = record.slots[i];
    if (!s) return;
    const ok = await confirmDialog(`Delete ${s.name}? This can't be undone.`, 'Delete', 'Keep it');
    if (!ok) return;
    record.slots[i] = null;
    persist();
    sfx.pop();
    renderLoad();
    if (!record.slots.some(Boolean)) showTitle();
    return;
  }
  const pick = /** @type {HTMLButtonElement | null} */ (target.closest('.slot-pick'));
  if (!pick || pick.disabled) return;
  const i = Number(pick.dataset.slot);
  if (record.slots[i]) startSave(i);
});
arrowNav(loadSlots, 'button');

/** Opens a save: the map of the adventure played last, camera on the player icon. */
function startSave(i) {
  clearInterval(waveTimer);
  cur = record.slots[i];
  cur.played = Date.now();
  persist();
  applyTheme(getTheme(cur.adventure));
  showMap();
}

// ---------------------------------------------------------------- new game

const newSlots = $('new-slots');
const newNames = $('new-names');
const newGame = { step: 'slot', slot: -1, preset: null };
$('new-back').innerHTML = icons.back;

function showNewGame(step = 'slot') {
  clearInterval(waveTimer);
  newGame.step = step;
  show('new');
  const isSlot = step === 'slot';
  newSlots.hidden = !isSlot;
  newNames.hidden = isSlot;
  $('new-step').textContent = isSlot ? 'Step 1: Pick a save slot' : 'Step 2: Pick your name';
  if (isSlot) {
    newSlots.innerHTML = record.slots.map((s, i) => slotTileHTML(s, i, 'new')).join('');
    /** @type {HTMLElement | null} */ (newSlots.querySelector('.slot-pick'))?.focus({ preventScroll: true });
  } else {
    newNames.innerHTML = nameGridHTML(takenPresets(record.slots, newGame.slot));
    /** @type {HTMLElement | null} */ (newNames.querySelector('.name-tile:not([disabled])'))?.focus({ preventScroll: true });
  }
}

$('new-back').addEventListener('click', () => {
  if (newGame.step === 'name') showNewGame('slot');
  else showTitle();
});

newSlots.addEventListener('click', async (e) => {
  const pick = /** @type {HTMLElement | null} */ (/** @type {Element} */ (e.target).closest('.slot-pick'));
  if (!pick) return;
  const i = Number(pick.dataset.slot);
  const old = record.slots[i];
  if (old) {
    const ok = await confirmDialog(`Start a new game here? It replaces ${old.name}'s game, and that can't be undone.`, 'Replace', 'Keep it');
    if (!ok) return;
  }
  // Nothing is replaced until an adventure is picked.
  newGame.slot = i;
  showNewGame('name');
});
arrowNav(newSlots, '.slot-pick');

newNames.addEventListener('click', (e) => {
  const tile = /** @type {HTMLButtonElement | null} */ (/** @type {Element} */ (e.target).closest('.name-tile'));
  if (!tile || tile.disabled) return;
  newGame.preset = tile.dataset.preset;
  newGame.step = 'adventure';
  sfx.pop();
  openPicker('new');
});
arrowNav(newNames, '.name-tile');

/** Step 3 picked an adventure: the save is made (or replaced) now. */
function createSave(themeId) {
  const s = newSave(newGame.preset, themeId);
  record.slots[newGame.slot] = s;
  persist();
  cur = s;
  applyTheme(getTheme(themeId));
  showMap(); // the opening cutscene plays first
}

// ---------------------------------------------------------------- settings

const settingsEl = /** @type {HTMLDialogElement} */ ($('settings'));
const switchMusic = $('switch-music');
const switchEffects = $('switch-effects');
const switchFullscreen = $('switch-fullscreen');
switchFullscreen.hidden = !isDesktop; // the browser has no Fullscreen switch
const resetBtn = $('settings-reset');
let settingsFrom = 'title'; // 'title', 'map' or 'pause'
$('settings-back').innerHTML = icons.back;

function renderSwitch(el, on, name, onIcon, offIcon) {
  el.setAttribute('aria-checked', String(on));
  el.setAttribute('aria-label', name);
  el.innerHTML = `<span class="sw-icon" aria-hidden="true">${on ? onIcon : offIcon}</span>
    <span class="sw-name">${name}</span>
    <span class="sw-track" aria-hidden="true"><span class="sw-knob"></span></span>
    <span class="sw-state">${on ? 'On' : 'Off'}</span>`;
}
function renderSettings() {
  renderSwitch(switchMusic, record.settings.music, 'Music', icons.music, icons.musicOff);
  renderSwitch(switchEffects, record.settings.effects, 'Sound effects', icons.effects, icons.effectsOff);
  if (isDesktop) renderSwitch(switchFullscreen, fullscreenOn, 'Fullscreen', icons.fullscreen, icons.fullscreenOff);
}

function openSettings(from) {
  settingsFrom = from;
  renderSettings();
  if (isDesktop) {
    isFullscreen().then((on) => {
      fullscreenOn = on;
      renderSettings();
    });
  }
  const inGame = from !== 'title' && cur;
  resetBtn.hidden = !inGame;
  resetBtn.innerHTML = `${icons.replay}<span>Reset this adventure</span>`;
  settingsEl.returnValue = '';
  if (from === 'title') sfx.page();
  showModal(settingsEl);
}

function toggleSetting(key) {
  record.settings[key] = !record.settings[key];
  setSoundSettings(record.settings);
  persist();
  renderSettings();
  sfx.pop();
}
switchMusic.addEventListener('click', () => toggleSetting('music'));
switchEffects.addEventListener('click', () => toggleSetting('effects'));
switchFullscreen.addEventListener('click', async () => {
  await toggleFullscreen();
  sfx.pop();
});

settingsEl.addEventListener('close', () => {
  if (settingsEl.returnValue === 'reset') return;
  if (settingsFrom === 'pause') openPause(false);
  else if (settingsFrom === 'title') {
    sfx.page();
    $('title-settings').focus({ preventScroll: true });
  } else $('settings-btn').focus({ preventScroll: true });
});

resetBtn.addEventListener('click', async () => {
  const from = settingsFrom;
  settingsEl.returnValue = 'reset';
  settingsEl.close();
  const ok = await confirmDialog(
    `Reset the ${theme.name} adventure for ${cur.name}? Its levels, bonus stops, ${isRacing(theme) ? 'trophies' : 'stars'} and story start over.`,
    'Reset',
    'Cancel',
  );
  if (!ok) {
    openSettings(from);
    return;
  }
  // Other adventures, the save's weights and the device settings are kept.
  resetAdventure(cur, theme.id);
  save();
  if (from === 'pause') endPause();
  showMap();
});

// ---------------------------------------------------------------- pause

const pauseEl = /** @type {HTMLDialogElement} */ ($('pause'));
$('pause-resume').innerHTML = `${icons.play}<span>Resume</span>`;
$('pause-settings').innerHTML = `${icons.gear}<span>Settings</span>`;
$('pause-map').innerHTML = `${icons.map}<span>Back to map</span>`;

function canPause() {
  return (
    (currentScreen === 'intro' && intro.state) || ((currentScreen === 'game' || currentScreen === 'race') && game.phase !== 'idle' && game.phase !== 'done')
  );
}

/** Everything in the round stops: timers, typing, demos, the card's timer. Returns whether there was a round to stop. */
function holdRound() {
  if (paused || !canPause()) return false;
  paused = true;
  document.body.classList.add('paused');
  timer.pause();
  holdPending();
  for (const t of typers) t.pause();
  intro.state?.demo?.pause();
  hint?.visual.pause();
  if (game.race) {
    raceUI.pause();
    engine.hold(true);
  }
  holdMusic(true);
  sfx.pause();
  return true;
}

function openPause(fresh = true) {
  if (fresh && !holdRound()) return;
  showModal(pauseEl);
  $('pause-resume').focus();
}

/** Lifts the pause without resuming anything (the round is being dropped). */
function endPause() {
  paused = false;
  document.body.classList.remove('paused');
  holdMusic(false);
}

function resumeRound() {
  endPause();
  releasePending();
  for (const t of typers) t.resume();
  intro.state?.demo?.resume();
  hint?.visual.resume();
  if (game.phase === 'answering' && currentScreen === 'game') timer.resume();
  if (game.race && currentScreen === 'race') resumeRace();
  sfx.resume();
}

pauseEl.addEventListener('cancel', (e) => {
  e.preventDefault();
  pauseEl.close('resume');
});
pauseEl.addEventListener('close', () => {
  const v = pauseEl.returnValue;
  pauseEl.returnValue = '';
  if (v === 'reset') return; // closed by a screen change
  if (v === 'settings') openSettings('pause');
  else if (v === 'map') {
    endPause();
    showMap(); // the round is dropped: not scored, not a play
  } else resumeRound();
});

$('intro-pause').innerHTML = icons.pause;
$('game-pause').innerHTML = icons.pause;
$('race-pause').innerHTML = icons.pause;
$('intro-pause').addEventListener('click', () => openPause());
$('game-pause').addEventListener('click', () => openPause());
$('race-pause').addEventListener('click', () => openPause());

const demoEl = /** @type {HTMLDialogElement} */ ($('demo'));

function showModal(d) {
  if (typeof d.showModal === 'function') d.showModal();
  else d.setAttribute('open', '');
}
function closeDialogs() {
  for (const d of [settingsEl, pauseEl, picker, demoEl]) {
    if (d.open) {
      d.returnValue = 'reset';
      d.close();
    }
  }
  if (paused) endPause();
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
  const order = [...SCENE_IDS, ...QUEST_SCENE_IDS];
  if (!a.seen.includes(id)) a.seen = order.filter((s) => s === id || a.seen.includes(s));
  if (id === 'opening') a.openingSeen = true;
  if (id === 'ending') a.finished = true;
  save();
  ui.locked = wasLocked;
}

// ---------------------------------------------------------------- map

const mapIdle = () => !ui.locked && !worldMap.busy && performance.now() >= ui.quietUntil;

const worldMap = createWorldMap($('world-map'), {
  async onPlay(stopId) {
    if (!mapIdle()) return;
    const s = getStop(stopId);
    if (!s) return;
    const a = adv();
    ui.locked = true;
    try {
      hideHello();
      // The player icon walks there first.
      if (a.icon !== stopId) {
        const from = a.icon;
        a.icon = stopId;
        save();
        await worldMap.moveIcon(from, stopId);
      }
      // A quest's opening plays the first time its first stop is picked.
      const opening = s.kind === 'quest' ? `quest${s.quest}opening` : null;
      if (opening && s.stop === 1 && !a.seen.includes(opening)) {
        await playScene(opening);
      }
    } finally {
      ui.locked = false;
    }
    if (currentScreen === 'map') showIntro(s);
  },
  async onRewatch(id) {
    if (!mapIdle()) return;
    await playScene(id);
    if (currentScreen === 'map') {
      playMusic(theme, 'map');
      worldMap.show(theme, adv(), story);
    }
  },
  reduced: () => reducedMotion,
});

let mapRun = null;

async function showMap() {
  stopRound();
  closeDialogs();
  show('map');
  setMood(document.querySelector('.mascot-map'), 'idle');
  worldMap.show(theme, adv(), story);
  playMusic(theme, 'map');
  mapRun ??= storySteps().finally(() => (mapRun = null));
  await mapRun;
}

/**
 * Whatever the story still owes the player, in order: the opening, the
 * cutscenes for stops passed for the first time (chapters and quest
 * endings), then the map: travel, branches drawing out, quest props.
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
    // Quest endings, after a quest's last stop is passed for the first time.
    const questsDone = [];
    for (const q of QUESTS) {
      const id = `quest${q.num}ending`;
      if (a.branches[q.num - 1].shown && questDone(a, q) && !a.seen.includes(id)) {
        await playScene(id);
        questsDone.push(q.num - 1);
      }
    }
    if (currentScreen !== 'map') return;
    playMusic(theme, 'map');
    a = adv();
    worldMap.show(theme, a, story);

    // Travel along the main path, with branches drawing out as their stops are passed.
    const target = Math.min(firstUnpassed(a), LAST);
    let moved = false;
    while (a.at < target && currentScreen === 'map') {
      const from = a.at;
      a.at = from + 1;
      a.icon = LEVELS[a.at].id;
      save();
      await worldMap.travel(LEVELS[from].id, LEVELS[a.at].id);
      moved = true;
      await revealBranches(a);
    }
    if (endingNow) {
      await worldMap.popFinalProp();
      celebrateFinish();
    }
    if (await revealBranches(a)) moved = true;

    // Travel along a branch after a quest stop's first pass.
    for (const q of QUESTS) {
      const b = a.branches[q.num - 1];
      const stops = stopsOf(q.num);
      while (b.shown && b.at < questFrontier(a, q) && currentScreen === 'map') {
        const from = stops[b.at].id;
        b.at += 1;
        a.icon = stops[b.at].id;
        save();
        await worldMap.travel(from, a.icon);
        moved = true;
      }
    }

    // After a quest's ending: its prop pops in, and the icon goes back to the main path.
    for (const qi of questsDone) {
      if (currentScreen !== 'map') break;
      await worldMap.popQuestProp(qi);
      const from = a.icon;
      a.icon = LEVELS[a.at].id;
      save();
      if (from !== a.icon) await worldMap.moveIcon(from, a.icon);
      moved = true;
    }
    if (moved) ui.quietUntil = performance.now() + 400;
    worldMap.focusCurrent();
  } finally {
    ui.locked = false;
  }
}

/** Draws out any branch whose stop has now been reached. Returns whether one did. */
async function revealBranches(a) {
  let any = false;
  for (const q of QUESTS) {
    const b = a.branches[q.num - 1];
    if (b.shown || !branchReady(a, q) || currentScreen !== 'map') continue;
    b.shown = true;
    save();
    await worldMap.revealBranch(q.num - 1);
    any = true;
  }
  return any;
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
  setTimeout(() => setMood(m, 'idle'), 1000);
  sfx.hello();
  burst(m, { count: 14 });
  helloTimer = setTimeout(hideHello, 6000);
}
function hideHello() {
  clearTimeout(helloTimer);
  helloEl.hidden = true;
}

$('settings-btn').innerHTML = icons.gear;
$('home-btn').innerHTML = icons.home;
$('settings-btn').addEventListener('click', () => {
  if (!mapIdle()) return;
  hideHello();
  openSettings('map');
});
$('home-btn').addEventListener('click', () => {
  if (!mapIdle()) return;
  showTitle(); // progress is already saved
});

// ---------------------------------------------------------------- intro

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
intro.replayBtn.innerHTML = `${icons.replay}<span>Show me again</span>`;
intro.start.innerHTML = `<span>Start</span>${icons.play}`;

/** The tag at the top of the intro and round: icon, number or quest, name, chip and time. */
function levelTag(el, round) {
  const info = stopInfo(round);
  if (round.kind === 'quest') {
    el.innerHTML = `<span class="lt-icon">${info.icon}</span><span class="lt-bonus">${icons.bolt}</span><span class="lt-name">${info.name}</span><span class="lt-num">${round.stop}/3</span><span class="lt-chip">${round.chip}</span><span class="lt-time">${icons.clock}${round.seconds}s</span>`;
    el.setAttribute(
      'aria-label',
      `Bonus quest, ${info.name}, stop ${round.stop}. ${round.name}. ${round.seconds} seconds per ${isRacing(theme) ? 'row' : 'card'}.`,
    );
  } else {
    el.innerHTML = `<span class="lt-icon">${info.icon}</span><span class="lt-num">${round.num}</span><span class="lt-name">${info.name}</span>`;
    el.setAttribute('aria-label', `Level ${round.num}, ${info.name}`);
  }
}

/**
 * The round a stop plays, on the adventure's operation: quest 4 draws a level
 * set each play, never the same twice in a row.
 */
function roundFor(s) {
  const round = getRound(theme.op, s.id);
  if (round.set) return round;
  const a = adv();
  const drawn = drawRandomLevel(theme.op, a.lastSet);
  a.lastSet = drawn.set;
  save();
  return questRound(round, drawn);
}

function showIntro(s) {
  stopRound();
  const round = roundFor(s);
  const a = adv();
  a.icon = round.id;
  show('intro');
  // A race loop starts quietly in the intro and rises on "Go!".
  playMusic(theme, trackOf(round), { level: isRacing(theme) ? RACE_INTRO_LEVEL : 1 });
  levelTag(intro.level, round);
  intro.title.textContent = `${stopInfo(round).title}: ${round.name}`;
  setMood(intro.mascot, 'happy');

  const trick = introTrick(round, STRATEGY_TEXT);
  intro.trickName.textContent = trick.name;
  const line = stopLines(round).intro.replace('{set}', round.name);
  type([
    { el: intro.story, text: line },
    { el: intro.trick, text: trick.line },
  ]);
  if (round.drawn) intro.trickName.insertAdjacentHTML('beforeend', ` <span class="lt-chip">${round.chip}</span>`);

  const firstPlay = !(a.levels[round.id]?.plays > 0);
  const state = { round, firstPlay, demoDone: false, queued: false, demo: null, runDemo: null };
  intro.state = state;
  intro.start.classList.remove('waiting');
  intro.start.querySelector('span').textContent = 'Start';
  const runDemo = () => {
    intro.replayBtn.hidden = true;
    state.demoDone = false;
    state.demo?.cancel();
    state.demo = playIntroVisual(intro.visual, introDemo(round), { theme, text: STRATEGY_TEXT });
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
  startRound(state.round);
}

intro.start.addEventListener('click', () => {
  const state = intro.state;
  if (!state || paused) return;
  // On a stop's first play the demo plays through once; on replays Start skips it.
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
    // Story levels have no limit: it only measures time, nothing to draw.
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

// A hidden tab pauses the round.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && canPause() && !paused) openPause();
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
  if (game.race) {
    raceUI.stop();
    engine.stop(0.3);
  }
  intro.state?.demo?.cancel();
  intro.state = null;
  els.countdown.hidden = true;
  game.phase = 'idle';
  runCounter++;
}

async function startRound(round) {
  if (isRacing(theme)) return startRace(round);
  stopRound();
  const runId = runCounter;
  game = {
    round,
    deck: buildDeck(round, cur.weights),
    index: 0,
    results: [],
    streak: 0,
    input: '',
    phase: 'countdown',
    // Story levels are never timed; bonus stops always are.
    timed: round.seconds != null,
  };

  show('game');
  playMusic(theme, trackOf(round));
  levelTag(els.level, round);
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

/**
 * "Ready… Set… Go!" with the adventure's go word. After a race is paused it
 * is a short "Ready… Go!". onGo runs as the last word shows.
 */
async function countdown(runId, { words = ['Ready…', 'Set…', theme.goWord], onGo = null } = {}) {
  els.countdown.hidden = false;
  for (let i = 0; i < words.length; i++) {
    if (runId !== runCounter) return;
    const last = i === words.length - 1;
    els.countdownWord.textContent = words[i];
    els.countdown.dataset.step = String(last ? 2 : i);
    replay(els.countdownWord, 'pop');
    sfx.countdown(last ? 2 : i);
    if (last) onGo?.();
    await wait(last ? 700 : 800);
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
  els.live.textContent = factSpeech(fact);

  // Story levels: no limit, but answer time is still measured.
  const limit = game.timed ? game.round.seconds * 1000 : Infinity;
  timer.start(limit, () => resolveCard('timeout', limit));
  if (paused || confirmEl.open) timer.pause();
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
  game.results.push({ fact, outcome, ms, given: game.input });

  // Extra practice weighting (the save's, shared by all its adventures).
  // Slow: over 5 seconds on story levels, the last third of the card's time on bonus stops.
  const w = updateWeight(cur.weights[fact.key], outcome, ms, slowAfterMs(game.round.seconds));
  if (w === DEFAULT_WEIGHT) delete cur.weights[fact.key];
  else cur.weights[fact.key] = w;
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
  const plan = hintPlan(fact, hintStrategy(fact, game.round));
  const template = STRATEGY_TEXT[plan.strategy][plan.variant];
  const text = fillTemplate(template, plan);
  els.hint.hidden = false;
  els.pad.classList.add('covered');
  replay(els.hint, 'show');
  setMood(els.hintMascot, 'thinking');
  els.live.textContent = `${outcome === 'timeout' ? "Time's up." : 'Not quite.'} ${factSpeech(fact)} is ${fact.answer}. ${text}`;
  const typer = type([{ el: els.hintText, text }], { cps: CPS.hint });
  const visual = playHintVisual(els.hintVisual, plan, { theme });
  if (paused) visual.pause();
  const auto = later(() => closeHint(true), HINT_AUTO_MS);
  hint = { typer, visual, auto };
  els.hintOk.focus({ preventScroll: true });
}

/** Closes the hint; with advance, the round moves on to the next card. */
function closeHint(advanceRound = false) {
  if (!hint) return;
  cancelLater(hint.auto);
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
  b.innerHTML = `<span>${icons.flame}${STREAK_MILESTONES[n]}</span>`;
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
    p.className = `particle p-${k}`;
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

// ---------------------------------------------------------------- races

const raceEls = {
  level: $('race-level'),
  live: $('race-live'),
  streak: $('race-streak'),
  streakCount: $('race-streak-count'),
  left: $('steer-left'),
  right: $('steer-right'),
  turbo: $('race-turbo'),
};
raceEls.left.innerHTML = icons.steerLeft;
raceEls.right.innerHTML = icons.steerRight;
raceEls.turbo.innerHTML = icons.turbo;

const raceUI = createRace(
  { road: $('race-road'), hud: $('race-hud') },
  {
    onLane: (_lane, dir) => sfx.lane(dir),
    onEdge: () => sfx.edge(),
    speak: (text) => {
      raceEls.live.textContent = text;
    },
    onRowEnd: (result, _index, misses) => raceRowDone(result, misses),
    onPass: () => sfx.passBy(),
    onFinishLine: () => sfx.finish(),
    onFinish: () => finishRace(),
    onTurbo: (on) => {
      engine.turbo(on);
      raceEls.turbo.classList.toggle('on', on);
      if (on) sfx.turbo();
    },
  },
);

/** A race: the rows (built like a round's cards), the rivals, the engine and the countdown. */
async function startRace(round) {
  stopRound();
  const runId = runCounter;
  const rows = buildRows(buildDeck(round, cur.weights));
  game = { race: true, round, rows, results: [], streak: 0, phase: 'countdown', timed: false, standings: [] };
  const rivals = (story.rivals ?? []).map((r) => ({ name: r.name, art: theme.race.vehicles[r.vehicle], pass: r.pass, cheer: r.cheer }));

  show('race');
  playMusic(theme, trackOf(round), { level: RACE_INTRO_LEVEL });
  levelTag(raceEls.level, round);
  updateRaceStreak();
  raceUI.bubble.classList.remove('show');
  raceUI.setup({ theme, rows, rivals, rowMs: rowSeconds(round) * 1000, reducedMotion });
  engine.start(theme.race.engine);

  // The race loop rises to its full level on "Go!".
  await countdown(runId, { onGo: () => setMusicLevel(1, 0.5) });
  if (runId !== runCounter) return;
  game.phase = 'racing';
  raceUI.start();
}

/** After the pause menu: a short "Ready… Go!" before the road moves again. */
async function resumeRace() {
  engine.hold(false);
  if (game.phase === 'resuming') return; // its "Ready… Go!" is still playing
  if (game.phase !== 'racing') {
    raceUI.resume(); // the starting countdown carries on by itself
    return;
  }
  game.phase = 'resuming';
  const runId = runCounter;
  await countdown(runId, { words: ['Ready…', 'Go!'] });
  if (runId !== runCounter || game.phase !== 'resuming') return;
  game.phase = 'racing';
  raceUI.resume();
}

function steerRace(dir) {
  if (paused || game.phase !== 'racing') return;
  raceUI.steer(dir);
  replay(dir < 0 ? raceEls.left : raceEls.right, 'pressed');
}

/** The keys that hold turbo down. */
const TURBO_KEYS = ['ArrowUp', 'w', 'W', ' '];

/** Turbo: the row rushes down while it is held (src: 'key', 'enter' or 'button'). */
function turboRace(src) {
  if (paused || game.phase !== 'racing') return;
  if (raceUI.turbo(true, src)) replay(raceEls.turbo, 'pressed');
}
/** Letting go always counts, even while paused, so turbo is never left stuck on. */
const turboRelease = (src) => raceUI.turbo(false, src);

raceEls.left.addEventListener('click', () => steerRace(-1));
raceEls.right.addEventListener('click', () => steerRace(1));
// Held on the pointer: captured, so letting go anywhere ends it.
raceEls.turbo.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  raceEls.turbo.setPointerCapture?.(e.pointerId);
  turboRace('button');
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  raceEls.turbo.addEventListener(type, () => turboRelease('button'));
}
// Enter on the focused button holds it too (Space is one of the turbo keys).
raceEls.turbo.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  if (!e.repeat) turboRace('enter');
});
raceEls.turbo.addEventListener('keyup', (e) => {
  if (e.key === 'Enter') turboRelease('enter');
});
raceEls.turbo.addEventListener('blur', () => turboRelease('enter'));

/** A row reached the vehicle: weights, sounds, the guide's phrase and streaks. */
function raceRowDone(result, misses) {
  game.results.push(result);
  const fact = result.fact;
  // Races don't measure answer time: a miss raises the weight, a correct answer lowers it.
  const w = raceWeight(cur.weights[fact.key], result.outcome);
  if (w === DEFAULT_WEIGHT) delete cur.weights[fact.key];
  else cur.weights[fact.key] = w;
  save();

  if (result.outcome === 'correct') {
    game.streak += 1;
    sfx.correct();
    sfx.boost(0);
    engine.boost();
    burst(raceUI.marker(result.lane), { count: 16 });
    raceSay(nextPhrase('correct'));
    const level = { 3: 1, 5: 2, 10: 3 }[game.streak];
    if (level) {
      raceUI.streak(level);
      later(() => sfx.streak(game.streak), 180);
      burst(raceUI.vehicle, { count: 10 + level * 8, kind: 'sparkle', spread: 120 + level * 40 });
    }
  } else {
    game.streak = 0;
    sfx.incorrect();
    sfx.bump();
    engine.speed(speedFor(misses));
    raceEls.live.textContent = `Not quite. ${factSpeech(fact)} is ${fact.answer}. ${raceUI.placeSpeech()}.`;
  }
  updateRaceStreak();
}

function raceSay(text) {
  const b = raceUI.bubble;
  replay(b, 'show');
  type([{ el: b, text }], { cps: CPS.phrase });
}

function updateRaceStreak() {
  const n = game.streak ?? 0;
  raceEls.streak.hidden = n < 3;
  raceEls.streakCount.textContent = String(n);
  if (n >= 3) replay(raceEls.streak, 'pop');
}

/** Past the finish line: the podium and results. */
function finishRace() {
  if (game.phase === 'done' || !game.race) return;
  game.phase = 'done';
  engine.stop(1.2);
  const round = game.round;
  const summary = summarizeRace(game.results);
  game.standings = raceUI.standings();
  const info = applyResult(adv(), round, summary);
  save();
  renderResults(round, summary, info);
  show('results');
  type([{ el: res.line, text: stopLines(round)[summary.trophy ?? 'retry'] }]);

  setMood(res.mascot, summary.passed ? 'cheer' : 'happy');
  playSting(theme, summary.trophy ?? 'fourth');
  later(() => sfx.trophy(summary.trophy), 450);
  if (summary.passed && !reducedMotion) {
    later(() => burst(res.podium.querySelector('.pod-trophy'), { count: 14 + (4 - summary.place) * 10, kind: 'sparkle', spread: 220 }), 900);
    if (summary.trophy === 'gold') parade(10);
  }
  let focus = res.again;
  if (info.firstPass) focus = res.story;
  else if (summary.passed) focus = res.next.hidden ? res.map : res.next;
  focus.focus({ preventScroll: true });
}

// ---------------------------------------------------------------- results

const res = {
  mascot: $('results-mascot'),
  level: $('res-level'),
  title: $('res-title'),
  line: $('res-line'),
  stars: $('res-stars'),
  podium: $('res-podium'),
  pb: $('res-pb'),
  correct: $('res-correct'),
  timeout: $('res-timeout'),
  wrong: $('res-wrong'),
  status: $('res-status'),
  speed: $('res-speed'),
  best: $('res-best'),
  missedWrap: $('res-missed-wrap'),
  missed: $('res-missed'),
  hint: $('res-hint'),
  hintVisual: $('res-hint-visual'),
  hintText: $('res-hint-text'),
  hintMascot: $('res-hint-mascot'),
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
res.map.innerHTML = `${icons.map}<span>Map</span>`;

function finishRound() {
  game.phase = 'done';
  const round = game.round;
  const summary = summarize(game.results);
  const info = applyResult(adv(), round, summary);
  save();
  renderResults(round, summary, info);
  show('results');
  type([{ el: res.line, text: stopLines(round)[summary.passed ? 'pass' : 'retry'] }]);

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

function renderResults(round, summary, info) {
  const race = summary.race === true;
  const titles = ['Good try!', 'You passed!', 'Amazing!', 'Perfect!'];
  const raceTitles = ['1st place!', '2nd place!', '3rd place!', 'Good race!'];
  const here = stopInfo(round);
  closeResHint();
  res.level.innerHTML = round.kind === 'quest' ? `${here.icon} Bonus · ${here.name} · Stop ${round.stop}` : `${here.icon} Level ${round.num} · ${here.name}`;
  res.title.textContent = race ? raceTitles[summary.place - 1] : titles[summary.stars];
  showText(res.line, '');

  // A race shows its podium, place and trophy in place of stars.
  res.podium.hidden = !race;
  res.stars.classList.toggle('race-trophy', race);
  res.stars.setAttribute('role', 'img');
  if (race) {
    res.podium.innerHTML = podiumHTML(theme, game.standings, trophyHTML(summary.trophy), summary.trophy);
    const name = summary.trophy ? `${TROPHY_NAMES[summary.trophy]} trophy` : 'No trophy this time';
    res.stars.innerHTML = `${trophyHTML(summary.trophy)}<span class="res-trophy-name">${name}</span>`;
    res.stars.setAttribute('aria-label', `${PLACE_NAMES[summary.place - 1]} place. ${name}. ${summary.passed ? 'Passed.' : 'Not passed yet.'}`);
  } else {
    res.podium.innerHTML = '';
    res.stars.innerHTML = starsHTML(summary.stars);
    res.stars.setAttribute('aria-label', `${summary.stars} of 3 stars`);
    [.../** @type {HTMLCollectionOf<HTMLElement>} */ (res.stars.children)].forEach((s, i) => (s.style.animationDelay = `${200 + i * 250}ms`));
  }

  res.correct.textContent = summary.correct;
  res.timeout.textContent = summary.timedOut;
  // Timed out only counts on bonus stops: story levels have no timer.
  /** @type {HTMLElement} */ (res.timeout.closest('.count')).hidden = !game.timed;
  res.wrong.textContent = summary.incorrect;
  /** @type {HTMLElement} */ (res.wrong.nextElementSibling).textContent = race ? 'Missed' : 'Incorrect';

  res.pb.hidden = !info.newBest;
  res.pb.innerHTML = `${icons.trophy}<span>New personal best!</span>`;

  const lines = [];
  if (info.unlocked) {
    const u = stopInfo(info.unlocked);
    lines.push(`${icons.unlock}<span>${u.icon} ${info.unlocked.kind === 'quest' ? `Stop ${info.unlocked.stop}` : u.name} unlocked!</span>`);
  } else if (summary.passed && !info.next) {
    lines.push(round.kind === 'quest' ? `${icons.trophy}<span>You finished ${here.name}!</span>` : `${icons.flag}<span>You reached ${here.name}!</span>`);
  } else if (!summary.passed && race) {
    lines.push(`${icons.flag}<span>Finish in the top 3 to win a trophy. ${theme.keepGoing}</span>`);
  } else if (!summary.passed) {
    lines.push(`${icons.flag}<span>Get ${PASS_CORRECT} ${icons.check} to pass. ${theme.keepGoing}</span>`);
  }
  if (info.quest) {
    const q = questHead(info.quest.num);
    lines.push(`${icons.bolt}<span>Bonus quest: ${stopIcon(theme.id, q.icon)} ${q.name}!</span>`);
  }
  res.status.innerHTML = lines.map((l) => `<span class="status-line">${l}</span>`).join('');
  res.status.hidden = !lines.length;
  res.status.classList.toggle('passed', summary.passed);

  if (summary.avgMs != null) {
    res.speed.innerHTML = `${icons.bolt}<span><b>${fmtSeconds(summary.avgMs)}</b> seconds per card</span>`;
    res.speed.hidden = false;
  } else {
    res.speed.hidden = true;
  }

  const best = info.best;
  if (race) {
    res.best.innerHTML = `${trophyHTML(info.trophy)}<span>Best: ${TROPHY_NAMES[info.trophy] ?? ''} trophy</span>`;
    res.best.hidden = !info.trophy || info.newBest;
  } else if (best && !info.newBest) {
    res.best.innerHTML = `${icons.trophy}<span>Best: ${best.correct} ${icons.check}${best.avgMs != null ? ` · ${fmtSeconds(best.avgMs)}s` : ''}</span>`;
    res.best.hidden = false;
  } else {
    res.best.hidden = true;
  }

  res.missed.innerHTML = summary.missed
    .map(
      (r) => `<li class="missed-item ${r.outcome}">
        <span class="mi-icon">${r.outcome === 'timeout' ? icons.clock : icons.cross}</span>
        <span class="mi-fact">${factText(r.fact)} = <b>${r.fact.answer}</b></span>
        ${race ? `<button type="button" class="mi-show" data-i="${summary.missed.indexOf(r)}" aria-label="Show me ${factSpeech(r.fact)}">${icons.play}<span>Show me</span></button>` : ''}
      </li>`,
    )
    .join('');
  game.missed = summary.missed;
  res.missedWrap.hidden = summary.missed.length === 0;

  // Continue the story: only after a stop is passed for the first time.
  res.story.hidden = !info.firstPass;
  res.again.classList.toggle('primary', !summary.passed);
  const actions = res.again.parentElement;
  if (!summary.passed) actions.prepend(res.again);
  else actions.insertBefore(res.again, res.next);

  // Next Level / Next Stop: once it's unlocked and the story has caught up.
  const a = adv();
  let next = null;
  if (round.kind === 'quest') {
    const n = nextQuestStop(round.id);
    if (n && a.unlocked.includes(n.id) && a.branches[round.quest - 1].at >= n.index) next = n;
  } else {
    const n = nextLevel(round.id);
    if (n && a.unlocked.includes(n.id) && a.seen.includes(sceneAfter(round))) next = n;
  }
  res.next.innerHTML = `<span>${round.kind === 'quest' ? 'Next Stop' : 'Next Level'}</span>${icons.arrow}`;
  res.next.hidden = !next;
  res.next.onclick = next ? () => showIntro(next) : null;
  // Play again: quest 4 draws a new level set.
  res.again.onclick = () => showIntro(round);
}

res.story.addEventListener('click', () => showMap());
res.map.addEventListener('click', () => showMap());

// Show me: a race's miss hints play on the results screen.
/** @type {{ typer: any, visual: any } | null} */
let resHint = null;
res.missed.addEventListener('click', (e) => {
  const btn = /** @type {HTMLElement | null} */ (/** @type {Element} */ (e.target).closest('.mi-show'));
  const r = btn && game.missed?.[Number(btn.dataset.i)];
  if (r) showResHint(r.fact);
});

function showResHint(fact) {
  closeResHint();
  const plan = hintPlan(fact, hintStrategy(fact, game.round));
  const text = fillTemplate(STRATEGY_TEXT[plan.strategy][plan.variant], plan);
  res.hint.hidden = false;
  setMood(res.hintMascot, 'thinking');
  const typer = type([{ el: res.hintText, text }], { cps: CPS.hint });
  const visual = playHintVisual(res.hintVisual, plan, { theme });
  resHint = { typer, visual };
  res.hint.scrollIntoView?.({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
}

function closeResHint() {
  if (!resHint) return;
  resHint.typer.finish();
  resHint.visual.cancel();
  resHint = null;
  res.hint.hidden = true;
  res.hintVisual.innerHTML = '';
}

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

const anyDialogOpen = () => [confirmEl, picker, settingsEl, pauseEl, demoEl].some((d) => d.open);

document.addEventListener('keydown', (e) => {
  if (anyDialogOpen() || paused || e.ctrlKey || e.metaKey || e.altKey) return;
  if (document.body.classList.contains('in-cutscene')) return;
  if ((currentScreen === 'intro' || currentScreen === 'game' || currentScreen === 'race') && e.key === 'Escape') {
    e.preventDefault();
    if (canPause()) openPause();
    else if (currentScreen === 'game' || currentScreen === 'race') showMap();
    return;
  }
  if (currentScreen === 'race') {
    const dir = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 }[e.key];
    if (dir) {
      e.preventDefault();
      steerRace(dir);
    } else if (TURBO_KEYS.includes(e.key)) {
      e.preventDefault();
      if (!e.repeat) turboRace('key');
    }
    return;
  }
  if (currentScreen === 'load' || currentScreen === 'new') {
    if (e.key === 'Escape') {
      e.preventDefault();
      (currentScreen === 'load' ? $('load-back') : $('new-back')).click();
    }
    return;
  }
  if (currentScreen !== 'game') return;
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

document.addEventListener('keyup', (e) => {
  if (TURBO_KEYS.includes(e.key)) turboRelease('key');
});
// A key let go in another window never sends its keyup here.
window.addEventListener('blur', () => {
  turboRelease('key');
  turboRelease('enter');
});

// Browsers need a user gesture before audio (and music) can play.
const unlock = () => unlockAudio();
document.addEventListener('pointerdown', unlock, { capture: true });
document.addEventListener('keydown', unlock, { capture: true });

// ---------------------------------------------------------------- adventures

const adventureBtn = $('adventure-btn');
const picker = /** @type {HTMLDialogElement} */ ($('picker'));
const pickerGrid = $('picker-grid');
// Tab and the arrow keys move through both groups of tiles in order.
arrowNav(pickerGrid, '.adv-pick, .tile-rewatch');
const pickerBack = $('picker-back');
const pickerClose = $('picker-close');
const themeMeta = document.querySelector('meta[name="theme-color"]');
let pickerMode = 'map'; // 'map' or 'new' (New Game step 3)

function buildScene() {
  sceneEl.innerHTML = '';
  sceneEl.style.filter = '';
  theme.scene(sceneEl, { reducedMotion });
}

function applyTheme(next) {
  theme = next;
  story = STORIES[theme.id];
  document.body.dataset.theme = theme.id;
  document.body.dataset.kind = theme.kind ?? 'story';
  document.title = `${story.title} · Math Facts Adventures`;
  themeMeta?.setAttribute('content', theme.themeColor);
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

/**
 * The adventure picker: from the map's guide button (switches adventure in
 * the loaded save) or as New Game step 3 (no adventure marked; Back returns
 * to the name step).
 */
function openPicker(mode = 'map') {
  if (mode === 'map' && (ui.locked || worldMap.busy)) return;
  pickerMode = mode;
  hideHello();
  const isNew = mode === 'new';
  pickerBack.hidden = !isNew;
  pickerClose.hidden = isNew;
  pickerBack.innerHTML = icons.back;
  if (isNew) {
    const p = getPreset(newGame.preset);
    $('picker-title').innerHTML = `<span class="picker-avatar" aria-hidden="true">${avatarSVG(p.id)}</span>${p.name}, pick an adventure!`;
  } else {
    $('picker-title').textContent = 'Pick an adventure!';
  }
  const total = LEVELS.length + QUEST_STOPS.length;
  const tile = (t) => {
    const a = isNew ? defaultAdventure() : cur.adventures[t.id];
    const s = STORIES[t.id];
    const passed = LEVELS.filter((l) => isPassed(a, l)).length;
    const bonus = bonusPassed(a);
    const current = !isNew && t.id === theme.id;
    const racing = isRacing(t);
    const gold = racing ? goldCount(a) : 0;
    // The finished badge: a trophy for a story adventure, a checkered flag
    // for a racing one (so it isn't mixed up with race trophies).
    const badge = racing ? icons.checkeredFlag : icons.trophy;
    return `<div class="adv-tile${racing ? ' adv-racing' : ''}" data-theme="${t.id}">
      <button type="submit" class="adv-pick" value="${t.id}" aria-pressed="${current}"
        aria-label="${t.name}: ${s.title}. ${operation(t.op).name}. ${passed} of ${LEVELS.length} stops. Bonus: ${bonus} of ${QUEST_STOPS.length}.${racing ? ` Gold trophies: ${gold} of ${total}.` : ''}${a.finished ? ' Finished!' : ''}${current ? ' Playing now.' : ''}">
        <span class="tile-mascot mascot idle" aria-hidden="true">${t.mascot()}</span>
        ${racing ? `<span class="tile-vehicle" aria-hidden="true"><svg viewBox="0 0 100 100">${t.race.vehicle}</svg></span>` : ''}
        <span class="tile-op" aria-hidden="true">${t.op === 'sub' ? icons.minus : icons.plus}</span>
        <span class="tile-name" aria-hidden="true">${t.name}</span>
        <span class="tile-title" aria-hidden="true">${s.title}</span>
        <span class="tile-path" aria-hidden="true">${progressPath(a)}</span>
        <span class="tile-bonus" aria-hidden="true">${icons.bolt}Bonus: ${bonus} of ${QUEST_STOPS.length}</span>
        ${racing ? `<span class="tile-gold" aria-hidden="true">${trophyHTML('gold')}Gold: ${gold} of ${total}</span>` : ''}
        <span class="tile-check" aria-hidden="true">${icons.check}</span>
        ${a.finished ? `<span class="tile-trophy${racing ? ' tile-flag' : ''}" aria-hidden="true">${badge}</span>` : ''}
      </button>
      ${a.finished ? `<button type="submit" class="tile-rewatch" value="ending:${t.id}" aria-label="Watch the ${t.name} ending again">${icons.play}<span>Ending</span></button>` : ''}
    </div>`;
  };
  // Two groups, each with a heading: the flash-card adventures, then the races.
  /** @type {[string, string, any[]][]} */
  const groups = [
    ['Story adventures', icons.flashCard, STORY_THEMES],
    ['Racing adventures', icons.checkeredFlag, RACING_THEMES],
  ];
  pickerGrid.innerHTML = groups.map(([title, ic, list]) => `<h3 class="picker-group">${ic}<span>${title}</span></h3>${list.map(tile).join('')}`).join('');
  picker.returnValue = '';
  showModal(picker);
  const focus = /** @type {HTMLElement | null} */ (pickerGrid.querySelector(isNew ? '.adv-pick' : '[aria-pressed="true"]'));
  focus?.focus();
}

picker.addEventListener('cancel', (e) => {
  // In New Game, Escape is Back.
  if (pickerMode === 'new') {
    e.preventDefault();
    picker.close('back');
  }
});

picker.addEventListener('close', async () => {
  const value = picker.returnValue;
  if (value === 'reset') return;
  if (pickerMode === 'new') {
    const chosen = THEMES.find((t) => t.id === value);
    if (chosen) createSave(chosen.id);
    else showNewGame('name');
    return;
  }
  const [what, id] = value.startsWith('ending:') ? ['ending', value.slice(7)] : ['pick', value];
  const chosen = THEMES.find((t) => t.id === id);
  if (!chosen) {
    adventureBtn.focus();
    return;
  }
  const switched = chosen !== theme;
  cur.adventure = chosen.id;
  save();
  if (switched) applyTheme(chosen);
  if (what === 'ending') {
    await showMapQuiet();
    await playScene('ending');
    playMusic(theme, 'map');
    worldMap.show(theme, adv(), story);
    return;
  }
  const started = adv().openingSeen;
  await showMap();
  if (started) sayHello();
  adventureBtn.focus({ preventScroll: true });
});

/** Shows the map without running pending story steps. */
async function showMapQuiet() {
  stopRound();
  show('map');
  worldMap.show(theme, adv(), story);
}

adventureBtn.insertAdjacentHTML('beforeend', `<span class="adventure-badge" aria-hidden="true">${icons.compass}</span>`);
adventureBtn.addEventListener('click', () => openPicker('map'));
pickerClose.innerHTML = icons.cross;
$('cs-skip').innerHTML = `<span>Skip</span>${icons.skip}`;

// ---------------------------------------------------------------- demo mode

// Hidden from players: seven quick taps on the title, or ?demo in the address.
const SECRET_TAPS = 7;
const SECRET_GAP_MS = 700;
let secretTaps = 0;
let secretAt = 0;
$('title-heading').addEventListener('click', async () => {
  if (isDemo) return;
  const now = performance.now();
  secretTaps = now - secretAt < SECRET_GAP_MS ? secretTaps + 1 : 1;
  secretAt = now;
  if (secretTaps < SECRET_TAPS) return;
  secretTaps = 0;
  const ok = await confirmDialog('Turn on demo mode? Everything is unlocked in a pretend save. Your real saves are not changed.', 'Turn on', 'Cancel');
  // A reload starts clean, so demo and real progress never mix in memory.
  if (ok && startDemo()) window.location.reload();
});

const demoBadge = $('demo-badge');
demoBadge.hidden = !isDemo;
/** Whether opening the panel stopped a round, which closing it starts again. */
let demoHeld = false;

function openDemo() {
  demoHeld = holdRound();
  const playing = demoHeld && (currentScreen === 'game' || currentScreen === 'race');
  const onMap = currentScreen === 'map' && !ui.locked && !worldMap.busy;
  const racing = isRacing(theme);

  $('demo-jump').hidden = !onMap;
  $('demo-jump-title').textContent = `Jump to a level in ${theme.name}`;
  $('demo-finish').hidden = !playing;
  $('demo-finish-title').textContent = racing ? 'Finish this race now' : 'Finish this round now';
  if (playing) {
    $('demo-results').innerHTML = DEMO_MISSES[racing ? 'racing' : 'story']
      .map((misses, i) => {
        const trophy = trophyFor(misses);
        const stars = 3 - i;
        const name = racing ? (trophy ? TROPHY_NAMES[trophy] : 'No trophy') : stars ? `${stars} star${stars > 1 ? 's' : ''}` : 'Not passed';
        return `<button class="big-btn" value="finish:${misses}">${racing ? trophyHTML(trophy) : ''}<span>${name}</span></button>`;
      })
      .join('');
  }
  const tip = $('demo-tip');
  tip.hidden = onMap || playing;
  tip.textContent =
    currentScreen === 'map'
      ? 'Wait for the story to finish, then open this again to jump to a level.'
      : 'On a map you can jump to a level here. In a round you can finish it with any result.';
  demoEl.returnValue = '';
  showModal(demoEl);
}

/** Ends the round or race with a chosen number of misses, scored the normal way. */
function finishNow(misses) {
  endPause();
  stopRound();
  const facts = game.race ? game.rows.map((r) => r.fact) : game.deck;
  game.results = demoResults(facts, misses);
  if (game.race) {
    raceUI.settle(misses);
    finishRace();
  } else finishRound();
}

demoEl.addEventListener('close', () => {
  const [action, value] = demoEl.returnValue.split(':');
  if (action === 'reset') return; // closed by a screen change
  if (action === 'exit') {
    stopDemo();
    window.location.reload();
  } else if (action === 'finish') finishNow(Number(value));
  else if (action === 'jump') {
    cur.adventures[theme.id] = demoAdventure(theme.id, value === 'new' || value === 'complete' ? value : Number(value));
    save();
    showMap();
  } else if (demoHeld) resumeRound();
});

if (isDemo) {
  demoBadge.addEventListener('click', openDemo);
  $('demo-close').innerHTML = icons.cross;
  $('demo-points').innerHTML = ['new', ...LEVELS.map((l) => l.num), 'complete']
    .map((p) => {
      const name = p === 'new' ? 'Not started' : p === 'complete' ? 'Complete' : String(p);
      return `<button class="big-btn" value="jump:${p}"${typeof p === 'number' ? ` aria-label="Level ${p}"` : ''}>${name}</button>`;
    })
    .join('');
}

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
// The game always starts on the title screen.
showTitle();
registerOffline();
