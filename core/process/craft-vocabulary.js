#!/usr/bin/env node
'use strict';
// RelAI core / proces: slownik rzemiosla — skill opcjonalny `craft-anchors` jako kopia w projekcie
// (plan SLOWNIK_RZEMIOSLA, E2). Bez wiedzy o protokole hookow.
//
// Zrodlem prawdy jest wiersz ustawien, projekt przed globalnym:
//
//   | 2026-12-28 | Słownik rzemiosła | włączony |        (SETTINGS.md: Craft vocabulary | on)
//
// Kopia w katalogu skilli projektu to pamiec podreczna: hook startu uzgadnia ja z wierszem,
// a narzedzie on/off zapisuje wiersz i uzgadnia od razu. Kopia niesie .gitignore z "*" i znacznik.
// Nadpisywany i kasowany jest WYLACZNIE katalog ze znacznikiem (ryzyko SR2): cudzy skill o tej
// nazwie, dowiazanie i katalog skilli prowadzacy poza projekt zostaja nietkniete.
//
// Zalezy od session-signals.js i humanize-mode.js. Oba jada obok do .claude/relai/tools/, a zrodlo
// skilla do .claude/relai/optional-skills/, wiec sciezki wzgledne sa te same w obu miejscach.

const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const core = require('./session-signals.js');
const { znajdzWiersz, wstawWiersz } = require('./humanize-mode.js');

const SKILL = 'craft-anchors';
const ZRODLO = path.resolve(__dirname, '..', 'optional-skills', SKILL);
const ZNACZNIK = '.relai-copy.json';
const GITIGNORE = '*\n';
const KATALOGI = Object.freeze({
  'claude-code': '.claude/skills/' + SKILL,
  codex: '.agents/skills/' + SKILL,
  cursor: '.cursor/skills/' + SKILL,
});
// Aplikacja desktopowa nie pokazuje skilla, ktorego katalog powstal dopiero w hooku startu, wiec nowy
// worktree dostaje kopie z folderu glownego przez .worktreeinclude (Aneks A, pomiar 2026-12-28).
const LINIA_WORKTREE = KATALOGI['claude-code'] + '/';
// Zmienne, po ktorych narzedzie rozpoznaje swoja sesje. CURSOR_TRACE_ID pominiete celowo: ma je
// kazdy terminal w aplikacji Cursor, takze ten, w ktorym dziala Claude Code.
const OTOCZENIE = Object.freeze({
  'claude-code': ['CLAUDECODE'],
  codex: ['CODEX_THREAD_ID', 'CODEX_SANDBOX'],
  cursor: ['CURSOR_AGENT'],
});

const NAZWA = /^(?:S[łl]ownik rzemios[łl]a|Craft vocabulary)(?![\p{L}\p{N}])/iu;
const WLACZONY = /^(?:w[łl][ąa]czony|on)(?![\p{L}\p{N}])/iu;
const WYLACZONY = /^(?:wy[łl][ąa]czony|off)(?![\p{L}\p{N}])/iu;

// --- wiersz ustawien ----------------------------------------------------------

function plikUstawien(katalog) {
  return ['USTAWIENIA.md', 'SETTINGS.md'].map((n) => path.join(katalog, n)).find((p) => fs.existsSync(p)) || null;
}

function stanKomorki(komorka) {
  const k = komorka.replace(/\*\*/g, '').trim();
  if (WLACZONY.test(k)) return true;
  if (WYLACZONY.test(k)) return false;
  return null;
}

// { stan: true|false|null, zrodlo: 'projekt'|'globalnie'|'brak', plik, nierozpoznany }.
// Pierwsza warstwa z wierszem rozstrzyga, takze gdy wartosc jest spoza listy: literowka
// w projekcie daje cisze, a nie wartosc globalna (jak w humanize-mode.js).
function odczytaj(opcje) {
  const o = opcje || {};
  const warstwy = [
    ['projekt', path.join(o.cwd || process.cwd(), 'docs')],
    ['globalnie', path.join(o.home || os.homedir(), '.claude', 'relai')],
  ];
  for (const [zrodlo, katalog] of warstwy) {
    const plik = plikUstawien(katalog);
    const wiersz = plik && znajdzWiersz(core.czytaj(plik), NAZWA);
    if (!wiersz) continue;
    const stan = stanKomorki(wiersz.komorka);
    return { stan, zrodlo, plik, nierozpoznany: stan === null };
  }
  return { stan: null, zrodlo: 'brak', plik: null, nierozpoznany: false };
}

