'use strict';

// Szesc scen panelu (NOWY_WYGLAD E2; DESIGN.md 4.1b): scena pokazuje dane zakladki i nic poza nimi, wiec
// inna wartosc daje inny rysunek, a brak danych nie daje zadnego. Test pilnuje tez wysokosci, wagi najciezszych
// danych, ruchu tylko tam, gdzie system na niego pozwala, i tego, ze nazwa z danych nie staje sie znacznikiem.

const assert = require('node:assert/strict');
const { before, test } = require('node:test');

const { LETTERS } = require('../letters.mjs');
const { FEATURED, GROUPS, iconName } = require('../theme.mjs');
const { COMMAND_ICONS } = require('../icons-commands.mjs');
const { MOD_ICONS } = require('../icons-mods.mjs');
const { MAX_CHARS, heightFor, sceneIn } = require('../scene.mjs');
const { sceneNow } = require('../scene-now.mjs');
const { sceneCosts } = require('../scene-costs.mjs');
const { sceneDocs } = require('../scene-docs.mjs');
const { sceneCommands } = require('../scene-commands.mjs');
const { sceneMap } = require('../scene-map.mjs');
const { BOARD_PHRASES, sceneHelp } = require('../scene-help.mjs');

/** The app shows a drawing of this many characters or more as its description only. */
const SVG_LIMIT = 131072;
const WIDTHS = [232, 345, 405, 450, 502, 705];
const count = (s, re) => (s.match(re) ?? []).length;

let roadTiles; // a TypeScript module of the pane: imported, not required
before(async () => { ({ roadTiles } = await import('../../../../panel/hooks/plan-road.ts')); });

// ---------- the data ----------

const stagesOf = (all, now) => Array.from({ length: all }, (_, i) => ({ id: `E${i + 1}`, state: i < now ? 'done' : i === now ? 'now' : i === now + 1 ? 'ready' : 'wait' }));
/** The road of a plan as the pane gives it to a scene. */
const road = (all, now) => (tiles) => roadTiles(stagesOf(all, now), '', `E${now + 1}`, tiles);
const agentsOf = (all) => Array.from({ length: all }, (_, i) => ({ role: ['developer', 'tester', 'reviewer'][i % 3], hue: i % 8 }));
const tools = (names, off = []) => names.map((name) => ({ icon: COMMAND_ICONS[name], isOff: off.includes(name) }));
const doc = (name, o = {}) => ({ path: `docs/${name}`, name, isEdited: false, isHot: false, isNew: false, ...o });
const cost = (key, left, tone, value, label) => ({ key, left, tone, value, label, title: `${label}: ${value}` });

const COSTS = [cost('cost', 1, 'ok', '$12.48', 'ta sesja'), cost('five', 0.62, 'ok', '62 %', 'limit 5 h'), cost('week', 0.08, 'bad', '8 %', 'tydzień'), cost('cache', 0.4, 'mid', '24 min', 'cache')];
const DOCS = [doc('STATE.md', { isEdited: true }), doc('MAPA.md'), doc('DZIENNIK.md')];
const firstDoc = (o) => ({ groups: [{ key: 'core', docs: [{ ...DOCS[0], ...o }, ...DOCS.slice(1)] }] });
const PHRASES = [{ phrase: 'sprawdź status', isReading: true }, { phrase: 'kończymy na dziś', isReading: false }];

