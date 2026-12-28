'use strict';

// Slownik rzemiosla w panelu (plan SLOWNIK_RZEMIOSLA, E3). Panel czyta i wola narzedzie projektu, wiec testy
// uruchamiaja prawdziwe craft-vocabulary.js tymi samymi argumentami, ktore wysyla przycisk: zmiana ksztaltu
// odpowiedzi albo brzmienia wskazowki po jednej stronie zatrzymuje sie tutaj.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');

const craft = require('../craft.mjs');
const { setLanguage } = require('../lang.mjs');
const { stepsToRun, answer, cardTitle } = require('../decisions.mjs');

const TOOL = path.resolve(__dirname, '..', '..', 'process', 'craft-vocabulary.js');
const POLISH = /[ąćęłńóśźż]/i;

function project(t, { rows = [], global = [], file = 'USTAWIENIA.md', marker = 'Wersja RelAI' } = {}) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-panel-craft-'));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const [cwd, home] = [path.join(base, 'p'), path.join(base, 'home')];
  const table = (list) => `| Data | Czego dotyczy | Decyzja |\n|---|---|---|\n${list.map((r) => `| 2026-12-28 | ${r} |\n`).join('')}`;
  fs.mkdirSync(path.join(cwd, 'docs'), { recursive: true });
  fs.mkdirSync(path.join(home, '.claude', 'relai'), { recursive: true });
  const settings = path.join(cwd, 'docs', file);
  fs.writeFileSync(settings, `# X\n\n${marker}: 4.1.0\n\n${table(rows)}`);
  if (global.length) fs.writeFileSync(path.join(home, '.claude', 'relai', 'USTAWIENIA.md'), table(global));
  const env = { ...process.env, HOME: home, USERPROFILE: home };
  // The panel's argv, with the project's copy of the tool swapped for its source
  const run = (argv) => {
    assert.equal(argv[1], craft.CRAFT_TOOL);
    const r = spawnSync(process.execPath, [TOOL, ...argv.slice(2)], { cwd, env, encoding: 'utf8' });
    return { exitCode: r.status, stdout: r.stdout, stderr: r.stderr };
  };
  return { cwd, settings, run, state: () => craft.craftState(run(craft.CRAFT_STATUS)) };
}

const inEnglish = (fn) => { setLanguage('en'); try { return fn(); } finally { setLanguage('pl'); } };
const copyOf = (p) => path.join(p.cwd, '.claude', 'skills', 'craft-anchors');

test('the state of a real project: no row, on, off, a global row, a value off the list', (t) => {
  assert.deepEqual(project(t).state(), { kind: 'unset', isGlobal: false });
  assert.deepEqual(project(t, { rows: ['Słownik rzemiosła | włączony'] }).state(), { kind: 'on', isGlobal: false });
  assert.deepEqual(project(t, { rows: ['Słownik rzemiosła | wyłączony'] }).state(), { kind: 'off', isGlobal: false });
  assert.deepEqual(project(t, { global: ['Słownik rzemiosła | włączony'] }).state(), { kind: 'on', isGlobal: true });
  assert.deepEqual(project(t, { rows: ['Słownik rzemiosła | moze'], global: ['Słownik rzemiosła | włączony'] }).state(), { kind: 'unrecognised', isGlobal: false });
});

test('the button turns the state the other way; with no tool or no answer there is nothing to press', () => {
  const next = (kind) => craft.craftNext({ kind, isGlobal: false, reason: '' });
  assert.deepEqual(['on', 'off', 'unset', 'unrecognised', 'missing', 'failed'].map(next), [false, true, true, true, null, null]);
});

test('on: the row, the copy, and the hint of a new skills folder in readable words', (t) => {
  const p = project(t);
  const said = craft.craftSaid(true, p.run(craft.craftArgv(true)));
  assert.equal(said.kind, 'ok');
  assert.match(said.next, /\/reload-skills/);
  assert.match(said.next, POLISH, 'the tool speaks ASCII, the panel Polish');
  assert.ok(fs.existsSync(path.join(copyOf(p), 'SKILL.md')));
  assert.deepEqual(p.state(), { kind: 'on', isGlobal: false });
});

test('on in a project that already has a skills folder: seen from the next message', (t) => {
  const p = project(t);
  fs.mkdirSync(path.join(p.cwd, '.claude', 'skills', 'other'), { recursive: true });
  assert.equal(craft.craftSaid(true, p.run(craft.craftArgv(true))).next, 'Claude zobaczy skill od następnej wiadomości.');
});

test('on over the person\'s own skill: saved, said, and the skill untouched', (t) => {
  const p = project(t);
  fs.mkdirSync(copyOf(p), { recursive: true });
  fs.writeFileSync(path.join(copyOf(p), 'SKILL.md'), 'moj');
  const said = craft.craftSaid(true, p.run(craft.craftArgv(true)));
  assert.equal(said.kind, 'info');
  assert.match(said.text, /\.claude\/skills\/craft-anchors to Twój własny skill/);
  assert.equal(fs.readFileSync(path.join(copyOf(p), 'SKILL.md'), 'utf8'), 'moj');
});