// Wiersz w ustawieniach projektu, w jezyku pliku. Pozostale linie zostaja bajt w bajt.
function zapiszWiersz(cwd, wlaczony) {
  const plik = plikUstawien(path.join(cwd, 'docs'));
  if (!plik) throw new Error('brak docs/USTAWIENIA.md albo docs/SETTINGS.md');
  const en = path.basename(plik) === 'SETTINGS.md';
  const komorka = en ? (wlaczony ? 'on' : 'off') : (wlaczony ? 'włączony' : 'wyłączony');
  const nazwa = en ? 'Craft vocabulary' : 'Słownik rzemiosła';
  const tresc = fs.readFileSync(plik, 'utf8');
  fs.writeFileSync(plik, wstawWiersz(tresc, komorka, core.todayLocal(), nazwa, NAZWA));
  return { plik, komorka };
}

// --- kopia --------------------------------------------------------------------

// Pliki drzewa jako [{ rel, dane }] w stalej kolejnosci; dowiazan nie czyta.
function plikiDrzewa(katalog, rel) {
  const wynik = [];
  for (const e of fs.readdirSync(katalog, { withFileTypes: true })) {
    const r = rel ? rel + '/' + e.name : e.name;
    const p = path.join(katalog, e.name);
    if (e.isDirectory()) wynik.push(...plikiDrzewa(p, r));
    else if (e.isFile()) wynik.push({ rel: r, dane: fs.readFileSync(p) });
  }
  return rel ? wynik : wynik.sort((a, b) => (a.rel < b.rel ? -1 : 1));
}

function suma(pliki) {
  const h = crypto.createHash('sha256');
  for (const p of pliki) h.update(p.rel + '\0' + p.dane.length + '\0').update(p.dane);
  return h.digest('hex');
}

function czytajZnacznik(katalog) {
  try {
    const z = JSON.parse(fs.readFileSync(path.join(katalog, ZNACZNIK), 'utf8'));
    return z && z.copiedBy === 'RelAI' && z.skill === SKILL ? z : null;
  } catch (_) {
    return null; // brak znacznika albo cudza tresc = katalog nie jest nasz
  }
}

// Czy katalog skilli prowadzi (przez dowiazanie) poza projekt. Liczy od najblizszego istniejacego przodka.
function pozaProjektem(cwd, katalog) {
  let p = path.dirname(katalog);
  while (!fs.existsSync(p)) p = path.dirname(p);
  const rel = path.relative(fs.realpathSync.native(cwd), fs.realpathSync.native(p));
  return rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel);
}

// 'brak' | 'nasz' | 'cudzy'. Pusty katalog to 'brak': nie ma w nim niczego do ochrony.
function rozpoznajKatalog(cwd, katalog) {
  if (pozaProjektem(cwd, katalog)) return 'cudzy';
  let st;
  try { st = fs.lstatSync(katalog); } catch (e) {
    if (e.code === 'ENOENT') return 'brak';
    throw e;
  }
  if (st.isSymbolicLink() || !st.isDirectory()) return 'cudzy';
  if (czytajZnacznik(katalog)) return 'nasz';
  return fs.readdirSync(katalog).length ? 'cudzy' : 'brak';
}

// Znacznik zostaje do konca: operacja przerwana w polowie nie moze zamienic kopii w "cudzy" katalog.
function oproznij(katalog) {
  for (const n of fs.readdirSync(katalog)) {
    if (n !== ZNACZNIK) fs.rmSync(path.join(katalog, n), { recursive: true, force: true });
  }
}

