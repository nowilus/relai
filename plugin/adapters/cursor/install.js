#!/usr/bin/env node
'use strict';
// RelAI / adapter Cursor: instalator.
//
//   node plugin/adapters/cursor/install.js <katalog-projektu>
//   node plugin/adapters/cursor/install.js <katalog-projektu> --bez-skanu
//   node plugin/adapters/cursor/install.js <katalog-projektu> --uninstall
//
// Co robi instalacja (kolejnosc jest tresciwa, nie kosmetyczna):
//   1) reguly zawsze-w-kontekscie  -> <projekt>/.cursor/rules/relai-*.mdc
//   2) komendy /relai-*            -> <projekt>/.cursor/commands/*.md   (z adaptera Claude Code)
//   3) skille dolaczone            -> <projekt>/.cursor/skills/<nazwa>/ (wszystkie pliki z podkatalogami;
//                                     lista w core/process/bundled-skills.js)
//   4) specyfikacje dokumentow     -> <projekt>/.claude/relai/templates/  (R8; ta sama sciezka
//                                     co w Claude Code, bo komendy i skille mowia o jednej)
//   5) hooki                       -> wpisy w <projekt>/.cursor/hooks.json wskazujace pliki
//                                     TEGO repozytorium (adapter nie jest kopiowany)
//
// Komendy i skille sa KOPIOWANE z adaptera Claude Code, a nie pisane drugi raz: jedno zrodlo
// w repozytorium, kopia w projekcie. Rdzen (core/) nie jest kopiowany nigdy — hooki wolaja go
// z miejsca instalacji adaptera.
//
// Instalacja zapisuje manifest <projekt>/.cursor/relai-install.json: co zostalo polozone i z
// jakiej wersji. Deinstalacja usuwa dokladnie to i nic wiecej — plikow projektu nie rusza.
//
// Kod wyjscia: 0 = zrobione, 1 = nic nie zrobiono (blad), 2 = zle uzycie.
// Komunikaty bez polskich znakow diakrytycznych (L-0016).

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ADAPTER = __dirname;
const REPO_ROOT = path.resolve(ADAPTER, '..', '..');
const MANIFEST_NAME = 'relai-install.json';
const GUIDANCE_DIR = path.join('.cursor', 'relai-guidance');

function hash(text) { return crypto.createHash('sha256').update(text).digest('hex'); }

function router(originals) {
  const links = originals.map((name) => '- Preserve and follow `.cursor/relai-guidance/original-' + name.toLowerCase() + '`.').join('\n');
  return '# RelAI project router\n\nFollow the RelAI process before editing: read the project state and active plan first.\n' +
    'Do not perform non-trivial work outside the active stage without asking whether to create a branch, an addendum, or a deferred item.\n' +
    (links ? '\n## Preserved project guidance\n' + links + '\n' : '');
}

function claudePointer() { return '@AGENTS.md\n\n# Claude Code compatibility\n\nShared project instructions are imported from AGENTS.md above.\n'; }

function guidanceInstall(projekt) {
  const dir = path.join(projekt, GUIDANCE_DIR);
  const statePath = path.join(dir, 'state.json');
  if (fs.existsSync(statePath)) return;
  const originals = [];
  for (const name of ['AGENTS.md', 'CLAUDE.md']) {
    const file = path.join(projekt, name);
    if (!fs.existsSync(file)) continue;
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(file, path.join(dir, 'original-' + name.toLowerCase()));
    originals.push(name);
  }
  const agents = router(originals);
  const claude = claudePointer();
  fs.writeFileSync(path.join(projekt, 'AGENTS.md'), agents, 'utf8');
  fs.writeFileSync(path.join(projekt, 'CLAUDE.md'), claude, 'utf8');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(statePath, JSON.stringify({ originals, managed: { 'AGENTS.md': hash(agents), 'CLAUDE.md': hash(claude) } }, null, 2) + '\n', 'utf8');
}

function guidanceUninstall(projekt) {
  const dir = path.join(projekt, GUIDANCE_DIR);
  let state;
  try { state = JSON.parse(fs.readFileSync(path.join(dir, 'state.json'), 'utf8')); } catch (_) { return true; }
  for (const [name, expected] of Object.entries(state.managed || {})) {
    try { if (hash(fs.readFileSync(path.join(projekt, name), 'utf8')) !== expected) return false; } catch (_) { return false; }
  }
  for (const name of ['AGENTS.md', 'CLAUDE.md']) {
    const backup = path.join(dir, 'original-' + name.toLowerCase());
    const destination = path.join(projekt, name);
    if (fs.existsSync(backup)) fs.renameSync(backup, destination);
    else fs.unlinkSync(destination);
  }
  try { fs.unlinkSync(path.join(dir, 'state.json')); fs.rmdirSync(dir); } catch (_) { /* user content wins */ }
  return true;
}

