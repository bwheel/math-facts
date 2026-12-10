#!/usr/bin/env node
// Compiles stories/*.md into src/story/stories.gen.js, the only place the game gets
// story text from. Node built-ins only. The output is committed, so hosting
// needs no build step.
//
//   node scripts/build-stories.mjs          write src/story/stories.gen.js
//   node scripts/build-stories.mjs --check  fail if src/story/stories.gen.js is stale
//
// The build fails with a clear message when a story breaks the rules in
// docs/SPEC.md (missing scenes, panel counts, reading limits, length, unknown ids).

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CUTSCENE_MS,
  CUTSCENE_PANELS,
  DEFAULT_BEAT_MS,
  MAX_BUBBLE_SENTENCES,
  MAX_BUBBLE_WORDS,
  MAX_PANEL_BUBBLES,
  panelMs,
  sentenceCount,
  wordCount,
} from '../src/game/pacing.js';
import { LEVELS } from '../src/game/levels.js';
import { STRATEGY_IDS, TEMPLATE_KEYS, introKey, levelStrategy } from '../src/game/strategies.js';
import { beatFor, storyIds } from '../src/story/story-kit.js';
import { THEMES } from '../src/themes/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const OUT_FILE = join(ROOT, 'src', 'story', 'stories.gen.js');
const STORY_DIR = join(ROOT, 'stories');

// Opening, then each level's scene and the cutscene after it. The last
// level's cutscene is the ending.
export const LEVEL_SCENES = LEVELS.map((l) => `level${l.num}`);
export const CUTSCENES = ['opening', ...LEVELS.slice(0, -1).map((l) => `after${l.num}`), 'ending'];
const SCENE_ORDER = ['opening', ...LEVELS.flatMap((l, i) => [`level${l.num}`, i === LEVELS.length - 1 ? 'ending' : `after${l.num}`])];
const SCENE_NAMES = `Opening, Level 1–${LEVELS.length}, After 1–${LEVELS.length - 1} or Ending`;

const PANEL_KEYS = ['backdrop', 'pose', 'props', 'action', 'beat'];
const CUTSCENE_KEYS = ['music', 'unlocks'];
const LEVEL_KEYS = ['intro', 'pass', 'retry'];
const META_KEYS = ['adventure', 'title', 'guide', 'goal', 'hello'];

function sceneId(heading) {
  const h = heading.trim().toLowerCase();
  if (h === 'opening' || h === 'ending') return h;
  const m = /^(level|after)\s+(\d+)$/.exec(h);
  const id = m ? `${m[1]}${Number(m[2])}` : null;
  return SCENE_ORDER.includes(id) ? id : null;
}

const SPEAKER = /^([A-Z][A-Za-z'-]*(?: [A-Z][A-Za-z'-]*){0,2}):\s+(.+)$/;
const SETTING = /^([a-z][a-z-]*):\s*(.*)$/;

