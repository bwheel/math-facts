// Text timing shared by the typewriter (in the browser) and the story build
// (in Node), so the build's length estimate matches what the player sees.
// No DOM access here.

/** Letters per second for each kind of text. */
export const CPS = {
  story: 30, // cutscenes, level intros, results lines, picker hello
  hint: 40, // miss hints
  phrase: 60, // in-round phrases ("Awesome!")
};

/** Extra pause (ms) after these characters, so the text reads naturally. */
export const PAUSE_MS = { '.': 320, '!': 320, '?': 320, ',': 160 };

export const HOLD_PER_WORD_MS = 750;
export const MIN_HOLD_MS = 5000;
export const DEFAULT_BEAT_MS = 1000;

export const MAX_BUBBLE_WORDS = 20;
export const MAX_BUBBLE_SENTENCES = 3;
export const MAX_PANEL_BUBBLES = 2;
export const CUTSCENE_PANELS = [3, 5];
export const CUTSCENE_MS = [30_000, 90_000];
export const QUEST_CUTSCENE_PANELS = [3, 4];
export const QUEST_CUTSCENE_MS = [30_000, 60_000];

/** The delay (ms) before each character of the text appears. */
export function typingDelays(text, cps) {
  const step = 1000 / cps;
  const delays = [];
  let pause = 0;
  for (const ch of text) {
    delays.push(step + pause);
    pause = PAUSE_MS[ch] ?? 0;
  }
  return delays;
}

/** How long the full text takes to type out. */
export function typingMs(text, cps) {
  return typingDelays(text, cps).reduce((s, d) => s + d, 0);
}

export function wordCount(text) {
  return text.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
}

export function sentenceCount(text) {
  return text.split(/[.!?]+(?:\s|$)/).filter((s) => /[A-Za-z0-9]/.test(s)).length;
}

/** How long a finished panel stays up for reading. */
export function holdMs(bubbles) {
  const words = bubbles.reduce((s, b) => s + wordCount(b.text), 0);
  return Math.max(MIN_HOLD_MS, words * HOLD_PER_WORD_MS);
}

/** A panel's full time on screen: typing, reading hold, then its action beat. */
export function panelMs(bubbles, beatMs = DEFAULT_BEAT_MS) {
  const typing = bubbles.reduce((s, b) => s + typingMs(b.text, CPS.story), 0);
  return typing + holdMs(bubbles) + beatMs;
}
