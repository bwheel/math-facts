// Sound effects, synthesized with the Web Audio API (no audio files).
// The music (src/audio/music.js) shares this audio context and ducks under effects.

let ctx = null;
let master = null; // effects
let musicBus = null; // music, ducked under effects
const unlockListeners = new Set();

function ensureCtx() {
  if (!ctx) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.connect(ctx.destination);
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(comp);
    musicBus = ctx.createGain();
    musicBus.gain.value = 1;
    musicBus.connect(comp);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** Browsers only allow audio after a user gesture; call this from one. */
export function unlockAudio() {
  const first = !ctx;
  if (!ensureCtx()) return;
  if (first) for (const fn of unlockListeners) fn();
}

/** Runs once the audio context exists (after the first tap or key press). */
export function onAudioUnlock(fn) {
  unlockListeners.add(fn);
}

/** The shared context and the music's output, once audio is unlocked. */
export function audioOut() {
  return ctx ? { ctx, dest: musicBus } : null;
}

let unduckAt = 0;
/** Lower the music for a moment so an effect can be heard. */
function duck(ms = 380) {
  if (!musicBus) return;
  const t = ctx.currentTime;
  const g = musicBus.gain;
  if (t >= unduckAt) {
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0.4, t + 0.04);
  }
  unduckAt = t + ms / 1000;
  g.cancelScheduledValues(unduckAt);
  g.setValueAtTime(0.4, unduckAt);
  g.linearRampToValueAtTime(1, unduckAt + 0.35);
}

// Sound settings: the Music and Sound effects switches, and quick mute,
// which silences everything without changing the switches.
let soundSettings = { music: true, effects: true, muted: false };
const settingListeners = new Set();

/** Runs when the sound settings change (the music listens). */
export function onSoundChange(fn) {
  settingListeners.add(fn);
}

/** @param {{ music: boolean, effects: boolean, muted: boolean }} settings */
export function setSoundSettings(settings) {
  soundSettings = { music: settings.music, effects: settings.effects, muted: settings.muted };
  for (const fn of settingListeners) fn(soundSettings);
}

/** Whether music may play: the Music switch is on and sound isn't muted. */
export function musicOn() {
  return soundSettings.music && !soundSettings.muted;
}

/** Whether effects (typing ticks and demo blips too) may play. */
export function effectsOn() {
  return soundSettings.effects && !soundSettings.muted;
}

/**
 * One oscillator note. `to` glides the pitch to that frequency over `dur`.
 * @param {{ freq: number, to?: number, type?: OscillatorType, at?: number, dur?: number, vol?: number, attack?: number }} opts
 */
