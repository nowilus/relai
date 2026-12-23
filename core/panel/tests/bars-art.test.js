'use strict';

// Rysunki paskow nad polem (USPRAWNIENIA_PANELU E8, Aneks C): litery o znanej szerokosci, przyciski,
// szlak etapow, przedmioty w rzedzie i figury agentow. Uklad paskow liczy sie z tych szerokosci,
// wiec test pilnuje ich razem z waga rysunku i brakiem ruchu tam, gdzie nic sie nie dzieje.

const assert = require('node:assert/strict');
const test = require('node:test');

const text = require('../drawntext.mjs');
const { BUTTON, ICONS, drawnButton, drawnCount } = require('../drawnbutton.mjs');
const { STAGE_TILE, pointsPipe, stageTileSvg } = require('../stageart.mjs');
const { objectRow, rowLayout } = require('../objectrow.mjs');
const { alarmClock, coin, objectWidth, robot, shoe, slurp, stopwatch } = require('../slurps.mjs');
const { FIGURE, TILE, agentFigureSvg, agentTileSvg, moreTileSvg } = require('../agentfigure.mjs');
const { AGENT_ART } = require('../agentart.mjs');
const { AGENT_HUES, ROLE_KEYS } = require('../mascots.mjs');

/** The app refuses a longer source of one Svg. */
const SVG_LIMIT = 131072;
const REDUCED = /prefers-reduced-motion/;
const count = (s, re) => (s.match(re) ?? []).length;
/** Every tag closed in its order, and no number that is not one. */
function assertDrawing(svg, about) {
  const open = [];
  for (const [, isEnd, name, isEmpty] of svg.matchAll(/<(\/)?([a-zA-Z]+)[^>]*?(\/)?>/g)) {
    if (isEnd) assert.equal(open.pop(), name, `${about}: </${name}>`);
    else if (!isEmpty) open.push(name);
  }
  assert.deepEqual(open, [], `${about}: tags left open`);
  assert.doesNotMatch(svg, /NaN|undefined|Infinity|null/, about);
}

// ---------- letters ----------

test('the face has every Polish letter, the figures and the signs of the bars', () => {
  assert.ok(text.isDrawable('Zażółć gęślą jaźń ZAŻÓŁĆ GĘŚLĄ JAŹŃ 0123456789 „Tak” … · – % $ + ( ) / : , .'));
  assert.ok(!text.isDrawable('漢字'));
});

test('a width is the sum of its letters and grows with the size', () => {
  const [a, b] = ['Otwórz ', 'E4 obok'];
  assert.ok(Math.abs(text.measure(a + b, 12) - text.measure(a, 12) - text.measure(b, 12)) < 1e-9);
  assert.ok(Math.abs(text.measure(a, 24) - 2 * text.measure(a, 12)) < 1e-9);
  assert.equal(text.measure('', 12), 0);
});

test('fit keeps words that fit and cuts the others to the width with an ellipsis', () => {
  assert.equal(text.fit('Panel', 12, 200), 'Panel');
  for (const px of [30, 60, 120]) {
    const cut = text.fit('Przebudowa cennika i raportu dla zespołu', 12, px);
    assert.ok(cut.endsWith('…') && text.measure(cut, 12) <= px, `${px}: ${cut}`);
  }
});

test('wrap breaks by the word, loses none, and leaves the rest to the last line', () => {
  const words = 'Sesja z E2 ruszyła, ale nie stanęła obok: znajdziesz ją na liście sesji po lewej';
  for (const px of [120, 200, 330]) {
    const lines = text.wrap(words, 12, px, 9);
    assert.equal(lines.join(' '), words);
    for (const l of lines) assert.ok(text.measure(l, 12) <= px, `${px}: ${l}`);
  }
  assert.equal(text.wrap(words, 12, 120, 2).length, 2);
  assert.equal(text.wrap(words, 12, 120, 2).join(' '), words);
  assert.deepEqual(text.wrap('Panel', 12, 300, 2), ['Panel']);
});

test('words side by side stay inside the width given, whatever its size', () => {
  for (const max of [80, 140, 300]) {
    const d = text.wordsSvg([{ words: 'E4', tone: 'here' }, { words: 'Paski nad polem i cała reszta długiej nazwy', tone: 't' }], 13, max);
    assert.ok(d.width <= max + 2, `${d.width} of ${max}`);
    assertDrawing(d.svg, `words ${max}`);
  }
});

// ---------- buttons ----------

