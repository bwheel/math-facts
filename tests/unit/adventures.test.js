// Run with: npm test
// Strategies, text pacing, music data, the story build and each adventure's data.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'vitest';

import { OPS, allFacts, factsFor, makeAdditionFact, makeSubtractionFact } from '../../src/game/facts.js';
import { LEVELS, levelsFor } from '../../src/game/levels.js';
import { LEADS, MUSIC_MOODS, TITLE_MUSIC, compileTrack, parseMelody, trackSpec, SCALES } from '../../src/audio/music.js';
import { CPS, holdMs, panelMs, sentenceCount, typingMs, wordCount } from '../../src/game/pacing.js';
import { QUEST_SCENE_IDS, SCENE_IDS, sceneAfter } from '../../src/game/storage.js';
import { QUESTS, QUEST_STOPS, getRound } from '../../src/game/quests.js';
import { STORIES, STRATEGY_TEXT } from '../../src/story/stories.gen.js';
import {
  BEST_ORDER,
  PICK_TRICK,
  STRATEGY_IDS,
  TRICKS,
  fillTemplate,
  fits,
  hintPlan,
  hintStrategy,
  introDemo,
  introKey,
  introTrick,
  isPickTrick,
  levelStrategy,
} from '../../src/game/strategies.js';
import { ANIMS, POSES, PROP_ANIMS, storyIds } from '../../src/story/story-kit.js';
import { THEMES } from '../../src/themes/index.js';
import { OUT_FILE, RACE_LEVEL_KEYS, buildStories, compileStory, parseStory } from '../../scripts/build-stories.mjs';
import { COUNTER_SHAPES } from '../../src/ui/visuals.js';

const f = makeAdditionFact;
const m = makeSubtractionFact;
const ADD = levelsFor('add');
const SUB = levelsFor('sub');

// ---------------------------------------------------------------- strategies

test('each level teaches its own strategy', () => {
  assert.deepEqual(ADD.map(levelStrategy), ['countOn', 'countOn', 'doubles', 'doublesPlusOne', 'tenFrame', 'addTen', 'addNine', 'makeTen', 'pickTrick']);
  assert.deepEqual(SUB.map(levelStrategy), [
    'countBack',
    'countUp',
    'thinkDoubles',
    'thinkDoublesPlusOne',
    'frameTakeAway',
    'tensAndOnes',
    'takeTen',
    'stopAtTen',
    'pickTrickSub',
  ]);
  assert.equal(TRICKS.add.length, 7, 'seven addition tricks');
  assert.equal(TRICKS.sub.length, 8, 'eight subtraction tricks');
  for (const op of OPS) assert.deepEqual([...BEST_ORDER[op]].sort(), [...TRICKS[op]].sort());
});

test("a level's own strategy fits every fact in its set (except the last trick with a 10)", () => {
  for (const lvl of [...ADD.slice(0, 7), ...SUB.slice(0, 7)]) {
    for (const fact of factsFor(lvl.op, lvl.set)) assert.ok(fits(levelStrategy(lvl), fact), `${lvl.op} ${lvl.num} ${fact.key}`);
  }
  for (const fact of factsFor('add', 'bridge10')) {
    assert.equal(fits('makeTen', fact), Math.max(fact.a, fact.b) < 10, fact.key);
  }
  for (const fact of factsFor('sub', 'backThrough10')) {
    assert.equal(fits('stopAtTen', fact), fact.b < 10 && fact.answer < 10, fact.key);
  }
});

test('every fact gets a hint on every stop, and the hint text fills in', () => {
  for (const op of OPS) {
    const rounds = [...levelsFor(op), ...QUEST_STOPS.filter((s) => s.quest < 4).map((s) => getRound(op, s.id))];
    for (const round of rounds) {
      for (const fact of allFacts(op)) {
        const s = hintStrategy(fact, round);
        assert.ok(BEST_ORDER[op].includes(s), `${op} ${round.id} ${fact.key}`);
        assert.ok(fits(s, fact));
        const plan = hintPlan(fact, s);
        const text = fillTemplate(STRATEGY_TEXT[s][plan.variant], plan);
        assert.ok(!/[{}]/.test(text), `${fact.key}: ${text}`);
        assert.ok(new RegExp(`\\b${fact.answer}\\b`).test(text), `the hint ends at the answer: ${text}`);
        for (const [key, n] of Object.entries(plan)) assert.ok(typeof n !== 'number' || n >= 0, `${fact.key} ${s} ${key}: ${n}`);
      }
    }
  }
});