function tone({ freq, to, type = 'sine', at = 0, dur = 0.2, vol = 0.25, attack = 0.01 }) {
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function bell(freq, at, dur = 0.6, vol = 0.18) {
  tone({ freq, at, dur, vol, type: 'sine' });
  tone({ freq: freq * 2, at, dur: dur * 0.6, vol: vol * 0.3, type: 'sine' });
  tone({ freq: freq * 3.01, at, dur: dur * 0.3, vol: vol * 0.12, type: 'triangle' });
}

function bubbles(n, at = 0, spread = 0.4) {
  for (let i = 0; i < n; i++) {
    const f = 300 + Math.random() * 500;
    tone({ freq: f, to: f * 2.4, at: at + Math.random() * spread, dur: 0.07, vol: 0.1 });
  }
}

const NOTE = (semis) => 523.25 * 2 ** (semis / 12); // relative to C5
const rnd = (a, b) => a + Math.random() * (b - a);

// Theme sound flavors. Each adds a flourish of n little sounds spread over
// `spread` seconds, and its own key-press blip. The correct, oops and
// time's-up sounds never change, so they stay easy to tell apart.
const FLAVORS = {
  bubbles: {
    flourish: bubbles,
    blip() {
      const f = 520 + Math.random() * 260;
      tone({ freq: f, to: f * 1.7, dur: 0.08, vol: 0.18 });
    },
  },
  zaps: {
    flourish(n, at = 0, spread = 0.4) {
      for (let i = 0; i < n; i++) {
        const f = rnd(900, 1600);
        tone({ freq: f, to: f * 0.3, type: 'square', at: at + Math.random() * spread, dur: 0.14, vol: 0.045 });
      }
    },
    blip() {
      tone({ freq: rnd(880, 1000), type: 'square', dur: 0.06, vol: 0.06 });
    },
  },
  stomps: {
    flourish(n, at = 0, spread = 0.4) {
      const count = Math.min(n, 6);
      for (let i = 0; i < count; i++) {
        tone({ freq: rnd(110, 140), to: 45, type: 'sine', at: at + (i * spread) / count, dur: 0.22, vol: 0.4 });
      }
    },
    blip() {
      const f = rnd(260, 360);
      tone({ freq: f, to: f * 0.7, type: 'triangle', dur: 0.09, vol: 0.25 });
    },
  },
  chirps: {
    flourish(n, at = 0, spread = 0.4) {
      for (let i = 0; i < n; i++) {
        const f = rnd(1800, 2600);
        const t = at + Math.random() * spread;
        tone({ freq: f, to: f * 1.4, at: t, dur: 0.05, vol: 0.07 });
        tone({ freq: f * 1.1, to: f * 1.5, at: t + 0.07, dur: 0.05, vol: 0.06 });
      }
    },
    blip() {
      const f = rnd(1100, 1400);
      tone({ freq: f, to: f * 1.5, dur: 0.06, vol: 0.12 });
    },
  },
  twinkles: {
    flourish(n, at = 0, spread = 0.4) {
      const scale = [0, 2, 4, 7, 9];
      for (let i = 0; i < n; i++) {
        bell(NOTE(24 + scale[Math.floor(Math.random() * scale.length)]), at + Math.random() * spread, 0.4, 0.05);
      }
    },
    blip() {
      bell(rnd(1100, 1400), 0, 0.18, 0.08);
    },
  },
  clanks: {
    flourish(n, at = 0, spread = 0.4) {
      for (let i = 0; i < Math.min(n, 8); i++) {
        const f = rnd(700, 1200);
        const t = at + (i * spread) / Math.min(n, 8);
        tone({ freq: f, type: 'square', at: t, dur: 0.04, vol: 0.04 });
        tone({ freq: f * 1.47, type: 'triangle', at: t, dur: 0.16, vol: 0.07 });
        tone({ freq: 150, to: 70, at: t, dur: 0.1, vol: 0.2 });
      }
    },
    blip() {
      tone({ freq: rnd(520, 640), type: 'triangle', dur: 0.06, vol: 0.2 });
      tone({ freq: 2200, type: 'square', dur: 0.015, vol: 0.02 });
    },
  },
};

let flavor = FLAVORS.bubbles;

/** Pick the current theme's sound flavor (unknown ids fall back to bubbles). */
export function setSoundFlavor(id) {
  flavor = FLAVORS[id] ?? FLAVORS.bubbles;
}

export const SOUND_FLAVORS = Object.keys(FLAVORS);

const flourish = (n, at, spread) => flavor.flourish(n, at, spread);

function play(fn, { ducks = true } = {}) {
  if (!effectsOn()) return;
  if (!ensureCtx()) return;
  try {
    if (ducks) duck();
    fn();
  } catch {
    /* audio is a nice-to-have */
  }
}

export const sfx = {
  blip() {
    play(() => flavor.blip());
  },
  correct() {
    play(() => {
      bell(NOTE(0) * 2, 0, 0.5);
      bell(NOTE(4) * 2, 0.07, 0.5);
      bell(NOTE(7) * 2, 0.14, 0.7);
    });
  },
  incorrect() {
    play(() => {
      tone({ freq: 420, to: 190, dur: 0.32, vol: 0.22 });
      tone({ freq: 300, to: 150, at: 0.16, dur: 0.3, vol: 0.14 });
    });
  },
  timeUp() {
    play(() => {
      tone({ freq: 1400, type: 'square', dur: 0.04, vol: 0.05 });
      tone({ freq: 1000, type: 'square', at: 0.12, dur: 0.04, vol: 0.05 });
      tone({ freq: 660, type: 'triangle', at: 0.26, dur: 0.22, vol: 0.2 });
      tone({ freq: 494, to: 330, type: 'triangle', at: 0.48, dur: 0.4, vol: 0.2 });
    });
  },
  countdown(step) {
    play(() => {
      if (step < 2) {
        tone({ freq: step === 0 ? 440 : 554, type: 'triangle', dur: 0.18, vol: 0.2 });
      } else {
        tone({ freq: 600, to: 1300, type: 'sine', dur: 0.35, vol: 0.22 });
        flourish(6, 0.05, 0.35);
      }
    });
  },
  streak(level) {
    play(() => {
      const runs = {
        3: [0, 4, 7],
        5: [0, 4, 7, 12, 16],
        10: [0, 4, 7, 12, 16, 19, 24],
      };
      const seq = runs[level] ?? runs[3];
      const step = level >= 10 ? 0.075 : 0.085;
      seq.forEach((s, i) => tone({ freq: NOTE(s), type: 'triangle', at: i * step, dur: 0.22, vol: 0.18 }));
      const end = seq.length * step;
      if (level >= 5) {
        [0, 4, 7].forEach((s) => bell(NOTE(s + 12), end, 0.9, 0.12));
      }
      if (level >= 10) {
        [0, 4, 7, 12].forEach((s) => tone({ freq: NOTE(s), type: 'sawtooth', at: end, dur: 1.1, vol: 0.05 }));
        flourish(14, end, 0.8);
      }
    });
  },
  celebrate(stars) {
    play(() => {
      if (stars === 0) {
        // Gentle, still upbeat.
        bell(NOTE(0), 0, 0.6, 0.16);
        bell(NOTE(4), 0.18, 0.6, 0.16);
        bell(NOTE(7), 0.36, 0.9, 0.16);
        return;
      }
      const seq = [0, 4, 7, 12, 7, 12, 16];
      seq.forEach((s, i) => tone({ freq: NOTE(s), type: 'triangle', at: i * 0.1, dur: 0.25, vol: 0.18 }));
      const end = seq.length * 0.1;
      [0, 4, 7, 12].forEach((s) => bell(NOTE(s), end, 1.4, 0.1));
      flourish(6 + stars * 4, end, 1);
    });
  },
  /** The mascot's hello when a theme is picked. */
  hello() {
    play(() => {
      [0, 4, 7].forEach((s, i) => tone({ freq: NOTE(s + 12), type: 'triangle', at: i * 0.08, dur: 0.2, vol: 0.14 }));
      flourish(6, 0.2, 0.5);
    });
  },
  pop() {
    play(() => tone({ freq: 700, to: 1100, dur: 0.06, vol: 0.12 }));
  },
  /** A soft typing tick, pitched for each guide. Never ducks the music. */
  tick(pitch = 600) {
    play(() => tone({ freq: pitch * rnd(0.94, 1.06), type: 'triangle', dur: 0.03, vol: 0.05, attack: 0.003 }), { ducks: false });
  },
  /** The player icon travelling along the map path. */
  travel(seconds = 1.2) {
    play(() => {
      const n = Math.max(4, Math.round(seconds * 5));
      for (let i = 0; i < n; i++) {
        tone({ freq: NOTE(i % 2 ? 7 : 4) / 2, type: 'triangle', at: (i * seconds) / n, dur: 0.1, vol: 0.08 });
      }
      flourish(8, 0, seconds);
    });
  },
  /** The fog rolling back. */
  shimmer() {
    play(() => {
      [12, 16, 19, 24, 28].forEach((s, i) => bell(NOTE(s), i * 0.07, 0.7, 0.05));
    });
  },
  /** A story prop popping onto the map. */
  propPop() {
    play(() => {
      tone({ freq: 400, to: 1200, dur: 0.12, vol: 0.18 });
      bell(NOTE(19), 0.1, 0.5, 0.08);
    });
  },
  /** The final goal appearing on the map. */
  fanfare() {
    play(() => {
      [0, 4, 7, 12].forEach((s, i) => tone({ freq: NOTE(s), type: 'triangle', at: i * 0.12, dur: 0.3, vol: 0.16 }));
      [0, 4, 7, 12, 16].forEach((s) => bell(NOTE(s), 0.5, 1.4, 0.07));
      flourish(10, 0.5, 0.9);
    });
  },
  /** A bonus quest's branch appearing on the map. */
  bonus() {
    play(() => {
      [7, 12, 16, 19, 24].forEach((s, i) => bell(NOTE(s + 12), i * 0.06, 0.8, 0.07));
      tone({ freq: NOTE(12), to: NOTE(24), type: 'triangle', dur: 0.3, vol: 0.08 });
      flourish(6, 0.2, 0.6);
    });
  },
  /** Soft sounds when the pause menu opens and closes. */
  pause() {
    play(() => {
      tone({ freq: NOTE(7), type: 'triangle', dur: 0.12, vol: 0.12 });
      tone({ freq: NOTE(0), type: 'triangle', at: 0.09, dur: 0.18, vol: 0.12 });
    });
  },
  resume() {
    play(() => {
      tone({ freq: NOTE(0), type: 'triangle', dur: 0.12, vol: 0.12 });
      tone({ freq: NOTE(7), type: 'triangle', at: 0.09, dur: 0.18, vol: 0.12 });
    });
  },
  /** A page turn between the title, load and settings screens. */
  page() {
    play(() => {
      tone({ freq: 1800, to: 500, type: 'sine', dur: 0.16, vol: 0.05 });
      tone({ freq: 900, to: 260, type: 'triangle', at: 0.04, dur: 0.18, vol: 0.06 });
    });
  },
  /** Strategy demo: a hop along the number line. */
  hop(i = 0) {
    play(() => tone({ freq: NOTE(i * 2) * 0.75, to: NOTE(i * 2 + 7) * 0.75, type: 'sine', dur: 0.16, vol: 0.16 }));
  },
  /** Strategy demo: a counter dropping into place. */
  drop(i = 0) {
    play(() => tone({ freq: NOTE([0, 2, 4, 7, 9][i % 5] + 12), type: 'triangle', dur: 0.09, vol: 0.12 }));
  },
  /** Strategy demo: a ten-frame filling up. */
  fill() {
    play(() => [0, 4, 7, 12].forEach((s, i) => bell(NOTE(s + 12), i * 0.05, 0.5, 0.08)));
  },
};
