'use strict';

// Wykres „W czasie” z Kosztow w stylu „Szlak” (NOWY_WYGLAD E5): palik na wywolanie, choragiewka na najdrozszym, skala
// literami rysunku i szczegoly w dymku systemu. Miejsca czytane sa z rysunku, w szerokosciach od 31 kolumn po cale okno.

const assert = require('node:assert/strict');
const test = require('node:test');

const { bucketRanges, niceStep } = require('../charts.mjs');
const { CAP, LETTERS } = require('../letters.mjs');
const { MAX_POSTS, PLOT, callChart, layout } = require('../trail-chart.mjs');
const { HUES } = require('../trailkit.mjs');

const WIDTHS = [232, 300, 438, 640, 1290, 1725];
const LIGHT_ENOUGH = 45_000; // characters: the tab holds 280 k, its scene and its lists included
const DETAILS = '\nnowy tekst: 2 · <$0.01\nz pamięci: 14.2M · $12.84\nzapis pamięci: 952.9k · $10.33\nodpowiedzi: 101.2k · $10.03';
const point = (value, head = '22:10–22:54 · 10 wywołań') => ({ value, title: `${head}\n${value === null ? 'brak ceny' : `$${value.toFixed(2)} (częściowo)`}${DETAILS}` });
const draw = (w, points) => {
  const max = Math.max(...points.map((p) => p.value ?? 0));
  return callChart(w, points, { step: niceStep(max), mark: points.findIndex((p) => p.value === max) });
};
const some = (n) => Array.from({ length: n }, (_, i) => point(0.1 + (i % 7) / 10));
const count = (s, re) => (s.match(re) ?? []).length;