test('every sign makes a button as wide as its words, with a motion only for those who want it', () => {
  for (const icon of Object.keys(ICONS)) {
    const d = drawnButton({ label: 'Zaczynamy', icon, role: 'main' });
    assert.equal(d.height, BUTTON.height);
    assert.equal(d.width, Math.ceil(BUTTON.words + text.measure('Zaczynamy', BUTTON.font) + BUTTON.end));
    assert.match(d.svg, REDUCED);
    assertDrawing(d.svg, icon);
  }
  assert.ok(drawnCount('+94').width > drawnCount('+4').width);
});

// ---------- the road of stages ----------

const stage = (o = {}) => ({ id: 'E4', at: 3, state: 'wait', isChosen: false, isLast: false, way: { in: 'bare', out: 'bare' }, ...o });
/** Heights the road has at the left and the right border of a tile. */
const borders = (svg) => ({ left: Number(/d="M-2 ([\d.]+)H0C/.exec(svg)?.[1]), right: Number(/C[\d.\- ]+ ([\d.]+)h2"/.exec(svg)?.[1]) });

test('the road never breaks: every tile begins at the height the one before it ends', () => {
  for (let at = 1; at <= 80; at += 1) {
    const [a, b] = [borders(stageTileSvg(stage({ at: at - 1 }))), borders(stageTileSvg(stage({ at })))];
    assert.ok(a.right > 0 && b.left > 0, `stage ${at}: both ends found`);
    assert.equal(a.right, b.left, `between ${at - 1} and ${at}`);
  }
});

test('a brook or a pond at a border stands in both tiles, and none where the road ends', () => {
  const water = /#38b6e0|--pool\)/g;
  let crossings = 0;
  for (let at = 0; at < 40; at += 1) {
    const out = count(stageTileSvg(stage({ at, way: { in: 'none', out: 'bare' } })), water);
    const into = count(stageTileSvg(stage({ at: at + 1, way: { in: 'bare', out: 'none' } })), water);
    assert.equal(out, into, `border ${at}`);
    if (out) crossings += 1;
    assert.equal(count(stageTileSvg(stage({ at, way: { in: 'none', out: 'none' } })), water), 0, `end at ${at}`);
  }
  assert.ok(crossings >= 10 && crossings <= 25, `${crossings} crossings of 40: some, not everywhere`);
});

test('each state has its own mark, and only the stage in progress moves', () => {
  const svg = Object.fromEntries(['done', 'now', 'ready', 'wait', 'skipped'].map((state) => [state, stageTileSvg(stage({ state }))]));
  assert.equal(new Set(Object.values(svg)).size, 5);
  assert.match(svg.now, /class="hop"/);
  for (const state of ['done', 'ready', 'wait', 'skipped']) assert.doesNotMatch(svg[state], /class="(hop|ring)"/, state);
  for (const [state, s] of Object.entries(svg)) { assertDrawing(s, state); assert.match(s, /no-preference/); }
  assert.match(svg.now, /fill="var\(--here\)"/);
  assert.match(svg.ready, /fill="var\(--run\)"/);
});

test('a tile is light, whole pixels wide, and an odd id or a count fits in it', () => {
  assert.equal(STAGE_TILE.width % 40, 0, 'whole at 125, 150 and 175 %');
  for (const t of [stage({ id: 'E128' }), stage({ id: 'ETAP-CZWARTY' }), stage({ id: '', count: 128 }), stage({ isChosen: true, isLast: true, state: 'done' })]) {
    const s = stageTileSvg(t);
    assertDrawing(s, t.id);
    assert.ok(s.length < 12000, `${t.id}: ${s.length}`);
  }
});

test('the pipe of points fills by its share and moves only on the way', () => {
  const end = (d) => Number(/clip-path="url\(#c\)"><rect x="2" y="2" width="([\d.]+)"/.exec(d.svg)[1]);
  assert.equal(end(pointsPipe(0, 10, 104)), 0);
  assert.equal(end(pointsPipe(5, 10, 104)), 50);
  assert.equal(end(pointsPipe(12, 10, 104)), 100);
  assert.match(pointsPipe(5, 10, 104).svg, /class="up"/);
  for (const d of [pointsPipe(0, 10, 104), pointsPipe(10, 10, 104), pointsPipe(0, 0, 104)]) { assert.doesNotMatch(d.svg, /class="up"/); assertDrawing(d.svg, 'pipe'); }
});

// ---------- objects in a row ----------

