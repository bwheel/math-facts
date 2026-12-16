// Music, generated in code with the Web Audio API from each adventure's note
// and pattern data (theme.music), plus one shared title theme. Any track can
// name an audio file instead (theme.music.files[trackId], or TITLE_MUSIC.files
// for the title); if it is missing or fails to load, the generated track
// plays. One track plays at a time and tracks crossfade.

import { audioOut, musicOn, onAudioUnlock, onSoundChange } from './audio.js';

// ---------------------------------------------------------------- note data

export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
};

export const MUSIC_MOODS = ['mystery', 'happy', 'adventure', 'tense', 'triumph'];

/** One lead per adventure, in the adventures' order (the title theme passes its melody through them). */
export const LEADS = ['marimba', 'synth', 'brass', 'flute', 'celesta', 'pluck', 'guitar', 'steel', 'chip', 'accordion', 'horns', 'banjo'];
export const PADS = ['glass', 'warm', 'synth', 'choir', 'reed'];
export const BASSES = ['round', 'pluck', 'synth', 'tuba', 'funk'];
export const DRUMS = ['bubbly', 'synth', 'tribal', 'hand', 'chime', 'clank', 'claps', 'island', 'sleigh', 'oompah', 'funk', 'train'];

/** The results stings: passed and not passed for flash cards, and one per race place. */
export const STINGS = ['pass', 'retry', 'gold', 'silver', 'bronze', 'fourth'];

