'use strict';

// Plan LEKKA_INSTALACJA, E2: porzadek we wpisach instalacji. Profil i foldery sa podstawione,
// a CLI falszywe: usuwa wpis katalogu, z ktorego je wolano, odmawia, gdy go nie ma, i przepisuje
// plik z inna kolejnoscia pol, jak prawdziwe `claude plugin uninstall` (pomiar 2026-12-28).

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { spawnSync } = require('node:child_process');

const ie = require('../install-entries.js');

const TOOL = path.join(__dirname, '..', 'install-entries.js');
const NA_WINDOWS = process.platform === 'win32';

const FAKE_CLI = [
  "'use strict';",
  "const fs = require('fs');",
  "const path = require('path');",
  'const a = process.argv.slice(2);',
  "if (a[0] === '--version') { console.log('9.9.9 (fake)'); process.exit(0); }",
  "const plik = path.join(process.env.CLAUDE_CONFIG_DIR, 'plugins', 'installed_plugins.json');",
  "fs.appendFileSync(path.join(process.env.CLAUDE_CONFIG_DIR, 'wywolania.txt'), JSON.stringify({ a, cwd: process.cwd() }) + String.fromCharCode(10));",
  "const dane = JSON.parse(fs.readFileSync(plik, 'utf8'));",
  'const id = a[2];',
  "const zakres = a[a.indexOf('--scope') + 1];",
  'const lista = dane.plugins[id] || [];',
  'const nowa = lista.filter((e) => !(e.scope === zakres && e.projectPath === process.cwd()));',
  "if (nowa.length === lista.length) { console.error('is not installed in local scope'); process.exit(1); }",
  'dane.plugins[id] = nowa;',
  'for (const k of Object.keys(dane.plugins)) dane.plugins[k] = dane.plugins[k].map((e) => Object.fromEntries(Object.entries(e).reverse()));',
  'fs.writeFileSync(plik, JSON.stringify(dane, null, 2));',
].join('\n');

function maszyna(t) {
  const baza = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'relai-wpisy-test-')));
  t.after(() => fs.rmSync(baza, { recursive: true, force: true }));
  const profil = path.join(baza, 'profil');
  const plik = path.join(profil, 'plugins', 'installed_plugins.json');
  fs.mkdirSync(path.dirname(plik), { recursive: true });
  const cli = path.join(baza, 'cli.js');
  fs.writeFileSync(cli, FAKE_CLI);
  const wpis = (folder, version, reszta) => ({
    scope: folder ? 'local' : 'user', ...(folder ? { projectPath: folder } : {}),
    installPath: path.join(baza, 'cache', version), version, entryDeclarations: { strict: true, relativeSource: './' }, ...reszta,
  });
  return {
    baza, profil, plik, cli, wpis,
    folder: (...n) => { const f = path.join(baza, ...n); fs.mkdirSync(f, { recursive: true }); return f; },
    brak: (...n) => path.join(baza, ...n),
    zapisz: (plugins) => fs.writeFileSync(plik, JSON.stringify({ version: 2, plugins }, null, 2)),
    tekst: () => fs.readFileSync(plik, 'utf8'),
    wpisy: () => { const r = ie.rozbierz(fs.readFileSync(plik, 'utf8')); return r.wpisy.concat(r.obce); },
    wywolania: () => { try { return fs.readFileSync(path.join(profil, 'wywolania.txt'), 'utf8').trim().split('\n').map((x) => JSON.parse(x)); } catch (_) { return []; } },
    uruchom: (...args) => {
      const r = spawnSync(process.execPath, [TOOL, ...args, '--profil', profil, '--cli', cli], { encoding: 'utf8' });
      return { ...r, json: () => JSON.parse(r.stdout) };
    },
  };
}

// Jedna maszyna ze wszystkimi rodzajami wpisow, ktore nie moga zniknac.
function pelna(t) {
  const m = maszyna(t);
  const zywy = m.folder('zywy');
  const martwy = m.brak('stare', 'martwy');
  const plugins = {
    'relai@relai': [m.wpis('', '4.2.1'), m.wpis(zywy, '3.7.0'), m.wpis(martwy, '3.6.0'), m.wpis('wzgledny/folder', '3.5.0')],
    'relai-panel@relai': [m.wpis(martwy, '0.22.1'), m.wpis(zywy, '0.28.1')],
    'obcy@inny': [m.wpis(martwy, '1.0.0')],
  };
  m.zapisz(plugins);
  return { m, zywy, martwy };
}

const klucze = (r) => r.martwe.map((f) => f.klucz);