test('subtraction level 9 picks the best strategy in the spec order', () => {
  const best = (a, b) => hintStrategy(m(a, b), SUB[8]);
  assert.equal(best(9, 2), 'countBack');
  assert.equal(best(3, 2), 'countBack', 'count back comes before count up');
  assert.equal(best(11, 9), 'countUp');
  assert.equal(best(12, 6), 'thinkDoubles');
  assert.equal(best(13, 6), 'thinkDoublesPlusOne');
  assert.equal(best(19, 9), 'thinkDoublesPlusOne', 'near doubles come before tens and ones');
  assert.equal(best(20, 10), 'thinkDoubles');
  assert.equal(best(14, 10), 'tensAndOnes');
  assert.equal(best(14, 4), 'tensAndOnes');
  assert.equal(best(15, 9), 'takeTen');
  assert.equal(best(8, 3), 'frameTakeAway');
  assert.equal(best(13, 5), 'stopAtTen');
});

test('subtraction levels 1–8 and quests use their own strategy when it fits, else the best one', () => {
  assert.equal(hintStrategy(m(3, 2), SUB[1]), 'countUp');
  assert.equal(hintStrategy(m(4, 2), SUB[2]), 'thinkDoubles');
  assert.equal(hintStrategy(m(5, 4), SUB[4]), 'frameTakeAway');
  assert.equal(hintStrategy(m(18, 9), SUB[6]), 'takeTen');
  assert.equal(hintStrategy(m(15, 8), SUB[7]), 'stopAtTen');
  assert.equal(hintStrategy(m(16, 10), SUB[7]), 'tensAndOnes', 'nothing to stop for with a 10');
  assert.equal(hintStrategy(m(9, 8), getRound('sub', 'q1s2')), 'countUp');
  assert.equal(hintStrategy(m(19, 9), getRound('sub', 'q3s1')), 'tensAndOnes');
  assert.equal(hintStrategy(m(16, 9), getRound('sub', 'q3s1')), 'takeTen');
});

test('subtraction hints match the spec examples', () => {
  const hint = (a, b) => {
    const s = hintStrategy(m(a, b), SUB[8]);
    const plan = hintPlan(m(a, b), s);
    return fillTemplate(STRATEGY_TEXT[s][plan.variant], plan);
  };
  assert.equal(hint(7, 1), 'Start at 7. Hop back one: 6.');
  assert.equal(hint(9, 2), 'Start at 9. Hop back, hop back: 8, 7.');
  assert.equal(hint(11, 9), 'Start at 9. Hop up: 10, 11. Count the hops: 2!');
  assert.equal(hint(12, 6), '6 + 6 = 12. Take away 6, and 6 is left!');
  assert.equal(hint(13, 6), '6 + 6 = 12. One more is 13. So 7 is left!');
  assert.equal(hint(13, 7), '6 + 6 = 12. One more is 13. So 6 is left!');
  assert.equal(hint(14, 4), '14 is 10 and 4. Take away the 4. That leaves 10!');
  assert.equal(hint(14, 10), '14 is 10 and 4. Take away the 10. That leaves 4!');
  assert.equal(hint(15, 9), '15 − 10 = 5. Put one back: 6!');
  assert.equal(hint(8, 3), 'Put 8 in the frame. Take 3 away. That leaves 5!');
  assert.equal(hint(13, 5), 'Take 3 to get to 10. Then take 2 more: 8!');
});

test('addition level 9 picks the best strategy in the spec order', () => {
  const all = ADD[8];
  assert.equal(all.set, 'all');
  assert.equal(hintStrategy(f(6, 2), all), 'countOn');
  assert.equal(hintStrategy(f(2, 2), all), 'countOn', 'count on comes before doubles');
  assert.equal(hintStrategy(f(6, 6), all), 'doubles');
  assert.equal(hintStrategy(f(7, 8), all), 'doublesPlusOne');
  assert.equal(hintStrategy(f(9, 10), all), 'doublesPlusOne', 'doubles plus one comes before add ten');
  assert.equal(hintStrategy(f(10, 4), all), 'addTen');
  assert.equal(hintStrategy(f(9, 6), all), 'addNine');
  assert.equal(hintStrategy(f(9, 9), all), 'doubles');
  assert.equal(hintStrategy(f(3, 5), all), 'tenFrame');
  assert.equal(hintStrategy(f(8, 5), all), 'makeTen');
});

