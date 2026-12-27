#!/usr/bin/env node
// Compiles stories/*.md into src/story/stories.gen.js, the only place the game gets
// story text from. Node built-ins only. The output is generated, not committed:
// the Vite plugin (scripts/vite-plugin-stories.mjs) runs this on `npm run dev`,
// `npm run build` and `npm test`.
//
//   npm run stories    write src/story/stories.gen.js by hand
//
// The build fails with a clear message when a story breaks the rules in
// docs/stories.md (missing scenes, panel counts, reading limits, length, unknown
// ids, a quest without a name or icon, a quest icon with no SVG file, and for
// racing adventures: a missing place line, or rivals that aren't three with
// their pass-by and cheer lines and a vehicle the adventure's code defines).

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CUTSCENE_MS,
  CUTSCENE_PANELS,
  DEFAULT_BEAT_MS,
  MAX_BUBBLE_SENTENCES,
  MAX_BUBBLE_WORDS,
  MAX_PANEL_BUBBLES,
  QUEST_CUTSCENE_MS,
  QUEST_CUTSCENE_PANELS,
  panelMs,
  sentenceCount,
  wordCount,
} from '../src/game/pacing.js';
import { LEVELS, LEVEL_GROUPS, levelsFor } from '../src/game/levels.js';
import { QUESTS, QUEST_SECONDS } from '../src/game/quests.js';
import { STRATEGY_IDS, TEMPLATE_KEYS, introKey, isPickTrick, levelStrategy } from '../src/game/strategies.js';
import { beatFor, storyIds } from '../src/story/story-kit.js';
import { THEMES } from '../src/themes/index.js';
import { checkIcon, iconPath, isIconName } from './icons.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const OUT_FILE = join(ROOT, 'src', 'story', 'stories.gen.js');
export const STORY_DIR = join(ROOT, 'stories');

// Opening, then each level's scene and the cutscene after it. The last
// level's cutscene is the ending. Then each bonus quest: its name and icon,
// its opening, a scene for each stop and its ending.
const STOPS = QUEST_SECONDS.map((_, i) => i + 1);
export const LEVEL_SCENES = LEVELS.map((l) => `level${l.num}`);
export const QUEST_HEADS = QUESTS.map((q) => `quest${q.num}`);
export const STOP_SCENES = QUESTS.flatMap((q) => STOPS.map((s) => `quest${q.num}stop${s}`));
export const QUEST_CUTSCENES = QUESTS.flatMap((q) => [`quest${q.num}opening`, `quest${q.num}ending`]);
export const CUTSCENES = ['opening', ...LEVELS.slice(0, -1).map((l) => `after${l.num}`), 'ending', ...QUEST_CUTSCENES];
const SCENE_ORDER = [
  'opening',
  ...LEVELS.flatMap((l, i) => [`level${l.num}`, i === LEVELS.length - 1 ? 'ending' : `after${l.num}`]),
  ...QUESTS.flatMap((q) => [`quest${q.num}`, `quest${q.num}opening`, ...STOPS.map((s) => `quest${q.num}stop${s}`), `quest${q.num}ending`]),
];
const SCENE_NAMES = `Opening, Level 1–${LEVELS.length}, After 1–${LEVELS.length - 1}, Ending, Quest 1–${QUESTS.length}, Quest N Opening, Quest N Stop 1–${STOPS.length}, Quest N Ending or Rivals`;

/** A racing adventure's file also names its three rivals. */
export const RIVALS_SCENE = 'rivals';
export const RIVAL_COUNT = 3;
export const MIN_PASS_LINES = 3;

const PANEL_KEYS = ['backdrop', 'pose', 'props', 'action', 'beat'];
const CUTSCENE_KEYS = ['music', 'unlocks'];
const LEVEL_KEYS = ['intro', 'pass', 'retry'];
/** Level and quest stop lines in a racing adventure: a results line for each place. */
export const RACE_LEVEL_KEYS = ['intro', 'gold', 'silver', 'bronze', 'retry'];
const QUEST_KEYS = ['name', 'icon'];
const RIVAL_KEYS = ['vehicle', 'pass', 'cheer'];
const META_KEYS = ['adventure', 'title', 'guide', 'goal', 'hello'];
const OPTIONAL_META = ['kind'];
const ALL_LEVEL_KEYS = [...new Set([...LEVEL_KEYS, ...RACE_LEVEL_KEYS])];

/** Quest 4's stop intros may name the fact set that was drawn. */
const SET_PLACEHOLDER = '{set}';
const RANDOM_QUEST = QUESTS.find((q) => q.random)?.num;