test('raport: martwy, zywy, uzytkownika, niedostepny i obcy trafiaja do wlasnych grup', (t) => {
  const { m, martwy } = pelna(t);
  const r = m.uruchom('raport', '--json').json();
  assert.deepEqual(r.liczby, { wpisy: 6, martwe: 2, zywe: 2, niedostepne: 1, uzytkownik: 1, powtorzone: 0, obce: 1 });
  assert.equal(r.martwe.length, 1);
  assert.equal(r.martwe[0].folder, martwy);
  assert.deepEqual(r.martwe[0].wpisy.map((w) => w.id).sort(), ['relai-panel@relai', 'relai@relai']);
  const stara = r.wersje.find((w) => w.id === 'relai@relai' && w.wersja === '3.6.0');
  assert.equal(stara.tylkoMartwe, true);
  assert.equal(r.wersje.find((w) => w.wersja === '3.7.0').tylkoMartwe, false);
});

test('raport niczego nie zapisuje: plik i caly profil bez zmian', (t) => {
  const { m } = pelna(t);
  const przed = m.tekst();
  const lista = () => fs.readdirSync(m.profil, { recursive: true }).sort();
  const pliki = lista();
  assert.equal(m.uruchom('raport').status, 0);
  assert.equal(m.uruchom('raport', '--json').status, 0);
  assert.equal(m.tekst(), przed);
  assert.deepEqual(lista(), pliki);
  assert.deepEqual(m.wywolania(), []);
});

test('usun: znikaja tylko wpisy martwego folderu, reszta identyczna, a kopia trzyma stan sprzed', (t) => {
  const { m, martwy } = pelna(t);
  const tekst = m.tekst();
  const przed = m.wpisy();
  const w = m.uruchom('usun', ...klucze(m.uruchom('raport', '--json').json()), '--json');
  assert.equal(w.status, 0, w.stdout + w.stderr);
  assert.equal(w.json().usuniete, 2);
  assert.equal(fs.readFileSync(w.json().kopia, 'utf8'), tekst);

  const chronione = przed.filter((x) => !(x.id.endsWith('@relai') && x.surowy.projectPath === martwy));
  assert.equal(chronione.length, 5);
  assert.notEqual(m.tekst(), tekst);
  assert.deepEqual(ie.roznica(chronione, m.wpisy()), { zniknely: [], doszly: [] });
  assert.ok(m.wpisy().some((x) => x.id === 'obcy@inny' && x.surowy.projectPath === martwy), 'obcy wpis tego samego folderu zostaje');

  // Kontrola pozytywna: podmieniona wersja jednego chronionego wpisu musi wyjsc w porownaniu.
  const podmienione = m.wpisy().map((x, i) => (i === 0 ? { ...x, surowy: { ...x.surowy, version: '0.0.0' } } : x));
  const r = ie.roznica(chronione, podmienione);
  assert.equal(r.zniknely.length, 1);
  assert.equal(r.doszly.length, 1);
});

test('usun wola CLI bez kasowania danych, z martwej sciezki, i nie zostawia folderow', (t) => {
  const { m, martwy } = pelna(t);
  m.uruchom('usun', ...klucze(m.uruchom('raport', '--json').json()));
  assert.deepEqual(m.wywolania().map((x) => x.cwd), [martwy, martwy]);
  for (const x of m.wywolania()) assert.deepEqual([x.a[0], x.a[1], x.a[3], x.a[4], x.a[5]], ['plugin', 'uninstall', '--scope', 'local', '--keep-data']);
  assert.equal(fs.existsSync(path.dirname(martwy)), false);
});

test('folder odtworzony po raporcie zachowuje wpis', (t) => {
  const { m, martwy } = pelna(t);
  const k = klucze(m.uruchom('raport', '--json').json());
  const przed = m.tekst();
  fs.mkdirSync(martwy, { recursive: true });
  const w = m.uruchom('usun', ...k, '--json');
  assert.equal(w.status, 1);
  assert.equal(w.json().usuniete, 0);
  assert.equal(w.json().pominiete.length, 1);
  assert.equal(m.tekst(), przed);
  assert.ok(fs.existsSync(martwy));
});