function usun(katalog) {
  oproznij(katalog);
  fs.rmSync(path.join(katalog, ZNACZNIK), { force: true });
  fs.rmdirSync(katalog);
}

function zapiszKopie(katalog, pliki) {
  fs.mkdirSync(katalog, { recursive: true });
  fs.writeFileSync(path.join(katalog, ZNACZNIK),
    JSON.stringify({ copiedBy: 'RelAI', skill: SKILL, source: suma(pliki) }, null, 2) + '\n');
  oproznij(katalog);
  fs.writeFileSync(path.join(katalog, '.gitignore'), GITIGNORE);
  for (const p of pliki) {
    const cel = path.join(katalog, ...p.rel.split('/'));
    fs.mkdirSync(path.dirname(cel), { recursive: true });
    fs.writeFileSync(cel, p.dane);
  }
}

// Kopia aktualna = te same bajty co zrodlo i wlasny .gitignore; poprawka reczna to rozjazd.
function aktualna(katalog, pliki) {
  const jest = plikiDrzewa(katalog, '').filter((p) => p.rel !== ZNACZNIK);
  const oczekiwane = pliki.concat([{ rel: '.gitignore', dane: Buffer.from(GITIGNORE) }])
    .sort((a, b) => (a.rel < b.rel ? -1 : 1));
  return suma(jest) === suma(oczekiwane);
}

function dopilnujKopii(cwd, katalogRel) {
  const katalog = path.join(cwd, ...katalogRel.split('/'));
  const czyj = rozpoznajKatalog(cwd, katalog);
  if (czyj === 'cudzy') return { co: 'cudzy-katalog', katalog: katalogRel };
  const pliki = plikiDrzewa(ZRODLO, '');
  if (!pliki.some((p) => p.rel === 'SKILL.md')) throw new Error('brak SKILL.md w ' + ZRODLO);
  if (czyj === 'nasz' && aktualna(katalog, pliki)) return { co: 'bez-zmian', katalog: katalogRel };
  zapiszKopie(katalog, pliki);
  return { co: czyj === 'nasz' ? 'odswiezona' : 'utworzona', katalog: katalogRel };
}

function dopilnujBraku(cwd, katalogRel) {
  const katalog = path.join(cwd, ...katalogRel.split('/'));
  if (rozpoznajKatalog(cwd, katalog) !== 'nasz') return { co: 'bez-zmian', katalog: katalogRel };
  usun(katalog);
  return { co: 'usunieta', katalog: katalogRel };
}

// Linia kopii Claude Code w .worktreeinclude idzie za wierszem. Zwraca {} albo { worktree } o wartosci
// dopisana | usunieta | blad (wtedy tez { worktreeBlad }). Blad linii nie moze zgasic wyniku kopii:
// hook startu prosi po nim o przeladowanie skilli, a narzedzie mowi, ze slownik jest wlaczony.
// Wlasny skill czlowieka = jego sprawa: linii ani nie dopisujemy, ani nie usuwamy.
function uzgodnijWorktree(cwd, wlaczony) {
  if (core.rodzajGita(cwd) !== 'repo') return {};
  if (rozpoznajKatalog(cwd, path.join(cwd, ...KATALOGI['claude-code'].split('/'))) === 'cudzy') return {};
  try {
    if (wlaczony) return core.dopiszLinieWorktree(cwd, LINIA_WORKTREE).dopisano ? { worktree: 'dopisana' } : {};
    return core.usunLinieWorktree(cwd, LINIA_WORKTREE, true) ? { worktree: 'usunieta' } : {};
  } catch (e) {
    return { worktree: 'blad', worktreeBlad: e.code || e.message };
  }
}

const pierwszaZmiana = (wyniki) => wyniki.find((w) => w.co !== 'bez-zmian') || wyniki[0];