function sceneId(heading) {
  const h = heading.trim().toLowerCase().replace(/\s+/g, ' ');
  if (h === 'opening' || h === 'ending' || h === RIVALS_SCENE) return h;
  let m = /^(level|after) (\d+)$/.exec(h);
  let id = m ? `${m[1]}${Number(m[2])}` : null;
  m = /^quest (\d+)(?: (opening|ending|stop (\d+)))?$/.exec(h);
  if (m) id = `quest${Number(m[1])}${m[3] ? `stop${Number(m[3])}` : (m[2] ?? '')}`;
  return SCENE_ORDER.includes(id) ? id : null;
}

/** "quest2stop3" → "Quest 2 Stop 3", for messages. */
function sceneTitle(id) {
  return id
    .replace(/(\d+)/g, ' $1 ')
    .replace(/(opening|ending|stop)/g, ' $1')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/(^|\s)\w/g, (c) => c.toUpperCase());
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
      if (!META_KEYS.includes(m[1]) && !OPTIONAL_META.includes(m[1])) err(i + 1, `unknown front matter key "${m[1]}"`);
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
        scene = scenes[id] = { id, line: n, settings: {}, panels: [], rivals: [] };
      }
      panel = null;
      inSettings = false;
      continue;
    }
    if (line.startsWith('## ') && scene?.id === RIVALS_SCENE) {
      // "## Tilly": one rival, then their vehicle, pass-by and cheer lines.
      flush();
      scene.rivals.push({ name: line.slice(3).trim(), line: n, entries: [] });
      panel = null;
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
    if (scene.id === RIVALS_SCENE) {
      const rival = scene.rivals[scene.rivals.length - 1];
      if (!rival) err(n, 'name a rival first, e.g. "## Tilly"');
      else if (!set || !RIVAL_KEYS.includes(set[1])) err(n, `expected ${RIVAL_KEYS.map((k) => `"${k}:"`).join(', ')} under a rival: "${line}"`);
      else rival.entries.push({ key: set[1], value: set[2].trim(), line: n });
      continue;
    }
    if (set && !para && (panel ? inSettings : true)) {
      const [, key, value] = set;
      const target = panel ? panel.settings : scene.settings;
      const allowed = panel ? PANEL_KEYS : [...CUTSCENE_KEYS, ...ALL_LEVEL_KEYS, ...QUEST_KEYS];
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

/**
 * Checks a bubble's reading limits. Story text has no {placeholders}, except
 * {set} in quest 4's stop intros (set: true); strategy templates check their
 * own (templates: true).
 */
function checkBubble(text, where, errors, { set = false, templates = false } = {}) {
  for (const [ph] of templates ? [] : text.matchAll(/\{\w*\}/g)) {
    if (!(set && ph === SET_PLACEHOLDER)) {
      errors.push(`${where}: "${ph}" can't be used here${set ? '' : ` (only Quest ${RANDOM_QUEST} stop intros can use ${SET_PLACEHOLDER})`}`);
    }
  }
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

  const racing = theme.kind === 'racing';
  const levelKeys = racing ? RACE_LEVEL_KEYS : LEVEL_KEYS;
  if (meta.adventure !== theme.id) errors.push(`${file}: "adventure: ${meta.adventure}" should be "${theme.id}"`);
  for (const key of META_KEYS) if (!meta[key]) errors.push(`${file}: front matter is missing "${key}"`);
  if (racing && meta.kind !== 'racing') errors.push(`${file}: a racing adventure's front matter needs "kind: racing"`);
  if (!racing && meta.kind) errors.push(`${file}: "kind: ${meta.kind}" is only for racing adventures (${theme.id} is a story adventure)`);
  if (meta.guide && meta.guide !== theme.guide.name) errors.push(`${file}: guide "${meta.guide}" should be "${theme.guide.name}" (the theme's guide)`);
  if (meta.hello) checkBubble(meta.hello, `${file}: hello`, errors);

  const story = { kind: racing ? 'racing' : 'story', title: meta.title, guide: meta.guide, goal: meta.goal, hello: meta.hello, scenes: {} };
  if (racing) story.rivals = compileRivals(scenes[RIVALS_SCENE], theme, file, errors);
  else if (scenes[RIVALS_SCENE]) errors.push(`${at(scenes[RIVALS_SCENE].line)}: only racing adventures have a "# Rivals" scene`);

  for (const id of SCENE_ORDER) {
    const sc = scenes[id];
    if (!sc) {
      errors.push(`${file}: missing scene "${sceneTitle(id)}"`);
      continue;
    }
    const s = Object.fromEntries(Object.entries(sc.settings).map(([k, v]) => [k, v.value]));
    const misplaced = (keys, where) => {
      for (const key of keys) if (s[key]) errors.push(`${at(sc.settings[key].line)}: "${key}" belongs in ${where}`);
    };

    if (QUEST_HEADS.includes(id)) {
      if (sc.panels.length) errors.push(`${at(sc.line)}: "${sceneTitle(id)}" has no panels, only its name and icon`);
      for (const key of QUEST_KEYS) if (!s[key]) errors.push(`${at(sc.line)}: "${sceneTitle(id)}" needs a "${key}:" line`);
      if (s.name && wordCount(s.name) > 4) errors.push(`${at(sc.settings.name.line)}: quest name "${s.name}" is over 4 words`);
      if (s.icon) {
        const where = `${at(sc.settings.icon.line)}: quest icon "${s.icon}"`;
        const id = `${theme.id}/${s.icon}`;
        const file = `assets/icons/${id}.svg`;
        if (!isIconName(s.icon)) errors.push(`${where} should name an icon file in assets/icons/${theme.id}/, e.g. "icon: race-flag"`);
        else if (!existsSync(iconPath(id))) errors.push(`${where} has no file: ${file}`);
        else for (const e of checkIcon(readFileSync(iconPath(id), 'utf8'))) errors.push(`${where}: ${file} ${e}`);
      }
      misplaced(ALL_LEVEL_KEYS, 'a Level or Quest Stop scene');
      misplaced(CUTSCENE_KEYS, 'a cutscene');
      story.scenes[id] = { name: s.name, icon: s.icon };
      continue;
    }

    if (LEVEL_SCENES.includes(id) || STOP_SCENES.includes(id)) {
      if (sc.panels.length) errors.push(`${at(sc.line)}: ${LEVEL_SCENES.includes(id) ? 'level' : 'quest stop'} scenes have no panels`);
      const setOk = id.startsWith(`quest${RANDOM_QUEST}stop`);
      for (const key of levelKeys) {
        if (!s[key])
          errors.push(
            `${at(sc.line)}: "${id}" needs a "${key}:" line${racing && key !== 'intro' ? ' (racing stops have gold, silver, bronze and retry lines)' : ''}`,
          );
        else checkBubble(s[key], `${at(sc.settings[key].line)}: ${key}`, errors, { set: setOk && key === 'intro' });
      }
      for (const key of ALL_LEVEL_KEYS) {
        if (s[key] && !levelKeys.includes(key)) {
          errors.push(`${at(sc.settings[key].line)}: "${key}:" is for ${racing ? 'story' : 'racing'} adventures (use ${levelKeys.join(', ')})`);
        }
      }
      misplaced(CUTSCENE_KEYS, 'a cutscene');
      misplaced(QUEST_KEYS, `a "# Quest N" scene`);
      story.scenes[id] = Object.fromEntries(levelKeys.map((k) => [k, s[k]]));
      continue;
    }

    // Cutscene.
    const quest = QUEST_CUTSCENES.includes(id);
    misplaced(ALL_LEVEL_KEYS, 'a Level or Quest Stop scene');
    misplaced(QUEST_KEYS, `a "# Quest N" scene`);
    if (!s.music) errors.push(`${at(sc.line)}: "${id}" needs a "music:" mood`);
    else if (!ids.music.has(s.music)) errors.push(`${at(sc.settings.music.line)}: unknown music "${s.music}" (use ${[...ids.music].join(', ')})`);
    const needsProp = id !== 'opening' && !id.endsWith('opening');
    if (needsProp && !s.unlocks) errors.push(`${at(sc.line)}: "${id}" needs an "unlocks:" map prop`);
    if (s.unlocks && !ids.props.has(s.unlocks)) errors.push(`${at(sc.settings.unlocks.line)}: unknown prop "${s.unlocks}"`);

    const [minP, maxP] = quest ? QUEST_CUTSCENE_PANELS : CUTSCENE_PANELS;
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

    const [minMs, maxMs] = quest ? QUEST_CUTSCENE_MS : CUTSCENE_MS;
    if (sc.panels.length && (totalMs < minMs || totalMs > maxMs)) {
      errors.push(`${at(sc.line)}: "${id}" lasts about ${(totalMs / 1000).toFixed(0)}s (needs ${minMs / 1000}–${maxMs / 1000}s)`);
    }

    story.scenes[id] = { music: s.music, unlocks: s.unlocks ?? null, ms: Math.round(totalMs), panels };
  }

  for (const id of Object.keys(scenes)) {
    if (!SCENE_ORDER.includes(id) && id !== RIVALS_SCENE) errors.push(`${file}: unexpected scene "${id}"`);
  }
  return { story, errors };
}

/**
 * A racing story's "# Rivals" scene: exactly three rivals, each on a vehicle
 * the adventure's code defines (theme.race.vehicles), with at least three
 * pass-by lines and a cheer line.
 */
function compileRivals(sc, theme, file, errors) {
  const at = (line) => `${file}:${line}`;
  if (!sc) {
    errors.push(`${file}: missing scene "Rivals" (a racing adventure names its ${RIVAL_COUNT} rivals)`);
    return [];
  }
  if (sc.panels.length) errors.push(`${at(sc.line)}: "Rivals" has no panels, only "## Name" sections`);
  if (Object.keys(sc.settings).length) errors.push(`${at(sc.line)}: "Rivals" settings go under a "## Name"`);
  if (sc.rivals.length !== RIVAL_COUNT) errors.push(`${at(sc.line)}: "Rivals" names ${sc.rivals.length} rivals (needs exactly ${RIVAL_COUNT})`);
  const vehicles = Object.keys(theme.race?.vehicles ?? {});
  const seen = new Set();
  return sc.rivals.map((r) => {
    const where = at(r.line);
    const of = (key) => r.entries.filter((e) => e.key === key);
    const vehicle = of('vehicle');
    const pass = of('pass');
    const cheer = of('cheer');
    if (!/^[A-Z][A-Za-z'-]*(?: [A-Z][A-Za-z'-]*)?$/.test(r.name)) errors.push(`${where}: rival name "${r.name}" should be a name, e.g. "## Tilly"`);
    if (vehicle.length !== 1) errors.push(`${where}: ${r.name} needs one "vehicle:" line`);
    else if (!vehicles.includes(vehicle[0].value)) {
      errors.push(
        `${at(vehicle[0].line)}: unknown vehicle "${vehicle[0].value}" for ${r.name} (use ${vehicles.join(', ') || 'a vehicle the adventure defines'})`,
      );
    } else if (seen.has(vehicle[0].value)) errors.push(`${at(vehicle[0].line)}: each rival needs a vehicle of their own ("${vehicle[0].value}" is taken)`);
    else seen.add(vehicle[0].value);
    if (pass.length < MIN_PASS_LINES) errors.push(`${where}: ${r.name} has ${pass.length} "pass:" lines (needs at least ${MIN_PASS_LINES})`);
    if (cheer.length < 1) errors.push(`${where}: ${r.name} needs a "cheer:" line`);
    for (const e of [...pass, ...cheer]) checkBubble(e.value, `${at(e.line)}: ${e.key}`, errors);
    return { name: r.name, vehicle: vehicle[0]?.value ?? null, pass: pass.map((e) => e.value), cheer: cheer.map((e) => e.value) };
  });
}

/** Parses stories/strategies.md: "# <strategy id>" sections of "key: text" lines. */
export function parseStrategies(text, file) {
  const errors = [];
  const out = {};
  let cur = null;
  let comment = false;
  text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .forEach((raw, i) => {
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

  const allLevels = Object.keys(LEVEL_GROUPS).flatMap(levelsFor);
  for (const id of STRATEGY_IDS) {
    const s = out[id];
    if (!s) {
      errors.push(`${file}: missing strategy "${id}"`);
      continue;
    }
    // The intro line(s) the levels that teach this trick use.
    const intros = [...new Set(allLevels.filter((l) => levelStrategy(l) === id).map(introKey))];
    const need = ['name', ...intros, ...(isPickTrick(id) ? [] : ['card']), ...Object.keys(TEMPLATE_KEYS[id])];
    for (const key of need) if (!s[key]) errors.push(`${file}: "${id}" needs a "${key}:" line`);
    for (const [key, value] of Object.entries(s)) {
      if (!need.includes(key)) errors.push(`${file}: "${id}" has an unknown key "${key}"`);
      checkBubble(value, `${file}: ${id}.${key}`, errors, { templates: true });
      const allowed = TEMPLATE_KEYS[id][key] ?? [];
      for (const [, ph] of value.matchAll(/\{(\w+)\}/g)) {
        if (!allowed.includes(ph))
          errors.push(`${file}: "${id}.${key}" uses {${ph}}, which it doesn't have (use ${allowed.map((a) => `{${a}}`).join(' ') || 'no placeholders'})`);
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
// change the story files; \`npm run dev\`, \`npm run build\` and \`npm run stories\` rebuild it.

export const STORIES = ${JSON.stringify(stories, null, 2)};

export const STRATEGY_TEXT = ${JSON.stringify(strategies, null, 2)};
`;
  return { code, errors };
}

function main() {
  const { code, errors } = buildStories();
  if (errors.length) {
    console.error(`Story build failed:\n  ${errors.join('\n  ')}`);
    process.exit(1);
  }
  writeFileSync(OUT_FILE, code);
  console.log(`Wrote src/story/stories.gen.js (${THEMES.length} adventures).`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
