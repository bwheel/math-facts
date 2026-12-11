// Typewriter text: lines appear one letter at a time, in reading order (one
// element after another). Screen readers get each whole line at once from a
// visually hidden copy. The not-yet-typed letters keep their space, so
// bubbles don't change size while typing.

import { sfx } from '../audio/audio.js';
import { CPS, typingDelays } from '../game/pacing.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Fill an element with a line, fully shown, without typing. */
export function showText(el, text) {
  el.innerHTML = `<span class="tw-sr sr-only">${esc(text)}</span><span class="tw" aria-hidden="true"><span class="tw-on">${esc(text)}</span><span class="tw-off"></span></span>`;
}

/**
 * Types each { el, text } in turn.
 * Options: cps (letters per second), pitch (the guide's tick), reduced
 * (reduced motion: still types, at double speed), ticks (default true).
 * Returns { done: Promise, finish(), cancel(), pause(), resume(), finished }.
 */
export function typeLines(items, { cps = CPS.story, pitch = 600, reduced = false, ticks = true } = {}) {
  const speed = reduced ? cps * 2 : cps;
  const parts = items.map(({ el, text }) => {
    showText(el, text);
    const on = el.querySelector('.tw-on');
    const off = el.querySelector('.tw-off');
    on.textContent = '';
    off.textContent = text;
    return { text, on, off, chars: [...text], delays: typingDelays(text, speed) };
  });

  let p = 0; // which line
  let c = 0; // which letter
  let timer = null;
  let finished = false;
  let paused = false;
  let resolve;
  const done = new Promise((r) => (resolve = r));

  function end() {
    finished = true;
    clearTimeout(timer);
    resolve();
  }

  function step() {
    if (paused) return;
    const part = parts[p];
    if (!part) return end();
    if (c >= part.chars.length) {
      p++;
      c = 0;
      return step();
    }
    timer = setTimeout(() => {
      c++;
      part.on.textContent = part.chars.slice(0, c).join('');
      part.off.textContent = part.chars.slice(c).join('');
      if (ticks && c % 3 === 1 && /\S/.test(part.chars[c - 1])) sfx.tick(pitch);
      step();
    }, part.delays[c]);
  }

  step();

  return {
    done,
    get finished() {
      return finished;
    },
    /** Show everything right away. */
    finish() {
      if (finished) return;
      for (const part of parts) {
        part.on.textContent = part.text;
        part.off.textContent = '';
      }
      end();
    },
    /** Stop where it is (the screen is going away). */
    cancel() {
      if (!finished) end();
    },
    /** Hold on the current letter (the pause menu is open). */
    pause() {
      if (finished || paused) return;
      paused = true;
      clearTimeout(timer);
    },
    resume() {
      if (finished || !paused) return;
      paused = false;
      step();
    },
  };
}