test('addition levels 1–8 use their own strategy when it fits, else the best one', () => {
  assert.equal(hintStrategy(f(9, 1), ADD[0]), 'countOn');
  assert.equal(hintStrategy(f(2, 2), ADD[2]), 'doubles', 'level 3 uses doubles even for 2 + 2');
  assert.equal(hintStrategy(f(2, 1), ADD[3]), 'doublesPlusOne');
  assert.equal(hintStrategy(f(5, 5), ADD[4]), 'tenFrame', 'level 5 uses the ten-frame even for a double');
  assert.equal(hintStrategy(f(10, 9), ADD[5]), 'addTen');
  assert.equal(hintStrategy(f(9, 10), ADD[6]), 'addNine');
  assert.equal(hintStrategy(f(9, 2), ADD[6]), 'addNine');
  assert.equal(hintStrategy(f(8, 7), ADD[7]), 'makeTen');
  assert.equal(hintStrategy(f(10, 5), ADD[7]), 'addTen', 'nothing to move with a 10');
});

test('hint plans match the spec examples', () => {
  assert.equal(fillTemplate(STRATEGY_TEXT.doublesPlusOne.hint, hintPlan(f(7, 8), 'doublesPlusOne')), '7 + 7 = 14. One more makes 15!');
  assert.equal(fillTemplate(STRATEGY_TEXT.addNine.hint, hintPlan(f(9, 6), 'addNine')), '10 + 6 = 16. Take one away: 15!');
  assert.equal(fillTemplate(STRATEGY_TEXT.makeTen.hint, hintPlan(f(8, 5), 'makeTen')), 'Move 2 over to make 10. Then 10 + 3 = 13!');
  assert.equal(fillTemplate(STRATEGY_TEXT.countOn.hint2, hintPlan(f(6, 2), 'countOn')), 'Start at 6. Hop, hop: 7, 8.');
  assert.equal(hintPlan(f(2, 9), 'countOn').variant, 'hint2');
  assert.equal(hintPlan(f(1, 4), 'countOn').steps, '5');
  assert.deepEqual((({ other, sum }) => ({ other, sum }))(hintPlan(f(10, 10), 'addTen')), { other: 10, sum: 20 });
  assert.equal(hintPlan(f(9, 9), 'addNine').ten, 19);
});

test("intro examples come from each stop's set and fit its strategy", () => {
  for (const op of OPS) {
    for (const round of [...levelsFor(op), ...[1, 2, 3].map((q) => getRound(op, `q${q}s1`))]) {
      const where = `${op} ${round.id}`;
      const keys = new Set(factsFor(op, round.set).map((x) => x.key));
      for (const { strategy, facts } of introDemo(round)) {
        if (!isPickTrick(strategy)) assert.ok(facts.length >= 1 && facts.length <= 2, `${where}: one or two examples`);
        for (const fact of facts) {
          assert.ok(keys.has(fact.key), `${where} ${fact.key}`);
          assert.ok(fits(strategy, fact), `${where} ${fact.key}`);
        }
      }
    }
  }
  const plans = (lvl) => introDemo(lvl)[0].facts.map((x) => hintPlan(x, levelStrategy(lvl)));
  assert.deepEqual(
    [ADD[0], ADD[1]].map((l) => plans(l)[0].hops),
    [1, 2],
    'addition level 1 hops once, level 2 twice',
  );
  assert.deepEqual(
    plans(SUB[0]).map((p) => p.hops),
    [1, 2],
    'count back shows one fact of each',
  );
  assert.deepEqual(
    plans(SUB[5]).map((p) => p.variant),
    ['hintTen', 'hintOnes'],
    'and so does tens and ones',
  );
});

test('every stop has its strategy intro line', () => {
  for (const op of OPS) {
    for (const round of [...levelsFor(op), ...[1, 2, 3].map((q) => getRound(op, `q${q}s1`))]) {
      const { name, line } = introTrick(round, STRATEGY_TEXT);
      assert.ok(name && line && !/undefined/.test(name + line), `${op} ${round.id}`);
    }
  }
  assert.ok(STRATEGY_TEXT.countOn[introKey(ADD[0])]);
  assert.notEqual(STRATEGY_TEXT.countOn.intro1, STRATEGY_TEXT.countOn.intro2);
  assert.notEqual(STRATEGY_TEXT[PICK_TRICK.add].intro, STRATEGY_TEXT[PICK_TRICK.sub].intro);
});

