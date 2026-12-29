'use strict';

// Rysunki raportu kosztow (plan PANEL_CLAUDE, E3): liczby rysowanymi literami o szerokosci z ich miar,
// paski i kolumny bez tekstu w geometrii, odpowiedniki tekstowe dla terminala.

const assert = require('node:assert/strict');
const test = require('node:test');

const c = require('../charts.mjs');
const { measure, wordArt } = require('../drawntext.mjs');

test('a figure is as wide as its letters, with no font inside; a character the letters lack gives null', () => {
  const a = wordArt('$0.42', 40, '#d9a134');
  assert.ok(a.width >= measure('$0.42', 40) && a.width <= measure('$0.42', 40) + 4, `width ${a.width}`);
  assert.match(a.svg, /viewBox="0 0 \d+ \d+"/);
  assert.equal((a.svg.match(/<path transform=/g) || []).length, 5);
  assert.doesNotMatch(a.svg, /<text|font-face/);
  assert.ok(wordArt('$1.00', 40, '#000').width > wordArt('$1', 40, '#000').width, 'longer figure, wider art');
  assert.ok(wordArt('12 zł', 40, '#000'), 'ł is one of the letters');
  assert.equal(wordArt('12 \u6f22', 40, '#000'), null, 'a letter from outside');
  for (const c of '$0123456789.,<%~kM ') assert.ok(wordArt(c, 20, '#000'), `a figure may hold "${c}"`);
});

test('the stack bar has a slice per non-zero value and no text', () => {
  const svg = c.stackBar([{ value: 3, color: '#a' }, { value: 0, color: '#b' }, { value: 1, color: '#c' }], '#t', 12);
  assert.equal((svg.match(/fill="#a"|fill="#c"/g) || []).length, 2);
  assert.ok(!svg.includes('fill="#b"'), 'a zero slice is not drawn');
  assert.ok(!/<text/.test(svg));
  assert.match(svg, /preserveAspectRatio="none"/);
  assert.equal((c.stackBar([], '#t', 12).match(/<rect/g) || []).length, 2, 'clip and track only');
});

test('columns: the tallest is full height, the marked one has its own color, a gap is the track', () => {
  const svg = c.columns([1, 4, null, 2], { color: '#a', markColor: '#m', track: '#t', mark: 1, height: 50 });
  const rects = [...svg.matchAll(/<rect [^>]*height="([\d.]+)"[^>]*fill="([^"]+)"/g)].map((m) => [Number(m[1]), m[2]]);
  assert.equal(rects.length, 4);
  assert.deepEqual(rects[1], [48, '#m']);
  assert.equal(rects[2][1], '#t');
  assert.ok(!/<text/.test(svg));
});

test('a round scale step: 1, 2 or 5 times a power of ten', () => {
  assert.equal(c.niceStep(0.22), 0.1);
  assert.equal(c.niceStep(0.18), 0.05);
  assert.equal(c.niceStep(3.7), 1);
  assert.equal(c.niceStep(0), 0);
});

test('scale labels: $0 at the base, as many decimals as the step needs', () => {
  assert.equal(c.scaleLabel(0, 0.1), '$0');
  assert.equal(c.scaleLabel(0.1, 0.1), '$0.10');
  assert.equal(c.scaleLabel(0.05, 0.05), '$0.05');
  assert.equal(c.scaleLabel(0.005, 0.005), '$0.005');
  assert.equal(c.scaleLabel(2, 1), '$2');
  // Very cheap calls: two marks of the scale must not say the same
  assert.deepEqual([0.0005, 0.001, 0.0015].map((v) => c.scaleLabel(v, 0.0005)), ['$0.0005', '$0.0010', '$0.0015']);
});

test('past the most columns neighbouring calls share one, every call in exactly one', () => {
  assert.deepEqual(c.bucketRanges(3, 60), [[0, 0], [1, 1], [2, 2]]);
  const r = c.bucketRanges(150, 60);
  assert.ok(r.length <= 60, `${r.length} columns`);
  assert.equal(r[0][0], 0);
  assert.equal(r[r.length - 1][1], 149);
  for (let i = 1; i < r.length; i += 1) assert.equal(r[i][0], r[i - 1][1] + 1, 'no gap, no overlap');
  assert.deepEqual(c.bucketRanges(0, 60), []);
});

test('terminal blocks fill exactly the width and keep every non-zero slice visible', () => {
  const runs = c.blocks([{ value: 1000, color: 'a' }, { value: 1, color: 'b' }, { value: 0, color: 'z' }], 20);
  assert.equal(runs.map((r) => r.text).join('').length, 20);
  assert.deepEqual(runs.map((r) => r.color), ['a', 'b'], 'the tiny slice keeps one cell, the zero one none');
  assert.deepEqual(c.blocks([], 20), []);
});

test('the spark line: one character per value, the tallest is █, a gap a space', () => {
  assert.equal(c.spark([0, 7, null, 14]), '▁▅ █');
  assert.equal(c.spark([]), '');
});

// E9 (calibration 2026-10-09, "Pola i segmenty"): the progress as one bar cut into a segment per
// item, each in the color of its own state, in source order
test('segments: one rounded rect per item, in order, each in its own color, the markup with a width', () => {
  const svg = c.segments(['#aaa', '#bbb', '#aaa'], 10);
  const fills = [...svg.matchAll(/<rect [^>]*fill="(#[0-9a-f]+)"/g)].map((m) => m[1]);
  assert.deepEqual(fills, ['#aaa', '#bbb', '#aaa']);
  assert.match(svg, /^<svg [^>]*width="1000"/);
  assert.match(svg, /preserveAspectRatio="none"/);
  assert.equal(c.segments([], 10), null);
});