function wersja() {
  try {
    return String(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'core', 'MANIFEST.json'), 'utf8')).version || '');
  } catch (_) {
    return '';
  }
}

function uzycie(msg) {
  process.stderr.write('RelAI install (Cursor): ' + msg + '\n');
  process.stderr.write('Uzycie: node plugin/adapters/cursor/install.js <katalog-projektu> [--bez-skanu] [--uninstall]\n');
  process.stderr.write('  --bez-skanu  swiadomie pomija hook skanu sekretow (projekt bez Node.js)\n');
  process.exit(2);
}

function kopiuj(src, dest, zapisane) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  zapisane.push(dest);
}

function pliki(dir, filtr) {
  try {
    return fs.readdirSync(dir).filter((f) => filtr.test(f)).map((f) => path.join(dir, f));
  } catch (_) {
    return [];
  }
}

// Agent Claude Code -> subagent Cursora (.cursor/agents/*.md). Zmienia sie wylacznie frontmatter:
// `tools:` z listy po przecinku na tablice JSON, ograniczona do nazw, ktore Cursor rozpoznaje
// (Read, Grep, Glob, Bash); rola piszaca (Edit/Write w zrodle) dostaje brak pola `tools`, czyli
// wszystkie narzedzia Cursora. `model:` i `effort:` to aliasy i poziomy Claude Code, wiec odpadaja
// (Cursor dobiera model po swojemu). Tresc pod frontmatterem przechodzi bajt w bajt.
const NARZEDZIA_CURSORA = ['Read', 'Grep', 'Glob', 'Bash'];

function agentCursora(tekst) {
  const m = String(tekst).replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return tekst;
  const linie = [];
  let pisze = false;
  let toolsLinia = '';
  for (const l of m[1].split('\n')) {
    if (/^(model|effort):/.test(l)) continue;
    const t = l.match(/^tools:\s*(.*)$/);
    if (!t) { linie.push(l); continue; }
    const nazwy = t[1].split(',').map((s) => s.trim()).filter(Boolean);
    pisze = nazwy.some((n) => /^(Edit|Write|MultiEdit|NotebookEdit)$/.test(n));
    const dozwolone = nazwy.filter((n) => NARZEDZIA_CURSORA.includes(n));
    toolsLinia = 'tools: ' + JSON.stringify(dozwolone);
  }
  if (toolsLinia && !pisze) linie.push(toolsLinia);
  return '---\n' + linie.join('\n') + '\n---\n' + m[2];
}

// --- hooks.json -------------------------------------------------------------
// Wpisy RelAI sa oznaczone description zaczynajacym sie od "RelAI:", zeby deinstalacja
// wiedziala, co jest nasze, i zeby cudzy hook przezyl obie operacje.
// Skan sekretow jest wolany przez OPAKOWANIE powloki, nie wprost przez "node". Powod jest
// zmierzony: hook, ktorego nie da sie uruchomic (brak Node.js w PATH), Cursor ignoruje po cichu
// i zapis przechodzi. Opakowanie uruchamia sie zawsze i przy braku interpretera konczy kodem 2,
// czyli blokada z komunikatem. Kontekst startu sesji zostaje przy zwyklym "node" swiadomie:
// jego brak nie jest kwestia bezpieczenstwa, a blokowanie startu sesji byloby gorsze od ciszy.
function wpisyRelAI(bezSkanu) {
  const opakowanie = process.platform === 'win32' ? 'secret-scanner.cmd' : 'secret-scanner.sh';
  const scan = path.join(ADAPTER, 'hooks', opakowanie).split(path.sep).join('/');
  const ctx = path.join(ADAPTER, 'hooks', 'session-context.js').split(path.sep).join('/');
  const wpisy = {
    sessionStart: [{
      command: 'node "' + ctx + '"',
      event: 'sessionStart',
      description: 'RelAI: kontekst startu sesji, specyfikacje, sygnaly (D-34, D-27, rozjazd stanu)',
    }],
  };
  if (!bezSkanu) {
    wpisy.preToolUse = [{
      command: '"' + scan + '"',
      event: 'preToolUse',
      description: 'RelAI: skan sekretow, blokuje zapis do pliku sledzonego (D-41, D-42)',
    }];
  }
  return wpisy;
}

