#!/usr/bin/env node
'use strict';
// RelAI core / proces: session-signals — rozpoznanie stanu projektu dla hooka startu sesji.
//
// Ten plik nalezy do RDZENIA: nie wie nic o protokole hookow zadnego narzedzia, nie czyta
// stdin, nie zna pojecia "permissionDecision" ani "additional_context". Zna wylacznie
// katalog projektu na wejsciu i FAKTY na wyjsciu. Protokol nalezy do adaptera.
//
// Wyjatek od reguly "formatowanie u adaptera": raport budzetu startowego
// (startCostReport, 1.6.0). Plan OPTYMALIZACJA_KONTEKSTU wymaga, zeby oba adaptery
// dawaly TEN SAM raport i zeby miescil sie w szesciu liniach — jedno brzmienie w dwoch
// plikach rozjechaloby sie przy pierwszej poprawce (ryzyko P4). Adapter decyduje
// wylacznie o tym, czy i jak te linie wstrzyknac.
//
// Powstal w E5 (1.5.0), gdy drugi adapter (Cursor) potrzebowal tych samych rozpoznan:
// marker projektu, tryb goscia, wersja projektu, luka promptu etapowego (D-34), rozjazd
// stanu (1.3.0), nieznany autor (D-27), ustawienia globalne (D-23) i prowizjonowanie
// specyfikacji do projektu (R8). Bez wydzielenia oba adaptery trzymalyby te sama logike
// w dwoch miejscach — dokladnie ryzyko P4 (dryf rdzenia i adapterow).
//
// Zero zaleznosci npm.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const crypto = require('crypto');

// Metadane narzedzi — JEDNA lista (TESTY_I_SPOJNOSC E5, plan sekcja 5 punkt 15): ta sama stoi
// w Kroku 0 skilla relai-core (test spojnosci w doc-sync-reminder.test.js). Katalog z "/" na koncu
// obejmuje wszystko pod nim; plik bez "/" — tylko ten plik w korzeniu projektu.
const METADANE_NARZEDZI = Object.freeze(['.git/', '.claude/', '.vscode/', '.idea/', '.obsidian/', '.gitignore', '.gitattributes', 'LICENSE']);
const jestMetadanymiNarzedzi = (rel) => METADANE_NARZEDZI.some((m) => (m.endsWith('/') ? rel.startsWith(m) || rel + '/' === m : rel === m));

// Domyslne markery trybu goscia: kazdy adapter dodaje swoj katalog konfiguracyjny.
const DOMYSLNE_MARKERY_GOSCIA = ['.claude/relai.json', '.cursor/relai.json'];

function isGuest(cwd, markery) {
  const lista = Array.isArray(markery) && markery.length ? markery : DOMYSLNE_MARKERY_GOSCIA;
  for (const rel of lista) {
    const p = path.join(cwd, ...String(rel).split('/'));
    let txt = null;
    try {
      if (!fs.existsSync(p)) continue;
      txt = fs.readFileSync(p, 'utf8');
    } catch (_) {
      return true; // nieczytelny marker = zachowaj sie jak poza projektem RelAI
    }
    try {
      const j = JSON.parse(txt);
      if (j && j.mode === 'guest') return true;
    } catch (_) {
      return true;
    }
  }
  return false;
}

// Sam odczyt markera w JEDNYM katalogu: plik w <dir>/docs/ z linia "Wersja RelAI:"
// albo "RelAI version:". Bez sprawdzania trybu goscia — o goscia pyta wolajacy, bo
// przy chodzeniu w gore pytanie pada raz na kazdy poziom.
function markerWKatalogu(dir) {
  const docsDir = path.join(dir, 'docs');
  let entries = [];
  try { entries = fs.readdirSync(docsDir); } catch (_) { return null; }
  const candidates = [];
  for (const name of ['USTAWIENIA.md', 'SETTINGS.md']) {
    if (entries.includes(name)) candidates.push(name);
  }
  for (const f of entries) {
    if (/\.md$/i.test(f) && !candidates.includes(f)) candidates.push(f);
    if (candidates.length >= 40) break;
  }
  for (const f of candidates) {
    const head = czytaj(path.join(docsDir, f)).slice(0, 4000);
    if (/Wersja RelAI:|RelAI version:/i.test(head)) return path.join(docsDir, f);
  }
  return null;
}

// --- .worktreeinclude: ignorowane sciezki, ktore nowy worktree dostaje z folderu glownego ---------
// Uzywaja go relai-scope (ustawienia lokalne) i craft-vocabulary (kopia skilla).

// 'repo' | 'worktree' | null. Plik .worktreeinclude dziala tylko w repozytorium glownym;
// w worktree .git jest plikiem.
function rodzajGita(folder) {
  try { return fs.statSync(path.join(folder, '.git')).isDirectory() ? 'repo' : 'worktree'; } catch (_) { return null; }
}

// Tresc pliku jako latin1: kazdy bajt cudzych linii wraca taki sam. null = pliku nie ma. Katalog,
// dowiazanie i UTF-16 rzucaja: takiego pliku RelAI nie zmienia.
function czytajWorktreeInclude(folder) {
  const plik = path.join(folder, '.worktreeinclude');
  let st;
  try { st = fs.lstatSync(plik); } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
  if (!st.isFile()) throw new Error('.worktreeinclude nie jest zwyklym plikiem');
  const txt = fs.readFileSync(plik, 'latin1');
  if (txt.includes(String.fromCharCode(0))) throw new Error('.worktreeinclude nie jest plikiem UTF-8');
  return txt;
}

// Odczyt do pokazania stanu: nie rzuca, bo relai-scope przeglada nim wiele folderow naraz.
function maLinieWorktree(folder, linia) {
  let txt = null;
  try { txt = czytajWorktreeInclude(folder); } catch (_) { return { istnieje: true, maLinie: false }; }
  return { istnieje: txt !== null, maLinie: txt !== null && txt.split(/\r?\n/).some((l) => l.trim() === linia) };
}

function dopiszLinieWorktree(folder, linia) {
  const plik = path.join(folder, '.worktreeinclude');
  const txt = czytajWorktreeInclude(folder);
  if (txt === null) {
    fs.writeFileSync(plik, linia + '\n');
    return { plikPowstal: true, dopisano: true };
  }
  if (maLinieWorktree(folder, linia).maLinie) return { plikPowstal: false, dopisano: false };
  const nl = txt.includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(plik, txt + (txt === '' || txt.endsWith('\n') ? '' : nl) + linia + nl, 'latin1');
  return { plikPowstal: false, dopisano: true };
}

// Zwraca, czy linia byla. Pozostale linie zostaja bajt w bajt.
function usunLinieWorktree(folder, linia, kasujPusty) {
  if (!maLinieWorktree(folder, linia).maLinie) return false;
  const plik = path.join(folder, '.worktreeinclude');
  const nowy = czytajWorktreeInclude(folder).split(/(?<=\n)/).filter((l) => l.trim() !== linia).join('');
  if (kasujPusty && nowy.trim() === '') fs.unlinkSync(plik);
  else fs.writeFileSync(plik, nowy, 'latin1');
  return true;
}

// Marker projektu RelAI szukany od KATALOGU SESJI. Zwraca sciezke pliku albo null
// (brak struktury, tryb goscia, nieczytelne docs/).
function relaiMarkerFile(cwd, markeryGoscia) {
  try {
    if (!cwd || isGuest(cwd, markeryGoscia)) return null;
    return markerWKatalogu(cwd);
  } catch (_) {
    return null;
  }
}

// Katalogi od podanego w gore, do korzenia dysku wlacznie.
function katalogiWGore(startDir) {
  const out = [];
  let dir = path.resolve(startDir);
  let poprzedni = null;
  while (dir && dir !== poprzedni) {
    out.push(dir);
    poprzedni = dir;
    dir = path.dirname(dir);
  }
  return out;
}

// Rozpoznanie liczone od SCIEZKI PLIKU w gore. Trojstanowe, bo "nie znalazlem projektu"
// i "znalazlem tryb goscia" znacza dla guarda co innego: pierwsze pozwala sprobowac
// jeszcze od katalogu sesji, drugie konczy sprawe (goscia deklaruje sie raz).
//   { tryb: 'projekt', markerFile, root } | { tryb: 'goscia' } | { tryb: 'brak' }
function rozpoznajOdSciezki(filePath, markeryGoscia) {
  try {
    if (!filePath) return { tryb: 'brak' };
    const start = path.dirname(path.resolve(filePath));
    for (const dir of katalogiWGore(start)) {
      if (isGuest(dir, markeryGoscia)) return { tryb: 'goscia' };
      const marker = markerWKatalogu(dir);
      if (marker) return { tryb: 'projekt', markerFile: marker, root: dir };
    }
    return { tryb: 'brak' };
  } catch (_) {
    return { tryb: 'brak' };
  }
}

// Projekt RelAI, do ktorego nalezy PLIK objety operacja — rozpoznanie dla guardraili
// (odnoga GUARD_PO_SCIEZCE, 1.8.1). Sesja otwarta gdzie indziej nadal pisze do cudzego
// projektu, ale juz nie po cichu: marker szukany jest najpierw od pliku w gore, a dopiero
// potem od katalogu sesji (zachowanie sprzed 1.8.1 dla pracy we wlasnym projekcie).
// Zwraca { markerFile, root, kierunek } albo null. Tryb goscia znaleziony po drodze
// wycisza guard w calosci — "nie chce tu RelAI" mowi sie raz.
function projektDlaPliku(cwd, filePath, markeryGoscia) {
  try {
    const abs = filePath ? path.resolve(cwd || process.cwd(), filePath) : '';
    const odPliku = rozpoznajOdSciezki(abs, markeryGoscia);
    if (odPliku.tryb === 'projekt') {
      return { markerFile: odPliku.markerFile, root: odPliku.root, kierunek: 'plik' };
    }
    if (odPliku.tryb === 'goscia') return null;
    const marker = relaiMarkerFile(cwd, markeryGoscia);
    return marker ? { markerFile: marker, root: path.resolve(cwd), kierunek: 'sesja' } : null;
  } catch (_) {
    return null;
  }
}