/** MIDI note for a scale degree token like "5", "3'" (up an octave) or "1," (down). */
export function degreeToMidi(token, root, scale) {
  const m = /^([1-7])([',]*)$/.exec(token);
  if (!m) return null;
  const deg = Number(m[1]) - 1;
  let oct = 0;
  for (const c of m[2]) oct += c === "'" ? 1 : -1;
  return root + scale[deg] + 12 * oct;
}

/**
 * A melody string is one token per eighth note: a degree ("1".."7", with '
 * or , for octaves), "." for a rest or "-" to hold the note before. Bar
 * lines "|" are only for reading.
 * Returns [{ step, midi, len }].
 */
export function parseMelody(text, root, scale) {
  const tokens = text.split(/\s+/).filter((t) => t && t !== '|');
  const notes = [];
  tokens.forEach((t, step) => {
    if (t === '-') {
      if (notes.length) notes[notes.length - 1].len += 1;
      return;
    }
    if (t === '.') return;
    const midi = degreeToMidi(t, root, scale);
    if (midi == null) throw new Error(`Bad melody note: ${t}`);
    notes.push({ step, midi, len: 1 });
  });
  return { notes, steps: tokens.length };
}

/** A small seeded random generator, so generated melodies are the same every time. */
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hash(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

// Chord progressions for the nine level loops. Tension builds a little.
const LEVEL_CHORDS = [
  [1, 4],
  [1, 5],
  [1, 6, 4, 5],
  [1, 4, 6, 5],
  [1, 5, 6, 4],
  [6, 4, 1, 5],
  [2, 5, 1, 6],
  [6, 5, 4, 5],
  [1, 6, 2, 5],
];

// Chord progressions for the four quest loops.
const QUEST_CHORDS = [
  [1, 5, 6, 4],
  [1, 4, 5, 4],
  [4, 5, 1, 6],
  [1, 6, 4, 5],
];

// Chord progressions for the nine race loops: driving, with a lift at the end.
const RACE_CHORDS = [
  [1, 5],
  [1, 4],
  [1, 4, 5, 4],
  [1, 5, 4, 5],
  [6, 4, 1, 5],
  [1, 6, 4, 5],
  [4, 5, 1, 6],
  [1, 4, 6, 5],
  [6, 4, 5, 5],
];

/**
 * The shared title theme: not tied to an adventure, it passes the melody
 * through every adventure's lead instrument, one bar each.
 */
export const TITLE_MUSIC = {
  root: 62,
  scale: 'major',
  lead: 'celesta',
  leads: LEADS,
  pad: 'warm',
  bass: 'round',
  drums: 'hand',
  // Twelve bars: one for each adventure's lead instrument.
  map: {
    bpm: 96,
    chords: [1, 6, 4, 5, 1, 5, 1, 6, 4, 5, 4, 1],
    melody:
      "1 3 5 1' 7 5 3 5 | 6 . 4 6 1' . 6 . | 4 6 1' 6 5 3 2 3 | 5 . 2 . 5 . . . | 1 3 5 3 1' . 5 . | 7 5 2 7, 5 . . . | " +
      "1 1 3 5 5 . 3 . | 6 1' 6 3 1 . 6, . | 4 . 6 . 1' 6 4 . | 5 7 2' 7 5 . 2 . | 4 6 1' 6 4 . 2 . | 1 3 5 3 1 . . .",
  },
  levelBpm: 80,
  files: {}, // e.g. { title: 'audio/title.mp3' }
};

/** A sparse motif over the chords: a few chord tones with lots of space. */
function levelMelody(seedText, chords, density) {
  const rng = seeded(hash(seedText));
  const bars = [];
  for (const chord of chords) {
    const tones = [chord, chord + 2, chord + 4].map((d) => {
      const n = ((d - 1) % 7) + 1;
      return d > 7 ? `${n}'` : String(n);
    });
    const bar = Array(8).fill('.');
    for (let i = 0; i < 8; i += 2) {
      if (i === 0 || rng() < density) bar[i] = tones[Math.floor(rng() * tones.length)];
      if (bar[i] !== '.' && rng() < 0.5) bar[i + 1] = '-';
    }
    bars.push(bar.join(' '));
  }
  return bars.join(' | ');
}

// Cutscene moods, played with each adventure's own instruments and key.
const MOOD_TRACKS = {
  mystery: {
    scale: 'minor',
    bpm: 0.72,
    chords: [1, 6, 4, 5],
    melody: "5 . . - 3 . . . | 1' . . . 7 . 5 . | 6 . . . 4 . . . | 5 . . . . . 2 .",
    bassPattern: 'pulse',
    drums: false,
    lead: 'celesta',
  },
  happy: {
    scale: 'major',
    bpm: 1.05,
    chords: [1, 4, 5, 1],
    melody: "1 3 5 3 6 5 3 . | 4 6 1' 6 5 . 3 . | 2 4 5 7 2' 1' 7 . | 1' . 5 . 3 . 1 .",
    bassPattern: 'walk',
    drums: true,
  },
  adventure: {
    scale: 'major',
    bpm: 1.0,
    chords: [1, 6, 4, 5],
    melody: "1 . 5 . 1' - 7 6 | 6 . 3 . 6 - 5 4 | 4 . 1' . 6 . 4 . | 5 . 7 . 2' . 5 .",
    bassPattern: 'eighths',
    drums: true,
  },
  tense: {
    scale: 'minor',
    bpm: 0.9,
    chords: [1, 1, 6, 5],
    melody: '. . 5 . . . 6 5 | . . 5 . . . 3 . | . . 6 . . . 5 4 | 5 . . . . . 7, .',
    bassPattern: 'eighths',
    drums: false,
    quiet: true,
  },
  triumph: {
    scale: 'major',
    bpm: 0.95,
    chords: [1, 4, 5, 1],
    melody: "1 . 1 3 5 . 1' . | 6 . 4 6 1' . . . | 7 . 5 7 2' . 7 . | 1' - - - 5 . 1' .",
    bassPattern: 'walk',
    drums: true,
    lead: 'brass',
  },
};

/**
 * The full spec for one track id: 'map', 'level1'…'level9', 'quest1s1'…
 * 'quest4s3' (quest loop, stop), a mood, or 'title' (TITLE_MUSIC only).
 * Pure data, so it can be tested without audio.
 */
export function trackSpec(music, id) {
  const base = {
    root: music.root,
    scale: SCALES[music.scale] ?? SCALES.major,
    lead: music.lead,
    pad: music.pad,
    bass: music.bass,
    drums: music.drums,
  };
  if (id === 'title') {
    return {
      ...base,
      leads: music.leads,
      volume: 0.8,
      bpm: music.map.bpm,
      chords: music.map.chords,
      melody: music.map.melody,
      bassPattern: 'walk',
      drumLevel: 0.6,
    };
  }
  if (id === 'map') {
    return {
      ...base,
      volume: 1,
      bpm: music.map.bpm,
      chords: music.map.chords,
      melody: music.map.melody,
      bassPattern: music.map.bassPattern ?? 'walk',
      drumLevel: 1,
    };
  }
  const lv = /^level([1-9])$/.exec(id);
  if (lv) {
    const i = Number(lv[1]) - 1;
    const chords = LEVEL_CHORDS[i];
    return {
      ...base,
      volume: 0.4, // light and quiet so the player can focus
      bpm: music.levelBpm + i * 3,
      chords,
      melody: levelMelody(`${music.root}:${music.lead}:${id}`, chords, 0.25 + i * 0.035),
      bassPattern: 'pulse',
      drumLevel: i >= 3 ? 0.35 : 0,
      soft: true,
    };
  }
  const rc = /^race([1-9])$/.exec(id);
  if (rc) {
    // Driving but still light: a steady beat, a bouncy bass and a short
    // motif, about half the map's volume. Tempo builds through the levels.
    const i = Number(rc[1]) - 1;
    const chords = RACE_CHORDS[i];
    return {
      ...base,
      volume: 0.5,
      bpm: music.levelBpm + 24 + i * 4,
      chords,
      melody: levelMelody(`${music.root}:${music.lead}:${id}`, chords, 0.4 + i * 0.03),
      leadShift: music.root < 60 ? 12 : 0,
      bassPattern: 'bounce',
      drumLevel: 0.7,
      soft: true,
    };
  }
  const qs = /^quest([1-4])s([1-3])$/.exec(id);
  if (qs) {
    // Light like the level loops, a little faster and brighter; the tempo
    // steps up at each stop (10s, 6s, 3s).
    const q = Number(qs[1]) - 1;
    const stop = Number(qs[2]) - 1;
    const chords = QUEST_CHORDS[q];
    return {
      ...base,
      scale: SCALES.major,
      volume: 0.45,
      bpm: music.levelBpm + 14 + stop * 10,
      chords,
      melody: levelMelody(`${music.root}:${music.lead}:quest${q + 1}`, chords, 0.5),
      leadShift: music.root < 60 ? 12 : 0,
      bassPattern: 'eighths',
      drumLevel: 0.45,
      soft: true,
    };
  }
  const mood = MOOD_TRACKS[id];
  if (mood) {
    return {
      ...base,
      volume: mood.quiet ? 0.6 : 0.8,
      scale: SCALES[mood.scale],
      lead: mood.lead ?? music.lead,
      bpm: Math.round(music.map.bpm * mood.bpm),
      chords: mood.chords,
      melody: mood.melody,
      bassPattern: mood.bassPattern,
      drumLevel: mood.drums ? 0.8 : 0,
    };
  }
  throw new Error(`Unknown music track: ${id}`);
}

const BASS_PATTERNS = {
  pulse: [
    [0, 0, 3],
    [4, 0, 3],
  ],
  walk: [
    [0, 0, 2],
    [2, 2, 2],
    [4, 4, 2],
    [6, 2, 2],
  ],
  eighths: [0, 1, 2, 3, 4, 5, 6, 7].map((s) => [s, s % 4 === 3 ? 4 : 0, 1]),
  // Root and octave, bouncing on the eighths (race loops).
  bounce: [0, 1, 2, 3, 4, 5, 6, 7].map((s) => [s, s % 2 ? 7 : 0, 1]),
};

/** Turns a spec into a list of note events per eighth-note step. */
export function compileTrack(spec) {
  const { root, scale } = spec;
  const mel = parseMelody(spec.melody, root + 12 + (spec.leadShift ?? 0), scale);
  const bars = Math.max(spec.chords.length, Math.ceil(mel.steps / 8));
  const length = bars * 8;
  const events = Array.from({ length }, () => []);
  // A scale step i (0 = root) as semitones above the root, across octaves.
  const sn = (i) => scale[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7);
  for (let bar = 0; bar < bars; bar++) {
    const deg = spec.chords[bar % spec.chords.length] - 1;
    const at = bar * 8;
    // Pad: the chord (root, third, fifth), held for the bar.
    for (let i = 0; i < 3; i++) events[at].push({ voice: 'pad', inst: spec.pad, midi: root + sn(deg + i * 2), len: 8 });
    // Bass.
    for (const [s, off, len] of BASS_PATTERNS[spec.bassPattern] ?? BASS_PATTERNS.pulse) {
      events[at + s].push({ voice: 'bass', inst: spec.bass, midi: root - 24 + sn(deg + off), len });
    }
    // Drums.
    if (spec.drumLevel > 0) {
      for (let s = 0; s < 8; s++) events[at + s].push({ voice: 'drum', inst: spec.drums, step: s, level: spec.drumLevel });
    }
  }
  for (const n of mel.notes) {
    // The title theme passes the melody from instrument to instrument, a bar each.
    const inst = spec.leads ? spec.leads[Math.floor(n.step / 8) % spec.leads.length] : spec.lead;
    if (n.step < length) events[n.step].push({ voice: 'lead', inst, midi: n.midi, len: n.len });
  }
  return { stepSec: 60 / spec.bpm / 2, length, events, volume: spec.volume, soft: !!spec.soft };
}

// ---------------------------------------------------------------- synthesis

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
let noiseBuf = null;

function osc(ctx, dest, { type = 'sine', freq, t, dur, vol, attack = 0.01, release = null, detune = 0, filter = null }) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.detune.value = detune;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  if (release != null) {
    g.gain.setValueAtTime(vol, t + Math.max(attack, dur - release));
  }
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node = o;
  if (filter) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = filter;
    node.connect(f);
    node = f;
  }
  node.connect(g).connect(dest);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(ctx, dest, { t, dur, vol, hp = 4000 }) {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = hp;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(dest);
  src.start(t);
  src.stop(t + dur + 0.02);
}

const LEAD = {
  marimba(ctx, d, f, t, dur, v) {
    osc(ctx, d, { freq: f, t, dur: Math.min(0.5, dur + 0.2), vol: v, attack: 0.004 });
    osc(ctx, d, { freq: f * 4, t, dur: 0.08, vol: v * 0.25, attack: 0.002 });
  },
  synth(ctx, d, f, t, dur, v) {
    osc(ctx, d, { type: 'square', freq: f, t, dur: dur * 0.9, vol: v * 0.35, filter: 2400, release: 0.05 });
    osc(ctx, d, { type: 'sawtooth', freq: f, t, dur: dur * 0.9, vol: v * 0.2, detune: 8, filter: 1800, release: 0.05 });
  },
  brass(ctx, d, f, t, dur, v) {
    osc(ctx, d, { type: 'sawtooth', freq: f, t, dur: dur + 0.05, vol: v * 0.45, attack: 0.05, filter: 1500, release: 0.08 });
    osc(ctx, d, { type: 'sawtooth', freq: f, t, dur: dur + 0.05, vol: v * 0.25, attack: 0.06, detune: -7, filter: 1200, release: 0.08 });
  },
  flute(ctx, d, f, t, dur, v) {
    osc(ctx, d, { type: 'triangle', freq: f, t, dur: dur + 0.08, vol: v * 0.8, attack: 0.06, release: 0.1 });
    osc(ctx, d, { freq: f * 2, t, dur: dur + 0.05, vol: v * 0.12, attack: 0.08 });
  },
  celesta(ctx, d, f, t, _dur, v) {
    osc(ctx, d, { freq: f * 2, t, dur: 0.9, vol: v * 0.7, attack: 0.003 });
    osc(ctx, d, { freq: f * 4.01, t, dur: 0.35, vol: v * 0.18, attack: 0.003 });
  },
  pluck(ctx, d, f, t, dur, v) {
    osc(ctx, d, { type: 'triangle', freq: f, t, dur: Math.min(0.9, dur + 0.4), vol: v, attack: 0.004 });
    osc(ctx, d, { freq: f * 2, t, dur: 0.15, vol: v * 0.3, attack: 0.002 });
  },
  // Surf guitar: a bright twangy pluck with a little shimmer.
  guitar(ctx, d, f, t, dur, v) {
    osc(ctx, d, { type: 'sawtooth', freq: f, t, dur: Math.min(0.7, dur + 0.3), vol: v * 0.45, attack: 0.003, filter: 2200 });
    osc(ctx, d, { type: 'triangle', freq: f * 1.003, t, dur: Math.min(0.7, dur + 0.3), vol: v * 0.4, attack: 0.003, detune: 12 });
  },
  // Steel drum: a bell-like tone with a bright overtone.
  steel(ctx, d, f, t, _dur, v) {
    osc(ctx, d, { freq: f, t, dur: 0.6, vol: v * 0.75, attack: 0.003 });
    osc(ctx, d, { freq: f * 2.0, t, dur: 0.3, vol: v * 0.3, attack: 0.003 });
    osc(ctx, d, { freq: f * 3.98, t, dur: 0.12, vol: v * 0.12, attack: 0.002 });
  },
  // Bright chip synth: a thin square with a quick blip on top.
  chip(ctx, d, f, t, dur, v) {
    osc(ctx, d, { type: 'square', freq: f * 2, t, dur: dur * 0.8, vol: v * 0.22, filter: 5000, release: 0.03 });
    osc(ctx, d, { type: 'square', freq: f * 4, t, dur: 0.04, vol: v * 0.1 });
  },
  // Accordion: two reedy tones a little apart, so they shimmer.
  accordion(ctx, d, f, t, dur, v) {
    osc(ctx, d, { type: 'sawtooth', freq: f, t, dur: dur + 0.04, vol: v * 0.3, attack: 0.03, filter: 2000, detune: -9, release: 0.05 });
    osc(ctx, d, { type: 'square', freq: f, t, dur: dur + 0.04, vol: v * 0.18, attack: 0.03, filter: 1600, detune: 9, release: 0.05 });
  },
  // A short, punchy horn section.
  horns(ctx, d, f, t, dur, v) {
    const len = Math.min(dur, 0.35);
    osc(ctx, d, { type: 'sawtooth', freq: f, t, dur: len, vol: v * 0.45, attack: 0.02, filter: 2200, release: 0.04 });
    osc(ctx, d, { type: 'sawtooth', freq: f * 1.5, t, dur: len, vol: v * 0.2, attack: 0.025, filter: 1800, release: 0.04 });
  },
  // Banjo: a quick bright pluck that dies away fast.
  banjo(ctx, d, f, t, _dur, v) {
    osc(ctx, d, { type: 'sawtooth', freq: f, t, dur: 0.28, vol: v * 0.4, attack: 0.002, filter: 3200 });
    osc(ctx, d, { type: 'triangle', freq: f * 2, t, dur: 0.12, vol: v * 0.35, attack: 0.002 });
  },
};

const PAD = {
  glass: (ctx, d, f, t, dur, v) => osc(ctx, d, { freq: f, t, dur, vol: v, attack: dur * 0.3, release: dur * 0.3 }),
  warm: (ctx, d, f, t, dur, v) => {
    osc(ctx, d, { type: 'triangle', freq: f, t, dur, vol: v * 0.8, attack: dur * 0.3, release: dur * 0.3, detune: -5 });
    osc(ctx, d, { type: 'triangle', freq: f, t, dur, vol: v * 0.6, attack: dur * 0.3, release: dur * 0.3, detune: 5 });
  },
  synth: (ctx, d, f, t, dur, v) => {
    osc(ctx, d, { type: 'sawtooth', freq: f, t, dur, vol: v * 0.4, attack: dur * 0.25, release: dur * 0.3, filter: 900, detune: -6 });
    osc(ctx, d, { type: 'sawtooth', freq: f, t, dur, vol: v * 0.4, attack: dur * 0.25, release: dur * 0.3, filter: 900, detune: 6 });
  },
  choir: (ctx, d, f, t, dur, v) => {
    osc(ctx, d, { freq: f, t, dur, vol: v * 0.8, attack: dur * 0.35, release: dur * 0.35 });
    osc(ctx, d, { freq: f * 2, t, dur, vol: v * 0.2, attack: dur * 0.4, release: dur * 0.3, detune: 4 });
  },
  // Harmonica: a soft reedy chord.
  reed: (ctx, d, f, t, dur, v) => {
    osc(ctx, d, { type: 'square', freq: f, t, dur, vol: v * 0.35, attack: dur * 0.2, release: dur * 0.3, filter: 1100, detune: -4 });
    osc(ctx, d, { type: 'triangle', freq: f * 2, t, dur, vol: v * 0.3, attack: dur * 0.2, release: dur * 0.3, detune: 4 });
  },
};

const BASS = {
  round: (ctx, d, f, t, dur, v) => osc(ctx, d, { freq: f, t, dur, vol: v, attack: 0.01, release: 0.1 }),
  pluck: (ctx, d, f, t, dur, v) => osc(ctx, d, { type: 'triangle', freq: f, t, dur: Math.min(dur, 0.5), vol: v, attack: 0.005 }),
  synth: (ctx, d, f, t, dur, v) => osc(ctx, d, { type: 'sawtooth', freq: f, t, dur: dur * 0.9, vol: v * 0.6, filter: 500, release: 0.05 }),
  tuba: (ctx, d, f, t, dur, v) => osc(ctx, d, { type: 'sawtooth', freq: f, t, dur: dur * 0.85, vol: v * 0.7, attack: 0.04, filter: 380, release: 0.06 }),
  // Funky slap bass: short and punchy.
  funk: (ctx, d, f, t, dur, v) => {
    osc(ctx, d, { type: 'square', freq: f, t, dur: Math.min(dur, 0.22), vol: v * 0.5, attack: 0.004, filter: 900 });
    osc(ctx, d, { freq: f * 2, t, dur: 0.06, vol: v * 0.3, attack: 0.002 });
  },
};

// Drum kits: what plays on each of the 8 eighth-note steps of a bar.
const KITS = {
  bubbly(ctx, d, s, t, v) {
    if (s === 0 || s === 4) osc(ctx, d, { freq: 120, t, dur: 0.18, vol: 0.5 * v });
    if (s % 2 === 1) {
      const f = 500 + Math.random() * 300;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 2.2, t + 0.07);
      g.gain.setValueAtTime(0.08 * v, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      o.connect(g).connect(d);
      o.start(t);
      o.stop(t + 0.1);
    }
  },
  synth(ctx, d, s, t, v) {
    if (s === 0 || s === 4) osc(ctx, d, { freq: 90, t, dur: 0.2, vol: 0.55 * v });
    if (s === 2 || s === 6) noise(ctx, d, { t, dur: 0.12, vol: 0.18 * v, hp: 1800 });
    noise(ctx, d, { t, dur: 0.03, vol: 0.06 * v, hp: 8000 });
  },
  tribal(ctx, d, s, t, v) {
    if (s === 0 || s === 3 || s === 4) osc(ctx, d, { freq: s === 3 ? 95 : 75, t, dur: 0.3, vol: 0.6 * v });
    if (s === 6) osc(ctx, d, { type: 'triangle', freq: 160, t, dur: 0.18, vol: 0.3 * v });
  },
  hand(ctx, d, s, t, v) {
    const hi = [0, 0, 1, 0, 0, 1, 1, 0][s];
    osc(ctx, d, { freq: hi ? 330 : 210, t, dur: 0.12, vol: (s % 2 ? 0.18 : 0.3) * v, attack: 0.002 });
    if (s % 2) noise(ctx, d, { t, dur: 0.04, vol: 0.05 * v, hp: 6000 });
  },
  chime(ctx, d, s, t, v) {
    if (s === 0) osc(ctx, d, { freq: 100, t, dur: 0.25, vol: 0.3 * v });
    if (s % 2 === 1) noise(ctx, d, { t, dur: 0.05, vol: 0.05 * v, hp: 9000 });
    if (s === 6) osc(ctx, d, { freq: 2637, t, dur: 0.5, vol: 0.04 * v });
  },
  clank(ctx, d, s, t, v) {
    if (s === 0 || s === 4) osc(ctx, d, { freq: 85, t, dur: 0.2, vol: 0.55 * v });
    if (s === 2 || s === 6) {
      osc(ctx, d, { type: 'square', freq: 820, t, dur: 0.05, vol: 0.05 * v });
      osc(ctx, d, { type: 'triangle', freq: 1205, t, dur: 0.18, vol: 0.08 * v });
    }
    if (s % 2 === 1) noise(ctx, d, { t, dur: 0.03, vol: 0.06 * v, hp: 7000 });
  },
  // Kick and handclaps (speedway).
  claps(ctx, d, s, t, v) {
    if (s === 0 || s === 3 || s === 4) osc(ctx, d, { freq: 80, t, dur: 0.2, vol: 0.55 * v });
    if (s === 2 || s === 6) {
      noise(ctx, d, { t, dur: 0.08, vol: 0.16 * v, hp: 1400 });
      noise(ctx, d, { t: t + 0.012, dur: 0.1, vol: 0.12 * v, hp: 1200 });
    }
    noise(ctx, d, { t, dur: 0.025, vol: 0.04 * v, hp: 9000 });
  },
  // Island kit: a soft kick, a shaker and a woodblock (river).
  island(ctx, d, s, t, v) {
    if (s === 0 || s === 4) osc(ctx, d, { freq: 95, t, dur: 0.18, vol: 0.45 * v });
    noise(ctx, d, { t, dur: 0.05, vol: (s % 2 ? 0.07 : 0.04) * v, hp: 6000 });
    if (s === 3 || s === 6) osc(ctx, d, { type: 'triangle', freq: 880, t, dur: 0.06, vol: 0.12 * v, attack: 0.002 });
  },
  // Sleigh bells on every eighth (slopes).
  sleigh(ctx, d, s, t, v) {
    if (s === 0 || s === 4) osc(ctx, d, { freq: 90, t, dur: 0.18, vol: 0.45 * v });
    if (s === 2 || s === 6) noise(ctx, d, { t, dur: 0.1, vol: 0.12 * v, hp: 2000 });
    noise(ctx, d, { t, dur: 0.07, vol: 0.06 * v, hp: 8000 });
    osc(ctx, d, { freq: 3520 + (s % 2) * 300, t, dur: 0.05, vol: 0.012 * v, attack: 0.002 });
  },
  // Oom-pah: a low thump, then an off-beat chuck (balloon).
  oompah(ctx, d, s, t, v) {
    if (s % 2 === 0) osc(ctx, d, { freq: s % 4 === 0 ? 75 : 95, t, dur: 0.2, vol: 0.5 * v });
    else {
      noise(ctx, d, { t, dur: 0.06, vol: 0.1 * v, hp: 2500 });
      osc(ctx, d, { type: 'triangle', freq: 1600, t, dur: 0.05, vol: 0.03 * v });
    }
  },
  // Funk: a syncopated kick, a snappy snare and hi-hats (park).
  funk(ctx, d, s, t, v) {
    if (s === 0 || s === 3 || s === 5) osc(ctx, d, { freq: 70, t, dur: 0.18, vol: 0.55 * v });
    if (s === 2 || s === 6) {
      noise(ctx, d, { t, dur: 0.1, vol: 0.18 * v, hp: 1600 });
      osc(ctx, d, { type: 'triangle', freq: 210, t, dur: 0.07, vol: 0.15 * v });
    }
    noise(ctx, d, { t, dur: 0.03, vol: (s % 2 ? 0.05 : 0.08) * v, hp: 8000 });
  },
  // Train: a brushed shuffle, chug-a-chug (railway).
  train(ctx, d, s, t, v) {
    if (s === 0 || s === 4) osc(ctx, d, { freq: 85, t, dur: 0.18, vol: 0.45 * v });
    noise(ctx, d, { t, dur: 0.09, vol: (s % 2 ? 0.05 : 0.1) * v, hp: s % 2 ? 5000 : 2500 });
    if (s === 6) osc(ctx, d, { type: 'triangle', freq: 1320, t, dur: 0.08, vol: 0.03 * v });
  },
};

const VOICE_VOL = { lead: 0.16, pad: 0.05, bass: 0.2 };

function playEvent(ctx, dest, ev, t, stepSec, soft) {
  if (ev.voice === 'drum') {
    (KITS[ev.inst] ?? KITS.synth)(ctx, dest, ev.step, t, ev.level * (soft ? 0.6 : 1));
    return;
  }
  const dur = ev.len * stepSec;
  const vol = VOICE_VOL[ev.voice] * (soft && ev.voice === 'lead' ? 0.8 : 1);
  const table = ev.voice === 'lead' ? LEAD : ev.voice === 'pad' ? PAD : BASS;
  const fn = table[ev.inst] ?? Object.values(table)[0];
  fn(ctx, dest, hz(ev.midi), t, dur, vol);
}

// ---------------------------------------------------------------- tracks

const MAIN_VOLUME = 0.7;
const FADE = 0.9; // seconds

// The music level: a race loop starts quietly in the intro and rises on "Go!".
let levelBus = null;
let level = 1;
function busOut() {
  const out = audioOut();
  if (!out) return null;
  if (!levelBus || levelBus.context !== out.ctx) {
    levelBus = out.ctx.createGain();
    levelBus.gain.value = level;
    levelBus.connect(out.dest);
  }
  return { ctx: out.ctx, dest: levelBus };
}

/**
 * Sets the music's level (1 is full), ramping over `seconds`.
 * @param {number} value
 * @param {number} [seconds]
 */
export function setMusicLevel(value, seconds = 0.6) {
  level = value;
  if (!levelBus) return;
  const t = levelBus.context.currentTime;
  const g = levelBus.gain;
  g.cancelScheduledValues(t);
  g.setValueAtTime(Math.max(0.0001, g.value), t);
  g.linearRampToValueAtTime(Math.max(0.0001, value), t + Math.max(0.01, seconds));
}

/** The music's level, as last set. */
export const musicLevel = () => level;

class GeneratedTrack {
  constructor(out, compiled) {
    this.ctx = out.ctx;
    this.c = compiled;
    this.gain = this.ctx.createGain();
    this.gain.gain.value = 0.0001;
    this.gain.connect(out.dest);
    this.step = 0;
    this.timer = null;
  }
  start() {
    const t = this.ctx.currentTime;
    this.gain.gain.setValueAtTime(0.0001, t);
    this.gain.gain.exponentialRampToValueAtTime(this.c.volume * MAIN_VOLUME, t + FADE);
    this.next = t + 0.08;
    this.tick();
    this.timer = setInterval(() => this.tick(), 60);
  }
  tick() {
    const ahead = this.ctx.currentTime + 0.3;
    while (this.next < ahead) {
      for (const ev of this.c.events[this.step]) playEvent(this.ctx, this.gain, ev, this.next, this.c.stepSec, this.c.soft);
      this.next += this.c.stepSec;
      this.step = (this.step + 1) % this.c.length;
    }
  }
  stop(fade = FADE) {
    fadeOut(this.ctx, this.gain, fade, () => clearInterval(this.timer));
  }
}

function fadeOut(ctx, gain, fade, done) {
  const t = ctx.currentTime;
  const g = gain.gain;
  g.cancelScheduledValues(t);
  g.setValueAtTime(Math.max(0.0001, g.value), t);
  g.exponentialRampToValueAtTime(0.0001, t + fade);
  setTimeout(
    () => {
      done?.();
      gain.disconnect();
    },
    fade * 1000 + 400,
  );
}

class FileTrack {
  constructor(out, buffer, volume) {
    this.ctx = out.ctx;
    this.gain = this.ctx.createGain();
    this.gain.gain.value = 0.0001;
    this.gain.connect(out.dest);
    this.src = this.ctx.createBufferSource();
    this.src.buffer = buffer;
    this.src.loop = true;
    this.src.connect(this.gain);
    this.volume = volume;
  }
  start() {
    const t = this.ctx.currentTime;
    this.gain.gain.exponentialRampToValueAtTime(this.volume * MAIN_VOLUME, t + FADE);
    this.src.start();
  }
  stop(fade = FADE) {
    fadeOut(this.ctx, this.gain, fade, () => {
      try {
        this.src.stop();
      } catch {
        /* already stopped */
      }
    });
  }
}

const fileCache = new Map();
function loadFile(ctx, url) {
  if (!fileCache.has(url)) {
    fileCache.set(
      url,
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`HTTP ${r.status}`))))
        .then((buf) => ctx.decodeAudioData(buf))
        .catch(() => null),
    );
  }
  return fileCache.get(url);
}