function czyNasz(wpis) {
  return !!wpis && typeof wpis.description === 'string' && /^RelAI:/.test(wpis.description);
}

function zapiszHooks(projekt, tryb, zapisane, bezSkanu) {
  const p = path.join(projekt, '.cursor', 'hooks.json');
  let cfg = { version: 1, hooks: {} };
  let istnial = false;
  if (fs.existsSync(p)) {
    istnial = true;
    try {
      cfg = JSON.parse(fs.readFileSync(p, 'utf8'));
    } catch (e) {
      process.stderr.write('RelAI install: ' + p + ' jest nieczytelny (' + e.message +
        ') — hookow nie ruszam, zeby nie skasowac cudzej konfiguracji.\n');
      return { zmienione: false, istnial: true };
    }
  }
  if (!cfg.hooks || typeof cfg.hooks !== 'object') cfg.hooks = {};
  if (!cfg.version) cfg.version = 1;

  // Nasze wpisy zawsze najpierw usuwamy — instalacja jest idempotentna.
  for (const zdarzenie of Object.keys(cfg.hooks)) {
    if (!Array.isArray(cfg.hooks[zdarzenie])) continue;
    cfg.hooks[zdarzenie] = cfg.hooks[zdarzenie].filter((w) => !czyNasz(w));
    if (!cfg.hooks[zdarzenie].length) delete cfg.hooks[zdarzenie];
  }

  if (tryb === 'install') {
    const nasze = wpisyRelAI(bezSkanu);
    for (const [zdarzenie, wpisy] of Object.entries(nasze)) {
      cfg.hooks[zdarzenie] = (cfg.hooks[zdarzenie] || []).concat(wpisy);
    }
  }

  const pustka = Object.keys(cfg.hooks).length === 0;
  if (tryb === 'uninstall' && pustka && !istnialCudzy(cfg)) {
    try { fs.unlinkSync(p); } catch (_) { /* cisza */ }
    return { zmienione: true, istnial };
  }

  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
  if (tryb === 'install' && !istnial) zapisane.push(p);
  return { zmienione: true, istnial };
}

function istnialCudzy(cfg) {
  for (const wpisy of Object.values(cfg.hooks || {})) {
    if (Array.isArray(wpisy) && wpisy.some((w) => !czyNasz(w))) return true;
  }
  return false;
}