function todayLocal(data) {
  const d = data || new Date();
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

function projectVersion(markerFile) {
  try {
    const m = czytaj(markerFile).match(/(?:Wersja RelAI|RelAI version)\s*:\s*([0-9][0-9A-Za-z.\-]*)/i);
    return m ? m[1] : '';
  } catch (_) {
    return '';
  }
}

// --- prowizjonowanie specyfikacji (R8, L-0012) ------------------------------
// Rozszerzenia kopiowane do projektu: specyfikacje (.md) oraz szablon HTML planow
// (szkielet i komponenty .html, builder fontow .js, fonty .woff2).
const KOPIOWANE = /\.(md|html|js|css|woff2)$/i;

function copyTree(src, dest) {
  let n = 0;
  let wpisy;
  try { wpisy = fs.readdirSync(src, { withFileTypes: true }); } catch (_) { return 0; }
  for (const wpis of wpisy) {
    const zrodlo = path.join(src, wpis.name);
    const cel = path.join(dest, wpis.name);
    if (wpis.isDirectory()) {
      try { fs.mkdirSync(cel, { recursive: true }); } catch (_) { continue; }
      n += copyTree(zrodlo, cel);
    } else if (KOPIOWANE.test(wpis.name)) {
      try { fs.copyFileSync(zrodlo, cel); n++; } catch (_) { /* cisza */ }
    }
  }
  return n;
}

// Narzedzia rdzenia prowizjonowane do projektu ta sama droga co specyfikacje (L-0012):
// sesja nie ma dostepu do katalogu pluginu, wiec musi miec kopie u siebie. Kopia jest
// samowystarczalna — work-artifacts.js nie wola require na zaden inny plik rdzenia.
// Polecenie skrotu startu (KONTEKST_STARTU E2) — jedno brzmienie dla hookow trzech adapterow;
// CLAUDE.md, AGENTS.md, skille i regula Cursora niosa je doslownie (test kopii rytualu).
const POLECENIE_SKROTU = 'node .claude/relai/tools/start-digest.js';

const NARZEDZIA = [
  { zrodlo: 'work-artifacts.js', cel: 'clean-work.js' },
  { zrodlo: 'crew.js', cel: 'crew.js' }, // 2.1.0: /relai-crew — tak samo samowystarczalny
  // AUDYT_SKILLI S4: rotacja i liczenie "Zasad aktywnych" jako skrypty, nie reczna procedura
  { zrodlo: path.join('..', 'tools', 'rotate.js'), cel: 'rotate.js' },
  { zrodlo: path.join('..', 'tools', 'count-rules.js'), cel: 'count-rules.js' },
  // HUMANIZACJA E1: straznik faktow, ktory /relai-humanize wola przed pokazaniem wyniku
  { zrodlo: 'humanize-facts.js', cel: 'humanize-facts.js' },
  // HUMANIZACJA E2: odczyt i zapis wiersza "Humanizacja" w trzech warstwach, zapis profilu stylu
  { zrodlo: 'humanize-mode.js', cel: 'humanize-mode.js' },
  // KONTEKST_STARTU E2: skrot startu jednym poleceniem. Jedyne narzedzie, ktore nie jest
  // samowystarczalne — bierze sekcje, dziennik i parser planu z session-signals.js, wiec ten
  // jedzie obok pod ta sama nazwa i require('./session-signals.js') dziala w obu miejscach.
  { zrodlo: 'start-digest.js', cel: 'start-digest.js' },
  { zrodlo: 'session-signals.js', cel: 'session-signals.js' },
  // TESTY_I_SPOJNOSC E1: zakres testow z mapy docs/TESTY.md — samowystarczalny jak crew.js
  { zrodlo: 'test-scope.js', cel: 'test-scope.js' },
  // TESTY_I_SPOJNOSC E11: kolizje z otoczeniem dla /relai-audit — samowystarczalne
  { zrodlo: 'env-collisions.js', cel: 'env-collisions.js' },
  // SLOWNIK_RZEMIOSLA E2: wlacz/wylacz slownik rzemiosla. Bierze session-signals.js
  // i humanize-mode.js, ktore jada obok, a skill ze zrodla w ../optional-skills/.
  { zrodlo: 'craft-vocabulary.js', cel: 'craft-vocabulary.js' },
  // LEKKA_INSTALACJA E2: wpisy instalacji nieistniejacych folderow, grupa w /relai-clean
  { zrodlo: 'install-entries.js', cel: 'install-entries.js' },
];

function provisionTools(destRoot, opcje) {
  let n = 0;
  const o = opcje || {};
  const srcDir = o.coreProcess || __dirname;
  const dest = path.join(destRoot, 'tools');
  try { fs.mkdirSync(dest, { recursive: true }); } catch (_) { return 0; }
  for (const narzedzie of NARZEDZIA) {
    try {
      fs.copyFileSync(path.join(srcDir, narzedzie.zrodlo), path.join(dest, narzedzie.cel));
      n++;
    } catch (_) { /* cisza — jak przy specyfikacjach */ }
  }
  return n;
}

// Kopie skryptow .js leza w drzewie projektu, wiec Node bierze ich system modulow z najblizszego
// package.json w gore — przy "type": "module" projektu CommonJS pada na pierwszym `require`
// (P-007, 2.7.1). Wlasny package.json w kazdym katalogu ze skryptami przecina to dziedziczenie
// bez zmiany sciezek w komendach, specyfikacjach i promptach etapowych juz wygenerowanych.
// Tylko te katalogi: nie cale .claude/relai/, bo work/ trzyma skrypty robocze samego projektu.
const KATALOGI_SKRYPTOW = ['tools', 'templates/HTML_PLAN'];
const PAKIET_COMMONJS = '{ "type": "commonjs" }\n';

function markCommonJs(destRoot) {
  for (const rel of KATALOGI_SKRYPTOW) {
    const dir = path.join(destRoot, ...rel.split('/'));
    try {
      if (fs.existsSync(dir)) fs.writeFileSync(path.join(dir, 'package.json'), PAKIET_COMMONJS);
    } catch (_) { /* cisza — jak przy specyfikacjach */ }
  }
}

// Baza regul optymalizatora promptow prowizjonowana ta sama droga co specyfikacje
// (E5 planu OPTYMALIZATOR_PROMPTOW, Aneks B). Do E5 komenda /relai-prompt w cudzym
// projekcie pracowala z rdzenia regul niesionego w sobie, bo katalogu pluginu nie widzi.
//
// Kopia jest NADPISYWANA przy kazdym starcie, jak specyfikacje — nie trwala, jak lista
// modeli. Powod jest jeden i konkretny: do listy modeli pisze druga droga (/relai-models
// odswieza ja w projekcie), wiec nadpisanie zjadloby odswiezenie. Do .claude/relai/prompt/
// nie pisze nikt poza tym miejscem, a poprawka regul ma dotrzec do projektu przy pierwszym
// starcie po `plugin update`, bez kasowania kopii recznie.
//
// Nakladki rodzin nosza nazwe rodziny/nakladka-<family>.md (KONTEKST_STARTU E1, P-061): plik
// rodziny/claude.md na systemie plikow bez rozrozniania wielkosci liter harness wczytywal jako
// zagniezdzony CLAUDE.md przy kazdym odczycie pliku z tego katalogu. Kopia sprzed zmiany nazwy
// zostalaby w projekcie na zawsze (copyTree tylko dopisuje), wiec kasujemy ja tutaj.
const STARE_NAKLADKI = ['claude.md', 'openai.md'];

function provisionPrompt(destRoot, opcje) {
  const o = opcje || {};
  const src = o.corePrompt || path.resolve(__dirname, '..', 'prompt');
  if (!fs.existsSync(src)) return 0;
  const dest = path.join(destRoot, 'prompt');
  try { fs.mkdirSync(dest, { recursive: true }); } catch (_) { return 0; }
  const n = copyTree(src, dest);
  for (const nazwa of STARE_NAKLADKI) {
    // Tylko gdy zrodlo juz nie niesie tej nazwy — inaczej skasowalibysmy swiezo skopiowany plik.
    if (fs.existsSync(path.join(src, 'rodziny', nazwa))) continue;
    try { fs.rmSync(path.join(dest, 'rodziny', nazwa), { force: true }); } catch (_) { /* cisza */ }
  }
  return n;
}

// Baza regul humanizacji (E1 planu HUMANIZACJA) — ta sama droga i ten sam powod co provisionPrompt:
// /relai-humanize w cudzym projekcie nie widzi katalogu pluginu, a kopia nadpisywana przy kazdym
// starcie dowozi poprawke regul bez recznego kasowania. Start sesji nie dostaje nowego zdania.
function provisionHumanize(destRoot, opcje) {
  const o = opcje || {};
  const src = o.coreHumanize || path.resolve(__dirname, '..', 'humanize');
  if (!fs.existsSync(src)) return 0;
  const dest = path.join(destRoot, 'humanize');
  try { fs.mkdirSync(dest, { recursive: true }); } catch (_) { return 0; }
  return copyTree(src, dest);
}

// Skille opcjonalne (SLOWNIK_RZEMIOSLA E2): zrodlo dla craft-vocabulary.js, ktore dziala bez katalogu
// pluginu. To nie jest katalog skilli zadnego narzedzia, wiec sesja ich stad nie widzi. Cel jest
// kasowany przed kopia: plik wycofany ze zrodla nie moze zostac w kopii w projekcie.
function provisionOptionalSkills(destRoot, opcje) {
  const src = (opcje || {}).coreOptionalSkills || path.resolve(__dirname, '..', 'optional-skills');
  const dest = path.join(destRoot, 'optional-skills');
  if (!fs.existsSync(src) || path.resolve(src) === path.resolve(dest)) return 0;
  try {
    fs.rmSync(dest, { recursive: true, force: true });
    fs.mkdirSync(dest, { recursive: true });
  } catch (_) { return 0; }
  return copyTree(src, dest);
}

// --- znacznik prowizji (audyt C2) -------------------------------------------
// Kopia 52 plikow (ok. 934 KB) szla przy kazdym starcie i kazdym wywolaniu skilla RelAI.
// Znacznik trzyma odciski zrodel i kopii z ostatniej kopii kompletnej; odcisk to stat
// (sciezka, rozmiar, mtime), nie tresc. Kopia idzie, gdy rozni sie ktorykolwiek odcisk
// albo brakuje choc jednego pliku.
const ZNACZNIK_PROWIZJI = '.provisioned';

function paryDrzewa(src, dest, out) {
  let wpisy;
  try { wpisy = fs.readdirSync(src, { withFileTypes: true }); } catch (_) { return out; }
  for (const wpis of wpisy) {
    const zrodlo = path.join(src, wpis.name);
    const cel = path.join(dest, wpis.name);
    if (wpis.isDirectory()) paryDrzewa(zrodlo, cel, out);
    else if (KOPIOWANE.test(wpis.name)) out.push({ zrodlo, cel });
  }
  return out;
}

// Te same pary co copyTree, provisionTools, provisionPrompt, provisionHumanize i provisionOptionalSkills, plus pliki
// pisane obok: .gitignore i package.json katalogow skryptow (markCommonJs).
function plikiProwizji(src, destRoot, o) {
  const pary = paryDrzewa(src, path.join(destRoot, 'templates'), []);
  const srcProcess = o.coreProcess || __dirname;
  for (const n of NARZEDZIA) {
    pary.push({ zrodlo: path.join(srcProcess, n.zrodlo), cel: path.join(destRoot, 'tools', n.cel) });
  }
  paryDrzewa(o.corePrompt || path.resolve(__dirname, '..', 'prompt'), path.join(destRoot, 'prompt'), pary);
  paryDrzewa(o.coreHumanize || path.resolve(__dirname, '..', 'humanize'), path.join(destRoot, 'humanize'), pary);
  paryDrzewa(o.coreOptionalSkills || path.resolve(__dirname, '..', 'optional-skills'), path.join(destRoot, 'optional-skills'), pary);
  const obok = [path.join(destRoot, '.gitignore'), path.join(destRoot, 'tools', 'package.json')];
  if (fs.existsSync(path.join(src, 'HTML_PLAN'))) obok.push(path.join(destRoot, 'templates', 'HTML_PLAN', 'package.json'));
  return { zrodla: pary.map((p) => p.zrodlo), cele: pary.map((p) => p.cel).concat(obok) };
}

function odcisk(pliki) {
  const h = crypto.createHash('sha1');
  for (const p of pliki) {
    let st = null;
    try { st = fs.statSync(p); } catch (_) { st = null; }
    h.update(p + '\t' + (st ? st.size + '\t' + st.mtimeMs : 'brak') + '\n');
  }
  return h.digest('hex');
}

// Kopiuje core/templates/ do <cwd>/<destRel>/templates/. destRel domyslnie ".claude/relai"
// — ta sama sciezka w obu adapterach, zeby komendy i skille mowily o jednym miejscu.
// Zwraca liczbe skopiowanych plikow; 0 = nic sie nie zmienilo, awaria albo brak zrodla — adapter milczy.
// opcje.wymus: kopia bez sprawdzania znacznika (instalator Cursora).
function provisionTemplates(cwd, opcje) {
  try {
    const o = opcje || {};
    const src = o.coreTemplates || path.resolve(__dirname, '..', 'templates');
    if (!fs.existsSync(src)) return 0;
    const destRoot = path.join(cwd, ...String(o.destRel || '.claude/relai').split('/'));
    const znacznik = path.join(destRoot, ZNACZNIK_PROWIZJI);
    const pliki = plikiProwizji(src, destRoot, o);
    const komplet = () => pliki.cele.every((p) => fs.existsSync(p));
    let zapisany = '';
    try { zapisany = fs.readFileSync(znacznik, 'utf8').trim(); } catch (_) { zapisany = ''; }
    if (!o.wymus && komplet() && zapisany === odcisk(pliki.zrodla) + ' ' + odcisk(pliki.cele)) return 0;
    const dest = path.join(destRoot, 'templates');
    fs.mkdirSync(dest, { recursive: true });
    // .gitignore z "*" — lokalna kopia to cache narzedzia, nie zawartosc repo
    try { fs.writeFileSync(path.join(destRoot, '.gitignore'), '*\n'); } catch (_) { /* cisza */ }
    const n = copyTree(src, dest) + provisionTools(destRoot, o) + provisionPrompt(destRoot, o)
      + provisionHumanize(destRoot, o) + provisionOptionalSkills(destRoot, o);
    markCommonJs(destRoot);
    // Znacznik tylko po kopii kompletnej: brakujacy plik wymusza kopie przy nastepnym starcie.
    if (komplet()) {
      try { fs.writeFileSync(znacznik, odcisk(pliki.zrodla) + ' ' + odcisk(pliki.cele) + '\n'); } catch (_) { /* cisza */ }
    }
    return n;
  } catch (_) {
    return 0;
  }
}

// --- lista modeli narzedzia (1.9.0, plan REKOMENDACJA_MODELU E1) ------------
// Rdzen zna mechanizm dostarczania, NIE zna nazw narzedzi ani nazw modeli: adapter podaje
// zrodlo (swoj MODELE.md) i nazwe pliku docelowego, wiec listy rozroznia nazwa pliku w jednym
// katalogu .claude/relai/ (Aneks A planu z 2026-09-03 — oba adaptery prowizjonuja tam samo).
//
// Rozni sie od provisionTemplates jedna rzecza, ktora jest tu cala poenta: kopia powstaje
// TYLKO wtedy, gdy pliku nie ma. Specyfikacje sa nadpisywane przy kazdym starcie, a lista nie —
// inaczej odswiezenie zrobione komenda ginelo by przy najblizszym starcie sesji (ryzyko 2 planu).
function dataListyModeli(plik) {
  try {
    const m = fs.readFileSync(plik, 'utf8').match(/^list-date:\s*(\d{4}-\d{2}-\d{2})\s*$/m);
    return m ? m[1] : '';
  } catch (_) {
    return '';
  }
}

// --- pole family w kopii projektu (2.6.0, plan PROWADZENIE_END_TO_END E4) ---
// Kopia listy w projekcie jest trwala (patrz wyzej), wiec lista sprzed 2.6.0 nigdy nie dostalaby
// pola family, a bez niego optymalizator nie wybierze nakladki rodziny. Uzupelniamy WYLACZNIE
// brakujace pole, i tylko przy pozycji, ktorej id wystepuje w liscie pluginu z rodzina — nazwy,
// klasy, zrodla i daty nie ruszamy. Pozycja bez pary zostaje bez pola: sam rdzen, nie domysl.
const LINIA_POZYCJI = /^(?:strong|balanced|cheap):/;
const POLE_ID = /\|\s*id:\s*([^|\s]+)/;
const POLE_RODZINY = /\|\s*family:\s*([^|\s]+)/;

function rodzinyZrodla(txt) {
  const mapa = new Map();
  for (const l of txt.split(/\r?\n/)) {
    if (!LINIA_POZYCJI.test(l)) continue;
    const id = POLE_ID.exec(l);
    const rodzina = POLE_RODZINY.exec(l);
    if (id && rodzina && id[1] !== '-') mapa.set(id[1], rodzina[1]);
  }
  return mapa;
}

// Zwraca liczbe uzupelnionych pozycji (0 = nic do zrobienia albo awaria — cisza).
function uzupelnijRodzine(cel, zrodlo) {
  try {
    const txt = fs.readFileSync(cel, 'utf8');
    const mapa = rodzinyZrodla(fs.readFileSync(zrodlo, 'utf8'));
    if (!mapa.size) return 0;
    let n = 0;
    const eol = txt.includes('\r\n') ? '\r\n' : '\n';
    const linie = txt.split(/\r?\n/).map((l) => {
      if (!LINIA_POZYCJI.test(l) || POLE_RODZINY.test(l)) return l;
      const id = POLE_ID.exec(l);
      const rodzina = id && mapa.get(id[1]);
      if (!rodzina) return l;
      n++;
      return / \| source:/.test(l)
        ? l.replace(' | source:', ' | family: ' + rodzina + ' | source:')
        : l + ' | family: ' + rodzina;
    });
    if (n) fs.writeFileSync(cel, linie.join(eol));
    return n;
  } catch (_) {
    return 0;
  }
}

// --- nowsza lista z pluginu obok kopii (od 3.11.1, plan TESTY_I_SPOJNOSC E13) ---
// Kopia projektu jest trwala, wiec projekt sprzed wydania nie dowiedzialby sie o nowych modelach,
// a sesja nie ma dostepu do katalogu pluginu (L-0012). Hook kladzie liste pluginu OBOK kopii, gdy
// jej list-date jest pozniejszy; roznice pokazuja /relai-update i /relai-models, a zapis nalezy do
// czlowieka. Przedrostek stoi na poczatku nazwy, zeby plik nie wpadal we wzorzec MODELE-*.md,
// ktorym listy czytaja komendy. Data nieczytelna po ktorejkolwiek stronie = cisza.
const PRZEDROSTEK_Z_PLUGINU = 'Z-PLUGINU-';

function nazwaListyZPluginu(nazwa) {
  return PRZEDROSTEK_Z_PLUGINU + nazwa;
}

// Zwraca { plik, data } albo null. Osobna obsluga awarii: nieudany zapis obok nie moze zabrac
// adapterowi zdania o liscie, ktora w projekcie jest. Gdy powod znikl (czlowiek przyjal liste),
// plik obok jest sprzatany.
function wylozNowszaListe(destRoot, nazwa, zrodlo) {
  try {
    const plik = nazwaListyZPluginu(nazwa);
    const obok = path.join(destRoot, plik);
    const dataKopii = dataListyModeli(path.join(destRoot, nazwa));
    const dataPluginu = dataListyModeli(zrodlo);
    if (!dataKopii || !dataPluginu || dataPluginu <= dataKopii) {
      fs.rmSync(obok, { force: true });
      return null;
    }
    fs.copyFileSync(zrodlo, obok);
    return { plik, data: dataPluginu };
  } catch (_) {
    return null;
  }
}

// --- punkt startowy effort modelu (plan TESTY_I_SPOJNOSC E10, znalezisko S3) ---
// Pole "effort" pozycji listy, z zamknieta lista brzmien. Brak listy, pozycji albo pola i brzmienie
// spoza listy znacza to samo: medium, bez osobnego komunikatu. Literowke w liscie pluginu zatrzymuje
// kontrola wydania "modele" (release-checks.js), bo tutaj bylaby cisza.
const POZIOMY_EFFORT = Object.freeze(['low', 'medium', 'high', 'xhigh', 'max']);
const EFFORT_DOMYSLNY = 'medium';

const POLE_EFFORT = /\|\s*effort:\s*([^|\s]+)/;

function effortModelu(txtListy, nazwa) {
  const pozycja = String(txtListy || '').split(/\r?\n/).find((l) => LINIA_POZYCJI.test(l)
    && l.slice(l.indexOf(':') + 1).split('|')[0].trim() === nazwa);
  const pole = pozycja ? POLE_EFFORT.exec(pozycja) : null;
  return pole && POZIOMY_EFFORT.includes(pole[1]) ? pole[1] : EFFORT_DOMYSLNY;
}

// Zwraca { nazwa, data, skopiowany, uzupelnione, nowsza } albo null (brak zrodla, brak nazwy,
// awaria zapisu). null znaczy dla adaptera: cisza — zadnego zdania o liscie.
function provisionModelList(cwd, opcje) {
  try {
    const o = opcje || {};
    if (!o.zrodlo || !o.nazwa) return null;
    if (!fs.existsSync(o.zrodlo)) return null;
    const destRoot = path.join(cwd, ...String(o.destRel || '.claude/relai').split('/'));
    const cel = path.join(destRoot, o.nazwa);
    let skopiowany = false;
    let uzupelnione = 0;
    if (!fs.existsSync(cel)) {
      fs.mkdirSync(destRoot, { recursive: true });
      fs.copyFileSync(o.zrodlo, cel);
      skopiowany = true;
    } else {
      uzupelnione = uzupelnijRodzine(cel, o.zrodlo);
    }
    const nowsza = wylozNowszaListe(destRoot, o.nazwa, o.zrodlo);
    return { nazwa: o.nazwa, data: dataListyModeli(cel), skopiowany, uzupelnione, nowsza };
  } catch (_) {
    return null;
  }
}

// --- wiek listy modeli (1.9.0, plan REKOMENDACJA_MODELU E3) -----------------
// Lista niesie date, ale do E3 nikt jej z niczym nie porownywal: nazwy sprzed kwartalu
// wygladaja tak samo pewnie jak dzisiejsze (ryzyko 5 planu). Ten prog daje im wiek.
//
// Sieci tu nie ma i miec nie bedzie (ryzyko 4 planu): przekroczony prog daje ZDANIE,
// nigdy polaczenie. Odswieza wylacznie /relai-models wywolana wprost przez czlowieka.
const NAZWA_LISTY_MODELI = /^(?:Lista modeli|Model list)\b/i;
// Prog domyslny w dniach. Jedyne zrodlo prawdy o tej wartosci to core/templates/SPEC_USTAWIENIA.md
// — tutaj stoi jej kopia wykonawcza, tak samo jak PROG_ARTEFAKTOW_MB przy artefaktach.
// 7 -> 30 w TESTY_I_SPOJNOSC E10 (Aneks E): nazwy na liscie zmienialy sie co 2-6 tygodni.
const PROG_LISTY_MODELI_DNI = 30;
// Nazwa z sufiksem: CZLON_DNI nalezy juz do wiersza "Przeglad spraw czlowieka" (1.7.0).
const CZLON_DNI_LISTY = /^(\d+)\s*(?:dni|dzie[nń]|days?|day)\b/i;
// Wlasna para wzorcow, nie wspoldzielona z pozostalymi wierszami: nazwa tego wiersza jest
// rodzaju zenskiego ("Lista modeli"), wiec przelacznik brzmi "wlaczona". Koncowke -e tez
// przyjmujemy, bo trzy wiersze obok maja wlasnie ja i literowka byla by tu cisza (L-0025).
const LISTA_WLACZONA = /^(?:w[łl][ąa]czon[ae]|on|enabled)\b/i;
const LISTA_WYLACZONA = /^(?:wy[łl][ąa]czon[ae]|off|disabled)\b/i;

// --- wiek nakladek rodzin modeli (2.6.0, plan PROWADZENIE_END_TO_END E4, ryzyko K3) ---
// Nakladka niesie reguly dostawcy z data odczytu zrodel (linia "overlay-date: RRRR-MM-DD").
// Przychodzi z pluginem i jest nadpisywana przy kazdym starcie, wiec w projekcie nie da sie jej
// odswiezyc — swieza przychodzi z aktualizacja pluginu. Stad prog wlasny i dluzszy niz listy
// z poczatku (tydzien bylby szumem, ktorego czlowiek nie ma czym usunac; od E10 oba maja 30 dni),
// a wylacznik wspolny: wiersz "Lista modeli" wycisza oba sygnaly naraz, bo oba mowia o wiedzy
// o modelach z data.
const PROG_NAKLADKI_DNI = 30;
const DATA_NAKLADKI = /^overlay-date:\s*(\d{4}-\d{2}-\d{2})\s*$/m;

// Zwraca liste { plik, data, wiekDni, progDni } dla nakladek z czytelna data nie z przyszlosci.
// Brak katalogu albo brak daty w pliku = brak pozycji (cisza, nie domysl).
function wiekNakladek(destRoot, dzisiaj) {
  const katalog = path.join(destRoot, 'prompt', 'rodziny');
  let pliki = [];
  try { pliki = fs.readdirSync(katalog).filter((n) => /\.md$/i.test(n)).sort(); } catch (_) { return []; }
  const wynik = [];
  for (const plik of pliki) {
    const m = DATA_NAKLADKI.exec(czytaj(path.join(katalog, plik)));
    if (!m) continue;
    const wiekDni = dniMiedzy(m[1], dzisiaj);
    if (wiekDni === null || wiekDni < 0) continue;
    wynik.push({ plik, data: m[1], wiekDni, progDni: PROG_NAKLADKI_DNI });
  }
  return wynik;
}

// Wiek jednego pliku listy (Aneks E): od pozniejszej z dat "list-date" (zmiana tresci)
// i "checked-date" (ostatnie sprawdzenie zrodel, takze bez zmian). Data sprawdzenia nieczytelna,
// z przyszlosci albo nie pozniejsza niz list-date nie liczy sie wcale — zostaje samo list-date.
// Zwraca { data, sprawdzona, wiekDni } albo null: listy nie ma, list-date nieczytelne lub z przyszlosci.
const DATA_SPRAWDZENIA = /^checked-date:\s*(\d{4}-\d{2}-\d{2})\s*$/m;

function wiekPlikuListy(plik, dzisiaj) {
  const dzis = dzisiaj || todayLocal();
  const data = dataListyModeli(plik);
  const odZmiany = data ? dniMiedzy(data, dzis) : null;
  if (odZmiany === null || odZmiany < 0) return null;
  const m = DATA_SPRAWDZENIA.exec(czytaj(plik));
  const odSprawdzenia = m ? dniMiedzy(m[1], dzis) : null;
  const liczySie = odSprawdzenia !== null && odSprawdzenia >= 0 && odSprawdzenia < odZmiany;
  return { data, sprawdzona: liczySie ? m[1] : null, wiekDni: liczySie ? odSprawdzenia : odZmiany };
}

// Zwraca:
//   null                                 — folder nie jest projektem RelAI albo nie ma ustawien
//   { wlaczone:false, brakWiersza:true } — projekt sprzed 1.9.0: wiersza nie ma, wiec cisza
//   { wlaczone:false }                   — wylaczone wprost
//   { wlaczone:false, nierozpoznana }    — wartosc spoza zamknietej listy brzmien: przypomnienia
//                                          nie ma, ale adapter mowi o tym jednym zdaniem
//   { wlaczone:true, brakDaty:true }     — listy nie ma, data nieczytelna albo z przyszlosci:
//                                          mechanizm milczy zamiast zgadywac (przypadek b5 planu)
//   { wlaczone:true, wiekDni, progDni }  — pomiar
//
// Nazwa pliku listy przychodzi od adaptera (tak jak w provisionModelList): rdzen nazw narzedzi
// nie zna, a listy rozroznia nazwa pliku w jednym katalogu .claude/relai/ (Aneks A planu).
function wiekListyModeli(cwd, opcje) {
  try {
    const o = opcje || {};
    if (!cwd || !o.nazwa) return null;
    const markerFile = relaiMarkerFile(cwd, o.markeryGoscia);
    if (!markerFile) return null;

    const plikUstawien = pierwszyIstniejacy(path.join(cwd, 'docs'), ['USTAWIENIA.md', 'SETTINGS.md']);
    if (!plikUstawien) return null;

    const komorka = komorkaDecyzji(czytaj(plikUstawien), NAZWA_LISTY_MODELI);
    if (komorka === null) return { wlaczone: false, brakWiersza: true };
    if (LISTA_WYLACZONA.test(komorka)) return { wlaczone: false };
    if (!LISTA_WLACZONA.test(komorka)) {
      return { wlaczone: false, nierozpoznana: komorka.split('·')[0].trim().slice(0, 60) };
    }

    let progDni = PROG_LISTY_MODELI_DNI;
    for (const czlon of String(komorka).split('·').map((c) => c.trim()).slice(1)) {
      const m = czlon.match(CZLON_DNI_LISTY);
      if (m) progDni = parseInt(m[1], 10);
    }

    const destRoot = path.join(cwd, ...String(o.destRel || '.claude/relai').split('/'));
    const nakladki = wiekNakladek(destRoot, o.dzisiaj || todayLocal());
    // Data z przyszlosci to samo co nieczytelna: cisza (b5 planu).
    const wiek = wiekPlikuListy(path.join(destRoot, o.nazwa), o.dzisiaj);
    if (!wiek) return { wlaczone: true, progDni, nazwa: o.nazwa, brakDaty: true, nakladki };

    return Object.assign({ wlaczone: true, progDni, nazwa: o.nazwa, nakladki }, wiek);
  } catch (_) {
    return null;
  }
}

// Raport dla kontekstu startu — ASCII (L-0016): najwyzej jedna linia o liscie i jedna
// o nakladkach, zero ponizej progow. Hook niczego nie pobiera i niczego nie zapisuje:
// przypomnienie jest zdaniem, nie akcja.
function wiekListyModeliReport(miara, opcje) {
  if (!miara) return [];
  const o = opcje || {};

  if (miara.nierozpoznana) {
    return ['[RelAI lista modeli] Wartosc przelacznika w wierszu "Lista modeli" (' +
      ascii(miara.nierozpoznana) + ') jest nierozpoznana, wiec przypomnienie o wieku listy ' +
      'modeli jest wylaczone. Dozwolone wartosci: wlaczona / wylaczona (on / off).'];
  }
  if (!miara.wlaczone) return [];
  const linie = [];
  if (!miara.brakDaty && miara.wiekDni > miara.progDni) {
    linie.push('[RelAI lista modeli] Lista modeli tego narzedzia (.claude/relai/' + ascii(miara.nazwa) +
      ', z dnia ' + miara.data + (miara.sprawdzona ? ', sprawdzona ' + miara.sprawdzona : '') + ') ' +
      (miara.sprawdzona ? 'byla sprawdzana ' + miara.wiekDni + ' dni temu' : 'ma ' + miara.wiekDni + ' dni') +
      ' przy progu ' + miara.progDni + ' dni, wiec nazwy moga byc nieaktualne.' +
      // Sesja nieinteraktywna dostaje ten sam fakt bez propozycji: komenda pyta o zgode na siec,
      // a bez czlowieka przy klawiaturze nie ma jej komu udzielic.
      (o.interaktywna === false ? '' :
        ' Zaproponuj uzytkownikowi komende /relai-models - pokaze roznice i zapisze dopiero po "tak".'));
  }
  // Nakladki: jedna linia na wszystkie przeterminowane naraz, zero ponizej progu.
  const stare = (miara.nakladki || []).filter((n) => n.wiekDni > n.progDni);
  if (stare.length) {
    linie.push('[RelAI nakladki modeli] Reguly optymalizatora promptow dla rodzin modeli (' +
      stare.map((n) => '.claude/relai/prompt/rodziny/' + ascii(n.plik) + ' z dnia ' + n.data +
        ', ' + n.wiekDni + ' dni').join('; ') + ') sa starsze niz ' + stare[0].progDni +
      ' dni, wiec moga nie nadazac za wytycznymi dostawcow. Swieze przychodza z aktualizacja ' +
      'pluginu RelAI; do tego czasu /relai-prompt korzysta z nich dalej.');
  }
  return linie;
}

// --- propozycja struktury poza projektem (2.3.0) ----------------------------
// Plugin jest instalowany w zakresie UZYTKOWNIKA, wiec skill relai-core widzi kazdy
// folder na maszynie i w kazdym proponuje zalozenie struktury. Marker trybu goscia
// (D-21) wycisza jeden folder; ten wiersz wycisza wszystkie naraz — jedna odpowiedz
// "nie pytaj mnie o to nigdzie" zamiast odmowy w kazdym nowym katalogu z osobna.
//
//   | 2026-09-15 | Propozycja RelAI poza projektem | nie proponuj |
//
// Wiersz mieszka w warstwie globalnej, bo dotyczy maszyny, a nie projektu: w folderze
// bez struktury RelAI nie ma docs/USTAWIENIA.md, ktory moglby cokolwiek nadpisac.
const NAZWA_PROPOZYCJI = /^(?:Propozycja RelAI poza projektem|RelAI offer outside a project)\b/i;
const PROPOZYCJA_NIE = /^(?:nie proponuj|nie|off|do not offer|never)\b/i;
const PROPOZYCJA_TAK = /^(?:proponuj|tak|on|offer)\b/i;

// true = proponuj, false = nie proponuj, null = nie wiadomo (brak wiersza albo wartosc
// spoza listy). null zachowuje sie jak "proponuj": cisza wymaga jawnej decyzji czlowieka,
// a nie literowki w pliku ustawien.
function propozycjaPozaProjektem(txtGlobalny) {
  const komorka = komorkaDecyzji(String(txtGlobalny || ''), NAZWA_PROPOZYCJI);
  if (komorka === null) return null;
  const kotwica = komorka.split('·')[0].trim();
  if (PROPOZYCJA_NIE.test(kotwica)) return false;
  if (PROPOZYCJA_TAK.test(kotwica)) return true;
  return null;
}

// Jedyna linia, ktora hook startu wypisuje w folderze BEZ struktury RelAI — i tylko
// wtedy, gdy czlowiek sam o to poprosil. We wszystkich pozostalych przypadkach plugin
// zostaje niewidoczny, tak jak przed 2.3.0.
function propozycjaPozaProjektemReport(stan) {
  if (stan !== false) return [];
  return ['[RelAI] Ten folder nie jest projektem RelAI, a uzytkownik wylaczyl propozycje ' +
    'zakladania struktury poza projektami (wiersz "Propozycja RelAI poza projektem" w ' +
    '~/.claude/relai/USTAWIENIA.md). NIE proponuj adopcji ani inicjalizacji RelAI i nie pytaj ' +
    'o nie — czekaj na jawna prosbe albo komende. Poza tym pracuj jak zwykle.'];
}

// --- ustawienia globalne (D-23, L-0010) -------------------------------------
// Warstwa globalna mieszka w ~/.claude/relai/ niezaleznie od narzedzia: to ustawienia
// RelAI, a nie Claude Code, i uzytkownik pracujacy naprzemiennie ma miec je jedne.
function globalSettingsText(katalogRel) {
  try {
    const rel = String(katalogRel || '.claude/relai').split('/');
    const dir = path.join(os.homedir(), ...rel);
    for (const name of ['USTAWIENIA.md', 'SETTINGS.md']) {
      const p = path.join(dir, name);
      if (fs.existsSync(p)) {
        const txt = fs.readFileSync(p, 'utf8').trim().slice(0, 2500);
        if (txt) return { file: '~/' + rel.join('/') + '/' + name, text: txt };
      }
    }
    return null;
  } catch (_) {
    return null;
  }
}

// --- siatka D-34: brakujacy prompt etapowy ----------------------------------
function promptGap(cwd) {
  try {
    // Jedno zrodlo prawdy o tym, ktora linia CLAUDE.md wskazuje aktywny plan.
    const linia = liniaAktywnegoPlanu(cwd);
    if (!linia || linia.brak || !linia.link) return null;
    const statusPath = path.resolve(cwd, linia.link);
    if (!fs.existsSync(statusPath)) return null;
    const statusDir = path.dirname(statusPath);
    const rows = fs.readFileSync(statusPath, 'utf8').split('\n').filter((l) => l.trim().startsWith('|'));
    for (const row of rows) {
      const cells = row.split('|').map((c) => c.trim());
      if (cells.length < 6) continue;
      if (!/GOTOWY DO STARTU|READY TO START/i.test(cells[3])) continue;
      const promptCell = cells[4] || '';
      const m = promptCell.match(/\]\(([^)]+)\)/);
      if (m && fs.existsSync(path.resolve(statusDir, m[1]))) return null;
      return { stage: cells[1] || '?', statusFile: path.relative(cwd, statusPath) };
    }
    return null;
  } catch (_) {
    return null;
  }
}