// Cursor czyta .agents/skills zawsze (POMIAR_E1), wiec kopia RelAI lezaca tam zastepuje jego wlasna:
// druga pokazalaby skill dwa razy. Z tego samego powodu Cursor ja odswieza i po "wylaczony" kasuje.
function uzgodnijCursora(cwd, wlaczony) {
  if (!wlaczony) return pierwszaZmiana([dopilnujBraku(cwd, KATALOGI.cursor), dopilnujBraku(cwd, KATALOGI.codex)]);
  if (rozpoznajKatalog(cwd, path.join(cwd, ...KATALOGI.codex.split('/'))) !== 'nasz') {
    return dopilnujKopii(cwd, KATALOGI.cursor);
  }
  if (tenSamKatalog(cwd, KATALOGI.cursor, KATALOGI.codex)) return dopilnujKopii(cwd, KATALOGI.codex);
  return pierwszaZmiana([dopilnujBraku(cwd, KATALOGI.cursor), dopilnujKopii(cwd, KATALOGI.codex)]);
}

// Projekt z .cursor/skills dowiazanym do .agents/skills ma jedna kopie pod dwiema sciezkami:
// usuniecie "drugiej" kasowaloby jedyna.
function tenSamKatalog(cwd, a, b) {
  const [pa, pb] = [a, b].map((k) => path.join(cwd, ...k.split('/')));
  return fs.existsSync(pa) && fs.existsSync(pb) && fs.realpathSync.native(pa) === fs.realpathSync.native(pb);
}

// Doprowadza kopie JEDNEGO narzedzia do wiersza. Zwraca { co, katalog }, gdzie co to: utworzona,
// odswiezona, usunieta, bez-zmian albo cudzy-katalog; w Claude Code takze { worktree }, gdy zmienila sie
// linia w .worktreeinclude. Blad zapisu rzuca — wolajacy go zglasza.
// Projekt RelAI i tryb goscia sprawdza wolajacy (hook ma juz marker).
function uzgodnij(cwd, opcje) {
  const o = opcje || {};
  if (!KATALOGI[o.narzedzie]) throw new Error('nieznane narzedzie: ' + o.narzedzie);
  const { stan } = odczytaj({ cwd, home: o.home });
  if (stan === null) return { co: 'bez-zmian', katalog: null };
  if (o.narzedzie === 'cursor') return uzgodnijCursora(cwd, stan);
  const kopia = (stan ? dopilnujKopii : dopilnujBraku)(cwd, KATALOGI[o.narzedzie]);
  return o.narzedzie === 'claude-code' ? { ...kopia, ...uzgodnijWorktree(cwd, stan) } : kopia;
}

function raportWorktree(zmiana, blad) {
  if (!zmiana) return [];
  if (zmiana === 'blad') {
    return ['Slownik rzemiosla dziala, ale linii ' + LINIA_WORKTREE + ' w .worktreeinclude nie udalo sie zmienic (' + blad +
      '). Nowy worktree z aplikacji moze nie pokazac skilla craft-anchors. Powiedz o tym uzytkownikowi jednym zdaniem.'];
  }
  return ['Slownik rzemiosla: linia ' + LINIA_WORKTREE + ' zostala wlasnie ' + (zmiana === 'dopisana'
    ? 'dopisana do .worktreeinclude, zeby nowe worktree mialy skill od startu.'
    : 'usunieta z .worktreeinclude, bo slownik jest wylaczony.') +
    ' Powiedz o tym uzytkownikowi jednym zdaniem; plik jest widoczny w gicie, a commit nalezy do niego.'];
}

