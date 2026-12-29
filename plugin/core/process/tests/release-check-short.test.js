'use strict';

// release-check.js --skrot (wydzielone z release-check.test.js).

const assert = require('node:assert/strict');
const test = require('node:test');
const { spawnSync } = require('node:child_process');

const { SKRYPT, repo } = require('./release-fixture.js');

// --skrot (POPRAWKI_MODOW E4, P-077): pola kroku 2 /relai-release bez list plikow i powodow.
// Ryzyko R4: skrot nie moze ukryc czerwieni - kazdy wpis bledy z pelnego JSON-u jest w skrocie.
const skrotIPelny = (f, args = []) => {
  const pelny = f.uruchom(args);
  const skrot = f.uruchom(['--skrot'].concat(args));
  return { pelny, skrot };
};

const zCzerwienia = (t) => {
  const f = repo(t);
  f.zapisz('progress/hooks/a.ts', 'export {}\n');
  f.commit('feat(progress): pierwszy wiersz');
  f.zapisz('progress/hooks/b.ts', 'export {}\n');
  f.commit('feat(progress): drugi wiersz');
  f.zapisz('progress/hooks/c.ts', 'export {}\n');
  f.zapisz('plugin/core/tools/validate-adapters.js', "process.stderr.write('  - blad\\n'); process.exit(1);\n");
  f.zapisz('plugin/.claude-plugin/plugin.json', JSON.stringify({ name: 'relai', version: '1.1.0' }));
  return f;
};

test('--skrot: kazdy blad i ostrzezenie pelnego JSON-u w skrocie, czerwone i kod rowne (R4)', (t) => {
  const { pelny, skrot } = skrotIPelny(zCzerwienia(t));
  // Kontrola pozytywna: material ma czerwien w wiecej niz jednej kontroli i ostrzezenia.
  const czerwoneId = pelny.json.kontrole.filter((k) => k.bledy.length).map((k) => k.id);
  assert.ok(czerwoneId.length >= 2, 'fixtura bez dwoch czerwonych kontroli: ' + czerwoneId.join(','));
  assert.ok(pelny.json.kontrole.some((k) => k.ostrzezenia.length), 'fixtura bez ostrzezen');
  assert.equal(skrot.json.kontrole.length, pelny.json.kontrole.length);
  for (const k of pelny.json.kontrole) {
    const s = skrot.k(k.id);
    assert.ok(s, 'brak kontroli w skrocie: ' + k.id);
    assert.deepEqual(s.bledy, k.bledy, k.id);
    assert.deepEqual(s.ostrzezenia, k.ostrzezenia, k.id);
    assert.equal(s.licznik, k.licznik, k.id);
    assert.equal(s.infoLiczba, k.info.length, k.id);
    assert.equal(s.info, undefined, k.id + ': info w skrocie');
  }
  assert.equal(skrot.json.czerwone, pelny.json.czerwone);
  assert.equal(skrot.json.kod, pelny.json.kod);
  assert.equal(skrot.kod, pelny.kod);
  assert.equal(skrot.kod, 1);
  assert.deepEqual(skrot.json.pominiete, pelny.json.pominiete);
});

test('--skrot: pola kroku 2 (bazy, propozycje z pierwszym powodem, zmiany jako liczby) i krotszy niz pelny', (t) => {
  const { pelny, skrot } = skrotIPelny(zCzerwienia(t));
  const s = skrot.json;
  for (const pole of ['rewizja', 'wersja', 'trybWydania']) assert.deepEqual(s[pole], pelny.json[pole], pole);
  assert.equal(s.skrot, true);
  assert.equal(s.bazy.rdzen.ref, pelny.json.bazy.rdzen.ref);
  assert.equal(s.bazy.rdzen.wersja, pelny.json.bazy.rdzen.wersja);
  const zeZmianami = pelny.json.bazy.mody.filter((m) => m.zmienionych);
  assert.ok(zeZmianami.length && zeZmianami.length < pelny.json.bazy.mody.length, 'fixtura: mody ze zmianami i bez');
  assert.deepEqual(s.bazy.mody.map((m) => m.nazwa), zeZmianami.map((m) => m.nazwa));
  assert.equal(s.bazy.modyBezZmian, pelny.json.bazy.mody.length - zeZmianami.length);
  assert.equal(s.propozycje.length, pelny.json.propozycje.length);
  for (const p of pelny.json.propozycje) {
    const sp = s.propozycje.find((x) => x.komponent === p.komponent);
    for (const pole of ['wersjaBazy', 'wersja', 'propozycja', 'poziom', 'stan', 'plikow', 'commitow', 'bezCommitu']) assert.equal(sp[pole], p[pole], p.komponent + '.' + pole);
    assert.equal(sp.powod, p.powody[0], p.komponent);
    assert.equal(sp.powodow, p.powody.length, p.komponent);
    assert.equal(sp.powody, undefined, p.komponent + ': lista powodow w skrocie');
    // Powod decyzji czlowieka (BREAKING, poziom niepewny, usunieta komenda) nie znika za pierwszym.
    assert.deepEqual(sp.uwagi, p.powody.filter((x) => /BREAKING|^poziom niepewny|^usunieta/.test(x)), p.komponent);
  }
  const progress = s.propozycje.find((p) => p.komponent === 'relai-progress');
  assert.ok(progress.powodow >= 3 && progress.uwagi.some((x) => /^poziom niepewny/.test(x)), 'fixtura: progress z kilkoma powodami i bez commitu');
  assert.equal(s.zmiany.plikow, pelny.json.zmiany.plikow);
  for (const [typ, pliki] of Object.entries(pelny.json.zmiany.typy)) assert.equal(s.zmiany.typy[typ], pliki.length, typ);
  assert.deepEqual(Object.keys(s.zmiany.typy), Object.keys(pelny.json.zmiany.typy));
  const dl = (r) => JSON.stringify(r.json, null, 2).length;
  assert.ok(dl(skrot) < dl(pelny), 'skrot ' + dl(skrot) + ' >= pelny ' + dl(pelny));
});

test('--skrot przy kodzie 2: blad identyczny z pelnym JSON-em, ten sam kod wyjscia', (t) => {
  const f = repo(t);
  const { pelny, skrot } = skrotIPelny(f, ['--rev', 'nie-ma-takiej-rewizji']);
  assert.equal(pelny.kod, 2);
  assert.equal(skrot.kod, 2);
  assert.match(pelny.json.blad, /nie-ma-takiej-rewizji/);
  assert.deepEqual(skrot.json, pelny.json);
  // --rev bez rewizji: blad argumentow tez idzie jako JSON, gdy wolano --json (P-077: komenda czyta stdout).
  const bez = spawnSync(process.execPath, [SKRYPT, '--repo', f.dir, '--json', '--skrot', '--rev'], { encoding: 'utf8' });
  assert.equal(bez.status, 2);
  assert.deepEqual(JSON.parse(bez.stdout), { kod: 2, blad: '--rev bez rewizji' });
});