test('folder odtworzony w trakcie usuwania zachowuje wpis i swoja zawartosc', (t) => {
  const m = maszyna(t);
  const pierwszy = m.brak('a');
  const drugi = m.brak('b');
  m.zapisz({ 'relai@relai': [m.wpis(pierwszy, '3.6.0'), m.wpis(drugi, '3.6.0')] });
  const k = klucze(ie.raport(m.profil, {}));
  // Drugi folder powstaje przy pracy nad pierwszym, czyli juz po klasyfikacji.
  const uruchom = (args, cwd) => {
    if (args[0] === 'plugin' && cwd === pierwszy) {
      fs.mkdirSync(drugi, { recursive: true });
      fs.writeFileSync(path.join(drugi, 'praca.txt'), 'x');
    }
    return spawnSync(process.execPath, [m.cli, ...args], { cwd, encoding: 'utf8', env: { ...process.env, CLAUDE_CONFIG_DIR: m.profil } });
  };
  const w = ie.usun(m.profil, k, { uruchom });
  assert.equal(w.usuniete, 1);
  assert.deepEqual(w.pominiete.map((p) => p.folder), [drugi]);
  assert.deepEqual(m.wpisy().map((x) => x.surowy.projectPath), [drugi]);
  assert.equal(fs.readFileSync(path.join(drugi, 'praca.txt'), 'utf8'), 'x');
});

test('plik, ktory pojawil sie w odtworzonym folderze, nie jest kasowany', (t) => {
  const m = maszyna(t);
  const martwy = m.brak('x', 'y');
  m.zapisz({ 'relai@relai': [m.wpis(martwy, '3.6.0')] });
  const uruchom = (args, cwd) => {
    if (args[0] === 'plugin') fs.writeFileSync(path.join(cwd, 'cudzy.txt'), 'x');
    return { status: 0, stdout: '', stderr: '' };
  };
  const w = ie.usun(m.profil, klucze(ie.raport(m.profil, {})), { uruchom });
  assert.equal(w.ok, false);
  assert.ok(w.bledy.some((b) => b.includes('nie jest pusty')));
  assert.ok(w.bledy.some((b) => b.startsWith('wpis zostal')), 'kod 0 z CLI nie wystarcza, liczy sie plik');
  assert.ok(fs.existsSync(path.join(martwy, 'cudzy.txt')));
});

test('CLI, ktore ruszylo inny wpis, konczy sie bledem', (t) => {
  const { m } = pelna(t);
  const uruchom = (args) => {
    if (args[0] === 'plugin') m.zapisz({ 'relai@relai': [m.wpis('', '9.9.9')] });
    return { status: 0, stdout: '', stderr: '' };
  };
  const w = ie.usun(m.profil, klucze(ie.raport(m.profil, {})), { uruchom });
  assert.equal(w.ok, false);
  assert.ok(w.bledy.some((b) => b.startsWith('zniknal albo zmienil sie inny wpis')));
});

test('zakres project: usuniety w swoim zakresie, wpis local innego folderu zostaje', (t) => {
  const m = maszyna(t);
  const zywy = m.folder('zywy');
  m.zapisz({ 'relai@relai': [m.wpis(m.brak('martwy'), '3.6.0', { scope: 'project' }), m.wpis(zywy, '3.7.0')] });
  const w = m.uruchom('usun', ...klucze(m.uruchom('raport', '--json').json()), '--json');
  assert.equal(w.status, 0, w.stdout);
  assert.equal(m.wywolania()[0].a[4], 'project');
  assert.deepEqual(m.wpisy().map((x) => x.surowy.projectPath), [zywy]);
});

test('po limicie czasu kolejne foldery czekaja z wpisem i bez pustego folderu', (t) => {
  const { m, martwy } = pelna(t);
  const przed = m.tekst();
  const w = ie.usun(m.profil, klucze(ie.raport(m.profil, {})), { uruchom: () => ({ status: 0, stdout: '', stderr: '' }), limitCalosci: -1 });
  assert.equal(w.ok, false);
  assert.match(w.pominiete[0].powod, /zabraklo czasu/);
  assert.equal(m.tekst(), przed);
  assert.equal(fs.existsSync(martwy), false);
});

test('brak dzialajacego CLI: zero zmian i zero kopii', (t) => {
  const { m } = pelna(t);
  const przed = m.tekst();
  const w = ie.usun(m.profil, klucze(ie.raport(m.profil, {})), { uruchom: () => ({ error: { code: 'ENOENT' }, status: null }) });
  assert.equal(w.ok, false);
  assert.match(w.bledy[0], /claude \(ENOENT\)/);
  assert.equal(m.tekst(), przed);
  assert.equal(fs.existsSync(path.join(m.profil, 'relai')), false);
});

