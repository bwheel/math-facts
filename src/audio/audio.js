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

// White noise, for whooshes, splashes and engines.
let noiseBuf = null;
function noiseBuffer() {
  if (!noiseBuf || noiseBuf.sampleRate !== ctx.sampleRate) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

/**
 * A burst of filtered noise. `to` sweeps the filter to that frequency.
 * @param {{ freq: number, to?: number, type?: BiquadFilterType, q?: number, at?: number, dur?: number, vol?: number, attack?: number }} opts
 */
function hiss({ freq, to, type = 'bandpass', q = 1, at = 0, dur = 0.3, vol = 0.2, attack = 0.02 }) {
  const t0 = ctx.currentTime + at;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer();
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t0);
  if (to) f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t0, Math.random());
  src.stop(t0 + dur + 0.05);
}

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
  // Racing adventures.
  revs: {
    flourish(n, at = 0, spread = 0.4) {
      for (let i = 0; i < Math.min(n, 5); i++) {
        const t = at + (i * spread) / Math.min(n, 5);
        tone({ freq: rnd(90, 120), to: rnd(220, 320), type: 'sawtooth', at: t, dur: 0.16, vol: 0.05 });
        hiss({ freq: 900, at: t, dur: 0.12, vol: 0.05 });
      }
    },
    blip() {
      tone({ freq: rnd(160, 200), to: rnd(260, 320), type: 'sawtooth', dur: 0.07, vol: 0.06 });
    },
  },
  splashes: {
    flourish(n, at = 0, spread = 0.4) {
      for (let i = 0; i < n; i++) {
        const t = at + Math.random() * spread;
        hiss({ freq: rnd(1500, 3000), to: 600, at: t, dur: 0.18, vol: 0.05 });
        if (i % 3 === 0) tone({ freq: rnd(500, 800), to: rnd(1200, 1600), at: t, dur: 0.06, vol: 0.06 });
      }
    },
    blip() {
      const f = rnd(600, 800);
      tone({ freq: f, to: f * 1.9, dur: 0.07, vol: 0.14 });
    },
  },
  swishes: {
    flourish(n, at = 0, spread = 0.4) {
      for (let i = 0; i < Math.min(n, 6); i++) {
        hiss({ freq: 3000, to: 900, at: at + (i * spread) / Math.min(n, 6), dur: 0.2, vol: 0.05, q: 2 });
      }
      bell(NOTE(24), at, 0.5, 0.04);
    },
    blip() {
      hiss({ freq: 4000, to: 2000, dur: 0.06, vol: 0.06, q: 3 });
      tone({ freq: rnd(1500, 1700), dur: 0.04, vol: 0.04 });
    },
  },
  puffs: {
    flourish(n, at = 0, spread = 0.4) {
      for (let i = 0; i < Math.min(n, 5); i++) {
        hiss({ freq: 500, to: 250, type: 'lowpass', at: at + (i * spread) / Math.min(n, 5), dur: 0.25, vol: 0.12 });
      }
      tone({ freq: NOTE(12), to: NOTE(19), type: 'triangle', at, dur: 0.3, vol: 0.06 });
    },
    blip() {
      hiss({ freq: 700, to: 300, type: 'lowpass', dur: 0.09, vol: 0.12 });
      tone({ freq: rnd(400, 480), type: 'triangle', dur: 0.06, vol: 0.08 });
    },
  },
  rings: {
    flourish(n, at = 0, spread = 0.4) {
      for (let i = 0; i < Math.min(n, 6); i++) {
        const t = at + (i * spread) / Math.min(n, 6);
        bell(2100, t, 0.3, 0.06);
        bell(2600, t + 0.06, 0.3, 0.05);
      }
    },
    blip() {
      bell(rnd(1900, 2200), 0, 0.15, 0.06);
    },
  },
  chuffs: {
    flourish(n, at = 0, spread = 0.4) {
      for (let i = 0; i < Math.min(n, 6); i++) hiss({ freq: 900, to: 500, at: at + (i * spread) / Math.min(n, 6), dur: 0.14, vol: 0.12 });
      tone({ freq: NOTE(7), type: 'triangle', at: at + spread, dur: 0.35, vol: 0.06 });
      tone({ freq: NOTE(11), type: 'triangle', at: at + spread, dur: 0.35, vol: 0.05 });
    },
    blip() {
      hiss({ freq: 1100, to: 600, dur: 0.07, vol: 0.1 });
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
  // ---- races
  /** A soft whoosh when the vehicle changes lane. */
  lane(dir = 1) {
    play(() => hiss({ freq: dir > 0 ? 1200 : 1600, to: dir > 0 ? 2400 : 900, dur: 0.16, vol: 0.06, q: 1.5 }), { ducks: false });
  },
  /** A tiny bump: steering past the edge lane. */
  edge() {
    play(() => tone({ freq: 140, to: 90, type: 'triangle', dur: 0.08, vol: 0.12 }), { ducks: false });
  },
  /** The speed boost on a correct row, with the shared correct chime. */
  boost(level = 0) {
    play(() => {
      hiss({ freq: 600, to: 3200, dur: 0.4 + level * 0.1, vol: 0.08 + level * 0.02, q: 0.8 });
      tone({ freq: 220, to: 440 + level * 110, type: 'sawtooth', dur: 0.3, vol: 0.03 });
    });
  },
  /** Turbo: a rising rush of air and a quick rev. */
  turbo() {
    play(
      () => {
        hiss({ freq: 300, to: 2600, dur: 0.5, vol: 0.09, q: 0.7 });
        tone({ freq: 160, to: 520, type: 'sawtooth', dur: 0.35, vol: 0.035 });
      },
      { ducks: false },
    );
  },
  /** A gentle bump on a miss, with the shared oops sound. */
  bump() {
    play(() => {
      tone({ freq: 110, to: 60, dur: 0.18, vol: 0.3 });
      hiss({ freq: 400, to: 200, type: 'lowpass', dur: 0.15, vol: 0.08 });
    });
  },
  /** A rival whooshing past the player. */
  passBy() {
    play(
      () => {
        hiss({ freq: 800, to: 2600, dur: 0.35, vol: 0.06, q: 1.2 });
        hiss({ freq: 2600, to: 700, at: 0.35, dur: 0.4, vol: 0.06, q: 1.2 });
        tone({ freq: 330, to: 260, type: 'sawtooth', dur: 0.7, vol: 0.02 });
      },
      { ducks: false },
    );
  },
  /** The finish-line horn. */
  finish() {
    play(() => {
      tone({ freq: NOTE(-5), type: 'sawtooth', dur: 0.25, vol: 0.06 });
      tone({ freq: NOTE(-1), type: 'sawtooth', dur: 0.25, vol: 0.05 });
      tone({ freq: NOTE(-5), type: 'sawtooth', at: 0.32, dur: 0.6, vol: 0.06 });
      tone({ freq: NOTE(-1), type: 'sawtooth', at: 0.32, dur: 0.6, vol: 0.05 });
      tone({ freq: NOTE(2), type: 'sawtooth', at: 0.32, dur: 0.6, vol: 0.04 });
    });
  },
  /**
   * The trophy fanfare as the trophy rises: gold, silver or bronze. 4th place
   * gets the gentle results sound.
   * @param {'gold' | 'silver' | 'bronze' | null} trophy
   */
  trophy(trophy) {
    play(() => {
      if (!trophy) {
        bell(NOTE(0), 0, 0.6, 0.16);
        bell(NOTE(4), 0.18, 0.6, 0.16);
        bell(NOTE(7), 0.36, 0.9, 0.16);
        return;
      }
      const runs = { gold: [0, 4, 7, 12, 16, 19, 24], silver: [0, 4, 7, 12, 16], bronze: [0, 4, 7, 12] };
      const seq = runs[trophy];
      seq.forEach((s, i) => tone({ freq: NOTE(s), type: 'triangle', at: i * 0.09, dur: 0.25, vol: 0.18 }));
      const end = seq.length * 0.09;
      const chord = trophy === 'gold' ? [12, 16, 19, 24] : trophy === 'silver' ? [7, 12, 16] : [0, 4, 7];
      chord.forEach((s) => bell(NOTE(s), end, 1.4, 0.1));
      if (trophy === 'gold') [0, 4, 7].forEach((s) => tone({ freq: NOTE(s), type: 'sawtooth', at: end, dur: 1.2, vol: 0.04 }));
      flourish(trophy === 'gold' ? 14 : trophy === 'silver' ? 10 : 6, end, 1);
    });
  },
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

// ---------------------------------------------------------------- engines

/**
 * The race vehicles' engine sounds: a quiet loop under the music. Each is a
 * source (an oscillator or noise) through a filter, with its volume pulsed by
 * a slow LFO (the putt-putt, the chuff-chuff). `speed` scales the pitch and
 * the pulse: it rises a little on a boost and drops on a miss.
 */
export const ENGINES = {
  motor: { wave: 'sawtooth', freq: 62, filter: 'lowpass', cutoff: 420, q: 4, pulse: 28, depth: 0.5, vol: 0.05 },
  putter: { wave: 'square', freq: 48, filter: 'lowpass', cutoff: 320, q: 2, pulse: 7, depth: 0.9, vol: 0.05 },
  swish: { wave: 'noise', freq: 1, filter: 'bandpass', cutoff: 1400, q: 0.8, pulse: 0.8, depth: 0.7, vol: 0.05 },
  burner: { wave: 'noise', freq: 1, filter: 'lowpass', cutoff: 520, q: 1, pulse: 0.45, depth: 0.95, vol: 0.07 },
  clicks: { wave: 'square', freq: 11, filter: 'highpass', cutoff: 2400, q: 1, pulse: 2, depth: 0.3, vol: 0.05 },
  chuff: { wave: 'noise', freq: 1, filter: 'bandpass', cutoff: 900, q: 1.2, pulse: 3, depth: 0.95, vol: 0.08 },
};

let engineNow = null; // { spec, src, filter, lfo, out, speed, held }

function engineTarget() {
  if (!engineNow) return 0;
  return effectsOn() && !engineNow.held ? engineNow.spec.vol : 0;
}

function setEngineGain(seconds = 0.25) {
  if (!engineNow) return;
  const t = ctx.currentTime;
  const g = engineNow.out.gain;
  g.cancelScheduledValues(t);
  g.setValueAtTime(Math.max(0.0001, g.value), t);
  g.linearRampToValueAtTime(Math.max(0.0001, engineTarget()), t + seconds);
}

/** How much higher the engine runs in turbo. */
const ENGINE_TURBO = 1.6;

function setEngineSpeed(cruise, seconds = 0.4) {
  if (!engineNow) return;
  const { spec, src, lfo, filter } = engineNow;
  const speed = cruise * (engineNow.turbo ? ENGINE_TURBO : 1);
  const t = ctx.currentTime;
  if (spec.wave === 'noise') src.playbackRate.setTargetAtTime(0.7 + speed * 0.3, t, seconds / 3);
  else src.frequency.setTargetAtTime(spec.freq * speed, t, seconds / 3);
  lfo.frequency.setTargetAtTime(spec.pulse * speed, t, seconds / 3);
  filter.frequency.setTargetAtTime(spec.cutoff * (0.8 + speed * 0.2), t, seconds / 3);
}

export const engine = {
  /** Starts an engine sound ('motor', 'putter', 'swish', 'burner', 'clicks' or 'chuff'). */
  start(id) {
    this.stop(0.05);
    if (!ensureCtx()) return;
    const spec = ENGINES[id] ?? ENGINES.motor;
    try {
      let src;
      if (spec.wave === 'noise') {
        src = ctx.createBufferSource();
        src.buffer = noiseBuffer();
        src.loop = true;
      } else {
        src = ctx.createOscillator();
        src.type = /** @type {OscillatorType} */ (spec.wave);
        src.frequency.value = spec.freq;
      }
      const filter = ctx.createBiquadFilter();
      filter.type = /** @type {BiquadFilterType} */ (spec.filter);
      filter.frequency.value = spec.cutoff;
      filter.Q.value = spec.q;
      // The pulse: an LFO swings the volume between (1 - depth) and 1.
      const amp = ctx.createGain();
      amp.gain.value = 1 - spec.depth / 2;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = spec.pulse;
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = spec.depth / 2;
      lfo.connect(lfoDepth).connect(amp.gain);
      const out = ctx.createGain();
      out.gain.value = 0.0001;
      src.connect(filter).connect(amp).connect(out).connect(master);
      src.start();
      lfo.start();
      engineNow = { spec, src, filter, lfo, out, speed: 1, held: false, turbo: false };
      setEngineGain(0.6);
    } catch {
      engineNow = null;
    }
  },
  /** A correct row: the engine rises a little, then settles back to its speed. */
  boost() {
    if (!engineNow) return;
    setEngineSpeed(engineNow.speed * 1.25, 0.15);
    setTimeout(() => engineNow && setEngineSpeed(engineNow.speed, 0.6), 450);
  },
  /** Sets the cruising speed (1 is full; each miss drops it a notch). */
  speed(value) {
    if (!engineNow) return;
    engineNow.speed = value;
    setEngineSpeed(value, 0.6);
  },
  /** Turbo: the engine runs higher until the row is done. */
  turbo(on) {
    if (!engineNow) return;
    engineNow.turbo = on;
    setEngineSpeed(engineNow.speed, on ? 0.25 : 0.6);
  },
  /** Silences the engine while paused (or brings it back). */
  hold(on) {
    if (!engineNow) return;
    engineNow.held = on;
    setEngineGain(0.15);
  },
  /** Fades the engine out and stops it. */
  stop(fade = 0.5) {
    const e = engineNow;
    engineNow = null;
    if (!e) return;
    const t = ctx.currentTime;
    e.out.gain.cancelScheduledValues(t);
    e.out.gain.setValueAtTime(Math.max(0.0001, e.out.gain.value), t);
    e.out.gain.linearRampToValueAtTime(0.0001, t + fade);
    setTimeout(
      () => {
        try {
          e.src.stop();
          e.lfo.stop();
        } catch {
          /* already stopped */
        }
        e.out.disconnect();
      },
      fade * 1000 + 100,
    );
  },
  /** Whether an engine is running (for tests and the race screen). */
  get running() {
    return !!engineNow;
  },
};

onSoundChange(() => setEngineGain(0.15));