// --- instalacja -------------------------------------------------------------
function install(projekt, bezSkanu) {
  const zapisane = [];

  guidanceInstall(projekt);

  for (const src of pliki(path.join(ADAPTER, 'rules'), /\.mdc$/i)) {
    kopiuj(src, path.join(projekt, '.cursor', 'rules', path.basename(src)), zapisane);
  }

  const komendy = pliki(path.join(REPO_ROOT, 'adapters', 'claude-code', 'commands'), /\.md$/i);
  for (const src of komendy) {
    kopiuj(src, path.join(projekt, '.cursor', 'commands', path.basename(src)), zapisane);
  }

  // 2.1.0: subagenci zalogi (/relai-crew) — zrodlem sa agenci adaptera Claude Code, a roznica
  // formatu (frontmatter Cursora) powstaje tutaj, zeby tresc roli byla w repozytorium jeden raz.
  const agenci = pliki(path.join(REPO_ROOT, 'adapters', 'claude-code', 'agents'), /^relai-.*\.md$/i);
  for (const src of agenci) {
    const dest = path.join(projekt, '.cursor', 'agents', path.basename(src));
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, agentCursora(fs.readFileSync(src, 'utf8')), 'utf8');
    zapisane.push(dest);
  }

  // BEZPIECZENSTWO E5 (ryzyko 8): skille z jednej listy (core/process/bundled-skills.js), kazdy
  // ze WSZYSTKIMI plikami i podkatalogami (skrypty, references/, LICENSE) bajt w bajt — dawniej
  // tylko .md plasko, wiec skill bez skryptow byl martwy. Katalog spoza listy nie trafia nigdzie.
  const skillsRoot = path.join(REPO_ROOT, 'adapters', 'claude-code', 'skills');
  const { BUNDLED_SKILL_NAMES, skillFiles } = require(path.join(REPO_ROOT, 'core', 'process', 'bundled-skills.js'));
  const skille = BUNDLED_SKILL_NAMES.filter((nazwa) => fs.existsSync(path.join(skillsRoot, nazwa, 'SKILL.md')));
  for (const nazwa of skille) {
    for (const rel of skillFiles(path.join(skillsRoot, nazwa))) {
      const czesci = rel.split('/');
      kopiuj(path.join(skillsRoot, nazwa, ...czesci), path.join(projekt, '.cursor', 'skills', nazwa, ...czesci), zapisane);
    }
  }

  let templates = 0;
  try {
    const core = require(path.join(REPO_ROOT, 'core', 'process', 'session-signals.js'));
    templates = core.provisionTemplates(projekt, {
      wymus: true,
      coreTemplates: path.join(REPO_ROOT, 'core', 'templates'),
      destRel: '.claude/relai',
    });
  } catch (_) { templates = 0; }

  const hooki = zapiszHooks(projekt, 'install', zapisane, bezSkanu);

  const manifest = {
    adapter: 'cursor',
    version: wersja(),
    installedFrom: REPO_ROOT.split(path.sep).join('/'),
    files: zapisane.map((p) => path.relative(projekt, p).split(path.sep).join('/')),
    hooks: Object.keys(wpisyRelAI(bezSkanu)),
  };
  const manifestPath = path.join(projekt, '.cursor', MANIFEST_NAME);
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  process.stdout.write('RelAI adapter Cursor zainstalowany w ' + projekt + '\n');
  // Od 2.7.0 regula planowania jest dobierana na zadanie (alwaysApply: false) — liczba
  // w komunikacie idzie z frontmattera, nie z liczby plikow.
  const reguly = pliki(path.join(ADAPTER, 'rules'), /\.mdc$/i);
  const zawsze = reguly.filter((p) => /^alwaysApply:\s*true\s*$/m.test(fs.readFileSync(p, 'utf8'))).length;
  process.stdout.write('  + reguly .mdc: ' + reguly.length + ' (zawsze w kontekscie: ' + zawsze +
    ', na zadanie: ' + (reguly.length - zawsze) + ')\n');
  process.stdout.write('  + komendy /relai-*: ' + komendy.length + '\n');
  process.stdout.write('  + skille: ' + skille.length + '\n');
  process.stdout.write('  + subagenci zalogi w .cursor/agents/: ' + agenci.length + '\n');
  // Licznik obejmuje pliki, nie same specyfikacje: 20 plikow SPEC_*.md + szablon planu HTML.
  // Etykieta "specyfikacje: 30" wprowadzala w blad (pilotaz E6, 2026-08-17).
  process.stdout.write('  + pliki specyfikacji i szablonow w .claude/relai/templates/: ' + templates + '\n');
  process.stdout.write('  + hooki w .cursor/hooks.json: ' +
    (hooki.zmienione ? Object.keys(wpisyRelAI(bezSkanu)).join(', ') : 'NIE ZAPISANE') + '\n');
  if (!hooki.zmienione) {
    process.stdout.write('    (guardraile nie dzialaja — popraw .cursor/hooks.json i uruchom instalator ponownie)\n');
  }
  process.stdout.write('Uwaga: hooki wolaja pliki z ' + REPO_ROOT.split(path.sep).join('/') +
    ' — przeniesienie tego katalogu wymaga ponownej instalacji.\n');
  if (bezSkanu) {
    process.stdout.write('UWAGA: skan sekretow zostal SWIADOMIE pominiety (--bez-skanu). Twarda blokada ' +
      'zapisu sekretu w tym projekcie NIE dziala; zostaje regula .cursor/rules/relai-guardrails.mdc ' +
      'i gitowy pre-commit: node plugin/core/guardrails/install-precommit.js <projekt>\n');
  } else {
    process.stdout.write('Uwaga (zmierzone 2026-08-12): hook skanu jest wolany przez opakowanie powloki, ' +
      'zeby brak Node.js nie zniknal po cichu — bez interpretera opakowanie konczy sie kodem 2, czyli ' +
      'KAZDY zapis pliku jest blokowany z komunikatem. Projekt bez Node.js instaluj z --bez-skanu ' +
      '(swiadoma rezygnacja) albo wskaz interpreter zmienna RELAI_NODE.\n');
  }
  return 0;
}