// --- rozjazd stanu (1.3.0) --------------------------------------------------
// Pamiec odczytow procesu hooka startu (audyt C3: DZIENNIK.md x7, USTAWIENIA.md x16, CLAUDE.md x10
// w jednym SessionStart). Wlacza ja wylacznie hook startu, na czas jednego procesu; domyslnie
// wylaczona, bo testy i narzedzia zmieniaja pliki miedzy wywolaniami w tym samym procesie.
let pamiec = null;
function pamiecOdczytow(wlacz) {
  pamiec = wlacz ? new Map() : null;
}

function czytaj(p) {
  if (!pamiec) {
    try { return fs.readFileSync(p, 'utf8'); } catch (_) { return ''; }
  }
  const klucz = path.resolve(p);
  if (!pamiec.has(klucz)) {
    let tresc = '';
    try { tresc = fs.readFileSync(klucz, 'utf8'); } catch (_) { tresc = ''; }
    pamiec.set(klucz, tresc);
  }
  return pamiec.get(klucz);
}

function planyZEtapemWToku(cwd) {
  const wynik = [];
  const root = path.join(cwd, 'docs', 'plany');
  let wpisy = [];
  try { wpisy = fs.readdirSync(root, { withFileTypes: true }); } catch (_) { return wynik; }
  for (const w of wpisy) {
    if (!w.isDirectory()) continue;
    const statusPath = path.join(root, w.name, 'STATUS.md');
    const txt = czytaj(statusPath);
    if (!txt) continue;
    for (const row of txt.split('\n')) {
      if (!row.trim().startsWith('|')) continue;
      const cells = row.split('|').map((c) => c.trim());
      if (cells.length < 6) continue;
      if (!/^\**\s*(W TOKU|IN PROGRESS)\b/i.test(cells[3])) continue;
      wynik.push({ temat: w.name, etap: cells[1] || '?', statusFile: path.relative(cwd, statusPath).split(path.sep).join('/') });
      break;
    }
  }
  return wynik;
}