/** Each scene with small, usual data; `o` changes one value of it. */
const SCENES = {
  now: (px, o = {}) => sceneNow({ px, project: { name: 'RelAI', branch: 'main' }, stages: 7, tiles: road(7, 1), isWorking: true, agents: agentsOf(1), ...o }),
  commands: (px, o = {}) => sceneCommands({ px, featured: { icon: COMMAND_ICONS.stage, name: 'Etap planu', hue: 'amber' }, groups: [{ label: 'Praca', tools: tools(['crew', 'branch']) }], ...o }),
  costs: (px, o = {}) => sceneCosts({ px, objects: COSTS, ...o }),
  docs: (px, o = {}) => sceneDocs({ px, isMoving: false, groups: [{ key: 'core', docs: DOCS }], ...o }),
  map: (px, o = {}) => sceneMap({ px, stages: 7, closed: 1, tiles: road(7, 1), branches: [{ stage: 'E3', isOpen: true }], ...o }),
  help: (px, o = {}) => sceneHelp({ px, phrases: PHRASES, ...o }),
};

/** One value changed at a time, per scene. */
const changes = () => ({
  now: {
    project: { project: { name: 'Inny', branch: 'main' } }, branch: { project: { name: 'RelAI', branch: 'e2' } }, work: { isWorking: false },
    agents: { agents: agentsOf(2) }, stage: { tiles: road(7, 2) }, 'no plan': { stages: 0 },
  },
  commands: {
    featured: { featured: { icon: COMMAND_ICONS.stage, name: 'Popraw prompt', hue: 'amber' } }, hue: { featured: { icon: COMMAND_ICONS.stage, name: 'Etap planu', hue: 'teal' } },
    'no featured': { featured: null }, off: { groups: [{ label: 'Praca', tools: tools(['crew', 'branch'], ['branch']) }] },
    tool: { groups: [{ label: 'Praca', tools: tools(['crew', 'audit']) }] }, label: { groups: [{ label: 'Wiedza', tools: tools(['crew', 'branch']) }] },
  },
  costs: Object.fromEntries(Object.entries({ left: 0.3, tone: 'mid', value: '30 %', label: 'pięć godzin', title: 'inny opis' })
    .map(([key, v]) => [key, { objects: COSTS.map((x, i) => (i === 1 ? { ...x, [key]: v } : x)) }])),
  docs: {
    edited: firstDoc({ isEdited: false }), new: firstDoc({ isNew: true }), hot: firstDoc({ isHot: true }), name: firstDoc({ name: 'MAPA.md' }),
    more: { groups: [{ key: 'core', docs: [...DOCS, doc('LEKCJE.md')] }] }, group: { groups: [{ key: 'plans', docs: DOCS }] },
  },
  map: {
    closed: { closed: 2 }, stage: { tiles: road(7, 2) }, 'closed branch': { branches: [{ stage: 'E3', isOpen: false }] }, 'branch of another': { branches: [{ stage: 'E4', isOpen: true }] },
    'second branch': { branches: [{ stage: 'E3', isOpen: true }, { stage: 'E3', isOpen: true }] }, 'no branch': { branches: [] },
  },
  help: { phrase: { phrases: [PHRASES[0], { phrase: 'zapisz pracę', isReading: false }] }, mark: { phrases: [{ ...PHRASES[0], isReading: false }, PHRASES[1]] }, fewer: { phrases: [PHRASES[0]] } },
});

// ---------- the checks, each with its planted defect ----------