const blad = (code) => Object.assign(new Error(code), { code });
// Falszywy dysk: istnieja tylko podane katalogi; `dowiazania` maja lstat, ale stat pada.
const dysk = (katalogi, dowiazania = [], kod = 'ENOENT') => ({
  statSync: (p) => { if (katalogi.includes(p)) return { isDirectory: () => true }; throw blad(kod); },
  lstatSync: (p) => { if (katalogi.includes(p) || dowiazania.includes(p)) return {}; throw blad('ENOENT'); },
  readdirSync: (p) => katalogi.filter((k) => k !== p && k.startsWith(p)),
});

const PRZYPADKI_FOLDERU = [
  ['skasowany folder na dysku systemu', 'win32', 'C:\\prace\\x', dysk(['C:\\']), 'martwy'],
  ['skasowany folder na innym dysku, folder nadrzedny jest', 'win32', 'D:\\prace\\x', dysk(['D:\\', 'D:\\prace']), 'martwy'],
  ['inny nosnik pod ta sama litera', 'win32', 'E:\\prace\\x', dysk(['E:\\', 'E:\\muzyka']), 'niedostepny'],
  ['folder w korzeniu dysku wymiennego', 'win32', 'E:\\x', dysk(['E:\\']), 'niedostepny'],
  ['odlaczony dysk', 'win32', 'E:\\prace\\x', dysk(['C:\\']), 'niedostepny'],
  ['zasob sieciowy', 'win32', '\\\\serwer\\udzial\\x', dysk(['\\\\serwer\\udzial\\']), 'niedostepny'],
  ['zlacze na odlaczony dysk', 'win32', 'C:\\zlacze\\x', dysk(['C:\\'], ['C:\\zlacze']), 'niedostepny'],
  ['brak uprawnien', 'win32', 'C:\\x', dysk(['C:\\'], [], 'EACCES'), 'niedostepny'],
  ['sciezka wzgledna', 'win32', 'prace\\x', dysk(['C:\\']), 'niedostepny'],
  ['skasowany folder w systemie Linux', 'linux', '/home/a/x', dysk(['/', '/home', '/home/a', '/home/a/inne']), 'martwy'],
  ['odmontowany udzial glebiej', 'linux', '/mnt/nas/udzial/x', dysk(['/', '/mnt', '/mnt/nas', '/mnt/nas/drugi']), 'niedostepny'],
  ['pusty punkt montowania poza /mnt', 'linux', '/data/x', dysk(['/', '/data']), 'niedostepny'],
  ['odmontowany dysk zewnetrzny', 'darwin', '/Volumes/Dysk/x', dysk(['/', '/Volumes']), 'niedostepny'],
  ['pusty punkt montowania', 'linux', '/mnt/dane/x', dysk(['/', '/mnt', '/mnt/dane']), 'niedostepny'],
  ['podlaczony dysk zewnetrzny bez folderu', 'linux', '/mnt/dane/x', dysk(['/', '/mnt', '/mnt/dane', '/mnt/dane/inne']), 'martwy'],
];

for (const [nazwa, platforma, folder, fsx, stan] of PRZYPADKI_FOLDERU) {
  test('stan folderu: ' + nazwa + ' = ' + stan, () => {
    const r = ie.stanFolderu(folder, { fsx, platforma, dyskSystemu: 'C:' });
    assert.equal(r.stan, stan);
    assert.equal(r.powod === '', stan === 'martwy');
  });
}

test('wpis na odlaczonym dysku nie ma klucza do usuniecia', (t) => {
  const m = maszyna(t);
  const wolna = 'QRSTUVWXYZ'.split('').find((l) => !fs.existsSync(l + ':/'));
  const folder = NA_WINDOWS ? wolna + ':\\projekt' : '/Volumes/relai-nie-ma-takiego/projekt';
  m.zapisz({ 'relai@relai': [m.wpis(folder, '3.6.0')] });
  const r = ie.raport(m.profil, {});
  assert.deepEqual(r.martwe, []);
  assert.deepEqual(r.niedostepne.map((f) => f.folder), [folder]);
});

test('powtorzony wpis z inna wielkoscia liter: tylko w raporcie, bez usuwania', { skip: !NA_WINDOWS && 'system plikow rozroznia wielkosc liter' }, (t) => {
  const m = maszyna(t);
  const folder = m.folder('Projekt');
  const inny = path.join(m.baza, 'projekt');
  m.zapisz({ 'relai@relai': [m.wpis(inny, '3.8.0'), m.wpis(folder, '4.2.1')] });
  const r = m.uruchom('raport', '--json').json();
  assert.deepEqual(r.powtorzone.map((f) => f.folder), [inny]);
  assert.deepEqual(r.martwe, []);
  assert.deepEqual(r.aktualizacje, []);
  const przed = m.tekst();
  assert.equal(m.uruchom('usun', r.powtorzone[0].klucz).status, 1);
  assert.equal(m.tekst(), przed);
});