let wanted = null; // { music, id, key }
let playing = null; // { key, track }
let token = 0;
let held = false; // the pause menu is open

async function startWanted() {
  const out = busOut();
  if (!out || !musicOn() || !wanted || held) return;
  if (playing?.key === wanted.key) return;
  const my = ++token;
  const { music, id, key } = wanted;
  const spec = trackSpec(music, id);
  let track = null;
  const file = music.files?.[id];
  if (file) {
    const buffer = await loadFile(out.ctx, file);
    if (my !== token) return;
    if (buffer) track = new FileTrack(out, buffer, spec.volume);
  }
  track ??= new GeneratedTrack(out, compileTrack(spec));
  playing?.track.stop();
  playing = { key, track };
  track.start();
}

/**
 * Crossfade to an adventure's track: 'map', 'level1'…'level9', 'race1'…'race9',
 * 'quest1s1'…'quest4s3' or a cutscene mood. `level` sets the music level
 * (full unless given; a race intro starts the race loop quietly).
 */
export function playMusic(theme, id, { level: lv = 1 } = {}) {
  if (lv !== level) setMusicLevel(lv);
  const key = `${theme.id}:${id}`;
  wanted = { music: theme.music, id, key };
  startWanted();
}

/** Crossfade to the shared title theme (title, load, new game and settings screens). */
export function playTitleMusic() {
  if (level !== 1) setMusicLevel(1);
  wanted = { music: TITLE_MUSIC, id: 'title', key: 'title' };
  startWanted();
}

