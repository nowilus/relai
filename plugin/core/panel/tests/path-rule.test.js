'use strict';

// The line drawn by hand between two RelAI bars (USPRAWNIENIA_PANELU E8): thin and quiet at every width, uneven, its own
// under every bar.

const assert = require('node:assert/strict');
const test = require('node:test');

let pathRule;
let HEIGHT;
test.before(async () => { ({ pathRule, PATH_HEIGHT: HEIGHT } = await import('../pathrule.mjs')); });

const WIDTHS = [120, 200, 300, 420, 700, 1000, 1400, 1900, 2600, 3800];
const each = (/** @type {(svg: string, width: number, at: string) => void} */ look) => {
  for (const px of WIDTHS) for (const seed of [1, 2, 3, 4, 5]) { const d = pathRule(px, seed); look(d.svg, d.width, `${px} px, seed ${seed}`); }
};
/** Every point of the line's inked outline. */
const outline = (/** @type {string} */ svg) => [...(/<path d="(M[^"]+Z)" fill="var\(--edge\)"/.exec(svg)?.[1] ?? '').matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));

test('a width nobody knows gives a short line, not an endless one', () => {
  for (const px of [NaN, undefined, Infinity]) assert.equal(pathRule(px, 1).width, 120, String(px));
});

test('drawn for its width, never stretched, from edge to edge and inside its height, in both palettes', () => {
  each((svg, width, at) => {
    assert.ok(svg.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${HEIGHT}">`), at);
    assert.doesNotMatch(svg, /viewBox|preserveAspectRatio|NaN|undefined|href/, at);
    assert.match(svg, /prefers-color-scheme:light/);
    const [xs, ys] = [outline(svg).map((p) => p.x), outline(svg).map((p) => p.y)];
    assert.ok(Math.min(...xs) <= 2.1 && Math.max(...xs) >= width - 2.1, at);
    assert.ok(Math.min(...ys) > 0.5 && Math.max(...ys) < HEIGHT - 0.5, `${at}: ${Math.min(...ys)}…${Math.max(...ys)}`);
  });
});

// Łukasz, 2026-12-23, on a paved path 28 px high: „teraz to jest zdecydowanie za grube, za dużo jest tam naćkane”
test('a line, not a picture: low, a few px thick, one small thing for 150 px at most', () => {
  assert.ok(HEIGHT <= 16);
  each((svg, width, at) => {
    const points = outline(svg);
    const half = points.length / 2;
    const [up, down] = [points.slice(0, half), points.slice(half)];
    for (let x = 10; x < width - 10; x += 7) {
      const near = (/** @type {{ x: number, y: number }[]} */ side) => side.reduce((best, p) => (Math.abs(p.x - x) < Math.abs(best.x - x) ? p : best)).y;
      assert.ok(Math.abs(near(down) - near(up)) <= 6.5, `${at}: ${near(down) - near(up)} px thick at ${x}`);
    }
    assert.ok([...svg.matchAll(/<g transform/g)].length <= Math.ceil(width / 150), at);
  });
});

test('uneven as a hand leaves it, the same for the same seed and its own for another', () => {
  each((svg, width, at) => { if (width >= 300) { const ys = outline(svg).map((p) => p.y); assert.ok(Math.max(...ys) - Math.min(...ys) > 3.5, at); } });
  assert.equal(pathRule(900, 1).svg, pathRule(900, 1).svg);
  assert.equal(new Set([1, 2, 3].map((seed) => pathRule(900, seed).svg)).size, 3);
});

test('light: a usual window under 20 thousand characters, the widest under 50', () => {
  each((svg, width, at) => assert.ok(svg.length < (width <= 1400 ? 20_000 : 50_000), `${at}: ${svg.length}`));
});