// ---------------------------------------------------------------- pacing

test('typing speeds and reading holds follow the spec', () => {
  assert.deepEqual(CPS, { story: 30, hint: 40, phrase: 60 });
  assert.equal(Math.round(typingMs('abcdefghij', 30)), 333);
  assert.ok(typingMs('Hi. Hi.', 30) > typingMs('Hi  Hi ', 30), 'pauses after punctuation');
  assert.equal(wordCount("Let's go, adventurer! 10 + 3 = 13."), 6);
  assert.equal(sentenceCount('Oh no! The pearl is gone. Where is it?'), 3);
  assert.equal(holdMs([{ text: 'Hi there.' }]), 5000, 'at least 5 seconds');
  assert.equal(holdMs([{ text: 'one two three four five six seven eight' }]), 6000, '0.75 seconds per word');
  assert.ok(panelMs([{ text: 'Hi there.' }], 2000) > 7000);
});

// ---------------------------------------------------------------- music

test('melodies parse and every track compiles for every adventure', () => {
  const m = parseMelody("1 . 3 - | 5' 1,", 60, SCALES.major);
  assert.deepEqual(m.notes, [
    { step: 0, midi: 60, len: 1 },
    { step: 2, midi: 64, len: 2 },
    { step: 4, midi: 79, len: 1 },
    { step: 5, midi: 48, len: 1 },
  ]);
  assert.throws(() => parseMelody('1 9', 60, SCALES.major));
  for (const t of THEMES) {
    const ids = ['map', ...LEVELS.map((l) => `level${l.num}`), ...MUSIC_MOODS];
    for (const id of ids) {
      const c = compileTrack(trackSpec(t.music, id));
      assert.ok(c.length >= 8 && c.events.length === c.length, `${t.id} ${id}`);
    }
    const map = trackSpec(t.music, 'map');
    const levels = LEVELS.map((l) => trackSpec(t.music, `level${l.num}`));
    assert.ok(
      levels.every((l) => l.volume / map.volume === 0.4),
      'level loops play at 40% of the map volume',
    );
    assert.equal(levels.length, 9);
    assert.equal(new Set(levels.map((l) => l.melody)).size, 9, `${t.id}: each level has its own melody`);
    assert.equal(new Set(levels.map((l) => l.bpm)).size, 9, `${t.id}: and its own tempo`);
    assert.deepEqual(
      levels.map((l) => l.bpm),
      [...levels.map((l) => l.bpm)].sort((a, b) => a - b),
      'tension builds a little',
    );
  }
  const leads = new Set(THEMES.map((t) => `${t.music.lead}/${t.music.drums}/${t.music.root}`));
  assert.equal(leads.size, THEMES.length, 'each adventure has its own instruments and key');
});

test('quest loops are faster and brighter than level loops, and speed up at each stop', () => {
  for (const t of THEMES) {
    const level = trackSpec(t.music, 'level1');
    for (const q of QUESTS) {
      const stops = [1, 2, 3].map((s) => trackSpec(t.music, `quest${q.num}s${s}`));
      for (const spec of stops) {
        assert.ok(compileTrack(spec).length >= 8);
        assert.ok(spec.bpm > t.music.levelBpm, `${t.id} quest ${q.num}: faster than the level loops`);
        assert.deepEqual(spec.scale, SCALES.major, 'bright: a major scale');
      }
      assert.ok(stops[0].bpm < stops[1].bpm && stops[1].bpm < stops[2].bpm, 'tempo steps up per stop');
    }
    assert.ok(trackSpec(t.music, 'quest1s1').volume <= trackSpec(t.music, 'map').volume, 'light, like the level loops');
    assert.ok(level.bpm > 0);
    assert.equal(new Set(QUESTS.map((q) => trackSpec(t.music, `quest${q.num}s1`).melody)).size, 4, `${t.id}: four quest loops`);
  }
});

test("the shared title theme passes its melody through all twelve lead instruments, in the adventures' order", () => {
  assert.equal(LEADS.length, 12);
  assert.deepEqual(
    LEADS,
    THEMES.map((t) => t.music.lead),
    'one lead per adventure',
  );
  const spec = trackSpec(TITLE_MUSIC, 'title');
  const c = compileTrack(spec);
  const insts = new Set(
    c.events
      .flat()
      .filter((e) => e.voice === 'lead')
      .map((e) => e.inst),
  );
  assert.deepEqual([...insts].sort(), [...LEADS].sort());
});