/** Parses one adventure's story file. Returns { meta, scenes, errors }. */
export function parseStory(text, file) {
  const errors = [];
  const err = (line, msg) => errors.push(`${file}:${line}: ${msg}`);
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const meta = {};
  const scenes = {};
  let i = 0;

  if (lines[0]?.trim() === '---') {
    i = 1;
    for (; i < lines.length && lines[i].trim() !== '---'; i++) {
      const m = SETTING.exec(lines[i].trim());
      if (!m) {
        if (lines[i].trim()) err(i + 1, `bad front matter line: "${lines[i]}"`);
        continue;
      }
      if (!META_KEYS.includes(m[1])) err(i + 1, `unknown front matter key "${m[1]}"`);
      meta[m[1]] = m[2].trim();
    }
    i++;
  } else {
    err(1, 'missing front matter (--- adventure, title, guide, goal, hello ---)');
  }

  let scene = null;
  let panel = null;
  let inSettings = false;
  let para = null;

  const flush = () => {
    if (!para) return;
    const text = para.lines.join(' ').replace(/\s+/g, ' ').trim();
    const m = SPEAKER.exec(text);
    const bubble = m ? { speaker: m[1], text: m[2].trim() } : { speaker: null, text };
    bubble.line = para.line;
    if (!panel) err(para.line, 'text outside a "## Panel"');
    else panel.bubbles.push(bubble);
    para = null;
  };

  for (; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();
    const n = i + 1;
    if (line.startsWith('# ')) {
      flush();
      const id = sceneId(line.slice(2));
      if (!id) {
        err(n, `unknown scene "${line.slice(2)}" (use ${SCENE_NAMES})`);
        scene = null;
      } else {
        if (scenes[id]) err(n, `scene "${line.slice(2)}" appears twice`);
        scene = scenes[id] = { id, line: n, settings: {}, panels: [] };
      }
      panel = null;
      inSettings = false;
      continue;
    }
    if (line.startsWith('## ')) {
      flush();
      if (line.slice(3).trim().toLowerCase() !== 'panel') err(n, `unknown heading "${line}" (use "## Panel")`);
      if (!scene) {
        err(n, 'panel outside a scene');
        continue;
      }
      panel = { line: n, settings: {}, bubbles: [] };
      scene.panels.push(panel);
      inSettings = true;
      continue;
    }
    if (!line) {
      flush();
      inSettings = false;
      continue;
    }
    if (!scene) {
      err(n, 'text before the first scene');
      continue;
    }
    const set = SETTING.exec(line);
    if (set && !para && (panel ? inSettings : true)) {
      const [, key, value] = set;
      const target = panel ? panel.settings : scene.settings;
      const allowed = panel ? PANEL_KEYS : [...CUTSCENE_KEYS, ...LEVEL_KEYS];
      if (!allowed.includes(key)) err(n, `unknown setting "${key}"`);
      target[key] = { value: value.trim(), line: n };
      continue;
    }
    if (!panel) {
      err(n, `text outside a panel: "${line}"`);
      continue;
    }
    inSettings = false;
    para ??= { line: n, lines: [] };
    para.lines.push(line);
  }
  flush();
  return { meta, scenes, errors };
}

function checkBubble(text, where, errors) {
  const words = wordCount(text);
  const sentences = sentenceCount(text);
  if (words > MAX_BUBBLE_WORDS) errors.push(`${where}: bubble has ${words} words (max ${MAX_BUBBLE_WORDS}): "${text}"`);
  if (sentences > MAX_BUBBLE_SENTENCES) errors.push(`${where}: bubble has ${sentences} sentences (max ${MAX_BUBBLE_SENTENCES}): "${text}"`);
}