/** The words of a drawing with where each begins and ends, read back from its letters. */
function wordsIn(svg) {
  const own = svg.replaceAll("'", '"');
  const byShape = new Map(Object.entries(LETTERS).filter(([, [d]]) => d).map(([c, [d]]) => [d, c]));
  const charOf = new Map([...own.matchAll(/<path id="(g\d+)" d="([^"]*)"\/>/g)].map(([, id, d]) => [id, byShape.get(d)]));
  return [...own.matchAll(/<g fill="([^"]*)" transform="translate\(([-\d.]+) ([-\d.]+)\) scale\(([\d.]+) -[\d.]+\)">((?:<use href="#g\d+" x="\d+"\/>)+)<\/g>/g)].map(([, fill, x, y, k, body]) => {
    const letters = [...body.matchAll(/href="#(g\d+)" x="(\d+)"/g)].map(([, id, at]) => ({ c: charOf.get(id), at: Number(at) }));
    const last = letters[letters.length - 1];
    return { fill, words: letters.map((l) => l.c).join(''), from: Number(x) + letters[0].at * Number(k), to: Number(x) + (last.at + LETTERS[last.c][1]) * Number(k), y: Number(y), px: (Number(k) * CAP) / 0.7 };
  });
}
const postsOf = (svg) => [...svg.replaceAll("'", '"').matchAll(/<g class="b"><title>[^<]*<\/title><rect x="([-\d.]+)" y="0" width="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[1]) + Number(m[2])]);
const titlesOf = (svg) => [...svg.matchAll(/<title>([^<]*)<\/title>/g)].map((m) => m[1]);
/** Where the flag's staff stands and how far beside it the flag reaches: [x, reach]. */
const flagOf = (svg) => /<path d="M([-\d.]+) [-\d.]+v-14h(-?\d+)l/.exec(svg.replaceAll("'", '"')).slice(1).map(Number);

test('a post for each request, one flag, a ring without a price', () => {
  const { svg, width, height } = draw(640, [point(0.2), point(0.9), point(null), point(0.4)]);
  const own = svg.replaceAll("'", '"');
  const each = own.split('<g class="b">').slice(1);
  assert.equal(each.length, 4);
  assert.equal(count(own, new RegExp(`fill="${HUES.amber[1]}"`, 'g')), 1, 'the dearest one alone is amber');
  assert.equal(count(own, new RegExp(`fill="${HUES.clay[1]}"`, 'g')), 1, 'and carries the flag');
  assert.equal(count(own, new RegExp(`fill="${HUES.blue[1]}"`, 'g')), 2);
  assert.equal(count(each[2], /<circle /g), 1, 'no price: a ring, no post');
  assert.deepEqual([width, height], [640, PLOT.over + PLOT.height + PLOT.road]);
});

test('it has no ground, font or stretched box of its own: it is a piece of the pane', () => {
  const { svg } = draw(438, some(10));
  assert.doesNotMatch(svg, /<text|font-family|preserveAspectRatio|width=.100%/);
  assert.doesNotMatch(svg, /<rect(?![^>]*transparent)/, 'every rect is a field for the pointer');
  assert.match(svg, /prefers-color-scheme:light/, 'and it has the light look');
});

test('a post is as tall as its share of the scale', () => {
  const points = [point(0.5), point(1), point(0.25)];
  const { y, base, levels } = layout(640, points, 0.5);
  assert.deepEqual(levels, [0, 0.5, 1]);
  assert.equal(base - y(1), PLOT.height);
  assert.equal(base - y(0.5), PLOT.height / 2);
  assert.deepEqual(layout(640, [point(0.3)], 0.1).levels.length, 4, 'a sum of floats adds no level: 0, 0.1, 0.2, 0.3');
});

test('at every width posts and scale stay inside, and no post stands in the gutter or on its neighbour', () => {
  for (const w of WIDTHS) for (const n of [1, 2, 10, MAX_POSTS]) {
    const points = some(n);
    const { svg } = draw(w, points);
    const { gutter, pitch, wide } = layout(w, points, niceStep(0.7));
    const posts = postsOf(svg);
    assert.equal(posts.length, n);
    assert.ok(posts[0][0] >= gutter - 0.1 && posts[n - 1][1] <= w, `${n} posts at ${w}px: ${posts[0][0]} to ${posts[n - 1][1]}`);
    assert.ok(wide < pitch, 'air between two posts');
    const scale = wordsIn(svg);
    assert.ok(scale.length >= 2);
    for (const d of scale) assert.ok(d.from >= 0 && d.to <= gutter, `${d.words} from ${d.from} to ${d.to}, the gutter ends at ${gutter}`);
  }
});

test('the reader of places catches a post in the gutter (planted defect)', () => {
  assert.deepEqual(postsOf('<g class="b"><title>x</title><rect x="3" y="0" width="20" height="9" fill="transparent"/>'), [[3, 23]]);
});

test('the flag flies inside the drawing, also on the last post of a narrow pane', () => {
  for (const w of WIDTHS) for (const n of [1, 10, MAX_POSTS]) {
    const [x, reach] = flagOf(draw(w, [...some(n - 1), point(2)]).svg);
    assert.ok(x + reach <= w && x + reach >= 0, `${n} posts at ${w}px: from ${x} by ${reach}`);
  }
  assert.ok(flagOf(draw(232, [...some(MAX_POSTS - 1), point(2)]).svg)[1] < 0, 'there it turns to the left');
  assert.ok(flagOf(draw(640, [point(2), point(1)]).svg)[1] > 0);
});

test('the tooltip of the system says the request, its cost and the four kinds of text, each in its line', () => {
  const points = [point(0.2, 'a & b <c>'), point(0.9)];
  const [first, second] = titlesOf(draw(640, points).svg);
  assert.equal(first, points[0].title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'), 'whole and escaped');
  assert.equal(second.split('\n').length, 6);
});

test('the widest session with the longest details stays light, so the tab keeps its scene', () => {
  for (const w of WIDTHS) {
    const { length } = draw(w, some(MAX_POSTS)).svg;
    assert.ok(length < LIGHT_ENOUGH, `${length} characters at ${w}px`);
  }
  assert.ok(bucketRanges(500, MAX_POSTS).length <= MAX_POSTS);
  assert.equal(callChart(640, [], { step: 0, mark: 0 }), null, 'nothing to show');
});

test('requests without a single price: rings on the road and no "$0", which would say they were free', () => {
  const { svg } = callChart(438, [point(null), point(null)], { step: 0, mark: 0 });
  assert.deepEqual(wordsIn(svg), []);
  assert.equal(count(svg, /<circle /g), 2);
  assert.ok(!svg.includes(HUES.clay[1]), 'no flag');
});