/** Hold the music while the pause menu is open; it starts again on release. */
export function holdMusic(on) {
  held = on;
  if (on) {
    token++;
    playing?.track.stop(0.3);
    playing = null;
  } else {
    startWanted();
  }
}

/** Fade the music out. */
export function stopMusic(fade = FADE) {
  wanted = null;
  token++;
  playing?.track.stop(fade);
  playing = null;
}

// The results stings: melody, chord and tempo.
const STING_SPECS = {
  pass: { notes: "1 3 5 1' - -", chord: 1, bpm: 150 },
  retry: { notes: '5 4 3 - 1 -', chord: 4, bpm: 110 },
  gold: { notes: "1 3 5 1' 3' 5' - -", chord: 1, bpm: 168, steps: 12 },
  silver: { notes: "1 3 5 3 1' - -", chord: 1, bpm: 150, steps: 10 },
  bronze: { notes: '1 3 5 - 3 5 -', chord: 4, bpm: 140, steps: 10 },
  fourth: { notes: '5 4 3 - 2 1 -', chord: 4, bpm: 108, steps: 10 },
};

/**
 * A short results sting. Flash cards: upbeat when passed, warm when not
 * (pass true/false). Races: 'gold', 'silver', 'bronze' or 'fourth' (warm).
 * @param {{ music: any }} theme
 * @param {boolean | 'gold' | 'silver' | 'bronze' | 'fourth'} kind
 */