// Fraza "Aktywny plan" pada w CLAUDE.md wiecej niz raz: najpierw w prozie rytualu
// startu (bez linku), dopiero nizej w linii wskazujacej plan. Branie PIERWSZEGO
// trafienia wyciszalo siatke D-34 i detektor rozjazdu w calym repozytorium — sygnal
// milczal nie dlatego, ze bylo zgodnie, tylko dlatego, ze nie mial czego porownac
// (poprawka 1.6.0, L-0047). Wygrywa linia, ktora NIESIE link do STATUS.md.
//
// Wartosc linii zaczynajaca sie od "brak" / "none" znaczy "brak aktywnego planu" takze wtedy,
// gdy dalej w tej samej linii stoi link do STATUS.md innego planu (np. wpis o planie
// wstrzymanym). Bez tego wstrzymany plan liczyl sie jak aktywny (KONTEKST_STARTU E1).
const WARTOSC_BRAK = /(?:Aktywny plan|Active plan)[*_]*\s*:[*_\s]*(?:brak|none)\b/i;

function liniaAktywnegoPlanu(cwd) {
  const txt = czytaj(path.join(cwd, 'CLAUDE.md'));
  if (!txt) return null;
  const linie = txt.split('\n').filter((l) => /Aktywny plan|Active plan/i.test(l));
  if (!linie.length) return { brak: true, pusta: true, link: null };
  const zLinkiem = linie.find((l) => /\]\([^)]+STATUS\.md\)/i.test(l));
  if (!zLinkiem) {
    if (linie.some((l) => /:\s*brak|:\s*none/i.test(l))) return { brak: true, pusta: false, link: null };
    return { brak: false, pusta: false, link: null };
  }
  if (WARTOSC_BRAK.test(zLinkiem)) return { brak: true, pusta: false, link: null };
  const m = zLinkiem.match(/\]\(([^)]+)\)/);
  return { brak: false, pusta: false, link: m ? m[1] : null };
}

function stateDrift(cwd) {
  try {
    const linia = liniaAktywnegoPlanu(cwd);
    if (!linia) return null; // brak CLAUDE.md — nie ma czego porownywac
    const fakty = [];

    if (linia.link && !fs.existsSync(path.resolve(cwd, linia.link))) {
      fakty.push('linia "Aktywny plan" w CLAUDE.md wskazuje ' + linia.link + ', a tego pliku nie ma');
    }

    const wToku = planyZEtapemWToku(cwd);
    for (const p of wToku) {
      if (linia.brak) {
        fakty.push(p.statusFile + ' ma etap ' + p.etap + ' w statusie W TOKU, a CLAUDE.md mowi ' +
          (linia.pusta ? 'o aktywnym planie nic' : '"Aktywny plan: brak"'));
      } else if (linia.link) {
        const wskazany = path.resolve(cwd, linia.link);
        const wlasny = path.resolve(cwd, p.statusFile);
        if (wskazany !== wlasny && fs.existsSync(wskazany)) {
          fakty.push(p.statusFile + ' ma etap ' + p.etap + ' w statusie W TOKU, a linia "Aktywny plan" ' +
            'wskazuje inny plan (' + linia.link + ')');
        }
      }
      const state = czytaj(path.join(cwd, 'docs', 'STATE.md'));
      if (state && state.indexOf(p.temat) === -1) {
        fakty.push('docs/STATE.md nie wspomina planu ' + p.temat + ', ktorego etap ' + p.etap + ' jest W TOKU');
      }
    }

    return fakty.length ? fakty : null;
  } catch (_) {
    return null;
  }
}

// --- siatka rytualu "Na koniec" i wersji artefaktow (E7 PROWADZENIE_END_TO_END, A06) --
// Reguly procesu, ktore do 2.6.0 nie mialy mechanizmu: rytual zamkniecia etapu (hook widzial
// tylko brakujacy prompt etapu GOTOWEGO — tamta luka zostaje u promptGap, jeden wlasciciel),
// podbicie wersji artefaktu w rejestrze i reczna synchronizacja kopii CLAUDE.md w AGENTS.md.
// Kazda funkcja zwraca liste faktow; pusta lista = sprawdzone i zgodne albo nie ma czego
// sprawdzac (brak planu, gita, rejestru, kopii). Tresc faktow jest po polsku bez ogonkow,
// bo idzie do komunikatu hooka (L-0016).

const DATA = /\b(\d{4}-\d{2}-\d{2})\b/;
const ZAMKNIETY = /^\**\s*(ZREALIZOWANY|DONE|COMPLETED)\b/i;
const POMINIETY = /^\**\s*(POMINI[ĘE]TY|SKIPPED)\b/i;
const GOTOWY = /GOTOWY DO STARTU|READY TO START/i;

function wierszeEtapow(txt) {
  const wynik = [];
  for (const row of txt.split('\n')) {
    if (!row.trim().startsWith('|')) continue;
    const cells = row.split('|').map((c) => c.trim());
    if (cells.length < 6 || !/^\**E\d+\b/i.test(cells[1])) continue;
    wynik.push({ etap: cells[1].replace(/\*/g, ''), status: cells[3], prompt: cells[4] || '' });
  }
  return wynik;
}

function dziennikMaDate(cwd, data) {
  const naglowek = new RegExp('^#{2,4} .*' + data, 'm');
  for (const name of ['DZIENNIK.md', 'JOURNAL.md']) {
    if (naglowek.test(czytaj(path.join(cwd, 'docs', name)))) return true;
  }
  for (const rel of [['docs', 'archiwum', 'dziennik'], ['docs', 'archive', 'journal']]) {
    let pliki = [];
    try { pliki = fs.readdirSync(path.join(cwd, ...rel)); } catch (_) { continue; }
    for (const f of pliki) {
      if (/\.md$/i.test(f) && naglowek.test(czytaj(path.join(cwd, ...rel, f)))) return true;
    }
  }
  return false;
}

function rytualEtapu(cwd) {
  try {
    const linia = liniaAktywnegoPlanu(cwd);
    if (!linia || linia.brak || !linia.link) return [];
    const statusPath = path.resolve(cwd, linia.link);
    const etapy = wierszeEtapow(czytaj(statusPath));
    let ostatni = -1;
    etapy.forEach((e, i) => { if (ZAMKNIETY.test(e.status)) ostatni = i; });
    if (ostatni < 0) return [];

    const fakty = [];
    const zamkniety = etapy[ostatni];
    const data = (zamkniety.status.match(DATA) || [])[1];
    if (data && !dziennikMaDate(cwd, data)) {
      fakty.push('etap ' + zamkniety.etap + ' ma status ZREALIZOWANY ' + data +
        ', a dziennik nie ma wpisu z ta data');
    }
    const nastepny = etapy.slice(ostatni + 1).find((e) => !POMINIETY.test(e.status));
    if (nastepny && !GOTOWY.test(nastepny.status)) {
      const m = nastepny.prompt.match(/\]\(([^)]+)\)/);
      const jest = m && fs.existsSync(path.resolve(path.dirname(statusPath), m[1]));
      if (!jest) {
        fakty.push('po zamknieciu etapu ' + zamkniety.etap + ' etap ' + nastepny.etap +
          ' nie ma promptu etapowego (rytual "Na koniec" go generuje)');
      }
    }
    return fakty.map(ascii);
  } catch (_) {
    return [];
  }
}

function gitTekst(cwd, args) {
  try {
    const r = spawnSync('git', args, { cwd, encoding: 'utf8', timeout: 3000, windowsHide: true });
    return r.status === 0 ? r.stdout : null;
  } catch (_) {
    return null;
  }
}

