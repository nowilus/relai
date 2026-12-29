'use strict';

// Pytanie o slownik rzemiosla (plan SLOWNIK_RZEMIOSLA, E3): trzy miejsca odsylaja do jednej procedury w specyfikacji,
// kazde niesie warunek "tylko gdy wiersza brak" i zakaz pytania bez czlowieka, a frazy stoja we wszystkich warstwach.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const flat = (text) => text.replace(/\s+/g, ' ');

const SPEC = 'plugin/core/templates/SPEC_USTAWIENIA.md';
const PLACES = [
  'plugin/adapters/claude-code/skills/relai-core/new-project.md',
  'plugin/adapters/claude-code/commands/relai-adopt.md',
  'plugin/adapters/claude-code/commands/relai-update.md',
];
const TOOL = 'node .claude/relai/tools/craft-vocabulary.js';

test('the three places ask through the one procedure of the specification', () => {
  assert.match(read(SPEC), /^### Pytanie — jedno na projekt$/m);
  for (const rel of PLACES) {
    const text = flat(read(rel));
    assert.ok(text.includes('„Pytanie — jedno na projekt”'), rel + ': pointer');
    assert.ok(text.includes(SPEC.replace('plugin/core/', '.claude/relai/')), rel + ': the copy the project has');
    assert.ok(text.includes(TOOL + ' status'), rel + ': status first');
    assert.match(text, /`zrodlo` inne niż `brak` albo sesja nieinteraktywna → nie pytasz i nic nie zapisujesz/, rel);
  }
});

test('the procedure names the switch of each tool and both wordings of the question', () => {
  const text = read(SPEC);
  for (const tool of ['claude-code', 'codex', 'cursor']) assert.ok(text.includes('`' + tool + '`'), tool);
  assert.match(text, /\| Pytanie \| Dołączyć do projektu słownik rzemiosła.*\| Add the craft vocabulary/);
});

test('an update asks before the entry and the commit, and a project up to date is asked too', () => {
  const text = read(PLACES[2]);
  const at = (heading) => { const i = text.indexOf(heading); assert.ok(i > 0, heading); return i; };
  assert.ok(at('## Krok 4 —') < at('## Krok 4a — pytanie o słownik rzemiosła') && at('## Krok 4a —') < at('## Krok 5 — wpis w dzienniku'));
  assert.match(flat(text), /\*\*równe\*\* → [^-]*zostaje tylko pytanie z kroku 4a/);
  assert.match(flat(text), /Odmowa aktualizacji w kroku 3 kończy komendę także bez tego pytania/);
});

test('the Cursor rule switches the copy of Cursor', () => {
  assert.ok(flat(read('plugin/adapters/cursor/rules/relai-core.mdc')).includes(TOOL + ' on --narzedzie cursor'));
});

test('the question stays out of the package of three', () => {
  const text = read(PLACES[0]);
  const pack = text.slice(text.indexOf('### 2. Paczka dokładnie trzech pytań'), text.indexOf('### 3. Generacja plików'));
  assert.ok(pack.length > 500);
  assert.doesNotMatch(pack, /rzemios|craft/i);
  assert.ok(text.indexOf('### 3a. Pytanie o słownik rzemiosła') > text.indexOf('### 3. Generacja plików'));
});

test('both phrases in both languages stand in the skill, the Cursor rule and the cheat sheets', () => {
  const layers = ['plugin/adapters/claude-code/skills/relai-core/SKILL.md', 'plugin/adapters/cursor/rules/relai-core.mdc', 'plugin/core/templates/SPEC_KOMENDY.md', 'docs/KOMENDY.md', SPEC];
  for (const rel of layers) for (const phrase of ['włącz słownik rzemiosła', 'wyłącz słownik rzemiosła', 'turn on the craft vocabulary', 'turn off the craft vocabulary']) {
    assert.ok(flat(read(rel)).includes(phrase), rel + ': ' + phrase);
  }
});