/** Checks a parsed story against its adventure. Returns { story, errors }. */
export function compileStory(parsed, theme, file) {
  const errors = [...parsed.errors];
  const ids = storyIds(theme);
  const { meta, scenes } = parsed;
  const at = (line) => `${file}:${line}`;

  if (meta.adventure !== theme.id) errors.push(`${file}: "adventure: ${meta.adventure}" should be "${theme.id}"`);
  for (const key of META_KEYS) if (!meta[key]) errors.push(`${file}: front matter is missing "${key}"`);
  if (meta.guide && meta.guide !== theme.guide.name) errors.push(`${file}: guide "${meta.guide}" should be "${theme.guide.name}" (the theme's guide)`);
  if (meta.hello) checkBubble(meta.hello, `${file}: hello`, errors);

  const story = { title: meta.title, guide: meta.guide, goal: meta.goal, hello: meta.hello, scenes: {} };

  for (const id of SCENE_ORDER) {
    const sc = scenes[id];
    if (!sc) {
      errors.push(`${file}: missing scene "${id.replace(/(\D+)(\d+)/, '$1 $2').replace(/^./, (c) => c.toUpperCase())}"`);
      continue;
    }
    const s = Object.fromEntries(Object.entries(sc.settings).map(([k, v]) => [k, v.value]));

    if (LEVEL_SCENES.includes(id)) {
      if (sc.panels.length) errors.push(`${at(sc.line)}: level scenes have no panels`);
      for (const key of LEVEL_KEYS) {
        if (!s[key]) errors.push(`${at(sc.line)}: "${id}" needs a "${key}:" line`);
        else checkBubble(s[key], `${at(sc.settings[key].line)}: ${key}`, errors);
      }
      for (const key of CUTSCENE_KEYS) if (s[key]) errors.push(`${at(sc.settings[key].line)}: "${key}" belongs in a cutscene`);
      story.scenes[id] = { intro: s.intro, pass: s.pass, retry: s.retry };
      continue;
    }

    // Cutscene.
    for (const key of LEVEL_KEYS) if (s[key]) errors.push(`${at(sc.settings[key].line)}: "${key}" belongs in a Level scene`);
    if (!s.music) errors.push(`${at(sc.line)}: "${id}" needs a "music:" mood`);
    else if (!ids.music.has(s.music)) errors.push(`${at(sc.settings.music.line)}: unknown music "${s.music}" (use ${[...ids.music].join(', ')})`);
    if (id !== 'opening' && !s.unlocks) errors.push(`${at(sc.line)}: "${id}" needs an "unlocks:" map prop`);
    if (s.unlocks && !ids.props.has(s.unlocks)) errors.push(`${at(sc.settings.unlocks.line)}: unknown prop "${s.unlocks}"`);

    const [minP, maxP] = CUTSCENE_PANELS;
    if (sc.panels.length < minP || sc.panels.length > maxP) {
      errors.push(`${at(sc.line)}: "${id}" has ${sc.panels.length} panels (needs ${minP}–${maxP})`);
    }

    let totalMs = 0;
    const panels = sc.panels.map((p) => {
      const ps = Object.fromEntries(Object.entries(p.settings).map(([k, v]) => [k, v.value]));
      const where = at(p.line);
      const check = (key, set, label) => {
        if (ps[key] && !set.has(ps[key])) errors.push(`${at(p.settings[key].line)}: unknown ${label} "${ps[key]}"`);
      };
      check('backdrop', ids.backdrops, 'backdrop');
      check('pose', ids.poses, 'pose');
      check('action', ids.actions, 'action');
      check('beat', ids.beats, 'beat');

      const props = (ps.props ? ps.props.split(',') : [])
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => {
          const [pid, anim = null] = x.split(':').map((y) => y.trim());
          if (!ids.props.has(pid)) errors.push(`${at(p.settings.props.line)}: unknown prop "${pid}"`);
          if (anim && !ids.anims.has(anim)) errors.push(`${at(p.settings.props.line)}: unknown prop action "${anim}" (use ${[...ids.anims].join(', ')})`);
          return { id: pid, anim };
        });

      if (ps.action && ids.actions.has(ps.action)) {
        const target = theme.story.actions[ps.action].target;
        if (target !== 'guide' && target !== 'scene' && !props.some((x) => x.id === target)) {
          errors.push(`${at(p.settings.action.line)}: action "${ps.action}" moves "${target}", which is not in this panel's props`);
        }
      }

      if (!p.bubbles.length) errors.push(`${where}: panel has no text`);
      if (p.bubbles.length > MAX_PANEL_BUBBLES) errors.push(`${where}: panel has ${p.bubbles.length} bubbles (max ${MAX_PANEL_BUBBLES})`);
      for (const b of p.bubbles) checkBubble(b.text, at(b.line), errors);

      const bubbles = p.bubbles.map((b) => ({
        speaker: b.speaker === theme.guide.name ? null : b.speaker,
        text: b.text,
      }));
      const beatMs = ps.beat ? beatFor(theme, ps.beat).ms : DEFAULT_BEAT_MS;
      totalMs += panelMs(bubbles, beatMs);

      return {
        backdrop: ps.backdrop ?? 'default',
        pose: ps.pose ?? 'idle',
        props,
        action: ps.action ?? null,
        beat: ps.beat ?? null,
        bubbles,
      };
    });

    const [minMs, maxMs] = CUTSCENE_MS;
    if (sc.panels.length && (totalMs < minMs || totalMs > maxMs)) {
      errors.push(`${at(sc.line)}: "${id}" lasts about ${(totalMs / 1000).toFixed(0)}s (needs ${minMs / 1000}–${maxMs / 1000}s)`);
    }

    story.scenes[id] = { music: s.music, unlocks: s.unlocks ?? null, ms: Math.round(totalMs), panels };
  }

  for (const id of Object.keys(scenes)) {
    if (!SCENE_ORDER.includes(id)) errors.push(`${file}: unexpected scene "${id}"`);
  }
  return { story, errors };
}