const ZLE_KSZTALTY = [
  ['zly JSON', '{'],
  ['inna wersja', JSON.stringify({ version: 3, plugins: {} })],
  ['brak plugins', JSON.stringify({ version: 2 })],
  ['wpis nie jest lista', JSON.stringify({ version: 2, plugins: { 'relai@relai': {} } })],
  ['wpis bez zakresu', JSON.stringify({ version: 2, plugins: { 'relai@relai': [{ version: '1' }] } })],
  ['zakres local bez folderu', JSON.stringify({ version: 2, plugins: { 'relai@relai': [{ scope: 'local' }] } })],
];

for (const [nazwa, tresc] of ZLE_KSZTALTY) {
  test('nieznany ksztalt pliku (' + nazwa + '): odmowa bez zapisu', (t) => {
    const m = maszyna(t);
    fs.writeFileSync(m.plik, tresc);
    assert.equal(m.uruchom('raport').status, 1);
    const w = m.uruchom('usun', 'abcdef12', '--json');
    assert.equal(w.status, 1);
    assert.match(w.json().bledy[0], /nic nie zmieniono/);
    assert.equal(m.tekst(), tresc);
    assert.deepEqual(m.wywolania(), []);
  });
}

test('zle uzycie: kod 2 bez zapisu', (t) => {
  const { m } = pelna(t);
  for (const args of [[], ['usun'], ['raport', 'x'], ['raport', '--nieznana'], ['kasuj', 'x']]) {
    assert.equal(m.uruchom(...args).status, 2, args.join(' '));
  }
});

test('polecenia aktualizacji: po jednym w wierszu, tylko dla zywych projektow na starszej wersji', (t) => {
  const { m, zywy } = pelna(t);
  const r = m.uruchom('raport', '--json').json();
  assert.deepEqual(r.aktualizacje.map((a) => a.folder), [zywy]);
  assert.deepEqual(r.aktualizacje[0].polecenia, ["cd '" + zywy + "'", 'claude plugin update relai@relai --scope local']);
});

// Kokpit (mods/hooks/entries.ts) i /relai-clean czytaja te pola; zmiana nazwy ukrylaby przycisk bez sladu.
test('pola raportu i wyniku, ktore czyta kokpit', (t) => {
  const { m } = pelna(t);
  const czyta = fs.readFileSync(path.join(__dirname, '..', '..', '..', '..', 'mods', 'hooks', 'entries.ts'), 'utf8');
  const r = m.uruchom('raport', '--json', '--bez-wag').json();
  const w = m.uruchom('usun', ...klucze(r), '--json').json();
  const pola = [[r, ['ok', 'plik', 'martwe', 'wersje']], [r.martwe[0], ['klucz', 'folder', 'wpisy']], [r.wersje[0], ['id', 'wersja', 'tylkoMartwe']], [w, ['ok', 'usuniete', 'bledy', 'kopia']]];
  for (const [obiekt, nazwy] of pola) {
    for (const n of nazwy) {
      assert.ok(n in obiekt, n);
      assert.ok(czyta.includes('.' + n), 'kokpit nie czyta ' + n);
    }
  }
});

test('wersje porownywane liczbowo', () => {
  assert.ok(ie.porownajWersje('3.13.1', '3.9.0') > 0);
  assert.ok(ie.porownajWersje('0.9.1', '0.10.0') < 0);
  assert.equal(ie.porownajWersje('4.2.1', '4.2.1'), 0);
});

const TRUDNA = "it's $HOME `x`";

test('polecenie cd z trudna nazwa dziala w PowerShellu', { skip: !NA_WINDOWS && 'tylko Windows' }, (t) => {
  const m = maszyna(t);
  const folder = m.folder(TRUDNA);
  const r = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', 'cd ' + ie.cytuj(folder, 'win32') + '; (Get-Location).Path'], { encoding: 'utf8' });
  assert.equal(r.stdout.trim(), folder, r.stderr);
});

test('polecenie cd z trudna nazwa dziala w sh', { skip: NA_WINDOWS && 'tylko macOS i Linux' }, (t) => {
  const m = maszyna(t);
  const folder = m.folder(TRUDNA);
  const r = spawnSync('sh', ['-c', 'cd ' + ie.cytuj(folder, 'linux') + ' && pwd'], { encoding: 'utf8' });
  assert.equal(r.stdout.trim(), folder, r.stderr);
});