test('off: names what went, and says so when there was nothing', (t) => {
  const p = project(t);
  p.run(craft.craftArgv(true));
  const said = craft.craftSaid(false, p.run(craft.craftArgv(false)));
  assert.match(said.text, /Usunięto: \.claude\/skills\/craft-anchors/);
  assert.equal(fs.existsSync(copyOf(p)), false);
  assert.match(craft.craftSaid(false, p.run(craft.craftArgv(false))).text, /nie było/);
});

test('the line in .worktreeinclude: added, removed and refused are all said, in a git project', (t) => {
  const p = project(t);
  const file = path.join(p.cwd, '.worktreeinclude');
  fs.mkdirSync(path.join(p.cwd, '.git'));
  assert.match(craft.craftSaid(true, p.run(craft.craftArgv(true))).text, /włączony\. Doszła jedna linia w \.worktreeinclude/);
  assert.match(craft.craftSaid(false, p.run(craft.craftArgv(false))).text, /Zniknęła jedna linia z \.worktreeinclude/);
  fs.mkdirSync(file);
  const said = craft.craftSaid(true, p.run(craft.craftArgv(true)));
  assert.equal(said.kind, 'ok', 'the vocabulary is on, only the line is not');
  assert.match(said.text, /nie udało się zmienić: \S/);
});

test('a refusal, a broken answer and silence are errors with a reason, never "on"', (t) => {
  const p = project(t);
  fs.writeFileSync(p.settings, '# no marker\n');
  const refused = craft.craftSaid(true, p.run(craft.craftArgv(true)));
  assert.equal(refused.kind, 'error');
  assert.match(refused.text, /nie jest projektem RelAI/);
  assert.deepEqual(craft.craftSaid(true, { exitCode: 0, stdout: 'x', stderr: '' }).kind, 'error');
  assert.deepEqual(craft.craftState({ exitCode: 1, stdout: '', stderr: 'node: nie ma\nreszta' }), { kind: 'failed', reason: 'node: nie ma' });
  assert.deepEqual(craft.craftState({ exitCode: 0, stdout: '[]', stderr: '' }), { kind: 'failed', reason: 'kod wyjścia 0' });
});

test('the card says the row, the copy and what stays; only its yes runs the switch', () => {
  for (const isOn of [true, false]) {
    const card = craft.craftCard('karta-123456', isOn);
    assert.deepEqual(stepsToRun(card), []);
    assert.deepEqual(stepsToRun(answer(card, 'nie')), []);
    assert.deepEqual(stepsToRun(answer(card, 'tak')), [{ kind: 'craft', isOn }]);
    assert.match(card.facts[0].value, isOn ? /= włączony/ : /= wyłączony/);
    assert.match(card.facts[2].value, /własny skill/);
  }
});

test('English: every state, card and answer is said in English', () => inEnglish(() => {
  const ran = (o) => ({ exitCode: 0, stdout: JSON.stringify(o), stderr: '' });
  const states = ['on', 'off'].flatMap((kind) => [true, false].map((isGlobal) => ({ kind, isGlobal })))
    .concat([{ kind: 'unset', isGlobal: false }, { kind: 'unrecognised', isGlobal: false }, { kind: 'missing' }, { kind: 'failed', reason: 'x' }]);
  const cards = [true, false].map((isOn) => craft.craftCard('karta-123456', isOn));
  const said = [
    ran({ kopia: { co: 'utworzona' }, wskazowka: 'skill widoczny od nastepnej tury' }),
    ran({ kopia: { co: 'utworzona' }, wskazowka: 'nowy katalog .claude/skills: skill widoczny po /reload-skills albo w nowej sesji' }),
    ran({ kopia: { co: 'cudzy-katalog', katalog: '.claude/skills/craft-anchors' } }),
  ].map((r) => craft.craftSaid(true, r)).concat([ran({ usuniete: [] }), ran({ usuniete: ['a'], worktree: 'usunieta' }), ran({ usuniete: [], worktree: 'blad', worktreeBlad: 'EPERM' })].map((r) => craft.craftSaid(false, r)));
  const words = [...states.map(craft.craftWords), ...cards.flatMap((c) => [cardTitle(c.title), c.question, ...c.facts.flatMap((f) => [f.label, f.value])]), ...said.flatMap((s) => [s.text, s.next ?? ''])];
  for (const w of words) {
    assert.doesNotMatch(w, POLISH, w);
    assert.doesNotMatch(w, /\{\d\}|skill widoczny|Ustawienie/, w);
  }
}));

test('the search finds the section by its name and its phrases in both languages, and by nothing else', () => {
  assert.deepEqual(['', 'słownik', 'RZEMIOSŁA grafik', 'craft-anchors', 'wyłącz słownik'].map(craft.isCraftSought), [true, true, true, true, true]);
  assert.equal(craft.isCraftSought('backup'), false);
  inEnglish(() => assert.deepEqual(['craft vocabulary', 'turn off', 'backup'].map(craft.isCraftSought), [true, true, false]));
});