/** Parses stories/strategies.md: "# <strategy id>" sections of "key: text" lines. */
export function parseStrategies(text, file) {
  const errors = [];
  const out = {};
  let cur = null;
  let comment = false;
  text.replace(/\r\n?/g, '\n').split('\n').forEach((raw, i) => {
    const line = raw.trim();
    if (line.startsWith('<!--')) comment = true;
    if (comment) {
      if (line.includes('-->')) comment = false;
      return;
    }
    if (!line) return;
    if (line.startsWith('# ')) {
      const id = line.slice(2).trim();
      if (!STRATEGY_IDS.includes(id)) errors.push(`${file}:${i + 1}: unknown strategy "${id}" (use ${STRATEGY_IDS.join(', ')})`);
      cur = out[id] = {};
      return;
    }
    const m = /^([A-Za-z0-9]+):\s*(.+)$/.exec(line);
    if (!m || !cur) {
      errors.push(`${file}:${i + 1}: expected "key: text" under a "# strategy" heading`);
      return;
    }
    cur[m[1]] = m[2].trim();
  });

  for (const id of STRATEGY_IDS) {
    const s = out[id];
    if (!s) {
      errors.push(`${file}: missing strategy "${id}"`);
      continue;
    }
    // The intro line(s) the levels that teach this trick use.
    const intros = [...new Set(LEVELS.filter((l) => levelStrategy(l) === id).map(introKey))];
    const need = ['name', ...intros, ...(id === 'pickTrick' ? [] : ['card']), ...Object.keys(TEMPLATE_KEYS[id])];
    for (const key of need) if (!s[key]) errors.push(`${file}: "${id}" needs a "${key}:" line`);
    for (const [key, value] of Object.entries(s)) {
      if (!need.includes(key)) errors.push(`${file}: "${id}" has an unknown key "${key}"`);
      checkBubble(value, `${file}: ${id}.${key}`, errors);
      const allowed = TEMPLATE_KEYS[id][key] ?? [];
      for (const [, ph] of value.matchAll(/\{(\w+)\}/g)) {
        if (!allowed.includes(ph)) errors.push(`${file}: "${id}.${key}" uses {${ph}}, which it doesn't have (use ${allowed.map((a) => `{${a}}`).join(' ') || 'no placeholders'})`);
      }
    }
  }
  return { strategies: out, errors };
}

/** Builds the generated module from the story files. Returns { code, errors }. */
export function buildStories(dir = STORY_DIR) {
  const errors = [];
  const stories = {};
  const files = readdirSync(dir).filter((f) => f.endsWith('.md'));

  for (const theme of THEMES) {
    const file = `${theme.id}.md`;
    if (!files.includes(file)) {
      errors.push(`stories/${file}: missing (every adventure needs a story file)`);
      continue;
    }
    const parsed = parseStory(readFileSync(join(dir, file), 'utf8'), `stories/${file}`);
    const { story, errors: errs } = compileStory(parsed, theme, `stories/${file}`);
    errors.push(...errs);
    stories[theme.id] = story;
  }
  for (const f of files) {
    if (f !== 'strategies.md' && !THEMES.some((t) => `${t.id}.md` === f)) errors.push(`stories/${f}: no adventure "${f.slice(0, -3)}" is registered`);
  }

  let strategies = {};
  if (!files.includes('strategies.md')) errors.push('stories/strategies.md: missing');
  else {
    const res = parseStrategies(readFileSync(join(dir, 'strategies.md'), 'utf8'), 'stories/strategies.md');
    strategies = res.strategies;
    errors.push(...res.errors);
  }

  const code = `// Generated by scripts/build-stories.mjs from stories/*.md. Do not edit:
// change the story files and run \`node scripts/build-stories.mjs\`.

export const STORIES = ${JSON.stringify(stories, null, 2)};

export const STRATEGY_TEXT = ${JSON.stringify(strategies, null, 2)};
`;
  return { code, errors };
}

function main() {
  const check = process.argv.includes('--check');
  const { code, errors } = buildStories();
  if (errors.length) {
    console.error(`Story build failed:\n  ${errors.join('\n  ')}`);
    process.exit(1);
  }
  if (check) {
    let current = '';
    try {
      current = readFileSync(OUT_FILE, 'utf8');
    } catch {
      /* missing */
    }
    if (current !== code) {
      console.error('src/story/stories.gen.js is out of date. Run: node scripts/build-stories.mjs');
      process.exit(1);
    }
    console.log('src/story/stories.gen.js is up to date.');
    return;
  }
  writeFileSync(OUT_FILE, code);
  console.log(`Wrote src/story/stories.gen.js (${THEMES.length} adventures).`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
