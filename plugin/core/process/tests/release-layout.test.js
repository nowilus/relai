'use strict';

// Raport wydania, gdy baza lezy w ukladzie sprzed plugin/ (LEKKA_INSTALACJA E3, ryzyko R2): przeniesiony
// plik nie jest ani skasowana komenda, ani zmienionym artefaktem, a prawdziwa zmiana zrobiona przy
// przenosinach nadal jest widoczna. Fixtura: release-fixture.js z opcja "uklad: 'stary'".

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const { git, repo, przenies, KOMENDY } = require('./release-fixture.js');

const typy = (r) => r.json.zmiany.typy;
const liczba = (r, odmiana) => Object.entries(typy(r)).filter(([k]) => k.endsWith(' / ' + odmiana)).flatMap(([, p]) => p).length;
const rdzen = (r) => r.json.propozycje.find((p) => p.komponent === 'relai');
const RAPORT = ['--tylko', 'artefakty,podbicie,readme-komendy,historia'];

test('same przenosiny: typ "przeniesiony", zero nowych, usunietych i przemianowanych, artefakty zielone, patch', (t) => {
  const f = repo(t, { uklad: 'stary' });
  const warstwa = git(f.dir, ['ls-files', 'adapters', 'core', '.claude-plugin/plugin.json']).trim().split('\n').length;
  przenies(f);
  const robocze = f.uruchom(RAPORT);
  f.commit('refactor(repo): przenies plugin do plugin/');
  for (const r of [robocze, f.uruchom(RAPORT), f.uruchom(['--rev', 'HEAD'].concat(RAPORT))]) {
    assert.equal(r.json.blad, undefined);
    assert.equal(r.json.bazy.rdzen.wersja, '1.0.0', 'numer bazy z manifestu w starym miejscu');
    assert.equal(liczba(r, 'przeniesiony'), warstwa);
    assert.equal(typy(r)['komenda / przeniesiony'].length, KOMENDY.length);
    for (const o of ['nowy', 'usuniety', 'przemianowany']) assert.equal(liczba(r, o), 0, o);
    for (const k of r.json.kontrole) assert.deepEqual(k.bledy, [], k.id);
  }
  const p = rdzen(f.uruchom(RAPORT));
  assert.equal(p.poziom, 'patch');
  assert.equal(p.bezCommitu, 0);
  // Marketplace nalezy do wiersza "manifest", wiec liczy sie obok przeniesionej warstwy.
  assert.equal(p.plikow, warstwa + 1);
});

test('zmiany zrobione przy przenosinach: skasowana, zmieniona i nowa komenda sa widoczne', (t) => {
  const f = repo(t, { uklad: 'stary' });
  przenies(f);
  const K = 'plugin/adapters/claude-code/commands/';
  fs.rmSync(path.join(f.dir, K + 'relai-e.md'));
  f.zapisz(K + 'relai-b.md', f.czytaj(K + 'relai-b.md') + '\nNowy akapit.\n');
  f.zapisz(K + 'relai-f.md', '---\ndescription: "Zupelnie inna."\n---\n\nInna tresc niz w pozostalych, dluzsza i bez wspolnych linii.\n');
  f.commit('refactor(repo): przenies plugin do plugin/');
  const r = f.uruchom(RAPORT);
  assert.deepEqual(typy(r)['komenda / usuniety'], [K + 'relai-e.md']);
  assert.deepEqual(typy(r)['komenda / zmieniony'], [K + 'relai-b.md']);
  assert.deepEqual(typy(r)['komenda / nowy'], [K + 'relai-f.md']);
  assert.equal(typy(r)['komenda / przeniesiony'].length, 3);
  assert.match(r.k('artefakty').bledy.join('\n'), /relai-b\.md zmieniony od v1\.0\.0 bez nowego wpisu/);
  assert.equal(r.k('artefakty').bledy.length, 1);
  assert.equal(rdzen(r).poziom, 'minor');
  assert.match(rdzen(r).powody.join('\n'), /usunieta lub przemianowana komenda: plugin\/adapters\/claude-code\/commands\/relai-e\.md/);
});

test('blizniacze pliki dwoch adapterow: skasowany nie chowa sie za kopia, ktora git paruje na krzyz', (t) => {
  const f = repo(t, { uklad: 'stary', tag: false });
  const tresc = 'Ta sama tresc w dwoch adapterach.\n'.repeat(20);
  f.zapisz('adapters/claude-code/skills/x/SKILL.md', tresc);
  f.zapisz('adapters/codex/skills/x/SKILL.md', tresc);
  f.commit('feat: skill x');
  git(f.dir, ['tag', 'v1.0.0']);
  przenies(f);
  fs.rmSync(path.join(f.dir, 'plugin/adapters/claude-code/skills/x/SKILL.md'));
  f.commit('refactor(repo): przenies plugin do plugin/');
  const r = f.uruchom(RAPORT);
  assert.deepEqual(typy(r)['skill / usuniety'], ['plugin/adapters/claude-code/skills/x/SKILL.md']);
  assert.ok(typy(r)['adapter-codex / przeniesiony'].includes('plugin/adapters/codex/skills/x/SKILL.md'));
});

test('zmiana nazwy zrobiona razem z przenosinami zostaje "przemianowany"', (t) => {
  const f = repo(t, { uklad: 'stary', tag: false });
  f.zapisz('core/process/stary.js', Array.from({ length: 30 }, (_, i) => 'const a' + i + ' = ' + i + ';').join('\n') + '\n');
  f.commit('feat(process): funkcja');
  git(f.dir, ['tag', 'v1.0.0']);
  przenies(f);
  git(f.dir, ['mv', 'plugin/core/process/stary.js', 'plugin/core/process/nowy.js']);
  f.commit('refactor(repo): przenies plugin do plugin/');
  const r = f.uruchom(RAPORT);
  assert.deepEqual(typy(r)['rdzen-procesu / przemianowany'], ['plugin/core/process/nowy.js']);
  assert.equal(liczba(r, 'usuniety'), 0);
});

test('feat w starym ukladzie po tagu nadal daje minor po przenosinach', (t) => {
  const f = repo(t, { uklad: 'stary' });
  f.zapisz('core/tools/validate-adapters.js', f.czytaj('core/tools/validate-adapters.js') + '// zmiana\n');
  f.commit('feat(tools): nowa kontrola');
  przenies(f);
  f.commit('refactor(repo): przenies plugin do plugin/');
  const r = f.uruchom(RAPORT);
  assert.deepEqual(typy(r)['rdzen-procesu / zmieniony'], ['plugin/core/tools/validate-adapters.js']);
  assert.equal(rdzen(r).poziom, 'minor');
  assert.match(rdzen(r).powody.join('\n'), /feat\(tools\): nowa kontrola/);
});

test('--rev na rewizji w starym ukladzie: kod 2 z nazwana przyczyna, nie zielen', (t) => {
  const f = repo(t, { uklad: 'stary' });
  f.zapisz('docs/notatka.md', 'x\n');
  f.commit('docs: notatka');
  const r = f.uruchom(['--rev', 'HEAD', '--tylko', 'historia']);
  assert.equal(r.kod, 2);
  assert.match(r.json.blad, /rewizja HEAD ma uklad sprzed plugin\//);
});