// ---------------------------------------------------------------- story build

test('the story files build without errors, and the tests use a fresh build', () => {
  const { code, errors } = buildStories();
  assert.deepEqual(errors, []);
  assert.equal(readFileSync(OUT_FILE, 'utf8'), code, 'stale src/story/stories.gen.js; run: npm run stories');
});

const undersea = THEMES.find((t) => t.id === 'undersea');
const okStory = readFileSync(new URL('../../stories/undersea.md', import.meta.url), 'utf8');
const errorsFor = (text) => compileStory(parseStory(text, 'x.md'), undersea, 'x.md').errors;

test('the story build accepts a good story', () => {
  assert.deepEqual(errorsFor(okStory), []);
});

test('the story build fails with clear messages', () => {
  /** @type {[string, RegExp][]} */
  const cases = [
    [okStory.replace(/# After 3[\s\S]*?(?=# Level 4)/, ''), /missing scene "After 3"/],
    [okStory.replace(/# Level 9[\s\S]*?(?=# Ending)/, ''), /missing scene "Level 9"/],
    [okStory.replace('# Level 9', '# Level 10'), /unknown scene "Level 10"/],
    [
      okStory.replace('Oh no! The Glow Pearl is gone.', 'Oh no! One two three four five six seven eight nine ten eleven twelve thirteen fourteen.'),
      /bubble has 2\d words \(max 20\)/,
    ],
    [okStory.replace('Oh no! The Glow Pearl is gone.', 'Oh no! Oh no! Oh no!'), /bubble has \d sentences \(max 3\)/],
    [okStory.replace('props: seahorse:enter', 'props: dragon:enter'), /unknown prop "dragon"/],
    [okStory.replace('props: seahorse:enter', 'props: seahorse:explode'), /unknown prop action "explode"/],
    [okStory.replace('pose: thinking', 'pose: sleepy'), /unknown pose "sleepy"/],
    [okStory.replace('music: mystery', 'music: spooky'), /unknown music "spooky"/],
    [okStory.replace('beat: swim-down', 'beat: teleport'), /unknown beat "teleport"/],
    [okStory.replace('backdrop: trench', 'backdrop: volcano'), /unknown backdrop "volcano"/],
    [okStory.replace('action: chest-opens', 'action: nope'), /unknown action "nope"/],
    [okStory.replace('unlocks: chest', 'unlocks: castle'), /unknown prop "castle"/],
    [okStory.replace('props: whale:enter', 'props: whale:enter, kraken'), /unknown prop "kraken"/],
    [okStory.replace('guide: Ollie', 'guide: Olive'), /guide "Olive" should be "Ollie"/],
    [okStory.replace('retry: The tide washed', 'redo: The tide washed'), /needs a "retry:" line/],
    [okStory.replace('## Panel\nbackdrop: reef-dim\npose: thinking\nprops: glow-sand\n', ''), /has 2 panels \(needs 3–5\)/],
    [okStory.replace('Will you help me find the pearl', 'Crab: Hi!\n\nSeahorse: Hello!\n\nWill you help me find the pearl'), /panel has 3 bubbles \(max 2\)/],
    [
      okStory.replace(
        /(# Opening\nmusic: mystery\n)/,
        '$1\n## Panel\npose: happy\n\nOne more panel with a few more words to read here.\n\n## Panel\npose: happy\n\nAnd one more panel with a few more words to read.\n',
      ),
      /has 6 panels/,
    ],
  ];
  for (const [text, pattern] of cases) {
    const errs = errorsFor(text);
    assert.ok(
      errs.some((e) => pattern.test(e)),
      `${pattern}: ${errs.join(' | ') || 'no errors'}`,
    );
  }
});

test('the story build checks quests', () => {
  /** @type {[string, RegExp][]} */
  const cases = [
    [okStory.replace(/# Quest 2 Stop 3[\s\S]*?(?=# Quest 2 Ending)/, ''), /missing scene "Quest 2 Stop 3"/],
    [okStory.replace(/# Quest 3 Opening[\s\S]*?(?=# Quest 3 Stop 1)/, ''), /missing scene "Quest 3 Opening"/],
    [okStory.replace('name: Seahorse Race\n', ''), /"Quest 1" needs a "name:" line/],
    [okStory.replace('icon: crab\n', ''), /"Quest 2" needs a "icon:" line/],
    [okStory.replace('icon: crab', 'icon: 🦀'), /quest icon "🦀" should name an icon file in assets\/icons\/undersea\//],
    [okStory.replace('icon: crab', 'icon: lobster'), /quest icon "lobster" has no file: assets\/icons\/undersea\/lobster\.svg/],
    [okStory.replace('icon: crab', 'icon: kelp-forest/../../ui/gear'), /should name an icon file/],
    [okStory.replace('name: Echo Song', 'name: The Very Long Echo Song'), /quest name .* is over 4 words/],
    [okStory.replace('unlocks: shell-pile\n', ''), /"quest2ending" needs an "unlocks:" map prop/],
    [okStory.replace('intro: Ready to race, adventurer? Swim fast!', "intro: This time it's {set}!"), /"\{set\}" can't be used here/],
    [
      okStory.replace(
        /(# Quest 1 Opening\nmusic: adventure\n)/,
        '$1\n## Panel\npose: happy\n\nOne more panel to read.\n\n## Panel\npose: happy\n\nAnd one more panel.\n',
      ),
      /"quest1opening" has 5 panels \(needs 3–4\)/,
    ],
  ];
  for (const [text, pattern] of cases) {
    assert.notEqual(text, okStory, `${pattern}: the test edit applies`);
    const errs = errorsFor(text);
    assert.ok(
      errs.some((e) => pattern.test(e)),
      `${pattern}: ${errs.join(' | ') || 'no errors'}`,
    );
  }
  const short = okStory.replace(
    /# Quest 1 Ending[\s\S]*?(?=# Quest 2\n)/,
    '# Quest 1 Ending\nmusic: happy\nunlocks: kelp-flags\n\n## Panel\n\nYay!\n\n## Panel\n\nYay!\n\n## Panel\n\nYay!\n\n',
  );
  assert.ok(errorsFor(short).some((e) => /"quest1ending" lasts about \d+s \(needs 30–60s\)/.test(e)));
});

test('the story build checks cutscene length', () => {
  const short = okStory.replace(
    /# After 1[\s\S]*?(?=# Level 2)/,
    '# After 1\nmusic: happy\nunlocks: glow-sand\n\n## Panel\n\nYay!\n\n## Panel\n\nYay!\n\n## Panel\n\nYay!\n\n',
  );
  assert.ok(errorsFor(short).some((e) => /"after1" lasts about \d+s \(needs 30–90s\)/.test(e)));
});

test('a paragraph with "Name:" gives another character the line', () => {
  const { story } = compileStory(parseStory(okStory, 'x.md'), undersea, 'x.md');
  const bubbles = story.scenes.after2.panels[1].bubbles;
  assert.deepEqual(bubbles[0].speaker, 'Seahorse');
  assert.equal(story.scenes.opening.panels[0].bubbles[0].speaker, null, 'no speaker: the guide');
});

// ---------------------------------------------------------------- adventures

test('every adventure has a full story', () => {
  for (const t of THEMES) {
    const s = STORIES[t.id];
    assert.ok(s, t.id);
    assert.equal(s.guide, t.guide.name);
    for (const key of ['title', 'goal', 'hello']) assert.ok(s[key], `${t.id} ${key}`);
    for (const id of SCENE_IDS) {
      assert.ok(s.scenes[id].panels.length >= 3, `${t.id} ${id}`);
      assert.ok(s.scenes[id].ms >= 30000 && s.scenes[id].ms <= 90000);
    }
    // Racing adventures have a results line for each place instead of pass.
    const lineKeys = t.kind === 'racing' ? RACE_LEVEL_KEYS : ['intro', 'pass', 'retry'];
    assert.equal(s.kind, t.kind === 'racing' ? 'racing' : 'story', `${t.id}: kind`);
    for (const lvl of LEVELS) {
      for (const key of lineKeys) assert.ok(s.scenes[`level${lvl.num}`][key], `${t.id} level${lvl.num} ${key}`);
      assert.ok(s.scenes[sceneAfter(lvl)].unlocks, `${t.id}: a map prop for every chapter`);
    }
    assert.equal(new Set(LEVELS.map((l) => s.scenes[sceneAfter(l)].unlocks)).size, 9, `${t.id}: a different prop at each stop`);
    assert.equal(SCENE_IDS.length, 10, 'opening, after 1–8 and the ending');
    assert.ok(/adventurer/.test(JSON.stringify(s)), 'the guide calls the player "adventurer"');
  }
});

/** The quest names in the spec, per adventure, with the icon drawn for each (the spec's emoji in the comments). */
const QUEST_NAMES = {
  undersea: ['race-flag Seahorse Race', 'crab Shell Sort', 'music-note Echo Song', 'sparkles Glow Relay'], // 🏁 🦀 🎵 ✨
  space: ['crate Docking Drill', 'race-flag Rover Rally', 'crystal Crystal Catch', 'shooting-star Star Shower'], // 📦 🏁 💎 🌠
  dinosaurs: ['wind Dragonfly Dash', 'lily-pad Lily Pad Hop', 'megaphone Echo Game', 'dancer Stomp Dance'], // 💨 🪷 📣 💃
  jungle: ['firefly-jar Firefly Round-Up', 'canoe Raft Run', 'sun-tile Tile Trail', 'drum Drum Circle'], // 🫙 🛶 🔆 🥁
  rainbow: ['carrot Bunny Hop Race', 'bell Crystal Chimes', 'basket Wish Catch', 'paint-palette Cloud Painting'], // 🥕 🔔 🧺 🎨
  construction: ['umbrella Rain Race', 'bricks Brick Tower Challenge', 'elevator Elevator Express', 'light-bulb Festival Lights'], // ☔ 🧱 🛗 💡
  speedway: ['wrench Pit Stop Dash', 'gecko Gecko Grand Prix', 'shooting-star Starlight Sprint', 'party-popper Victory Lap'],
  river: ['fish Fish Race', 'frog Frog Relay', 'wave Falls Whoosh', 'lantern-boat Lantern Parade'],
  slopes: ['skier Slalom Sprint', 'gem Icicle Run', 'penguin Penguin Slide', 'cupcake Cupcake Delivery'],
  balloon: ['kite Kite Chase', 'feather Goose Glide', 'raindrop Raindrop Race', 'flower Bloom Parade'],
  park: ['bell Bell Ring Relay', 'acorn Acorn Hunt', 'ice-cream Ice Cream Dash', 'balloon-bunch Party Parade'],
  railway: ['apple Apple Express', 'maze Maze Run', 'honey Honey Hurry', 'ticket Fair Rides'],
};

test('every adventure has four bonus quests with their own stories', () => {
  for (const t of THEMES) {
    const s = STORIES[t.id];
    assert.deepEqual(
      QUESTS.map((q) => `${s.scenes[`quest${q.num}`].icon} ${s.scenes[`quest${q.num}`].name}`),
      QUEST_NAMES[t.id],
      t.id,
    );
    for (const id of QUEST_SCENE_IDS) {
      const sc = s.scenes[id];
      assert.ok(sc.panels.length >= 3 && sc.panels.length <= 4, `${t.id} ${id}: 3–4 panels`);
      assert.ok(sc.ms >= 30000 && sc.ms <= 60000, `${t.id} ${id}: half a minute to a minute`);
    }
    const chapterProps = new Set(LEVELS.map((l) => s.scenes[sceneAfter(l)].unlocks));
    const questProps = QUESTS.map((q) => s.scenes[`quest${q.num}ending`].unlocks);
    assert.equal(new Set(questProps).size, 4, `${t.id}: a prop for each quest`);
    for (const id of questProps) assert.ok(!chapterProps.has(id), `${t.id}: quest prop ${id} is its own`);
    for (const stop of QUEST_STOPS) {
      const lines = s.scenes[`quest${stop.quest}stop${stop.stop}`];
      for (const key of t.kind === 'racing' ? RACE_LEVEL_KEYS : ['intro', 'pass', 'retry']) assert.ok(lines[key], `${t.id} ${stop.id} ${key}`);
      if (stop.quest !== 4) assert.ok(!lines.intro.includes('{set}'), `${t.id} ${stop.id}`);
    }
  }
});

test('every id a story uses exists in its adventure', () => {
  for (const t of THEMES) {
    const ids = storyIds(t);
    for (const [sid, scene] of Object.entries(STORIES[t.id].scenes)) {
      if (!scene.panels) continue;
      if (scene.unlocks) assert.ok(ids.props.has(scene.unlocks), `${t.id} ${sid} unlocks`);
      for (const p of scene.panels) {
        assert.ok(ids.backdrops.has(p.backdrop), `${t.id} ${sid} backdrop ${p.backdrop}`);
        assert.ok(ids.poses.has(p.pose), `${t.id} ${sid} pose`);
        for (const pr of p.props) assert.ok(ids.props.has(pr.id), `${t.id} ${sid} prop ${pr.id}`);
        if (p.action) assert.ok(ids.actions.has(p.action), `${t.id} ${sid} action`);
        if (p.beat) assert.ok(ids.beats.has(p.beat), `${t.id} ${sid} beat`);
      }
    }
  }
});

test('every adventure provides its guide, map, props and music', () => {
  for (const t of THEMES) {
    const where = `adventure ${t.id}`;
    assert.ok(t.guide.name && t.guide.voice > 0, `${where}: guide`);
    assert.ok(t.playerIcon.startsWith('<svg'), `${where}: player icon`);
    assert.ok(COUNTER_SHAPES.includes(t.counter.shape) && t.counter.colors.length === 2, `${where}: counters`);

    const m = t.map;
    assert.equal(m.stops.length, LEVELS.length, `${where}: one stop per level`);
    assert.equal(m.via.length, LEVELS.length - 1, `${where}: a path between each pair of stops`);
    assert.ok(['curve', 'road', 'arc'].includes(m.style), `${where}: path style`);
    const [w, h] = m.size;
    for (const [x, y] of [...m.stops, ...m.via.flat()]) assert.ok(x >= 0 && x <= w && y >= 0 && y <= h, `${where}: point inside the world`);
    assert.ok(/^#[0-9a-f]{6}$/i.test(m.fog), `${where}: fog color`);
    assert.equal(typeof m.world(), 'string', `${where}: world art`);
    if (m.labels) assert.ok(m.labels.length === LEVELS.length && m.labels.every((s) => s === 'left' || s === 'right'));
    assert.equal(m.quests.length, QUESTS.length, `${where}: four quest branches`);
    for (const b of m.quests) {
      assert.equal(b.stops.length, 3, `${where}: three stops per branch`);
      for (const [x, y] of [...b.stops, ...(b.via ?? []).flat(), ...(b.prop ? [b.prop] : [])]) {
        assert.ok(x >= 0 && x <= w && y >= 0 && y <= h, `${where}: branch point ${x},${y} inside the world`);
      }
      if (b.via) assert.ok(b.via.length <= 3);
      if (b.labels) assert.ok(b.labels.length === 3 && b.labels.every((s) => s === 'left' || s === 'right'));
    }

    const s = t.story;
    for (const [id, art] of Object.entries(s.props)) assert.ok(art.length > 40, `${where}: prop ${id}`);
    for (const [id, a] of Object.entries(s.actions)) {
      assert.ok(ANIMS.includes(a.anim), `${where}: action ${id} anim`);
      assert.ok(a.target === 'guide' || a.target === 'scene' || a.target in s.props, `${where}: action ${id} target`);
    }
    for (const [id, b] of Object.entries(s.beats)) {
      assert.ok(ANIMS.includes(b.anim) && b.ms >= 1000 && b.ms <= 3000, `${where}: beat ${id} is 1–3 seconds`);
    }
    for (const id of Object.keys(s.backdrops)) assert.ok(typeof s.backdrops[id] === 'object', `${where}: backdrop ${id}`);

    assert.ok(t.music.root > 40 && t.music.root < 80 && t.music.levelBpm > 0, `${where}: music`);
    assert.equal(typeof t.music.files, 'object', `${where}: audio file overrides`);
  }
  assert.ok(PROP_ANIMS.every((a) => ANIMS.includes(a)));
  assert.deepEqual(POSES, ['idle', 'happy', 'oops', 'cheer', 'thinking', 'surprised']);
});

test('strategy text has a name, intro and card for each trick', () => {
  for (const id of STRATEGY_IDS) {
    assert.ok(STRATEGY_TEXT[id].name, id);
    const intros = id === 'countOn' ? ['intro1', 'intro2'] : ['intro'];
    for (const key of intros) assert.ok(STRATEGY_TEXT[id][key], `${id}.${key}`);
    if (!isPickTrick(id)) assert.ok(STRATEGY_TEXT[id].card, id);
  }
});