// Kolumny "Plik" i "Wersja" rozpoznane po naglowku tabeli (SPEC_PROFILE, profil prompty),
// nie po pozycji: rejestr moze miec kolumny w innej kolejnosci albo po angielsku.
function wersjeRejestru(txt) {
  const wersje = {};
  let kPlik = -1;
  let kWersja = -1;
  for (const row of String(txt || '').split('\n')) {
    if (!row.trim().startsWith('|')) { kPlik = -1; kWersja = -1; continue; }
    const cells = row.split('|').map((c) => c.trim());
    const iPlik = cells.findIndex((c) => /^(Plik|File)$/i.test(c));
    const iWersja = cells.findIndex((c) => /^(Wersja|Version)$/i.test(c));
    if (iPlik > 0 && iWersja > 0) { kPlik = iPlik; kWersja = iWersja; continue; }
    if (kPlik < 0) continue;
    const plik = ((cells[kPlik] || '').match(/^`([^`]+)`$/) || [])[1];
    const wersja = parseInt(cells[kWersja], 10);
    if (plik && !isNaN(wersja)) wersje[plik] = wersja;
  }
  return wersje;
}

function artefaktyBezWersji(cwd) {
  try {
    const rejestr = ['docs/ARTEFAKTY.md', 'docs/ARTIFACTS.md'].find((r) => fs.existsSync(path.join(cwd, r)));
    if (!rejestr) return [];
    // Hook startu ma zostac szybki (przeglad E7): rejestr czytany z dysku, git wolany raz,
    // a drugi raz — tylko gdy zmieniony plik naprawde jest w rejestrze.
    const teraz = wersjeRejestru(czytaj(path.join(cwd, rejestr)));
    if (!Object.keys(teraz).length) return [];
    const zmienione = gitTekst(cwd, ['diff', '--name-only', '--relative', 'HEAD']);
    if (zmienione === null) return []; // brak gita albo repo bez commita — nie ma z czym porownac
    const doSprawdzenia = zmienione.split('\n').map((l) => l.trim()).filter((p) => p in teraz);
    if (!doSprawdzenia.length) return [];
    const przed = wersjeRejestru(gitTekst(cwd, ['show', 'HEAD:./' + rejestr]) || '');
    const fakty = [];
    for (const plik of doSprawdzenia) {
      if (!(plik in przed)) continue; // wpis nowy w tym drzewie roboczym
      if (teraz[plik] > przed[plik]) continue;
      fakty.push('artefakt ' + plik + ' jest zmieniony w drzewie roboczym, a ' + rejestr +
        ' ma dla niego nadal wersje ' + teraz[plik]);
    }
    return fakty.map(ascii);
  } catch (_) {
    return [];
  }
}

// Kopia deklaruje sie sama w naglowku ("Kopia `CLAUDE.md` ..."). Wstep przed pierwsza sekcja
// "## " jest naglowkiem kopii — w tym repo mowi "dla Codeksa" zamiast "dla Claude Code"
// swiadomie; porownanie zaczyna sie od pierwszej sekcji. AGENTS.md-router (instalator
// Cursora i Codeksa) kopia nie jest i dostaje cisze.
function sekcje(txt) {
  const linie = String(txt).replace(/\r\n/g, '\n').split('\n').map((l) => l.replace(/\s+$/, ''));
  const start = linie.findIndex((l) => /^## /.test(l));
  return start < 0 ? [] : linie.slice(start);
}

function kopiaAgents(cwd) {
  try {
    const kopia = czytaj(path.join(cwd, 'AGENTS.md'));
    const glowa = kopia.split('\n').slice(0, 15).join('\n');
    if (!/(Kopia|Copy of)\s+`?CLAUDE\.md`?/i.test(glowa)) return [];
    const oryginal = czytaj(path.join(cwd, 'CLAUDE.md'));
    if (!oryginal) return [];
    const a = sekcje(oryginal);
    const b = sekcje(kopia);
    const n = Math.max(a.length, b.length);
    let sekcja = '';
    for (let i = 0; i < n; i++) {
      if (/^## /.test(a[i] || '')) sekcja = a[i];
      if (a[i] === b[i]) continue;
      return [ascii('AGENTS.md (kopia CLAUDE.md) rozni sie od CLAUDE.md w sekcji "' +
        (sekcja || a[i] || b[i] || '?') + '"')];
    }
    return [];
  } catch (_) {
    return [];
  }
}

function siatkaRytualu(cwd) {
  return [].concat(rytualEtapu(cwd), artefaktyBezWersji(cwd), kopiaAgents(cwd));
}

function siatkaRytualuReport(fakty) {
  if (!fakty || !fakty.length) return [];
  return [ascii('Siatka rytualu (A06): ' + fakty.join('; ') + '. Zglos to uzytkownikowi JEDNYM ' +
    'zdaniem przed akapitem "gdzie jestesmy" i zaproponuj uzupelnienie (wpis w dzienniku, prompt ' +
    'etapu, podbicie wersji w rejestrze, synchronizacja kopii) - niczego nie uzupelniaj bez zgody.')];
}

// --- nieznany autor (D-27) --------------------------------------------------
function bezOgonkow(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[Łł]/g, 'l').toLowerCase().trim();
}

function gitUserName(cwd) {
  const pliki = [
    path.join(cwd, '.git', 'config'),
    path.join(os.homedir(), '.gitconfig'),
    path.join(os.homedir(), '.config', 'git', 'config'),
  ];
  for (const p of pliki) {
    let txt = '';
    try { txt = fs.readFileSync(p, 'utf8'); } catch (_) { continue; }
    const sekcja = txt.match(/\[user\][^[]*/i);
    if (!sekcja) continue;
    const m = sekcja[0].match(/^\s*name\s*=\s*(.+)$/mi);
    if (m && m[1].trim()) return m[1].trim();
  }
  return '';
}

function unknownAuthor(cwd) {
  try {
    const nazwa = gitUserName(cwd);
    if (!nazwa) return null;

    let dziennik = '';
    for (const name of ['DZIENNIK.md', 'JOURNAL.md']) {
      const p = path.join(cwd, 'docs', name);
      dziennik = czytaj(p);
      if (dziennik) break;
    }
    if (!dziennik) return null;

    const podpisy = dziennik.match(/^\s*(?:\*\*)?(?:Autor|Author)(?:\*\*)?\s*:\s*(.+)$/gmi);
    if (!podpisy || !podpisy.length) return null;

    const ja = bezOgonkow(nazwa);
    const czesci = ja.split(/\s+/).filter((c) => c.length >= 3);
    for (const linia of podpisy) {
      const l = bezOgonkow(linia);
      if (l.indexOf(ja) !== -1) return null;
      if (czesci.length && czesci.every((c) => l.indexOf(c) !== -1)) return null;
    }

    const ostatni = podpisy[podpisy.length - 1].replace(/^\s*(?:\*\*)?(?:Autor|Author)(?:\*\*)?\s*:\s*/i, '').trim();
    return { ja: nazwa, ostatni: ostatni.slice(0, 120), wpisow: podpisy.length };
  } catch (_) {
    return null;
  }
}

// --- miara warstwy startowej (1.6.0, plan OPTYMALIZACJA_KONTEKSTU E1) --------
// Warstwa startowa sesji: CLAUDE.md (laduje go harness), wyjscie skrotu startu
// (start-digest.js, KONTEKST_STARTU E2), skill wymuszany na pierwszym prompcie i pliki
// dopisane do rytualu w CLAUDE.md. Ta funkcja liczy, ile to wazy, i porownuje z budzetem
// z wiersza "Budzet startu sesji" w USTAWIENIA.md. Do E2 liczyla cale pliki rytualu.

const KB = 1024;

// Progi domyslne w KB. Jedyne zrodlo prawdy o tych wartosciach to
// core/templates/SPEC_USTAWIENIA.md — tutaj stoi ich kopia wykonawcza.
const PROGI_DOMYSLNE = {
  start: 55, // do 2.3.1: 80; 2.4.0: 140 (suma liczy skill startu); 2.5.0: 100 po podziale skilla (E3);
  //            od 3.7.0: 55 — suma liczy skrot startu (KONTEKST_STARTU E5, decyzja Lukasza 2026-10-28)
  CLAUDE: 10,
  STATE: 12,
  ryzyka: 12,
  zasady: 5, // od KONTEKST_STARTU E4 liczy indeks "Zasad aktywnych" ze skrotu; do 3.6.0: 30 (E5)
  ustawienia: 6,
  status: 10,
};

// Nazwy czlonow komorki, per pozycja: polska i angielska.
const CZLONY = {
  start: ['start'],
  CLAUDE: ['claude'],
  STATE: ['state'],
  ryzyka: ['ryzyka', 'risks'],
  zasady: ['zasady', 'rules'],
  ustawienia: ['ustawienia', 'settings'],
  status: ['status'],
};

// Progi rotacji dokumentow w jednostkach mechanizmu kontrolnego (KB, sztuki, linie).
// Jedyne zrodlo prawdy o tych wartosciach to core/templates/SPEC_ARCHIWUM.md — tutaj stoi
// ich kopia wykonawcza. To NIE sa progi czastkowe budzetu: nie sumuja sie do budzetu,
// dokument nad wlasnym progiem jest osobnym faktem (1.7.0, E4).
const PROGI_ROTACJI_DOMYSLNE = {
  dziennik: 150, // KB
  lekcjeKB: 50, // KB
  lekcjeWpisy: 40, // sztuk
  STATE: 300, // linii
};

// Prog sekcji "Lekcje zwiniete" w KB. Zrodlo prawdy: core/templates/SPEC_LEKCJE.md,
// sekcja "Kompresja" ("gdy sekcja sama urosnie ponad 30 KB").
const PROG_ZWINIETE_KB = 30;

const NAZWA_WIERSZA = /^(?:Bud[żz]et startu sesji|Session start budget)\b/i;
// Drugi, NIEZALEZNY wylacznik (sekcja 8 planu): rotacja moze byc wylaczona przy
// wlaczonym budzecie i odwrotnie. Czytamy go jako FAKT — decyzje o tym, co z nim
// zrobic, podejmuje raport i procedura rotacji, nie ta funkcja.
const NAZWA_ROTACJI = /^(?:Rotacja dokument[óo]w|Document rotation)\b/i;
const WLACZONY = /^(?:w[łl][ąa]czony|w[łl][ąa]czona|on|enabled)\b/i;
const WYLACZONY = /^(?:wy[łl][ąa]czony|wy[łl][ąa]czona|off|disabled)\b/i;

// Naglowki sekcji — kotwica na POCZATKU linii naglowka (L-0025), nie "gdziekolwiek".
const NAGLOWEK_RYZYK = [/^stan otwartych ryzyk\b/i, /^open risks\b/i];
const NAGLOWEK_ZASAD = [/^zasady aktywne\b/i, /^active rules\b/i];
// Sekcja "Czeka na czlowieka" (1.6.0) wchodzi do pozycji "ryzyka", bo rytual startu czyta ja
// razem z ryzykami i ostatnim wpisem. NIE jest siodma pozycja budzetu — budzet ma szesc pozycji
// z sekcji 5 planu i tego etap nie rusza. Brak sekcji (projekt sprzed 1.6.0) = zero bajtow,
// nie awaria.
const NAGLOWEK_CZEKA = [/^czeka na cz[łl]owieka\b/i, /^waiting on a human\b/i];
// Sekcja "Lekcje" bez przymiotnika — kotwica domknieta na koncu tytulu, zeby "Lekcje zwiniete"
// nie trafila w to samo wyrazenie. Sekcja "Lekcje zwiniete" ma wlasny prog (SPEC_LEKCJE.md).
const NAGLOWEK_LEKCJI = [/^lekcje$/i, /^lessons$/i];
const NAGLOWEK_ZWINIETE = [/^lekcje zwini[ęe]te\b/i, /^folded lessons\b/i];
// Sekcja "Ustawienia wycofane" (SPEC_USTAWIENIA.md). Jej obecnosc rozstrzyga, KTORA procedura
// odchudza plik ustawien: rotacja do archiwum bierze wylacznie wiersze wycofane, a plik gruby
// samymi wierszami obowiazujacymi odchudza zwiezlosc komorki "Decyzja". Pozycja bez procedury
// nie wchodzi do raportu, wiec procedura musi byc ta, ktora naprawde zadziala.
const NAGLOWEK_WYCOFANE = [/^ustawienia wycofane\b/i, /^withdrawn settings\b/i];
// Naglowek pojedynczej lekcji: "### L-0007 — tytul". Bez kotwicy konca linii (CRLF, L-0033).
const NAGLOWEK_LEKCJI_POZYCJA = /^###\s+L-\d+/gm;

function bajty(txt) {
  return Buffer.byteLength(String(txt), 'utf8');
}

// Pierwszy istniejacy plik z listy nazw w katalogu — nazwa dokumentu podaza za
// jezykiem projektu (DZIENNIK.md / JOURNAL.md).
function pierwszyIstniejacy(dir, nazwy) {
  for (const n of nazwy) {
    const p = path.join(dir, n);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function wytnijSekcje(txt, wzorce) {
  const linie = String(txt).split('\n');
  let start = -1;
  let poziom = 0;
  for (let i = 0; i < linie.length; i++) {
    // Bez kotwicy konca linii: kropka w JS nie obejmuje CR, wiec przy koncach linii
    // CRLF wzorzec zakotwiczony na koncu nie dopasowuje ZADNEGO naglowka — a naglowek
    // konczacy sekcje (wzorzec nizej, bez kotwicy) dopasowuje sie normalnie. Skutkiem
    // byla cicha degradacja do pomiaru calego pliku na repo z core.autocrlf=true.
    const m = linie[i].match(/^(#{1,6})\s+(.*)/);
    if (!m) continue;
    const tytul = m[2].replace(/[„”"'*`]/g, '').trim();
    if (wzorce.some((w) => w.test(tytul))) { start = i; poziom = m[1].length; break; }
  }
  if (start === -1) return null;
  let koniec = linie.length;
  for (let i = start + 1; i < linie.length; i++) {
    const m = linie[i].match(/^(#{1,6})\s+/);
    if (m && m[1].length <= poziom) { koniec = i; break; }
  }
  return linie.slice(start, koniec).join('\n');
}

// Naglowek wpisu z data: "### RRRR-MM-DD — Temat", a w projektach zaadoptowanych takze
// "## RRRR-MM-DD — Temat" (JiraManager, PekaoWektor; KONTEKST_STARTU E5, Aneks F). Bez kotwicy
// konca linii (CRLF, L-0033). Naglowek bez daty liczy sie tylko na poziomie ###.
const NAGLOWEK_WPISU = /^(#{2,3})\s+(\d{4}-\d{2}-\d{2})\b/;
const NAGLOWEK_WPISU_BEZ_DATY = /^###\s+/;

// Ostatni wpis dziennika = wpis NAJNOWSZY, czyli o najpozniejszej dacie w naglowku.
// Kolejnosc wpisow w pliku jest wlasnoscia projektu (SPEC_DZIENNIK): RelAI dopisuje na koncu,
// ale projekt zaadoptowany bywa odwrotny. Czytanie "ostatniego naglowka w pliku" braloby tam
// wpis NAJSTARSZY — zmierzone na PolyFlow 2026-08-21: pozycja "ryzyka" urosla o 3,0 KB tylko
// dlatego, ze zmienil sie najstarszy wpis.
// Brak dat albo daty nieparsowalne -> zachowanie dotychczasowe (ostatni naglowek) i cisza.
function ostatniWpis(txt) {
  const linie = String(txt).split('\n');
  const zData = [];
  let ostatniNaglowek = -1;
  for (let i = 0; i < linie.length; i++) {
    const m = linie[i].match(NAGLOWEK_WPISU);
    if (!m && !NAGLOWEK_WPISU_BEZ_DATY.test(linie[i])) continue;
    ostatniNaglowek = i;
    if (m) zData.push({ linia: i, data: m[2], poziom: m[1].length });
  }
  if (ostatniNaglowek === -1) return null;
  if (zData.length < 2) return linie.slice(ostatniNaglowek).join('\n');

  // Kierunek pliku z danych, nie z nawyku: pierwsza data pozniejsza od ostatniej = malejaco.
  const malejaco = zData[0].data > zData[zData.length - 1].data;
  const najpozniejsza = zData.reduce((a, b) => (b.data > a.data ? b : a)).data;
  const kandydaci = zData.filter((w) => w.data === najpozniejsza);
  const wybrany = malejaco ? kandydaci[0] : kandydaci[kandydaci.length - 1];

  // Wpis konczy sie na kolejnym naglowku swojego poziomu albo wyzszego: wpis "###" na ###, ##
  // i #, wpis "##" na ## i # — jego podsekcje ### naleza do niego.
  const konczy = new RegExp('^#{1,' + wybrany.poziom + '}\\s+');
  let koniec = linie.length;
  for (let i = wybrany.linia + 1; i < linie.length; i++) {
    if (konczy.test(linie[i])) { koniec = i; break; }
  }
  return linie.slice(wybrany.linia, koniec).join('\n');
}

// Komorka "Decyzja" wiersza o podanej nazwie. Nazwa dopasowywana od POCZATKU
// komorki "Czego dotyczy" — proza wspominajaca budzet w srodku komorki nie liczy sie.
function komorkaDecyzji(txt, nazwaWiersza) {
  for (const linia of String(txt).split('\n')) {
    if (!linia.trim().startsWith('|')) continue;
    const cells = linia.split('|').map((c) => c.trim());
    if (cells.length < 5) continue;
    const czego = cells[2].replace(/\*\*/g, '').trim();
    if (!nazwaWiersza.test(czego)) continue;
    return cells[3].replace(/\*\*/g, '').trim();
  }
  return null;
}

function progiZKomorki(komorka) {
  const progi = Object.assign({}, PROGI_DOMYSLNE);
  const czlony = String(komorka).split('·').map((c) => c.trim()).filter(Boolean);
  for (const czlon of czlony.slice(1)) {
    for (const id of Object.keys(CZLONY)) {
      for (const nazwa of CZLONY[id]) {
        const m = czlon.match(new RegExp('^' + nazwa + '\\s+(\\d+)\\s*KB\\b', 'i'));
        if (m) progi[id] = parseInt(m[1], 10);
      }
    }
  }
  return progi;
}

// Sciezka do STATUS.md aktywnego planu — z tego samego zrodla co siatka D-34.
// Brak planu = pozycja nie wchodzi do sumy, a nie zero.
function sciezkaStatusuPlanu(cwd) {
  const linia = liniaAktywnegoPlanu(cwd);
  if (!linia || !linia.link) return null;
  const p = path.resolve(cwd, linia.link);
  return fs.existsSync(p) ? p : null;
}

// Pliki z numerowanej listy sekcji "Rytual startu sesji" CLAUDE.md (EN: "Session start
// ritual"), jako sciezki bezwzgledne istniejacych plikow. Link liczy sie tylko w pozycji listy
// numerowanej — akapit fraz sesji i dalsze sekcje nie sa czytane na starcie.
const NAGLOWEK_RYTUALU = [/^rytua[łl] startu sesji\b/i, /^session start ritual\b/i];
function plikiRytualu(cwd, claudeMd) {
  if (!claudeMd) return [];
  const sekcja = wytnijSekcje(czytaj(claudeMd), NAGLOWEK_RYTUALU);
  if (sekcja === null) return [];
  const out = [];
  for (const linia of sekcja.split('\n')) {
    if (!/^\s*\d+\.\s/.test(linia)) continue;
    for (const m of linia.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
      if (/^[a-z]+:/i.test(m[1])) continue;
      const p = path.resolve(cwd, m[1]);
      if (fs.existsSync(p) && fs.statSync(p).isFile() && !out.includes(p)) out.push(p);
    }
  }
  return out;
}

// Przelacznik rotacji dokumentow jako FAKT: true / false / null.
// null znaczy "nie wiadomo" — brak wiersza albo wartosc nierozpoznana. Skill traktuje
// oba te przypadki jak wylaczona (SPEC_ARCHIWUM), wiec raport tez nie proponuje rotacji;
// zgadywanie jest tu zakazane (L-0025).
function przelacznikRotacji(txtUstawien) {
  const komorka = komorkaDecyzji(txtUstawien, NAZWA_ROTACJI);
  if (komorka === null) return null;
  if (WLACZONY.test(komorka)) return true;
  if (WYLACZONY.test(komorka)) return false;
  return null;
}

// Czlony komorki "Rotacja dokumentow" — kotwica na POCZATKU czlonu i zamknieta lista
// brzmien (L-0025, L-0035). Czlon nierozpoznany zostawia wartosc domyslna.
const CZLON_DZIENNIKA = /^(?:dziennik|journal)\s+(\d+)\s*KB\b/i;
const CZLON_LEKCJI = /^(?:lekcje|lessons)\s+(\d+)\s*(?:wpis[óo]w|wpisy|entries)\s+(?:albo|lub|or)\s+(\d+)\s*KB\b/i;
const CZLON_STATE = /^STATE\s+(\d+)\s*(?:lini[ie]|lines)\b/i;

function progiRotacjiZKomorki(komorka) {
  const progi = Object.assign({}, PROGI_ROTACJI_DOMYSLNE);
  const czlony = String(komorka).split('·').map((c) => c.trim()).filter(Boolean);
  for (const czlon of czlony.slice(1)) {
    let m = czlon.match(CZLON_DZIENNIKA);
    if (m) { progi.dziennik = parseInt(m[1], 10); continue; }
    m = czlon.match(CZLON_LEKCJI);
    if (m) {
      progi.lekcjeWpisy = parseInt(m[1], 10);
      progi.lekcjeKB = parseInt(m[2], 10);
      continue;
    }
    m = czlon.match(CZLON_STATE);
    if (m) progi.STATE = parseInt(m[1], 10);
  }
  return progi;
}

// Wiersze danych PIERWSZEJ tabeli sekcji "Stan prac" (bez naglowka i separatora). Brak pliku,
// sekcji albo tabeli → null, czyli nie ma czego mierzyc. Jedyne zrodlo prawdy o progu to
// core/templates/SPEC_CLAUDE_MD.md — tutaj stoi jego kopia wykonawcza.
const NAGLOWEK_STANU_PRAC = [/^stan prac\b/i, /^work status\b/i];
const PROG_STANU_PRAC = 5;

function wierszeStanuPrac(txt) {
  if (!txt) return null;
  const sekcja = wytnijSekcje(String(txt).replace(/\r\n/g, '\n'), NAGLOWEK_STANU_PRAC);
  if (sekcja === null) return null;
  const linie = sekcja.split('\n');
  const start = linie.findIndex((l) => l.trim().startsWith('|'));
  if (start < 0) return null;
  let koniec = start;
  while (koniec < linie.length && linie[koniec].trim().startsWith('|')) koniec++;
  return Math.max(0, koniec - start - 2);
}

// Czesc rotowalna warstwy startowej (KONTEKST_STARTU E1): bajty, ktore rotacja naprawde zdejmie
// z pozycji liczonych w budzecie. Rotacja dziennika nie rusza ostatniego wpisu ani "Czeka na
// czlowieka", a "Zasady aktywne" sa nierotowalne — zostaja wiersze ryzyk ZAMKNIETYCH (ten sam
// plan co rotate.js, zeby liczba nie rozjechala sie z narzedziem).
// KONTEKST_STARTU E2: warstwa startowa to wyjscie skrotu, wiec wiersze licza sie tak, jak stoja
// w skrocie — bez kolumny "Mitygacja". "Ustawienia wycofane" do skrotu nie wchodza wcale, wiec
// ich rotacja nic ze startu nie zdejmuje (odchudza plik — to linia progow dokumentow).
// Z progiem (w bajtach) liczy sie tylko to, co rotacja ruszy: ponizej progu nie robi nic.
function rotowalneRyzyka(txtDziennika, progBajtow) {
  try {
    const plan = require('../tools/rotate.js').planuj('ryzyka', txtDziennika, {});
    if (!plan || !plan.wagi || !plan.zabrane.length) return 0;
    if (typeof progBajtow === 'number' && plan.wagi.calkowita <= progBajtow) return 0;
    const { bezMitygacji } = require('./start-digest.js');
    const naglowek = plan.naglowek.join('\n');
    return bajty(bezMitygacji(naglowek + '\n' + plan.fragment)) - bajty(bezMitygacji(naglowek));
  } catch (_) {
    return 0;
  }
}

// Dokumenty i sekcje ponad WLASNYM progiem — inny fakt niz suma warstwy startowej.
// Kazda pozycja niesie nazwe procedury, ktora ja odchudza: pozycja bez procedury nie wchodzi
// do listy, bo raport bez procedury tylko marudzi (ryzyko 3 planu HIGIENA_DOKUMENTOW).
// Wyzwalaczem tej czesci jest wylacznik ROTACJI, nie budzetu — to dwa niezalezne wylaczniki
// (SPEC_USTAWIENIA.md). Rotacja wylaczona albo wartosc nierozpoznana → pusta lista i cisza.
function dokumentyPonadProgiem(cwd, txtUstawien, progRyzyk, progUstawien) {
  const out = [];
  // Waga porownywana z progiem rotacji liczy sie po normalizacji CRLF -> LF (L-0033),
  // tak jak sumy kontrolne rotacji — inaczej ten sam plik wazylby wiecej na Windowsie.
  const bajtyLF = (txt) => bajty(String(txt).replace(/\r\n/g, '\n'));
  try {
    if (przelacznikRotacji(txtUstawien) !== true) return out;
    const progi = progiRotacjiZKomorki(komorkaDecyzji(txtUstawien, NAZWA_ROTACJI));
    const docsDir = path.join(cwd, 'docs');

    const dodaj = (etykieta, wartosc, prog, jednostka, procedura) => {
      if (wartosc > prog) out.push({ etykieta, wartosc, prog, jednostka, procedura });
    };

    const dziennik = pierwszyIstniejacy(docsDir, ['DZIENNIK.md', 'JOURNAL.md']);
    if (dziennik) {
      const txt = czytaj(dziennik);
      dodaj(path.relative(cwd, dziennik).split(path.sep).join('/'),
        bajtyLF(txt), progi.dziennik * KB, 'KB', 'rotacja dziennika');
      // Sekcja ryzyk ma prog CZASTKOWY budzetu (SPEC_ARCHIWUM.md) — mierzona sama,
      // bez sekcji "Czeka na czlowieka" i bez ostatniego wpisu, bo to jej rotacja odchudza.
      // Bez ani jednego ryzyka ZAMKNIETEGO pozycja nie wchodzi do listy (D-88, aneks).
      // D-88, aneks (audyt A3): bez ryzyka ZAMKNIETEGO rotacja nic nie zdejmie, a sekcje odchudza
      // wylacznie decyzja czlowieka - linia na starcie wracalaby w kazdej sesji. Mowi o tym raport
      // frazy "sprawdz status", nie start.
      const ryzyka = wytnijSekcje(txt, NAGLOWEK_RYZYK);
      if (ryzyka !== null && typeof progRyzyk === 'number' && rotowalneRyzyka(txt) > 0) {
        dodaj('sekcja "Stan otwartych ryzyk"', bajtyLF(ryzyka), progRyzyk, 'KB',
          'rotacja ryzyk ZAMKNIETYCH do archiwum');
      }
    }

    const lekcje = pierwszyIstniejacy(docsDir, ['LEKCJE.md', 'LESSONS.md']);
    if (lekcje) {
      const txt = czytaj(lekcje);
      const sciezka = path.relative(cwd, lekcje).split(path.sep).join('/');
      // D-88, aneks (audyt A3): prog w KB liczy plik BEZ sekcji "Zasady aktywne" - ta ma wlasny
      // limit liczby zasad (count-rules.js) i sama z dwudziestoma najnowszymi lekcjami
      // przekraczala prog, wiec rotacja nie mogla go spelnic.
      const zasady = wytnijSekcje(txt, NAGLOWEK_ZASAD);
      const bajtow = bajtyLF(txt) - (zasady === null ? 0 : bajtyLF(zasady));
      const sekcjaLekcji = wytnijSekcje(txt, NAGLOWEK_LEKCJI);
      const sztuk = sekcjaLekcji === null
        ? 0
        : (sekcjaLekcji.match(NAGLOWEK_LEKCJI_POZYCJA) || []).length;
      // Prog lekcji ma dwie jednostki i dziala ta, ktora padnie pierwsza — ale pozycja
      // w raporcie jest jedna, bo procedura jest jedna.
      if (bajtow > progi.lekcjeKB * KB) {
        dodaj(sciezka, bajtow, progi.lekcjeKB * KB, 'KB', 'rotacja lekcji');
      } else if (sztuk > progi.lekcjeWpisy) {
        dodaj(sciezka, sztuk, progi.lekcjeWpisy, 'lekcji', 'rotacja lekcji');
      }
      const zwiniete = wytnijSekcje(txt, NAGLOWEK_ZWINIETE);
      if (zwiniete !== null) {
        dodaj('sekcja "Lekcje zwiniete"', bajtyLF(zwiniete), PROG_ZWINIETE_KB * KB, 'KB',
          'przeniesienie zwinietych lekcji do archiwum');
      }
    }

    const state = pierwszyIstniejacy(docsDir, ['STATE.md']);
    if (state) {
      const linii = czytaj(state).split('\n').length;
      dodaj(path.relative(cwd, state).split(path.sep).join('/'), linii, progi.STATE, 'linii',
        'skrocenie STATE.md');
    }

    // Tabela "Stan prac" w CLAUDE.md: najwyzej piec wierszy-drogowskazow (SPEC_CLAUDE_MD.md).
    // Zamkniecie planu dopisywalo wiersz z historia planu i tabela tego repo urosla do ~20
    // wierszy (przeglad 2026-10-27) — plan zyje w linii "Aktywny plan", historia w STATE.
    const wierszyTabeli = wierszeStanuPrac(czytaj(path.join(cwd, 'CLAUDE.md')));
    if (wierszyTabeli !== null) {
      dodaj('tabela "Stan prac" w CLAUDE.md', wierszyTabeli, PROG_STANU_PRAC, 'wierszy',
        'przeniesienie wierszy planow zamknietych do STATE.md');
    }

    // Plik ustawien (1.7.0, E5): prog CZASTKOWY budzetu, tak jak sekcja ryzyk. Dwa wylaczniki
    // zostaja niezalezne — wyzwalaczem tej listy jest rotacja, a wartosc progu mieszka w wierszu
    // budzetu i przychodzi tu parametrem.
    const ustawienia = pierwszyIstniejacy(docsDir, ['USTAWIENIA.md', 'SETTINGS.md']);
    if (ustawienia && typeof progUstawien === 'number') {
      const txt = czytaj(ustawienia);
      const wycofane = wytnijSekcje(txt, NAGLOWEK_WYCOFANE);
      // Rotacja ustawien bierze WYLACZNIE wiersze sekcji "Ustawienia wycofane". Brak sekcji albo
      // sekcja bez wierszy tabeli znaczy, ze plik jest gruby wierszami obowiazujacymi — te
      // odchudza zwiezlosc komorki "Decyzja", nie archiwum (SPEC_USTAWIENIA.md).
      const maWiersze = wycofane !== null
        && wycofane.split('\n').filter((l) => l.trim().startsWith('|')).length > 2;
      dodaj(path.relative(cwd, ustawienia).split(path.sep).join('/'),
        bajtyLF(txt), progUstawien, 'KB',
        maWiersze ? 'rotacja ustawien do archiwum' : 'zwiezlosc komorki Decyzja');
    }
  } catch (_) {
    return out;
  }
  return out;
}

// Zwraca:
//   null                              — pomiaru nie ma (wylaczony, brak wiersza, brak
//                                       ustawien, folder nie jest projektem RelAI)
//   { nierozpoznany: true, wartosc }  — wartosc przelacznika nierozpoznana: liczenia nie ma,
//                                       ale adapter mowi o tym jednym zdaniem (L-0025)
//   { tylkoDokumenty: true, dokumenty } — budzet wylaczony albo bez wiersza, ale rotacja jest
//                                       wlaczona i cos przekracza WLASNY prog (1.7.0, E4);
//                                       nic nie przekracza → null, czyli cisza
//   { wlaczony: true, ... }           — pomiar
function startCost(cwd, opcje) {
  try {
    const o = opcje || {};
    if (!cwd) return null;
    const markerFile = relaiMarkerFile(cwd, o.markeryGoscia);
    if (!markerFile) return null;

    const docsDir = path.join(cwd, 'docs');
    const plikUstawien = pierwszyIstniejacy(docsDir, ['USTAWIENIA.md', 'SETTINGS.md']);
    if (!plikUstawien) return null;

    const txtUstawien = czytaj(plikUstawien);
    const komorka = komorkaDecyzji(txtUstawien, NAZWA_WIERSZA);
    // Budzet i rotacja to dwa NIEZALEZNE wylaczniki (SPEC_USTAWIENIA.md): wylaczony budzet
    // wycisza pomiar warstwy startowej, ale nie wycisza progow dokumentow. Prog czastkowy
    // ryzyk bierzemy wtedy z wartosci domyslnej — wiersza budzetu nie ma czego czytac.
    if (!komorka || WYLACZONY.test(komorka)) {
      const same = dokumentyPonadProgiem(cwd, txtUstawien,
        PROGI_DOMYSLNE.ryzyka * KB, PROGI_DOMYSLNE.ustawienia * KB);
      return same.length ? { tylkoDokumenty: true, dokumenty: same } : null;
    }
    if (!WLACZONY.test(komorka)) {
      return {
        nierozpoznany: true,
        wartosc: komorka.split('·')[0].trim().slice(0, 60),
        dokumenty: dokumentyPonadProgiem(cwd, txtUstawien,
          PROGI_DOMYSLNE.ryzyka * KB, PROGI_DOMYSLNE.ustawienia * KB),
      };
    }

    const progi = progiZKomorki(komorka);
    const pozycje = [];

    const dodaj = (id, plik, tresc, sposob) => {
      if (plik === null || tresc === null) return;
      pozycje.push({
        id,
        sciezka: path.relative(cwd, plik).split(path.sep).join('/'),
        bajty: bajty(tresc),
        prog: typeof progi[id] === 'number' ? progi[id] * KB : null,
        sposob,
      });
    };

    // 1. CLAUDE.md — caly plik
    const claudeMd = pierwszyIstniejacy(cwd, ['CLAUDE.md']);
    if (claudeMd) dodaj('CLAUDE', claudeMd, czytaj(claudeMd), 'plik');

    // 2-6. Skrot startu (KONTEKST_STARTU E2): rytual nie czyta juz plikow, tylko wyjscie
    // start-digest.js, wiec budzet liczy to wyjscie. Czesci skrotu niosa identyfikatory pozycji
    // (STATE, ryzyka, ustawienia, status, zasady), zeby progi czastkowe dalej wskazywaly
    // winowajce; "skrot" to ramka i drogowskazy, bez progu. Suma czesci = bajty wyjscia.
    const state = pierwszyIstniejacy(docsDir, ['STATE.md']);
    const dziennik = pierwszyIstniejacy(docsDir, ['DZIENNIK.md', 'JOURNAL.md']);
    const lekcje = pierwszyIstniejacy(docsDir, ['LEKCJE.md', 'LESSONS.md']);
    const statusPath = sciezkaStatusuPlanu(cwd);
    const skrot = require('./start-digest.js').startDigest(cwd,
      { markeryGoscia: o.markeryGoscia, dzisiaj: o.dzisiaj });
    for (const czesc of skrot ? skrot.czesci : []) {
      pozycje.push({
        id: czesc.id,
        sciezka: czesc.sciezka || 'start-digest.js',
        bajty: czesc.bajty,
        prog: typeof progi[czesc.id] === 'number' ? progi[czesc.id] * KB : null,
        sposob: 'skrot',
      });
    }

    // 7. skill wymuszany na pierwszym prompcie (E2 PROWADZENIE_END_TO_END, A11) — sciezke
    // podaje adapter, bo tylko on wie, skad laduje skill; rdzen katalogu pluginu nie zna.
    // Caly plik, bez progu czastkowego: nie ma go w wierszu budzetu, wiec wskazuje winowajce
    // wylacznie w linii skladnikow, nie w "ponad progiem".
    for (const sciezka of Array.isArray(o.skille) ? o.skille : []) {
      if (!sciezka || !fs.existsSync(sciezka)) continue;
      // Etykieta: nazwa katalogu skilla, bo plik zawsze nazywa sie SKILL.md.
      const nazwa = path.basename(sciezka) === 'SKILL.md' ? path.basename(path.dirname(sciezka)) : path.basename(sciezka);
      pozycje.push({ id: 'skill ' + nazwa, sciezka, bajty: bajty(czytaj(sciezka)),
        prog: null, sposob: 'plik' });
    }

    // 8. pliki z rytualu startu CLAUDE.md, ktorych pozycje 1-6 nie mierza (np. rejestr decyzji
    // czytany na starcie). Tylko numerowana lista sekcji rytualu — link w akapicie fraz sesji
    // nie jest czytany na starcie. Plik liczony juz wyzej nie wchodzi drugi raz.
    const zmierzone = new Set([claudeMd, state, dziennik, lekcje, plikUstawien, statusPath]
      .filter(Boolean).map((p) => path.resolve(p)));
    for (const plik of plikiRytualu(cwd, claudeMd)) {
      if (zmierzone.has(plik)) continue;
      zmierzone.add(plik);
      dodaj('rytual ' + path.relative(cwd, plik).split(path.sep).join('/'), plik, czytaj(plik), 'plik');
    }

    const suma = pozycje.reduce((s, p) => s + p.bajty, 0);
    const budzet = progi.start * KB;
    // Ryzyka liczone sa w budzecie tylko wtedy, gdy sekcja istnieje (pozycja 'sekcja').
    const rotowalne = {
      ryzyka: dziennik && wytnijSekcje(czytaj(dziennik), NAGLOWEK_RYZYK) !== null
        ? rotowalneRyzyka(czytaj(dziennik), progi.ryzyka * KB) : 0,
    };

    return {
      wlaczony: true,
      rotacja: przelacznikRotacji(txtUstawien),
      rotowalne,
      rotowalneBajty: rotowalne.ryzyka,
      budzet,
      progi,
      pozycje,
      suma,
      przekroczonaSuma: suma > budzet,
      dokumenty: dokumentyPonadProgiem(cwd, txtUstawien, progi.ryzyka * KB, progi.ustawienia * KB),
      ponadProgiem: pozycje.filter((p) => p.prog !== null && p.bajty > p.prog).map((p) => p.id),
      bezSekcji: pozycje.filter((p) => p.sposob === 'plik-bez-sekcji').map((p) => p.id),
    };
  } catch (_) {
    return null;
  }
}

// Raport dla kontekstu startu — ASCII (L-0016), najwyzej szesc linii, wylacznie
// powyzej progu. Zwraca [] , gdy nie ma o czym mowic: cisza jest zachowaniem
// domyslnym, tak jak przy rotacji.
function startCostReport(miara, opcje) {
  if (!miara) return [];
  const o = opcje || {};
  const kb = (n) => (n / KB).toFixed(1).replace(/\.0$/, '') + ' KB';
  const miara_ = (d) => (d.jednostka === 'KB' ? kb(d.wartosc) : d.wartosc + ' ' + d.jednostka);
  const prog_ = (d) => (d.jednostka === 'KB' ? kb(d.prog) : d.prog + ' ' + d.jednostka);

  // Druga linia raportu (1.7.0, E4): dokumenty i sekcje ponad WLASNYM progiem rotacji.
  // Wyzwalacz rozlaczny z budzetem i osobne zdanie — jedna linia o budzecie, jedna
  // o dokumentach; nie mieszamy ich w jedno zdanie.
  // Odmiana rzeczownika przy liczbie — komunikat czyta czlowiek, a "1 dalszych pozycji"
  // wyglada na usterke mechanizmu. Formy ASCII (L-0016).
  const odmiana = (n) => {
    if (n === 1) return 'dalsza pozycja';
    const dziesiatki = n % 100;
    const jednosci = n % 10;
    if (jednosci >= 2 && jednosci <= 4 && (dziesiatki < 12 || dziesiatki > 14)) return 'dalsze pozycje';
    return 'dalszych pozycji';
  };

  // Wypisujemy najwyzej trzy pozycje, zeby jedna linia nie urosla w akapit; reszta idzie
  // jako jawna liczba, nie jako cisza — obciete bez sladu wygladaloby na komplet.
  const dokumenty = Array.isArray(miara.dokumenty) ? miara.dokumenty : [];
  const reszta = dokumenty.length - 3;
  const liniaDokumentow = dokumenty.length
    ? '[RelAI progi dokumentow] Ponad wlasnym progiem: ' + dokumenty.slice(0, 3)
      .map((d) => d.etykieta + ' ' + miara_(d) + ' (prog ' + prog_(d) + ') — ' + d.procedura)
      .join('; ') + (reszta > 0 ? ' oraz ' + reszta + ' ' + odmiana(reszta) + ' ponad progiem' : '') + '.'
    : null;

  const out = [];

  if (miara.nierozpoznany) {
    out.push('[RelAI budzet startu] Wartosc przelacznika w wierszu "Budzet startu sesji" (' +
      miara.wartosc + ') jest nierozpoznana, wiec pomiar warstwy startowej jest wylaczony. ' +
      'Dozwolone wartosci: wlaczony / wylaczony.');
    if (liniaDokumentow) out.push(liniaDokumentow);
    return out;
  }

  // Wyzwalacze sa DWA i sa rozlaczne: SUMA wobec budzetu (jak od 1.6.0) albo dokument
  // czy sekcja ponad wlasnym progiem rotacji (1.7.0). Progi czastkowe budzetu nadal nie
  // wywoluja raportu — wskazuja winowajce WEWNATRZ niego. Zaden z nich nie padl -> cisza.
  if (!miara.przekroczonaSuma && !liniaDokumentow) return [];

  if (miara.przekroczonaSuma) {
    const ponad = miara.pozycje.filter((p) => p.prog !== null && p.bajty > p.prog);
    const wybrane = (ponad.length ? ponad : miara.pozycje.slice().sort((a, b) => b.bajty - a.bajty).slice(0, 3))
      .map((p) => p.id + ' ' + kb(p.bajty) +
        (p.prog === null ? ' (bez progu czastkowego)' : ' (prog ' + kb(p.prog) + ')')).join(', ');
    out.push('[RelAI budzet startu] Warstwa czytana przy starcie sesji wazy ' + kb(miara.suma) +
      ' przy budzecie ' + kb(miara.budzet) + '.');
    out.push((ponad.length ? 'Pozycje ponad progiem czastkowym: ' : 'Najgrubsze pozycje: ') +
      wybrane + '.' + (miara.bezSekcji.length
        ? ' Zmierzone jako caly plik, bo nie znaleziono szukanej sekcji: ' +
          miara.bezSekcji.join(', ') + ' — wartosc jest zawyzona z tego powodu.'
        : ''));
    // Skladniki sumy (E2 PROWADZENIE_END_TO_END, A11): czlowiek widzi, co budzet liczy,
    // zamiast zgadywac, czy skill i pliki rytualu sa w srodku.
    out.push('W sumie: ' + miara.pozycje.map((p) => p.id + ' ' + kb(p.bajty)).join(', ') + '.');
  }

  if (liniaDokumentow) out.push(liniaDokumentow);

  if (o.interaktywna === false) {
    // Rotacja na starcie to zmiana w repozytorium; bez czlowieka przy klawiaturze nie rusza
    // (SPEC_ARCHIWUM, wejscie 2). Raport zostaje, propozycja znika.
    out.push('Sesja nieinteraktywna: to jest sam raport, bez propozycji odchudzenia ' +
      'i bez rotacji na starcie.');
    return out;
  }

  out.push('Zglos to uzytkownikowi JEDNYM zdaniem przed akapitem "gdzie jestesmy" i zaproponuj ' +
    'wymienione procedury jako pierwszy krok. Wylaczniki i progi: wiersze "Budzet startu ' +
    'sesji" i "Rotacja dokumentow" w docs/USTAWIENIA.md.');

  // Linia o rotacji dziennika nalezy do wyzwalacza BUDZETOWEGO (wejscie 2 rotacji,
  // SPEC_ARCHIWUM) — przy samym progu dokumentu procedury sa juz nazwane w linii wyzej.
  if (!miara.przekroczonaSuma) return out;

  // Dwa niezalezne wylaczniki (sekcja 8 planu): budzet moze liczyc przy wylaczonej rotacji.
  // Fraza "Zaproponuj rotacje" pada WYLACZNIE przy rotacji wlaczonej — na niej stoi dowod
  // negatywny z punktu weryfikacji E2.
  // KONTEKST_STARTU E1: i WYLACZNIE wtedy, gdy rotacja cos zdejmie z warstwy startowej. Przy
  // czesci rotowalnej 0 propozycja wracala w kazdej sesji i nic nie dawala.
  const rotowalne = typeof miara.rotowalneBajty === 'number' ? miara.rotowalneBajty : 0;
  if (miara.rotacja === true && rotowalne > 0) {
    out.push('Zaproponuj rotacje dziennika jako pierwszy krok odchudzania (zdejmie z warstwy ' +
      'startowej ' + kb(rotowalne) + ': ryzyka ZAMKNIETE ' + kb(rotowalne) + '): procedura dwufazowa ' +
      'z SPEC_ARCHIWUM.md, wejscie 2 (start sesji).');
  } else if (miara.rotacja === true) {
    out.push('Rotacja nic tu nie zdejmie: w warstwie startowej nie ma ryzyk ZAMKNIETYCH. ' +
      'Warstwe startowa odchudza zamykanie ryzyk i zwiezlejsze sekcje ' +
      'czytane na starcie (STATE, "Zasady aktywne") — bez propozycji rotacji.');
  } else {
    out.push('Rotacja dokumentow jest wylaczona albo nieustawiona (wiersz "Rotacja dokumentow" ' +
      'w docs/USTAWIENIA.md) — sam raport, bez rotowania.');
  }
  return out;
}

// --- przeglad spraw czekajacych na czlowieka (1.7.0, E3) --------------------
// Sprawa z sekcji "Czeka na czlowieka" starsza niz N dni jest PRZETERMINOWANA i wymusza
// decyzje na starcie sesji. Wylacznik jest OSOBNY od rotacji (Aneks A planu HIGIENA_DOKUMENTOW):
// "Rotacja dokumentow: wylaczona" nie wycisza tego przegladu i odwrotnie.
const NAZWA_PRZEGLADU = /^(?:Przegl[ąa]d spraw cz[łl]owieka|Waiting-on-a-human review)\b/i;
const N_DOMYSLNE = 30;

// Czlon "<liczba> dni" komorki. Jedyne zrodlo prawdy o wartosci domyslnej to
// core/templates/SPEC_USTAWIENIA.md — tutaj stoi jej kopia wykonawcza.
const CZLON_DNI = /^(\d+)\s*(?:dni|dzie[ńn]|days?)\b/i;

// Dopisek przy pozycji wyprowadzonej z wpisu bez daty w naglowku (SPEC_DZIENNIK.md).
const DATA_NIEZNANA = /\((?:data pierwotna nieznana|original date unknown)\)/i;

// Adnotacja odroczenia z licznikiem (SPEC_DZIENNIK.md). Brzmienie zamkniete, czytane
// maszynowo (L-0035): rdzen slowa + data + licznik. Forma gramatyczna dowolna.
// UWAGA: koncowka slowa lapana klasa z polskimi znakami, nie przez \w — \w w JS bez flagi
// unicode nie obejmuje "ę", wiec "odroczeń" i "rozstrzygnięte" nie trafialy (L-0054).
const KONCOWKA = '[a-ząćęłńóśźż]*';
const ODROCZENIE = new RegExp(
  '\\(\\s*(?:odroczo' + KONCOWKA + '|deferred)\\s+(\\d{4}-\\d{2}-\\d{2})\\s*,\\s*' +
  '(?:odrocze' + KONCOWKA + '|deferrals?)\\s*:\\s*(\\d+)\\s*\\)', 'i');

const DATA_ISO = /^(\d{4}-\d{2}-\d{2})\b/;

// Adnotacja rozstrzygniecia — ta sama zamknieta lista rdzeni co w SPEC_ARCHIWUM.md,
// z wymogiem daty. Specyfikacja kaze pozycji rozstrzygnietej zniknac z sekcji w tej samej
// turze, ale projekt prowadzony wczesniej recznie trzyma ja przekreslona (PolyFlow: 45 z 72).
// Pozycja z takim dopiskiem NIE jest sprawa otwarta, wiec nie ma o co pytac.
const ROZSTRZYGNIECIE = new RegExp(
  '(?:rozstrzygni|zrobion|zaakceptowan|domkni|wykonan|anulowan|' +
  'resolved|done|accepted|closed|cancelled)' + KONCOWKA +
  '(?:\\*\\*)?\\s+(?:[—-]\\s*)?(?:\\*\\*)?\\d{4}-\\d{2}-\\d{2}', 'i');

function ascii(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/Ł/g, 'L').replace(/ł/g, 'l')
    .replace(/[„”"']/g, '"').replace(/[–—]/g, '-')
    .replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();
}

function dniMiedzy(od, do_) {
  const a = Date.parse(od + 'T00:00:00Z');
  const b = Date.parse(do_ + 'T00:00:00Z');
  if (isNaN(a) || isNaN(b)) return null;
  return Math.floor((b - a) / 86400000);
}

// Wiersz "Przeglad spraw czlowieka" jako FAKT: null / {nierozpoznany} / {wlaczony, N}.
// Brak wiersza -> null i cisza: projekt sprzed 1.7.0 nie zaczyna nagle pytac sam z siebie.
function przegladSprawCzlowieka(txtUstawien) {
  const komorka = komorkaDecyzji(txtUstawien, NAZWA_PRZEGLADU);
  if (komorka === null) return null;
  if (WYLACZONY.test(komorka)) return null;
  if (!WLACZONY.test(komorka)) {
    return { nierozpoznany: true, wartosc: komorka.split('·')[0].trim().slice(0, 60) };
  }
  let N = N_DOMYSLNE;
  for (const czlon of String(komorka).split('·').map((c) => c.trim()).slice(1)) {
    const m = czlon.match(CZLON_DNI);
    if (m) N = parseInt(m[1], 10);
  }
  return { wlaczony: true, N };
}

// Pozycje sekcji "Czeka na czlowieka". Pozycja bywa zawinieta na kilka linii, wiec
// blokiem jest wszystko od myslnika do nastepnego myslnika albo do konca sekcji.
function pozycjeCzeka(txtDziennika) {
  const sekcja = wytnijSekcje(txtDziennika, NAGLOWEK_CZEKA);
  if (sekcja === null) return null;
  const bloki = [];
  for (const linia of sekcja.split('\n')) {
    if (/^\s*-\s+/.test(linia)) bloki.push([linia.replace(/^\s*-\s+/, '')]);
    else if (bloki.length && linia.trim()) bloki[bloki.length - 1].push(linia.trim());
  }
  const pozycje = [];
  for (const blok of bloki) {
    const tekst = blok.join(' ').replace(/\s+/g, ' ').trim();
    if (!tekst || tekst === '—' || tekst === '-') continue; // sekcja pusta ma jawne "—"
    const czlony = tekst.split('·').map((c) => c.trim());
    const bold = tekst.match(/\*\*(.+?)\*\*/);
    const tresc = (bold ? bold[1] : czlony[0]).replace(/\*\*/g, '').trim();
    let data = null;
    for (const czlon of czlony.slice(1)) {
      const m = czlon.replace(/\*\*/g, '').trim().match(DATA_ISO);
      if (m) { data = m[1]; break; }
    }
    const odr = tekst.match(ODROCZENIE);
    pozycje.push({
      tresc,
      data,
      rozstrzygnieta: ROZSTRZYGNIECIE.test(tekst),
      dataPierwotnaNieznana: DATA_NIEZNANA.test(tekst),
      odroczone: odr ? odr[1] : null,
      odroczen: odr ? parseInt(odr[2], 10) : 0,
    });
  }
  return pozycje;
}

// Zwraca:
//   null                              — przegladu nie ma (wylaczony, brak wiersza, brak
//                                       ustawien, brak dziennika, folder nie jest projektem RelAI)
//   { nierozpoznany: true, wartosc }  — wartosc przelacznika nierozpoznana: liczenia nie ma,
//                                       ale adapter mowi o tym jednym zdaniem (L-0025)
//   { wlaczony: true, ... }           — przeglad
function sprawyPrzeterminowane(cwd, opcje) {
  try {
    const o = opcje || {};
    if (!cwd) return null;
    const markerFile = relaiMarkerFile(cwd, o.markeryGoscia);
    if (!markerFile) return null;

    const docsDir = path.join(cwd, 'docs');
    const plikUstawien = pierwszyIstniejacy(docsDir, ['USTAWIENIA.md', 'SETTINGS.md']);
    if (!plikUstawien) return null;

    const wiersz = przegladSprawCzlowieka(czytaj(plikUstawien));
    if (!wiersz) return null;
    if (wiersz.nierozpoznany) return wiersz;

    const dziennik = pierwszyIstniejacy(docsDir, ['DZIENNIK.md', 'JOURNAL.md']);
    if (!dziennik) return null;
    const wszystkie = pozycjeCzeka(czytaj(dziennik));
    if (wszystkie === null) return null; // projekt sprzed 1.6.0 — sekcji nie ma, cisza
    // Sprawa rozstrzygnieta nie jest sprawa czekajaca, nawet gdy ktos zostawil ja w sekcji.
    const pozycje = wszystkie.filter((p) => !p.rozstrzygnieta);

    const dzisiaj = o.dzisiaj || todayLocal();
    const N = wiersz.N;
    for (const p of pozycje) {
      // Wiek CALKOWITY liczy sie od daty pozycji — przy dopisku "(data pierwotna nieznana)"
      // jest nia data wyprowadzenia (SPEC_DZIENNIK.md). Bez daty w ogole: wieku nie ma,
      // wiec pozycja nie jest przeterminowana — zgadywanie jest zakazane (L-0025).
      p.wiek = p.data ? dniMiedzy(p.data, dzisiaj) : null;
      // Odroczenie przesuwa sprawe o kolejne N dni, wiec licznik przeterminowania
      // biegnie od daty ostatniego odroczenia, a nie od pierwszego wystapienia.
      p.wiekOdOdroczenia = p.odroczone ? dniMiedzy(p.odroczone, dzisiaj) : null;
      const odniesienie = p.odroczone ? p.wiekOdOdroczenia : p.wiek;
      p.przeterminowana = odniesienie !== null && odniesienie > N;
    }
    return {
      wlaczony: true,
      N,
      dzisiaj,
      pozycje,
      przeterminowane: pozycje.filter((p) => p.przeterminowana),
      bezDaty: pozycje.filter((p) => p.data === null).length,
      rozstrzygniete: wszystkie.length - pozycje.length,
    };
  } catch (_) {
    return null;
  }
}

// Raport dla kontekstu startu — ASCII (L-0016), wylacznie gdy cos jest przeterminowane.
// Cisza jest zachowaniem domyslnym, tak samo jak przy budzecie i przy rotacji.
function sprawyPrzeterminowaneReport(miara, opcje) {
  if (!miara) return [];
  if (miara.nierozpoznany) {
    return ['[RelAI przeglad spraw] Wartosc przelacznika w wierszu "Przeglad spraw czlowieka" (' +
      miara.wartosc + ') jest nierozpoznana, wiec przeglad spraw czekajacych na czlowieka jest ' +
      'wylaczony. Dozwolone wartosci: wlaczony / wylaczony.'];
  }
  if (!miara.przeterminowane.length) return [];

  const o = opcje || {};
  const lista = miara.przeterminowane;
  const LIMIT = 5;
  const out = [];
  out.push('[RelAI przeglad spraw] W sekcji "Czeka na czlowieka" ' + lista.length + ' z ' +
    miara.pozycje.length + ' spraw czeka dluzej niz ' + miara.N + ' dni.');
  for (const p of lista.slice(0, LIMIT)) {
    const wiek = p.wiek === null ? 'wiek nieznany (pozycja bez daty)' : p.wiek + ' dni';
    const ogon = (p.dataPierwotnaNieznana ? ', data pierwotna nieznana' : '') +
      (p.odroczen ? ', odroczen: ' + p.odroczen + ' (ostatnie ' + p.odroczone + ', ' +
        p.wiekOdOdroczenia + ' dni temu)' : '');
    out.push('- ' + ascii(p.tresc).slice(0, 100) + ' — ' + wiek + ogon + '.');
  }
  if (lista.length > LIMIT) {
    out.push('- i ' + (lista.length - LIMIT) + ' dalszych spraw tego samego rodzaju.');
  }
  const zaOdkladane = lista.filter((p) => p.odroczen >= 3);
  if (zaOdkladane.length) {
    out.push('Odkladane co najmniej trzy razy: ' + zaOdkladane.length + ' — najstarsza czeka ' +
      Math.round(Math.max.apply(null, zaOdkladane.map((p) => p.wiek || 0)) / 30) +
      ' miesiecy od pierwszego wystapienia.');
  }
  if (o.interaktywna === false) {
    out.push('Sesja nieinteraktywna: to jest sam raport, bez pytan — zapis do repozytorium bez ' +
      'czlowieka przy klawiaturze jest zakazany.');
    return out;
  }
  out.push('ZADANIE: przed akapitem "gdzie jestesmy" zadaj pytanie o te sprawy PARTIAMI PO CZTERY, ' +
    'az do wyczerpania listy. Kazda sprawa ma trzy realne wybory: zamknac (adnotacja ' +
    'rozstrzygniecia), odroczyc o kolejne ' + miara.N + ' dni (adnotacja odroczenia z licznikiem) ' +
    'albo rozstrzygnac teraz. ' +
    'Gdy pierwsza wiadomosc sesji jest wywolaniem komendy (zaczyna sie od "/"), najpierw ' +
    'wykonujesz komende, a ten przeglad odkladasz razem z rytualem startu do pierwszej ' +
    'wiadomosci, ktora komenda nie jest. ' +
    'Procedura: plik overdue-review.md skilla relai-core. ' +
    'Wylacznik i wartosc N: wiersz "Przeglad spraw czlowieka" w ' +
    'docs/USTAWIENIA.md — osobny od rotacji.');
  return out;
}

// --- artefakty robocze (1.8.0, plan SPRZATANIE_ARTEFAKTOW E2) ---------------
// Katalogi robocze etapow i pliki tymczasowe projektu rosna poza Gitem, wiec `git status`
// o nich milczy i nikt ich nie widzi, dopoki ktos nie spojrzy na wolne miejsce na dysku.
// Start sesji ma powiedziec o tym JEDNYM zdaniem. Pomiar jest juz napisany i mieszka
// w core/process/work-artifacts.js (E1) — tutaj stoi wylacznie cienka warstwa: wylacznik
// z ustawien, zawezenie zrodel i format jednej linii. Drugiej implementacji pomiaru nie ma
// (ryzyko P4 — dryf rdzenia i adapterow).
//
// Zrodlo "repo" (git status --ignored) na start sesji NIE wchodzi: to najdrozsza czesc
// pomiaru, a start ma byc tani (ryzyko 3 planu). Pelny obraz daje /relai-clean.
// Sam skan tez nie blokuje startu: hook czyta ostatni zapisany wynik, a nowy liczy osobny
// proces (pomiar 2026-12-28: skan to ok. 1000 z 1449 ms hooka).
const NAZWA_ARTEFAKTOW = /^(?:Artefakty robocze|Work artifacts)\b/i;
// Prog domyslny w MB. Jedyne zrodlo prawdy o tej wartosci to core/templates/SPEC_USTAWIENIA.md
// — tutaj stoi jej kopia wykonawcza, tak samo jak przy progach budzetu i rotacji.
const PROG_ARTEFAKTOW_MB = 100;
const CZLON_MB = /^(\d+)\s*MB\b/i;
const MB = 1024 * 1024;
// Wlasna para wzorcow, a nie WLACZONY / WYLACZONY: nazwa tego wiersza jest liczba mnoga
// ("Artefakty robocze"), wiec przelacznik brzmi "wlaczone", a nie "wlaczony" jak przy
// budzecie czy rotacji. Wzorce sa lokalne, zeby poszerzenie zamknietej listy brzmien
// dotknelo wylacznie tego wiersza — pozostale mechanizmy czytaja dokladnie to co dotad.
const ARTEFAKTY_WLACZONE = /^(?:w[łl][ąa]czone|on|enabled)\b/i;
const ARTEFAKTY_WYLACZONE = /^(?:wy[łl][ąa]czone|off|disabled)\b/i;

// Rdzen wolajacy rdzen jest dozwolony: oba pliki mieszkaja w katalogu pluginu. Zakaz z L-0012
// dotyczy kopii narzedzia podkladanej do projektu, ktora zadnego `require` na rdzen miec nie moze.
// Require jest leniwy, zeby brak jednego pliku rdzenia nie zabral sesji WSZYSTKICH pozostalych
// rozpoznan — hook adaptera lapie awarie `require` calego modulu i wtedy milknie w calosci.
let _workArtifacts = null;
function rdzenArtefaktow() {
  if (!_workArtifacts) _workArtifacts = require('./work-artifacts.js');
  return _workArtifacts;
}

// Osobny proces, na ktory start sesji nie czeka. Katalogiem procesu nie jest projekt: Windows
// nie pozwala skasowac folderu, ktory jest czyims katalogiem biezacym (worktree).
function uruchomPomiarArtefaktow(cwd) {
  // Awaria uruchomienia nie zabiera raportu: zostaje poprzedni pomiar, z wlasna data.
  try {
    const proces = spawn(process.execPath, [path.join(__dirname, 'work-artifacts.js'), 'pomiar', cwd], {
      cwd: path.dirname(process.execPath), detached: true, stdio: 'ignore', windowsHide: true,
    });
    proces.on('error', () => { /* jak wyzej */ });
    proces.unref();
  } catch (_) { /* jak wyzej */ }
}

// Zwraca:
//   null                                 — folder nie jest projektem RelAI albo nie ma ustawien
//   { wlaczone:false, brakWiersza:true } — projekt sprzed 1.8.0: wiersza nie ma, wiec cisza;
//                                          projekt nie zaczyna nagle mowic sam z siebie
//   { wlaczone:false }                   — wylaczone wprost
//   { wlaczone:false, nierozpoznana }    — wartosc spoza zamknietej listy brzmien: pomiaru nie
//                                          ma, ale adapter mowi o tym jednym zdaniem (L-0025,
//                                          L-0035, ryzyko 6 planu) — cisza bylaby tu bledem
//   { wlaczone:true, brakPomiaru:true }  — nic jeszcze nie zapisano (pierwszy start); cisza
//   { wlaczone:true, ... }               — ostatni zapisany pomiar, z polem zmierzono
function artefaktyRobocze(cwd, opcje) {
  try {
    const o = opcje || {};
    if (!cwd) return null;
    const markerFile = relaiMarkerFile(cwd, o.markeryGoscia);
    if (!markerFile) return null;

    const plikUstawien = pierwszyIstniejacy(path.join(cwd, 'docs'), ['USTAWIENIA.md', 'SETTINGS.md']);
    if (!plikUstawien) return null;

    const komorka = komorkaDecyzji(czytaj(plikUstawien), NAZWA_ARTEFAKTOW);
    if (komorka === null) return { wlaczone: false, brakWiersza: true };
    if (ARTEFAKTY_WYLACZONE.test(komorka)) return { wlaczone: false };
    if (!ARTEFAKTY_WLACZONE.test(komorka)) {
      return { wlaczone: false, nierozpoznana: komorka.split('·')[0].trim().slice(0, 60) };
    }

    let progMB = PROG_ARTEFAKTOW_MB;
    for (const czlon of String(komorka).split('·').map((c) => c.trim()).slice(1)) {
      const m = czlon.match(CZLON_MB);
      if (m) progMB = parseInt(m[1], 10);
    }

    // Suma dotyczy KANDYDATOW, nie wszystkich pozycji: katalog etapu w toku albo pozycja
    // z markerem "zachowaj" nie ma prawa podniesc raportu, bo nikt jej nie skasuje.
    // Najpierw odczyt, potem nowy pomiar: ten start pokazuje poprzedni wynik, nastepny — ten.
    const miara = rdzenArtefaktow().ostatniPomiar(cwd);
    (o.uruchomPomiar || uruchomPomiarArtefaktow)(cwd);
    if (!miara) return { wlaczone: true, progMB, brakPomiaru: true };

    return { ...miara, wlaczone: true, progMB, sumaMB: miara.suma / MB };
  } catch (_) {
    return null;
  }
}

// Raport dla kontekstu startu — ASCII (L-0016) i DOKLADNIE JEDNA linia albo zero.
// Start sesji konczy sie na zdaniu: hook niczego nie kasuje i zapisuje tylko wynik pomiaru, a
// sprzataniem zajmuje sie komenda albo krok 2a rytualu zamkniecia (ryzyko 8, L-0036).
// Cisza jest zachowaniem domyslnym: ponizej progu, przy wierszu wylaczonym i w projekcie
// bez wiersza nie pada ani jeden znak.
function artefaktyRoboczeReport(miara, opcje) {
  if (!miara) return [];
  const o = opcje || {};

  if (miara.nierozpoznana) {
    return ['[RelAI artefakty robocze] Wartosc przelacznika w wierszu "Artefakty robocze" (' +
      ascii(miara.nierozpoznana) + ') jest nierozpoznana, wiec raport o artefaktach roboczych ' +
      'jest wylaczony. Dozwolone wartosci: wlaczone / wylaczone (on / off).'];
  }
  if (!miara.wlaczone) return [];
  if (!(miara.sumaMB > miara.progMB)) return [];

  const waga = (b) => (b / MB).toFixed(1) + ' MB';
  // Najwyzej trzy pozycje z nazwy, zeby jedna linia nie urosla w akapit; reszta idzie jako
  // jawna liczba, nie jako cisza — obciete bez sladu wygladaloby na komplet (jak w budzecie).
  const lista = miara.najciezsze
    .map((p) => ascii(p.wzgledna) + ' ' + waga(p.bajty) + ' (' + ascii(p.pochodzenie) + ')')
    .join('; ');
  const reszta = miara.pozycji - miara.najciezsze.length;

  return ['[RelAI artefakty robocze] Katalogi robocze i pliki tymczasowe tego projektu waza ' +
    waga(miara.suma) + ' w ' + miara.pozycji + ' poz. przy progu ' + miara.progMB + ' MB. ' +
    'Najciezsze: ' + lista + (reszta > 0 ? '; pozostale: ' + reszta + ' poz' : '') + '.' +
    ' Pomiar z ' + todayLocal(new Date(miara.zmierzono)) + '.' +
    (miara.niepelne ? ' Pomiar niepelny: pozycja przekroczyla limit wpisow.' : '') +
    // Sesja nieinteraktywna dostaje ten sam raport bez propozycji: kasowanie bez czlowieka
    // przy klawiaturze jest zakazane, wiec proponowanie komendy nie ma do kogo mowic.
    (o.interaktywna === false ? '' :
      ' Zaproponuj uzytkownikowi komende /relai-clean - pokaze raport w grupach i skasuje ' +
      'wylacznie po potwierdzeniu grupy.')];
}

module.exports = {
  METADANE_NARZEDZI,
  jestMetadanymiNarzedzi,
  isGuest,
  relaiMarkerFile,
  rodzajGita,
  maLinieWorktree,
  dopiszLinieWorktree,
  usunLinieWorktree,
  projektDlaPliku, // rozpoznanie od sciezki pliku (guardraile, 1.8.1)
  rozpoznajOdSciezki, // eksportowane, zeby dalo sie pokazac trzeci stan (tryb goscia) testem
  todayLocal,
  projectVersion,
  provisionTemplates,
  czytaj, // jeden odczyt pliku dla skrotu startu i rdzenia (audyt C3)
  pamiecOdczytow, // wlacza pamiec odczytow na czas procesu hooka startu (audyt C3)
  POLECENIE_SKROTU,
  provisionPrompt, // baza regul optymalizatora — kopia nadpisywana, jak specyfikacje (2.2.0)
  provisionHumanize, // baza regul humanizacji — ta sama droga (HUMANIZACJA E1)
  provisionModelList, // lista modeli narzedzia — kopia trwala, nie nadpisywana (1.9.0)
  nazwaListyZPluginu, // nazwa pliku z nowsza lista pluginu, kladzionego obok kopii (od 3.11.1)
  dataListyModeli, // eksportowana, zeby dalo sie sprawdzic testem kotwice i format daty
  effortModelu, // punkt startowy effort z listy; brak pola albo zle brzmienie = medium (E10)
  POZIOMY_EFFORT,
  wiekListyModeli, // prog swiezosci listy — wylacznik, prog w dniach, cisza ponizej (1.9.0)
  wiekListyModeliReport,
  wiekPlikuListy, // wiek jednego pliku listy z data sprawdzenia; takze dla kontroli wydania (E10)
  PROG_LISTY_MODELI_DNI,
  wiekNakladek, // eksportowane, zeby dalo sie sprawdzic testem nakladke stara i swieza (K3)
  uzupelnijRodzine, // eksportowane, zeby dalo sie sprawdzic testem uzupelnienie pola family
  globalSettingsText,
  propozycjaPozaProjektem, // wiersz globalny "nie pytaj mnie o RelAI poza projektami" (2.3.0)
  propozycjaPozaProjektemReport,
  promptGap,
  stateDrift,
  rytualEtapu, // siatka rytualu "Na koniec" (E7, A06) — trzy sprawdzenia i jeden raport
  artefaktyBezWersji,
  wersjeRejestru, // eksportowane dla instrumentu przegladajacego historie commitow
  kopiaAgents,
  siatkaRytualu,
  siatkaRytualuReport,
  unknownAuthor,
  ostatniWpis, // eksportowana, zeby dalo sie ja sprawdzic testem na obu kierunkach dziennika
  wytnijSekcje, // skrot startu (KONTEKST_STARTU E2) tnie sekcje ta sama funkcja co budzet
  liniaAktywnegoPlanu, // skrot startu bierze plan z tego samego parsera co siatka D-34 (E1)
  startCost,
  startCostReport,
  przelacznikRotacji, // eksportowany, zeby dalo sie pokazac niezaleznosc obu wylacznikow (Aneks A)
  progiRotacjiZKomorki, // eksportowane, zeby dalo sie sprawdzic testem czlony wiersza rotacji
  dokumentyPonadProgiem, // eksportowane, zeby dalo sie zmierzyc drugi wyzwalacz osobno (E4)
  przegladSprawCzlowieka, // eksportowane, zeby dalo sie sprawdzic testem wylacznik i wartosc N
  pozycjeCzeka,
  sprawyPrzeterminowane,
  sprawyPrzeterminowaneReport,
  artefaktyRobocze,
  artefaktyRoboczeReport,
};
