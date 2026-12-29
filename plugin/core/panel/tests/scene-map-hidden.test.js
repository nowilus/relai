'use strict';

// USPRAWNIENIA_PANELU E6 (part C): a road too long for the pane hides stages behind its first and last tile. A branch of a
// hidden stage has its sign on the tile that counts it, or the map would say there is no branch.

const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const { sceneMap } = require('../scene-map.mjs');

const WIDTHS = [405, 420, 430, 450, 502, 705];
const ALL = 24;
const SIGN = /<circle r=["']8\.4["']/g;

let roadTiles; // a TypeScript module of the pane: imported, not required
before(async () => { ({ roadTiles } = await import('../../../../panel/hooks/plan-road.ts')); });

const stagesOf = (now) => Array.from({ length: ALL }, (_, i) => ({ id: `E${i + 1}`, state: i < now ? 'done' : i === now ? 'now' : 'wait' }));
const drawnAt = (px, now, branches) => {
  let shown = [];
  const tiles = (most) => (shown = roadTiles(stagesOf(now), '', `E${now + 1}`, most));
  const { svg } = sceneMap({ px, stages: ALL, closed: now, tiles, branches });
  return { signs: (svg.match(SIGN) ?? []).length, seen: shown.filter((t) => !t.count).map((t) => t.id), svg };
};
const branch = (i, at = i) => ({ stage: `E${i + 1}`, isOpen: true, at });

test('a branch of any stage, seen or hidden, has one sign on the road, wherever the plan stands', () => {
  let hidden = 0;
  for (const px of WIDTHS) for (const now of [0, 11, ALL - 1]) {
    const wrong = [];
    for (let i = 0; i < ALL; i++) {
      const { signs, seen } = drawnAt(px, now, [branch(i)]);
      if (!seen.includes(`E${i + 1}`)) hidden += 1;
      if (signs !== 1) wrong.push(`E${i + 1}: ${signs}`);
    }
    assert.deepEqual(wrong, [], `${px} px, now E${now + 1}`);
  }
  assert.ok(hidden > 50, `the test hid ${hidden} stages`);
});

test('without its place a hidden branch cannot be drawn: the pane has to give it', () => {
  const { seen } = drawnAt(450, 11, [branch(11)]);
  assert.ok(!seen.includes('E1'));
  assert.equal(drawnAt(450, 11, [{ stage: 'E1', isOpen: true }]).signs, 0);
});

test('hidden branches on both ends give two signs, a third by its own stage', () => {
  assert.equal(drawnAt(450, 11, [branch(0), branch(1), branch(ALL - 1)]).signs, 2);
  assert.equal(drawnAt(450, 11, [branch(0), branch(11), branch(ALL - 1)]).signs, 3);
});
