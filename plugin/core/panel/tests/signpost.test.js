'use strict';

// The signpost of the plan bar (USPRAWNIENIA_PANELU E8): the project's name and branch within the room given, in the
// project's own colour, as tall as the road it stands before.

const assert = require('node:assert/strict');
const test = require('node:test');

let projectTone;
let signpost;
let text;
let TILE;
test.before(async () => {
  ({ projectTone, signpost } = await import('../signpost.mjs'));
  text = await import('../drawntext.mjs');
  TILE = (await import('../stageart.mjs')).STAGE_TILE;
});

const NAMES = ['ui', 'RelAI', 'TargiKielce', 'targikielce-exporadar', 'Panel klienta – wersja 2', 'a'.repeat(80)];
const BRANCHES = [null, 'main', 'feature/pulpit-programow', 'fix/' + 'x'.repeat(90)];
const luminance = (/** @type {string} */ hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

test('never wider than its room, as tall as a stage, in both palettes', () => {
  for (const name of NAMES) for (const branch of BRANCHES) for (const max of [60, 75, 100, 132]) {
    const d = signpost(name, branch, max);
    const at = `${name.slice(0, 24)} · ${branch} · ${max}`;
    assert.ok(d.width <= max + 1, `${at}: ${d.width}`);
    assert.equal(d.height, TILE.height, at);
    assert.ok(d.svg.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" width="${d.width}" height="${d.height}">`), at);
    assert.doesNotMatch(d.svg, /NaN|undefined|Infinity|null/, at);
    assert.match(d.svg, /prefers-color-scheme:light/);
  }
});

test('a long name gives in size before it is cut', () => {
  const [whole, small, cut] = [200, 110, 70].map((max) => signpost('ExpensesManager', null, max));
  assert.ok(whole.width > 110, `positive control: whole it takes ${whole.width} px`);
  assert.ok(small.width <= 110 && small.width > 95, `smaller words still fill the board: ${small.width}`);
  const letters = (/** @type {{ svg: string }} */ d) => (d.svg.match(/<path transform/g) ?? []).length;
  assert.equal(letters(small), letters(whole), 'every letter stands');
  assert.ok(letters(cut) < letters(whole), 'past the least size it is cut');
});

test('the words told to a reader are whole, also when the board is too short for them', () => {
  assert.equal(signpost('targikielce-exporadar', 'feature/pulpit', 60).alt, 'folder targikielce-exporadar, gałąź feature/pulpit');
  assert.equal(signpost('PekaoWektor', null, 132).alt, 'folder PekaoWektor');
});

test('no branch, no second board; a branch the face lacks is left out; such a name draws nothing', () => {
  const boards = (/** @type {string} */ svg) => (svg.match(/--plank\)/g) ?? []).length;
  assert.equal(boards(signpost('RelAI', 'main', 132).svg), 1);
  assert.equal(boards(signpost('RelAI', null, 132).svg), 0);
  assert.equal(boards(signpost('RelAI', '漢字', 132).svg), 0);
  assert.equal(signpost('漢字', 'main', 132), null);
  assert.equal(signpost('', 'main', 132), null);
  assert.ok(!text.isDrawable('漢字')); // positive control
});

test('a project keeps its colour whatever the case of its name, and its words read on it', () => {
  assert.deepEqual(projectTone('RelAI'), projectTone('relai'));
  const tones = new Set();
  for (let i = 0; i < 200; i += 1) {
    const [fill, ink] = projectTone(`projekt-${i}`);
    tones.add(fill);
    const [a, b] = [luminance(fill), luminance(ink)];
    assert.ok((a + 0.05) / (b + 0.05) >= 6.9, `${ink} on ${fill}`);
  }
  assert.equal(tones.size, 8);
});