/** Tags in order, over any quotes: `use`, `path` … with their attributes; styles are not tags. */
const TAG = /<(\/)?([a-zA-Z]+)((?:\s+[\w:-]+=(?:"[^"<]*"|'[^'<]*'))*)\s*(\/)?>/g;
/** What is wrong with a drawing as a document: a tag not closed in its order, a loose `<`, a number that is not one. */
function faults(svg) {
  const open = [];
  const found = [];
  for (const [, isEnd, name, , isEmpty] of svg.matchAll(TAG)) {
    if (isEnd) { const last = open.pop(); if (last !== name) found.push(`</${name}> closes ${last}`); } else if (!isEmpty) open.push(name);
  }
  if (open.length) found.push(`left open: ${open.join(' ')}`);
  if (svg.replace(TAG, '').includes('<')) found.push('a loose <');
  return [...found, ...(svg.match(/NaN|undefined|Infinity|null/g) ?? [])];
}

test('the check of a drawing reports a loose sign, an open tag and a wrong number', () => {
  assert.deepEqual(faults('<svg a="1"><g><path d="M0 0"/></g></svg>'), []);
  assert.deepEqual(faults('<svg><title><script>"&</title></svg>'), ['</title> closes script', '</svg> closes title', 'left open: svg']);
  assert.deepEqual(faults('<svg><title>a < b</title></svg>'), ['a loose <']);
  assert.deepEqual(faults('<svg><path d="MNaN 0"/></svg>'), ['NaN']);
});

const ALLOWED = '@media (prefers-reduced-motion:no-preference){';
/** The drawing apart from what stands under the motion the system allows, and that part; braces matched one by one. */
function split(svg) {
  let rest = '';
  let allowed = '';
  let at = 0;
  for (let from = svg.indexOf(ALLOWED); from >= 0; from = svg.indexOf(ALLOWED, at)) {
    let i = from + ALLOWED.length;
    for (let depth = 1; depth > 0; i += 1) {
      if (i >= svg.length) throw new Error('a block without its end');
      depth += svg[i] === '{' ? 1 : svg[i] === '}' ? -1 : 0;
    }
    rest += svg.slice(at, from);
    allowed += svg.slice(from + ALLOWED.length, i - 1);
    at = i;
  }
  return { rest: rest + svg.slice(at), allowed };
}
/** Animations that play whatever the system says; a delay alone moves nothing. */
const unguarded = (svg) => split(svg).rest.match(/animation(?:-name)?\s*:\s*(?!none)[^;}"']+/g) ?? [];
/** Classes that things of the drawing have and that move without an end, without the pointer. */
function endless(svg) {
  const used = new Set([...svg.matchAll(/ class=["']([^"']+)["']/g)].flatMap(([, names]) => names.split(' ')));
  return [...split(svg).allowed.matchAll(/([^{}]+)\{animation:([^}]*)\}/g)].filter(([, , how]) => how.includes('infinite'))
    .flatMap(([, selectors]) => selectors.split(',')).filter((s) => s.startsWith('.') && used.has(s.slice(1))).map((s) => s.slice(1));
}

test('the check of motion reports an animation past the end of its block, and only that one', () => {
  const inside = `${ALLOWED}@keyframes a{0%{opacity:0}100%{opacity:1}}.a{animation:a 1s infinite}}`;
  assert.deepEqual(unguarded(`<style>${inside}</style><g class="a" style="animation-delay:.2s"/>`), []);
  assert.deepEqual(unguarded(`<style>${inside}.b{animation:b 1s}</style>`), ['animation:b 1s']);
  assert.deepEqual(unguarded(`<style>${inside}${inside}</style><g style="animation-name:b"/>`), ['animation-name:b']);
  assert.deepEqual(endless(`<style>${inside}</style><g class="a"/>`), ['a']);
  assert.deepEqual(endless(`<style>${inside}</style><g class="b"/>`), []);
  assert.throws(() => split(`<style>${ALLOWED}.a{animation:a 1s}</style>`));
});

test('one other value gives another drawing, the same data the same one', () => {
  const all = changes();
  for (const [name, draw] of Object.entries(SCENES)) {
    const usual = draw(450).svg;
    assert.equal(draw(450).svg, usual, `${name}: twice`);
    for (const [what, o] of Object.entries(all[name])) assert.notEqual(draw(450, o)?.svg, usual, `${name}: ${what}`);
  }
});

test('a figure of the costs is painted by its state', () => {
  const painted = (tone) => ['t', 'run', 'bad'].filter((v) => new RegExp(`fill=["']var\\(--${v}\\)`).test(SCENES.costs(450, { objects: [{ ...COSTS[1], tone }] }).svg));
  assert.deepEqual(['ok', 'mid', 'bad', 'none'].map((tone) => painted(tone).join()), ['t', 'run', 'bad', 't']);
});

test('with nothing to show there is no scene', () => {
  for (const px of WIDTHS) {
    assert.equal(SCENES.help(px, { phrases: [] }), null);
    assert.equal(SCENES.costs(px, { objects: [] }), null);
    for (const groups of [[], [{ key: 'core', docs: [] }]]) assert.equal(SCENES.docs(px, { groups }), null);
    for (const groups of [[], [{ label: 'Praca', tools: [] }]]) assert.equal(SCENES.commands(px, { featured: null, groups }), null);
    assert.equal(SCENES.map(px, { stages: 0, closed: 0, tiles: () => [], branches: [] }), null);
  }
});

test('without a plan the scene of now still has the signpost and the start of a road', () => {
  const bare = SCENES.now(450, { stages: 0, tiles: () => assert.fail('no stage to draw'), agents: [] });
  assert.match(bare.svg, /id=["']fade["'].*url\(#fade\)/);
  assert.notEqual(SCENES.now(450, { stages: 0, agents: [], project: { name: 'Inny', branch: 'main' } }).svg, bare.svg, 'the name on the signpost');
  assert.doesNotMatch(SCENES.now(450).svg, /#fade/);
});

test('a scene is as tall as its width allows, and there is none under 200 px', () => {
  const STEPS = [[199, 0], [200, 66], [299, 66], [300, 84], [419, 84], [420, 100], [705, 100]];
  for (const [px, height] of STEPS) {
    assert.equal(heightFor(px), height, `${px}`);
    for (const [name, draw] of Object.entries(SCENES)) {
      const made = draw(px);
      if (!height) { assert.equal(made, null, `${name} at ${px}`); continue; }
      assert.deepEqual([made.width, made.height], [px, height], `${name} at ${px}`);
      assert.match(made.svg, new RegExp(`^<svg [^>]*width=["']${px}["'] height=["']${height}["'] viewBox=["']0 0 ${px} ${height}["']>`), `${name} at ${px}`);
      assert.deepEqual(faults(made.svg), [], `${name} at ${px}`);
    }
  }
});

const MANY_DOCS = ['core', 'knowledge', 'plan', 'plans', 'other', 'resources', 'archive', 'inna'].map((key, g) => ({
  key, docs: Array.from({ length: 30 }, (_, i) => doc(`${key}_${i}_DOKUMENT_O_DLUGIEJ_NAZWIE.md`, { isEdited: i < 5, isHot: i === 0, isNew: i === 1, path: `docs/${g}/${i}.md` })),
}));
const LONG = 'przygotuj plan przebudowy całego panelu i rozpisz go na etapy z szacunkiem czasu oraz ryzykami';
const HEAVY = {
  now: (px, o = {}) => SCENES.now(px, { project: { name: 'Projekt o bardzo długiej nazwie katalogu', branch: 'feat/bardzo-dluga-nazwa-galezi' }, stages: 16, tiles: road(16, 8), agents: agentsOf(12), ...o }),
  commands: (px, o = {}) => SCENES.commands(px, {
    featured: { icon: COMMAND_ICONS.stage, name: LONG, hue: 'amber' },
    groups: [{ label: 'Komendy', tools: tools(Object.keys(COMMAND_ICONS)) }, { label: 'Mody', tools: Object.values(MOD_ICONS).map((icon, i) => ({ icon, isOff: i > 6 })) }], ...o,
  }),
  costs: (px, o = {}) => SCENES.costs(px, { objects: COSTS.map((x) => ({ ...x, title: LONG })), ...o }),
  docs: (px, o = {}) => SCENES.docs(px, { isMoving: true, groups: MANY_DOCS, ...o }),
  map: (px, o = {}) => SCENES.map(px, { stages: 16, closed: 8, tiles: road(16, 8), branches: ['E1', 'E4', 'E8', 'E9', 'E10', 'E16'].map((stage, i) => ({ stage, isOpen: i % 2 === 0 })), ...o }),
  help: (px, o = {}) => SCENES.help(px, { phrases: Array.from({ length: 9 }, (_, i) => ({ phrase: `${LONG} ${i}`, isReading: i % 2 === 0 })), ...o }),
};
const nested = (svg) => count(svg, /<svg /g) - 1;
const books = (svg) => ({ edited: count(svg, /h6\.2v/g), rest: count(svg, /rx=["']1\.6["'] fill/g) });
/** What the drawing of the heaviest data shows, read from the drawing itself. */
const SEEN = {
  now: (svg) => ({ signpost: count(svg, /--plank:#4b3d30/g), tiles: count(svg, /@keyframes s-hop/g), figures: count(svg, /@keyframes f\d-breathe/g) }),
  commands: (svg) => ({ icons: count(svg, /<use href=["']#i\d+/g), dimmed: count(svg, /opacity=["']\.34["']/g) }),
  costs: (svg) => ({ objects: count(svg, /<g class=["']c["']>/g) }),
  docs: books,
  map: (svg) => ({ tiles: nested(svg), signs: count(svg, /<circle r=["']8\.4["']/g) }),
  help: (svg) => ({ marks: count(svg, /stroke=["']#7fd89a["']/g) + count(svg, /l4\.6 4\.6/g) }),
};

test('the heaviest data is really drawn at the widest place', () => {
  const seen = Object.fromEntries(Object.entries(HEAVY).map(([name, draw]) => [name, SEEN[name](draw(705).svg)]));
  const given = MANY_DOCS.flatMap((g) => g.docs);
  assert.deepEqual([given.length, given.filter((d) => d.isEdited).length], [240, 40]);
  assert.equal(seen.now.signpost, 1);
  assert.ok(seen.now.tiles >= 7 && seen.now.figures === 3, JSON.stringify(seen.now));
  assert.deepEqual(seen.commands, { icons: 27, dimmed: 3 });
  assert.deepEqual(seen.costs, { objects: 4 });
  assert.ok(seen.docs.edited >= 30, JSON.stringify(seen.docs));
  assert.deepEqual(seen.map, { tiles: 16, signs: 6 });
  assert.deepEqual(seen.help, { marks: BOARD_PHRASES });
});

test('the costs give their last things when the tab has few characters left, and the coin goes last', () => {
  const shown = (most) => { const d = SCENES.costs(705, { most }); return d && [SEEN.costs(d.svg).objects, d.svg.length < most, d.svg.includes('ta sesja') || d.svg.includes(COSTS[0].title)]; };
  const whole = SCENES.costs(705).svg.length;
  const seen = [whole + 1, whole - 1, Math.round(whole * 0.6), Math.round(whole * 0.45), 500].map(shown);
  assert.equal(seen[0][0], 4);
  assert.ok(seen[1][0] < 4 && seen[1][0] >= 2, JSON.stringify(seen));
  for (const x of seen.slice(0, 4)) if (x) assert.deepEqual(x.slice(1), [true, true], JSON.stringify(seen));
  assert.equal(seen[4], null); // nothing fits: no scene, never a broken one
});

test('no document is lost: those that do not stand are counted', () => {
  for (const px of WIDTHS) {
    const { edited, rest } = books(HEAVY.docs(px).svg);
    const without = (n) => MANY_DOCS.map((g) => (g.key === 'archive' ? { ...g, docs: g.docs.slice(0, g.docs.length - n) } : g));
    assert.ok(edited > 0 && edited + rest < 240, `${px}`);
    assert.notEqual(HEAVY.docs(px, { groups: without(1) }).svg, HEAVY.docs(px).svg, `${px}: one fewer out of sight`);
  }
});

test('the heaviest data stays under what the app draws, at every width', () => {
  assert.equal(MAX_CHARS, SVG_LIMIT);
  for (const [name, draw] of Object.entries(HEAVY)) {
    for (const px of WIDTHS) {
      const made = draw(px);
      assert.ok(made, `${name} at ${px}: no scene`);
      assert.ok(Object.values(SEEN[name](made.svg)).some((v) => v > 0), `${name} at ${px}: nothing seen`);
      assert.ok(made.svg.length < SVG_LIMIT, `${name} at ${px}: ${made.svg.length}`);
      assert.deepEqual(faults(made.svg), [], `${name} at ${px}`);
    }
  }
});

const ROADS = ['now', 'map']; // past their budget they show fewer stages before they leave
const stagesIn = (svg) => count(svg, /@keyframes s-hop/g);

test('a scene past the budget of its tab does not stand', () => {
  for (const [name, draw] of Object.entries(SCENES)) {
    const { length } = draw(450).svg;
    assert.equal(draw(450, { most: length + 1 })?.svg.length, length, name);
    assert.equal(draw(450, { most: 500 }), null, `${name}: hardly any room`);
    // The roads and the costs give a thing away first: their own tests below
    if (![...ROADS, 'costs'].includes(name)) assert.equal(draw(450, { most: length }), null, name);
  }
  const drawn = [1000, SVG_LIMIT].map((all) => sceneIn(450, () => ({ body: 'x'.repeat(all) }), SVG_LIMIT * 4) !== null);
  assert.deepEqual(drawn, [true, false], 'a budget does not lift the limit of the app');
});

test('a road past its budget gives stages away, the one in progress last', () => {
  for (const name of ROADS) {
    const tries = [HEAVY[name](705).svg];
    for (let made; (made = HEAVY[name](705, { most: tries.at(-1).length })); tries.push(made.svg)) {
      assert.ok(made.svg.length < tries.at(-1).length && stagesIn(made.svg) < stagesIn(tries.at(-1)), `${name}: ${stagesIn(made.svg)}`);
      assert.equal(count(made.svg, / class=["']hop["']/g), 1, `${name}: the stage in progress`);
      assert.deepEqual(faults(made.svg), [], name);
    }
    assert.ok(tries.length > 1 && stagesIn(tries.at(-1)) >= 4, `${name}: ${tries.map(stagesIn)}`);
  }
});

test('a long plan has its road in a wide window too', () => {
  for (const name of ROADS) {
    for (const px of [900, 1200, 1700]) {
      const made = HEAVY[name](px, { stages: 40, tiles: road(40, 20) });
      assert.ok(made?.svg.length < SVG_LIMIT && stagesIn(made.svg) >= 7, `${name} at ${px}: ${made?.svg.length ?? 'no scene'}`);
      assert.equal(count(made.svg, / class=["']hop["']/g), 1, `${name} at ${px}: the stage in progress`);
    }
  }
});

/** The words a pen wrote, without their spaces, in the order of the drawing. */
function saidIn(svg) {
  const letterOf = new Map(Object.entries(LETTERS).filter(([, [d]]) => d).map(([c, [d]]) => [d, c]));
  const glyphs = new Map([...svg.matchAll(/<path id=["'](g\d+)["'] d=["']([^"']*)["']/g)].map(([, id, d]) => [id, letterOf.get(d)]));
  return [...svg.matchAll(/<g fill=["'][^"']+["'] transform=["'][^"']+["']>((?:<use [^>]*>)*)<\/g>/g)]
    .map(([, uses]) => [...uses.matchAll(/#(g\d+)/g)].map(([, id]) => glyphs.get(id)).join(''));
}
/** Places where the next, wider one shows less. @param {readonly (readonly [number, number])[]} all */
const drops = (all) => all.filter(([, shown], i) => i > 0 && shown < all[i - 1][1]).map(([px, shown]) => `${px}: ${shown}`);

test('a wider pane never shows fewer tools, and those out of sight are counted', () => {
  assert.deepEqual(drops([[230, 4], [240, 6], [250, 5]]), ['250: 5']);
  const groups = GROUPS.map((g, i) => ({ label: g.title, tools: tools([...g.commands, ...(i ? [] : FEATURED.slice(2))].map(iconName)) }));
  const withMods = [...groups, { label: 'Mody', tools: Object.values(MOD_ICONS).map((icon) => ({ icon, isOff: false })) }];
  const widths = Array.from({ length: 160 }, (_, i) => 230 + i * 3);
  const one = { icon: COMMAND_ICONS.stage, name: 'Etap planu', hue: 'amber' };
  for (const [featured, given, all] of [[one, groups, 14], [null, groups, 14], [one, withMods, 24], [null, withMods, 24]]) {
    const shown = widths.map((px) => {
      const { svg } = SCENES.commands(px, { featured, groups: given });
      const standing = count(svg, /<use href=["']#i\d+/g) - (featured ? 1 : 0);
      const rest = saidIn(svg).filter((words) => /^\+\d+$/.test(words));
      assert.deepEqual(rest, standing < all ? [`+${all - standing}`] : [], `${px}`);
      return /** @type {const} */ ([px, standing]);
    });
    assert.deepEqual(drops(shown), [], featured ? 'with a recommended one' : 'without');
    assert.equal(shown.at(-1)[1], all, 'the widest pane shows all');
  }
});

test('the board has five phrases from 300 px, and under it counts the rest', () => {
  const phrases = ['kontynuujemy pracę', 'sprawdź status', 'kończymy na dziś', 'gotowi do wydania?', 'zapisz pracę'].map((phrase, i) => ({ phrase, isReading: i < 2 }));
  const board = (px) => { const { svg } = SCENES.help(px, { phrases }); return { marks: SEEN.help(svg).marks, rest: saidIn(svg).filter((words) => words.startsWith('+')) }; };
  for (let px = 300; px <= 705; px += 5) assert.deepEqual(board(px), { marks: BOARD_PHRASES, rest: [] }, `${px}`);
  for (const px of [200, 254]) {
    const { marks, rest } = board(px);
    assert.ok(marks > 0 && marks < BOARD_PHRASES, `${px}: ${marks}`);
    assert.deepEqual(rest, [`+${BOARD_PHRASES - marks}`], `${px}`);
  }
});

test('a branch of a stage out of sight takes no room from the road', () => {
  const at = (px, all, stages, most) => SCENES.map(px, { stages: all, closed: 3, tiles: road(all, all >> 1), branches: stages.map((stage) => ({ stage, isOpen: true })), most }).svg;
  for (const px of [345, 405, 450, 502, 705]) {
    // Past its budget the road is short and could stand large: there the room of side paths would show
    const tight = at(px, 40, []).length * 0.6;
    for (const most of [undefined, tight]) for (const hidden of ['E1', 'E40', null]) assert.equal(at(px, 40, [hidden], most), at(px, 40, [], most), `${px}: ${hidden}, ${most}`);
    for (const outside of ['E99', null]) assert.equal(at(px, 7, [outside]), at(px, 7, []), `${px}: ${outside}`);
    assert.equal(count(at(px, 40, ['E21']), /<circle r=["']8\.4["']/g), 1, `${px}: the sign of a branch in sight`);
  }
});

test('nothing moves where the system does not allow it', () => {
  for (const all of [SCENES, HEAVY]) {
    for (const [name, draw] of Object.entries(all)) for (const px of WIDTHS) assert.deepEqual(unguarded(draw(px).svg), [], `${name} at ${px}`);
  }
  const planted = SCENES.now(450).svg.replace('</style>', '.x{animation:hop 1s}</style>');
  assert.deepEqual(unguarded(planted), ['animation:hop 1s']);
});

test('commands, help and costs rest until the pointer comes', () => {
  for (const all of [SCENES, HEAVY]) {
    for (const px of WIDTHS) for (const name of ['commands', 'help', 'costs']) assert.deepEqual(endless(all[name](px).svg), [], `${name} at ${px}`);
  }
});

test('on the map only the stage in progress moves', () => {
  const moving = endless(SCENES.map(450).svg);
  assert.ok(moving.includes('hop'), 'the stage in progress');
  assert.equal(count(SCENES.map(450).svg, / class=["']hop["']/g), 1);
  const closed = (tiles) => roadTiles(stagesOf(7, 7), '', '', tiles);
  assert.deepEqual(endless(SCENES.map(450, { tiles: closed, closed: 7 }).svg), []);
});

test('a document moves only when the panel is moving and Claude changed it now', () => {
  const hot = (isMoving, isHot) => count(SCENES.docs(450, { isMoving, ...firstDoc({ isHot }) }).svg, /animation:hot|class=["']hot["']/g);
  assert.deepEqual([hot(true, true), hot(true, false), hot(false, true), hot(false, false)], [2, 0, 0, 0]);
});

test('the figure moves only at work', () => {
  const figures = (o) => endless(SCENES.now(450, o).svg).filter((c) => /^f\d-/.test(c));
  assert.ok(figures({ isWorking: true, agents: [] }).length > 0);
  assert.deepEqual(figures({ isWorking: false, agents: [] }), []);
  assert.ok(figures({ isWorking: false, agents: agentsOf(1) }).every((c) => c.startsWith('f1-')), 'the agent works, Claude waits');
});

test('a minus and a hard space are said with signs the face has', () => {
  const [minus, hard] = [0x2212, 0xa0].map((c) => String.fromCharCode(c));
  const saying = {
    help: (words) => ({ phrases: [{ phrase: words, isReading: true }] }), costs: (words) => ({ objects: [{ ...COSTS[0], value: words, label: words }] }),
    commands: (words) => ({ featured: { icon: COMMAND_ICONS.stage, name: words, hue: 'amber' }, groups: [{ label: words, tools: tools(['crew']) }] }),
  };
  for (const [name, o] of Object.entries(saying)) assert.equal(SCENES[name](450, o(`${minus}5${hard}%`))?.svg, SCENES[name](450, o('–5 %')).svg, name);
});

test('a name from the data goes in as shapes or escaped, never as it is', () => {
  const evil = '<script>"&';
  const drawn = [];
  for (const px of [232, 450]) {
    for (const name of [evil, `Projekt ${evil}`]) {
      drawn.push(SCENES.now(px, { project: { name, branch: 'main' } }), SCENES.now(px, { project: { name: 'RelAI', branch: name } }));
      drawn.push(SCENES.docs(px, { groups: [{ key: name, docs: [doc(name, { isEdited: true }), doc(`${name}2`)] }] }));
      drawn.push(SCENES.help(px, { phrases: [{ phrase: name, isReading: true }] }));
      drawn.push(SCENES.commands(px, { featured: { icon: COMMAND_ICONS.stage, name, hue: 'amber' } }), SCENES.commands(px, { groups: [{ label: name, tools: tools(['crew']) }] }));
      drawn.push(SCENES.map(px, { branches: [{ stage: name, isOpen: true }] }), SCENES.costs(px, { objects: [{ ...COSTS[0], value: name, label: name, title: name }] }));
    }
  }
  const made = drawn.filter(Boolean);
  assert.ok(made.length >= drawn.length / 2, `${made.length} of ${drawn.length} drawn`);
  for (const { svg } of made) {
    assert.ok(!svg.includes(evil) && !svg.includes('<script'));
    assert.deepEqual(faults(svg), []);
  }
  for (const title of [evil, `it's ${evil}`]) {
    const { svg } = SCENES.costs(450, { objects: [{ ...COSTS[0], title }] });
    assert.ok(svg.includes(title.replace(evil, '&lt;script&gt;&quot;&amp;')), title);
    assert.deepEqual(faults(svg), [], title);
  }
});
