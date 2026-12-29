'use strict';

// core/tools/mod-test.js: wybrane pliki testow modu na kopii. Binarka jest atrapa: Node z argumentami
// "plugin test <kopia>" uruchamia plik "plugin" z katalogu biezacego, wiec test nie potrzebuje Claude Code.

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const NARZEDZIE = path.join(__dirname, '..', '..', 'tools', 'mod-test.js');
const { plikiTestow, wybierz, skopiuj } = require(NARZEDZIE);

function mod(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-mod-test-fikstura-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const p of ['.claude-plugin/plugin.json', 'hooks/a.test.ts', 'hooks/a-draw.test.tsx', 'hooks/b.test.ts', 'hooks/b-fixture.ts', 'hooks/register.tsx']) {
    fs.mkdirSync(path.dirname(path.join(dir, 'mod', p)), { recursive: true });
    fs.writeFileSync(path.join(dir, 'mod', p), '{}');
  }
  return { dir, mod: path.join(dir, 'mod') };
}

test('wybor: nazwa bez koncowki, nazwa pliku i sciezka trafiaja w jeden plik, bez sasiada o tym samym poczatku', (t) => {
  const pliki = plikiTestow(mod(t).mod);
  assert.deepEqual(pliki, ['hooks/a-draw.test.tsx', 'hooks/a.test.ts', 'hooks/b.test.ts']);
  for (const n of ['a', 'a.test.ts', 'hooks/a.test.ts', 'hooks\\a.test.ts']) assert.deepEqual(wybierz(pliki, [n]), ['hooks/a.test.ts'], n);
  assert.deepEqual(wybierz(pliki, ['b', 'a', 'b']), ['hooks/a.test.ts', 'hooks/b.test.ts']);
});

test('wybor: nieznana nazwa zatrzymuje calosc, takze obok znanej', (t) => {
  assert.throws(() => wybierz(plikiTestow(mod(t).mod), ['a', 'nie-ma']), /nie ma pliku testu "nie-ma"/);
});

test('kopia: wybrany test, kod i fikstury zostaja, pozostale testy nie', (t) => {
  const f = mod(t);
  const cel = path.join(f.dir, 'kopia');
  skopiuj(f.mod, ['hooks/a.test.ts'], cel);
  assert.deepEqual(plikiTestow(cel), ['hooks/a.test.ts']);
  for (const p of ['.claude-plugin/plugin.json', 'hooks/b-fixture.ts', 'hooks/register.tsx']) assert.ok(fs.existsSync(path.join(cel, p)), p);
  assert.equal(plikiTestow(f.mod).length, 3, 'mod zrodlowy bez zmian');
});

test('wywolanie: kod testow przechodzi dalej, kopia znika, zle wywolanie daje 2', (t) => {
  const f = mod(t);
  const tmp = path.join(f.dir, 'tmp');
  fs.mkdirSync(tmp);
  const env = { ...process.env, TEMP: tmp, TMP: tmp, TMPDIR: tmp, CLAUDE_CODE_EXECPATH: process.execPath };
  const uruchom = (...a) => spawnSync(process.execPath, [NARZEDZIE, ...a], { encoding: 'utf8', env, cwd: f.dir });
  for (const kod of [0, 3]) {
    fs.writeFileSync(path.join(f.dir, 'plugin'), "console.log('testy: ' + require('fs').readdirSync(process.argv[3] + '/hooks').filter((p) => p.includes('.test.'))); process.exit(" + kod + ')');
    const r = uruchom(f.mod, 'a');
    assert.equal(r.status, kod, r.stderr);
    assert.match(r.stdout, /testy: a\.test\.ts\n/);
    assert.deepEqual(fs.readdirSync(tmp), []);
  }
  delete env.CLAUDE_CODE_EXECPATH;
  const bez = uruchom(f.mod, 'a');
  assert.equal(bez.status, 2);
  assert.match(bez.stderr, /brak binarki aplikacji/);
  env.CLAUDE_CODE_EXECPATH = process.execPath;
  assert.equal(uruchom(f.mod).status, 2);
  assert.equal(uruchom(f.mod, 'nie-ma').status, 2);
  assert.equal(uruchom(f.dir, 'a').status, 2);
});