function usunPuste(dir) {
  let wpisy = [];
  try { wpisy = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
  for (const d of wpisy) if (d.isDirectory()) usunPuste(path.join(dir, d.name));
  try { fs.rmdirSync(dir); } catch (_) { /* niepuste — zostaje tresc uzytkownika */ }
}

// Pozycja manifestu -> sciezka bezwzgledna do usuniecia albo null. Manifest lezy w projekcie
// i moze przyjsc cudzym commitem, wiec jest dana niezaufana: usuwamy wylacznie pliki pod
// <projekt>/.cursor/ — bez "..", bez sciezki bezwzglednej i bez wyjscia przez dowiazanie
// (junction na Windows) w katalogu nadrzednym pliku. Instalator zapisuje tylko takie pozycje.
function sciezkaZManifestu(projekt, rel) {
  if (typeof rel !== 'string' || !rel) return null;
  const czesci = rel.split(/[\\/]/);
  if (path.isAbsolute(rel) || /^[A-Za-z]:/.test(rel) || czesci.includes('..')) return null;
  const korzen = fs.realpathSync(projekt);
  const baza = path.join(korzen, '.cursor');
  const p = path.join(korzen, ...czesci);
  const wzgledna = path.relative(baza, p);
  if (!wzgledna || wzgledna.startsWith('..') || path.isAbsolute(wzgledna)) return null;
  let rodzic = null;
  try { rodzic = fs.realpathSync(path.dirname(p)); } catch (_) { return p; } // brak katalogu = brak pliku
  const wzglednyRodzic = path.relative(baza, rodzic);
  return wzglednyRodzic.startsWith('..') || path.isAbsolute(wzglednyRodzic) ? null : p;
}

function uninstall(projekt) {
  const manifestPath = path.join(projekt, '.cursor', MANIFEST_NAME);
  let manifest = null;
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch (_) { manifest = null; }
  if (!manifest) {
    process.stderr.write('RelAI install: nie widze ' + manifestPath + ' — nie wiem, co bylo instalowane, ' +
      'wiec nie usuwam niczego. Skasuj pliki recznie albo zainstaluj adapter ponownie.\n');
    return 1;
  }

  // Cala lista sprawdzona PRZED pierwszym usunieciem: jedna podejrzana pozycja = nic nie ruszamy.
  const wpisy = Array.isArray(manifest.files) ? manifest.files : [];
  const odrzucone = wpisy.filter((rel) => !sciezkaZManifestu(projekt, rel));
  if (odrzucone.length) {
    process.stderr.write('RelAI install: manifest ' + manifestPath + ' wskazuje pliki spoza .cursor/ projektu:\n' +
      odrzucone.map((rel) => '  - ' + String(rel)).join('\n') + '\n' +
      'Nie usunieto niczego. Sprawdz, skad pochodzi manifest, popraw go albo skasuj pliki recznie.\n');
    return 1;
  }

  if (!guidanceUninstall(projekt)) {
    process.stderr.write('RelAI install: AGENTS.md albo CLAUDE.md zostal zmieniony po instalacji; zachowuje oba pliki i przerywa deinstalacje.\n');
    return 1;
  }

  let usuniete = 0;
  for (const rel of wpisy) {
    try { fs.unlinkSync(sciezkaZManifestu(projekt, rel)); usuniete++; } catch (_) { /* juz go nie ma */ }
  }
  // Puste katalogi po naszych plikach — tylko gdy puste, od najglebszego (skille maja podkatalogi
  // scripts/ i references/ od E5 planu BEZPIECZENSTWO).
  for (const rel of ['.cursor/skills', '.cursor/commands', '.cursor/rules', '.cursor/agents']) {
    usunPuste(path.join(projekt, ...rel.split('/')));
  }

  zapiszHooks(projekt, 'uninstall', []);
  try { fs.unlinkSync(manifestPath); } catch (_) { /* cisza */ }

  process.stdout.write('RelAI adapter Cursor odinstalowany z ' + projekt + ' (usuniete pliki: ' + usuniete + ').\n');
  process.stdout.write('Dokumenty projektu (docs/, CLAUDE.md) i cache .claude/relai/ zostaly nietkniete.\n');
  return 0;
}

const args = process.argv.slice(2);
const cel = args.find((a) => !a.startsWith('--'));
if (!cel) uzycie('podaj katalog projektu');
const projekt = path.resolve(cel);
if (!fs.existsSync(projekt) || !fs.statSync(projekt).isDirectory()) uzycie('to nie jest katalog: ' + projekt);

process.exit(args.includes('--uninstall') ? uninstall(projekt) : install(projekt, args.includes('--bez-skanu')));