export function playSting(theme, kind) {
  stopMusic(0.5);
  if (level !== 1) setMusicLevel(1, 0.1);
  const out = busOut();
  if (!out || !musicOn()) return;
  const m = theme.music;
  const scale = SCALES[m.scale] ?? SCALES.major;
  const st = STING_SPECS[kind === true ? 'pass' : kind === false ? 'retry' : kind] ?? STING_SPECS.pass;
  const spec = {
    root: m.root,
    scale,
    lead: m.lead,
    pad: m.pad,
    bass: m.bass,
    drums: m.drums,
    bpm: st.bpm,
    volume: 0.7,
    chords: Array(Math.ceil((st.steps ?? 8) / 8)).fill(st.chord),
    melody: st.notes,
    bassPattern: 'pulse',
    drumLevel: 0,
  };
  const c = compileTrack(spec);
  const g = out.ctx.createGain();
  g.gain.value = MAIN_VOLUME * 0.9;
  g.connect(out.dest);
  const t0 = out.ctx.currentTime + 0.05;
  c.events.slice(0, st.steps ?? 8).forEach((evs, i) => {
    for (const ev of evs) {
      if (ev.voice === 'drum') continue;
      playEvent(out.ctx, g, ev.voice === 'pad' ? { ...ev, len: 6 } : ev, t0 + i * c.stepSec, c.stepSec, false);
    }
  });
  setTimeout(() => g.disconnect(), 5000);
}

onAudioUnlock(startWanted);
onSoundChange(() => {
  if (!musicOn()) {
    token++;
    playing?.track.stop(0.2);
    playing = null;
  } else {
    startWanted();
  }
});
