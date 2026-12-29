'use strict';

// Agenci sesji (odnoga AGENTS_KRABY, 2026-10-23): dziewiec rol, kazda innym zwierzeciem; rola z typu
// i opisu zadania, imie z puli roli, barwa. Sama figure sprawdza bars-art.test.js.

const assert = require('node:assert/strict');
const test = require('node:test');

const m = require('../mascots.mjs');
const { ROOT, THEME } = require('../theme.mjs');

// WCAG 2.x contrast ratio of two #rrggbb colors
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
// The sheet the pane stands on in the dark look (SHEET in theme.mjs)
const SHEET_DARK = THEME.card;

test('nine roles, each a different animal with a pool of names that begin with it', () => {
  assert.deepEqual([...m.ROLE_KEYS], ['reviewer', 'auditor', 'developer', 'manager', 'architect', 'analyst', 'tester', 'writer', 'worker']);
  for (const k of m.ROLE_KEYS) {
    const r = m.ROLES[k];
    assert.ok(r.names.length >= 4 && new Set(r.names).size === r.names.length, `${k} has a pool of names`);
    assert.equal(new Set(r.names.map((n) => n.split(' ')[0])).size, 1, `${k}: one animal in its names`);
  }
  assert.equal(new Set(m.ROLE_KEYS.map((k) => m.ROLES[k].animal)).size, 9, 'every role a different animal');
});

test('roleOf reads the subagent type first, then the words of its task; nothing known is a worker', () => {
  const cases = [
    [{ type: 'security-reviewer' }, 'auditor'],
    [{ type: 'code-reviewer' }, 'reviewer'],
    [{ type: 'relai:relai-reviewer' }, 'reviewer'],
    [{ type: 'tdd-guide' }, 'tester'],
    [{ type: 'pr-test-analyzer' }, 'tester'],
    [{ type: 'Plan' }, 'architect'],
    [{ type: 'architect' }, 'architect'],
    [{ type: 'Explore' }, 'analyst'],
    [{ type: 'docs-lookup' }, 'analyst'],
    [{ type: 'doc-updater' }, 'writer'],
    [{ type: 'loop-operator' }, 'manager'],
    [{ type: 'relai:relai-coder' }, 'developer'],
    [{ type: 'build-error-resolver' }, 'developer'],
    [{ type: 'general-purpose', description: 'Zbadaj pliki panelu' }, 'analyst'],
    [{ type: 'general-purpose', description: 'Napraw test parytetu' }, 'tester'],
    [{ type: 'general-purpose', description: 'Napraw parser modelu' }, 'developer'],
    [{ type: 'general-purpose', description: 'Audyt Cloudflare' }, 'auditor'],
    [{ type: 'claude', description: 'Ułóż listę zakupów' }, 'worker'],
    [{}, 'worker'],
  ];
  for (const [a, want] of cases) assert.equal(m.roleOf(a), want, JSON.stringify(a));
});

test('nameFor hands out the pool in order, never twice, and numbers past its end', () => {
  assert.equal(m.nameFor('reviewer', []), 'Sowa Zofia');
  assert.equal(m.nameFor('reviewer', ['Sowa Zofia']), 'Sowa Sabina');
  const all = [...m.ROLES.worker.names];
  assert.equal(m.nameFor('worker', all), `${all[0]} 2`);
  assert.equal(m.nameFor('worker', [...all, `${all[0]} 2`]), `${all[0]} 3`);
});

test('pickHue takes the next colour no running agent wears, and wraps when all are taken', () => {
  assert.equal(m.pickHue([], 0), 0);
  assert.equal(m.pickHue([0, 1], 0), 2);
  assert.equal(m.pickHue([7], 7), 0);
  assert.equal(m.pickHue([0, 1, 2, 3, 4, 5, 6, 7], 5), 5);
});

test('the eight agent colours read at least 3:1 on the dark sheet', () => {
  assert.equal(new Set(m.AGENT_HUES.map((h) => h.color)).size, 8);
  for (const h of m.AGENT_HUES) assert.ok(ratio(h.color, SHEET_DARK) >= 3, `${h.name} on dark`);
});

test('the card bar moves only while running, ids are its own, failed is clay', () => {
  const run = m.cardBarSvg('running', 2, 300, 'a1');
  assert.match(run, /@keyframes agent-bar-a1-run/);
  assert.match(run, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(m.cardBarSvg('running', 2, 300, 'a2'), /agent-bar-a1/);
  for (const s of ['done', 'stopped', 'failed']) assert.doesNotMatch(m.cardBarSvg(s, 2, 300, 'x'), /animation|@keyframes/, s);
  assert.match(m.cardBarSvg('failed', 2, 300, 'x'), new RegExp(`stop-color="${ROOT.glina}"`));
  assert.equal(m.cardBarSvg('done', 1, 300, 'k'), m.cardBarSvg('done', 1, 300, 'k'), 'the same on every redraw');
  assert.match(m.cardBarSvg('done', 1, 10, 'k'), /width="40"/, 'never narrower than 40 px');
});

test('the terminal glyph is two lines of four columns, awake and asleep', () => {
  for (const isAwake of [true, false]) {
    const g = m.mascotGlyph(isAwake);
    assert.equal(g.length, 2);
    for (const line of g) assert.equal([...line].length, m.GLYPH_WIDTH);
  }
  assert.notDeepEqual(m.mascotGlyph(true), m.mascotGlyph(false));
});