// Zdania dla hooka startu (ASCII, zasada 15). Claude Code o nowej kopii nie mowi nic, bo reloadSkills
// pokazuje ja od pierwszej tury; Codex widzi ja pozniej, a Cursor nie jest zmierzony.
function raport(wynik, opcje) {
  const { narzedzie } = opcje || {};
  const { co, katalog } = wynik;
  if (co === 'cudzy-katalog') {
    return [narzedzie === 'codex'
      ? 'The craft vocabulary setting is on, but ' + katalog + ' has no RelAI marker: it is the user\'s own skill and RelAI leaves it alone. Tell the user in one sentence.'
      : 'Slownik rzemiosla jest wlaczony, ale ' + katalog + ' nie ma znacznika RelAI: to wlasny skill uzytkownika i RelAI go nie rusza. Powiedz o tym uzytkownikowi jednym zdaniem.'];
  }
  if (narzedzie === 'claude-code') return raportWorktree(wynik.worktree, wynik.worktreeBlad);
  if (co !== 'utworzona') return [];
  return [narzedzie === 'codex'
    ? 'The craft-anchors skill was just copied into this project and may be missing from the skill list in this turn. For images, video or screens read ' + katalog + '/SKILL.md directly.'
    : 'Skill craft-anchors zostal wlasnie skopiowany do projektu i moze go jeszcze nie byc na liscie skilli. Przy obrazach, filmach i ekranach przeczytaj wprost ' + katalog + '/SKILL.md.'];
}

// --- narzedzie on / off / status ------------------------------------------------

const UZYCIE = 'uzycie: on [--narzedzie claude-code|codex|cursor] | off | status';

function narzedzieZOtoczenia(env) {
  const trafione = Object.keys(OTOCZENIE).filter((n) => OTOCZENIE[n].some((z) => env[z]));
  return trafione.length === 1 ? trafione[0] : null;
}

function wskazowka(narzedzie, co, bylKatalogSkilli) {
  if (co !== 'utworzona') return undefined;
  if (narzedzie === 'claude-code') {
    return bylKatalogSkilli ? 'skill widoczny od nastepnej tury'
      : 'nowy katalog .claude/skills: skill widoczny po /reload-skills albo w nowej sesji';
  }
  return narzedzie === 'codex' ? 'skill widoczny od nastepnej tury' : 'skill widoczny w nowej sesji';
}

function wlacz(cwd, narzedzie) {
  const bylKatalogSkilli = fs.existsSync(path.dirname(path.join(cwd, KATALOGI[narzedzie])));
  const wiersz = zapiszWiersz(cwd, true);
  const { co, katalog, ...worktree } = uzgodnij(cwd, { narzedzie });
  const kopia = { co, katalog };
  return { ...wiersz, kopia, ...worktree, wskazowka: wskazowka(narzedzie, kopia.co, bylKatalogSkilli) };
}

// Wylaczenie dotyczy projektu, nie narzedzia, wiec znikaja kopie wszystkich trzech.
function wylacz(cwd) {
  const wiersz = zapiszWiersz(cwd, false);
  const usuniete = Object.values(KATALOGI).map((k) => dopilnujBraku(cwd, k))
    .filter((w) => w.co === 'usunieta').map((w) => w.katalog);
  return { ...wiersz, usuniete, ...uzgodnijWorktree(cwd, false) };
}

function main(argv, env, cwd, wyjscie) {
  const pisz = (obj, kod) => { wyjscie.write(JSON.stringify(obj, null, 2) + '\n'); return kod; };
  const [polecenie, flaga, wartosc] = argv;
  if (!['on', 'off', 'status'].includes(polecenie) || (flaga !== undefined && flaga !== '--narzedzie')) return pisz({ blad: UZYCIE }, 2);
  if (!core.relaiMarkerFile(cwd)) return pisz({ blad: 'ten folder nie jest projektem RelAI (albo dziala tryb goscia)' }, 2);
  if (polecenie === 'status') return pisz(odczytaj({ cwd }), 0);
  const narzedzie = flaga ? wartosc : narzedzieZOtoczenia(env);
  if (polecenie === 'on' && !KATALOGI[narzedzie]) return pisz({ blad: 'nie wiem, dla ktorego narzedzia; ' + UZYCIE }, 2);
  try {
    return pisz(polecenie === 'on' ? wlacz(cwd, narzedzie) : wylacz(cwd), 0);
  } catch (e) {
    return pisz({ blad: e.message }, 1);
  }
}

if (require.main === module) process.exitCode = main(process.argv.slice(2), process.env, process.cwd(), process.stdout);

module.exports = { SKILL, KATALOGI, ZNACZNIK, LINIA_WORKTREE, odczytaj, uzgodnij, raport, wlacz, wylacz };
