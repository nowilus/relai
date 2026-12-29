'use strict';

// Karta agenta RelAI Agents (odnoga AGENTS_KRABY, przebudowa 2026-10-23 po przegladzie na zywo):
// slowa karty to tekst modu, rysowane jest tylko imie (litery paskow) i ramka
// z cieniem w barwie agenta; okno kontekstu z nazwy modelu.

const assert = require('node:assert/strict');
const test = require('node:test');

const c = require('../agentcard.mjs');
const { isDrawable, measure } = require('../drawntext.mjs');
const { LETTERS } = require('../letters.mjs');
const { twoTone } = require('../theme.mjs');

const HUE = '#8a5aa8';

test('the window comes from the model name: [1m] is the long one, anything else 200K', () => {
  assert.equal(c.windowOf('claude-opus-5-5[1m]'), 1_000_000);
  assert.equal(c.windowOf('claude-haiku-5-5'), 200_000);
  assert.equal(c.windowOf(''), 200_000);
  assert.equal(c.modelName('claude-haiku-5-5'), 'Haiku 5.5');
  assert.equal(c.modelName('claude-opus-5-5[1m]'), 'Opus 5.5 · 1M');
  assert.equal(c.modelName('gpt-x'), 'gpt-x');
  assert.equal(c.kTokens(183_400), '183K');
  assert.equal(c.kTokens(1_000_000), '1M');
  assert.equal(c.contextWords(122_000, 'claude-haiku-5-5'), 'Kontekst: 122K z 200K tokenów okna modelu');
  assert.equal(c.contextWords(500_000, 'claude-opus-5-5[1m]'), 'Kontekst: 500K z 1M tokenów okna modelu');
});

test('the drawn letters hold every letter of a Polish name', () => {
  for (const ch of 'ĄĆĘŁŃÓŚŹŻąćęłńóśźżABCZabcz0123456789 …') assert.ok(isDrawable(ch), ch);
});

const lettersIn = (svg) => (svg.match(/<path transform=/g) || []).length;

test('the name is drawn letter by letter, in the text colour of each look, and twoTone leaves it alone', () => {
  const n = c.nameSvg('Anna Ania', 400);
  assert.equal(lettersIn(n.svg), 8);
  assert.match(n.svg, /--t:#f3f1ea/);
  assert.match(n.svg, /prefers-color-scheme:light\)\{:root\{--t:#1b1a17/);
  assert.equal(twoTone(n.svg), n.svg);
  assert.ok(n.width >= measure('Anna Ania', 16) && n.width <= measure('Anna Ania', 16) + 3);
});

test('a name wider than its room ends with an ellipsis and keeps to the room', () => {
  const long = c.nameSvg('Bóbr Bartłomiej Długie Imię Agenta', 90);
  assert.ok(long.width <= 90, String(long.width));
  assert.ok(lettersIn(long.svg) < 30);
  assert.ok(long.svg.includes(LETTERS['…'][0]), 'the ellipsis');
  assert.equal(long.height, c.nameSvg('Lis', 90).height);
  assert.ok(!c.nameSvg('Lis', 90).svg.includes(LETTERS['…'][0]));
  // Positive control: a short name is whole; a letter from outside becomes the ellipsis, never a gap
  assert.equal(lettersIn(c.nameSvg('Lis', 90).svg), 3);
  assert.equal(c.nameSvg('Li\u6f22', 90).svg, c.nameSvg('Li…', 90).svg);
});

test('a drawn name costs the tree a few thousand characters (DESIGN.md §9)', () => {
  const n = c.nameSvg('Bóbr Bartłomiej', 400);
  assert.ok(n.svg.length < 5000, String(n.svg.length));
});

test('the frame pieces: a fine line in the app\'s subtle colour of each look, the shadow in the agent\'s', () => {
  for (const svg of [c.cardFrameTopSvg(HUE), c.cardFrameMiddleSvg(HUE), c.cardFrameEndSvg(HUE)]) {
    assert.match(svg, new RegExp(`\\.h\\{fill:${HUE}\\}`));
    assert.match(svg, /stroke:#898781;stroke-width:1px/);
    assert.match(svg, /prefers-color-scheme: light\)\{\.f\{fill:#[0-9a-f]{6};stroke:#888781\}/);
  }
});
