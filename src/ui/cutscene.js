// The cutscene player: panels with the adventure's scene behind, the guide in
// a pose, story props, typed speech bubbles and an action beat between panels.
// Panels advance on their own. The first tap finishes the typing, the next
// tap goes to the next panel, and Skip ends the cutscene.

import { playMusic } from '../audio/music.js';
import { CPS, holdMs } from '../game/pacing.js';
import { backdropFor, beatFor } from '../story/story-kit.js';
import { propSVG } from '../themes/scene.js';
import { typeLines } from './typewriter.js';

const $ = (id) => document.getElementById(id);

// Where props stand on the stage (percent of the stage), in order of arrival.
const SLOTS = [
  { left: 62, top: 30 },
  { left: 80, top: 56 },
  { left: 44, top: 58 },
  { left: 78, top: 18 },
];

export const POSE_CLASSES = ['idle', 'happy', 'oops', 'cheer', 'thinking', 'surprised'];

function setPose(el, pose) {
  el.classList.remove(...POSE_CLASSES);
  void el.offsetWidth;
  el.classList.add(POSE_CLASSES.includes(pose) ? pose : 'idle');
}

function playAnim(el, anim) {
  if (!el || !anim) return;
  for (const c of [...el.classList]) if (c.startsWith('cs-a-')) el.classList.remove(c);
  void el.offsetWidth;
  el.classList.add(`cs-a-${anim}`);
}

/**
 * Plays one cutscene. Resolves when it ends or is skipped.
 * { theme, story (the adventure's compiled story), sceneId, reduced, scene: the #scene element }
 */
export function playCutscene({ theme, story, sceneId, reduced, sceneEl }) {
  const scene = story.scenes[sceneId];
  const root = $('cutscene');
  const stage = root.querySelector('.cs-stage');
  const guide = $('cs-guide');
  const propsEl = $('cs-props');
  const bubblesEl = $('cs-bubbles');
  const dots = $('cs-dots');
  const tint = /** @type {HTMLElement} */ (root.querySelector('.cs-tint'));
  const skipBtn = $('cs-skip');

  guide.innerHTML = theme.mascot();
  dots.innerHTML = scene.panels.map(() => '<li></li>').join('');
  propsEl.innerHTML = '';
  bubblesEl.innerHTML = '';
  root.hidden = false;
  root.setAttribute('aria-label', `${story.title}: story`);
  document.body.classList.add('in-cutscene');
  playMusic(theme, scene.music);

  const current = new Map(); // prop id -> element
  let index = -1;
  let typer = null;
  let timer = null;
  let phase = 'typing'; // typing | holding | beat | ended
  let resolve;
  const done = new Promise((r) => (resolve = r));

  function clearTimer() {
    clearTimeout(timer);
    timer = null;
  }

  function setBackdrop(id) {
    const b = backdropFor(theme, id);
    sceneEl.style.filter = b.filter ?? '';
    tint.style.background = b.tint ?? 'transparent';
  }

  function placeProps(list) {
    const keep = new Set(list.map((p) => p.id));
    for (const [id, el] of current) {
      if (!keep.has(id)) {
        current.delete(id);
        playAnim(el, 'exit');
        setTimeout(() => el.remove(), reduced ? 0 : 600);
      }
    }
    const used = new Set([...current.values()].map((el) => Number(el.dataset.slot)));
    for (const { id, anim } of list) {
      let el = current.get(id);
      if (!el) {
        el = document.createElement('div');
        el.className = 'cs-prop';
        el.dataset.prop = id;
        let slot = 0;
        while (used.has(slot) && slot < SLOTS.length - 1) slot++;
        used.add(slot);
        el.dataset.slot = slot;
        el.style.left = `${SLOTS[slot].left}%`;
        el.style.top = `${SLOTS[slot].top}%`;
        el.innerHTML = propSVG(theme.story.props[id]);
        propsEl.append(el);
        current.set(id, el);
        playAnim(el, anim ?? 'enter');
      } else if (anim) {
        playAnim(el, anim);
      }
    }
  }

  function targetOf(target) {
    if (target === 'guide') return guide;
    if (target === 'scene') return stage;
    return current.get(target);
  }

  function showPanel(i) {
    clearTimer();
    typer?.cancel();
    index = i;
    const panel = scene.panels[i];
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k <= i));
    setBackdrop(panel.backdrop);
    setPose(guide, panel.pose);
    for (const c of [...guide.classList]) if (c.startsWith('cs-a-')) guide.classList.remove(c);
    placeProps(panel.props);
    if (panel.action) {
      const a = theme.story.actions[panel.action];
      playAnim(targetOf(a.target), a.anim);
    }

    bubblesEl.innerHTML = '';
    const items = panel.bubbles.map((b) => {
      const wrap = document.createElement('div');
      wrap.className = `cs-bubble${b.speaker ? ' other' : ''}`;
      const name = b.speaker ?? story.guide;
      wrap.innerHTML = `<span class="cs-name">${name}</span><p class="cs-text"></p>`;
      bubblesEl.append(wrap);
      return { el: wrap.querySelector('.cs-text'), text: b.text };
    });
    phase = 'typing';
    typer = typeLines(items, { cps: CPS.story, pitch: theme.guide.voice, reduced });
    typer.done.then(() => {
      if (index !== i || phase !== 'typing') return;
      phase = 'holding';
      timer = setTimeout(() => runBeat(i), holdMs(panel.bubbles));
    });
  }

  function runBeat(i) {
    const panel = scene.panels[i];
    phase = 'beat';
    const beat = beatFor(theme, panel.beat ?? 'pause');
    playAnim(targetOf(beat.target), beat.anim);
    timer = setTimeout(() => next(), reduced ? Math.min(beat.ms, 600) : beat.ms);
  }

  function next() {
    if (index + 1 >= scene.panels.length) finish();
    else showPanel(index + 1);
  }

  function finish() {
    if (phase === 'ended') return;
    // Set before cancelling the typer: cancel resolves its done promise, and
    // the panel's then() must not schedule the next panel of a closed cutscene.
    phase = 'ended';
    clearTimer();
    typer?.cancel();
    root.removeEventListener('click', onTap);
    document.removeEventListener('keydown', onKey, true);
    skipBtn.removeEventListener('click', onSkip);
    root.hidden = true;
    document.body.classList.remove('in-cutscene');
    sceneEl.style.filter = '';
    propsEl.innerHTML = '';
    bubblesEl.innerHTML = '';
    resolve();
  }

  function tap() {
    if (phase === 'typing' && typer && !typer.finished) typer.finish();
    else next();
  }

  function onTap(e) {
    if (e.target.closest('#cs-skip')) return;
    tap();
  }
  function onKey(e) {
    if (document.querySelector('dialog[open]')) return; // the demo panel can open over a cutscene
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (document.activeElement === skipBtn && e.key === 'Enter') return onSkip();
      tap();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onSkip();
    }
  }
  function onSkip(e) {
    e?.stopPropagation();
    finish();
  }

  root.addEventListener('click', onTap);
  document.addEventListener('keydown', onKey, true);
  skipBtn.addEventListener('click', onSkip);
  root.focus({ preventScroll: true });
  showPanel(0);
  return done;
}