const objects = [
  { key: 'time', drawing: stopwatch(0.4, 'ok'), width: objectWidth('cache'), label: 'czas', value: '7 min', tone: 'ok', title: 'a & "b" <c>' },
  { key: 'steps', drawing: shoe(), width: objectWidth('steps'), label: 'kroki', value: '1 284', tone: 'ok', title: 'x' },
  { key: 'ctx', drawing: slurp('ctx', 0.3, 'mid'), width: objectWidth('ctx'), label: 'kontekst', value: '126K', tone: 'mid', title: 'x' },
  { key: 'cost', drawing: coin(), width: objectWidth('cost'), label: 'koszt', value: '$22.40', tone: 'ok', title: 'x' },
  { key: 'model', drawing: robot(), width: objectWidth('model'), label: 'model', value: 'Opus 5.6', tone: 'ok', title: 'x' },
];

test('no object of a row reaches the next one, at any width', () => {
  for (let px = 200; px <= 1300; px += 20) {
    const { size, rows } = rowLayout(objects, px);
    assert.equal(rows.flat().length, objects.length, `${px}: nobody lost`);
    for (const { o, x, width } of rows.flat()) {
      const words = size.icon + Math.max(text.measure(o.label, size.label), text.measure(o.value, size.value));
      assert.ok((width / 100) * px >= words, `${px} px, ${o.key}: ${words.toFixed(0)} in ${((width / 100) * px).toFixed(0)}`);
      assert.ok(x + width <= 100.001, `${px} px, ${o.key} inside`);
    }
  }
});

test('the heaviest row stays under the limit of one Svg, with its titles escaped', () => {
  const all = [...objects, { key: 'reset', drawing: alarmClock(134), width: objectWidth('reset'), label: 'reset', value: '2:14 h', tone: 'ok', title: 'x' },
    { key: 'five', drawing: slurp('five', 0.5, 'ok', 0.1), width: objectWidth('five'), label: 'limit 5 h', value: '50%', tone: 'ok', title: 'x', note: 'próg 90%' },
    { key: 'week', drawing: slurp('week', 0.05, 'bad', 0.02), width: objectWidth('week'), label: 'tydzień', value: '95%', tone: 'bad', title: 'x' }];
  const { svg } = objectRow(all, 1200);
  assert.ok(svg.length < SVG_LIMIT, `${svg.length} chars`);
  assert.match(svg, /<title>a &amp; &quot;b&quot; &lt;c&gt;<\/title>/);
  assert.match(svg, REDUCED);
  assertDrawing(svg, 'row');
});

// ---------- the agents ----------

test('every role has a figure; at work it moves, and once stopped it stands still with its mark', () => {
  assert.deepEqual(Object.keys(AGENT_ART), [...ROLE_KEYS]);
  for (const role of ROLE_KEYS) {
    assert.ok(AGENT_ART[role].width <= FIGURE.size, role);
    const run = agentFigureSvg(role, 2, { status: 'running', phase: 0.4, px: 40 });
    assert.match(run, /class="af-breathe"/, role);
    assert.match(run, /class="af-lid"/, role);
    assert.ok(run.length < 13500, `${role}: ${run.length}`);
    assertDrawing(run, role);
    for (const status of ['done', 'stopped', 'failed']) {
      const still = agentFigureSvg(role, 2, { status, px: 40 });
      assert.doesNotMatch(still, /class="af-/, `${role} ${status}`);
      assertDrawing(still, `${role} ${status}`);
    }
  }
});

test('the colour of the disc tells two agents of one role apart; an unknown role is a worker', () => {
  const of = (role, hue) => agentFigureSvg(role, hue, { status: 'done', px: 40 });
  assert.ok(of('tester', 1).includes(AGENT_HUES[1].color) && !of('tester', 1).includes(AGENT_HUES[4].color));
  assert.equal(of('nobody', 9), of('worker', 1));
});

test('a tile keeps its size when chosen, and the tile of the rest says how many', () => {
  const tile = (isChosen) => agentTileSvg('writer', 1, { status: 'done', caption: 'Konstantynopolitańczykowianeczka', isChosen });
  for (const s of [tile(true), tile(false), moreTileSvg(94)]) {
    assert.ok(s.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" width="${TILE.width}" height="${TILE.height}"`));
    assertDrawing(s, 'tile');
  }
  assert.notEqual(tile(true), tile(false));
  assert.notEqual(moreTileSvg(94), moreTileSvg(95));
});
