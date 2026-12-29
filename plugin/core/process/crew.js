#!/usr/bin/env node
'use strict';
// RelAI core / proces: crew — rozpoznanie srodowisk, plan fal bez konfliktow, delegacja
// zadania do innego narzedzia (Claude Code, Codex, Cursor) i przeglad krzyzowy.
//
// Ten plik nalezy do RDZENIA: nie zna protokolu hookow zadnego narzedzia i nie zna pojecia
// "AskUserQuestion". Zna FAKTY o srodowisku (ktore CLI jest, ktore jest zalogowane), umie
// policzyc kolejnosc zadan tak, zeby dwa zadania nie pisaly naraz do tego samego pliku, i umie
// uruchomic JEDNO zadanie w JEDNYM narzedziu. Decyzja "kto co robi" NIGDY nie nalezy do niego —
// podejmuje ja czlowiek w wywiadzie komendy /relai-crew, a orkiestrator (model, ktory
// komende wywolal) tylko ja wykonuje.
//
// Uzywany w dwoch miejscach:
//   1) komenda /relai-crew (ta sama tresc we wszystkich trzech adapterach),
//   2) wywolanie z reki: node .claude/relai/tools/crew.js detect
//
// Kopia tego pliku laduje w projekcie uzytkownika jako .claude/relai/tools/crew.js
// (prowizjonowanie w session-signals.js, ta sama droga co clean-work.js — L-0012). Kopia musi
// dzialac SAMA: zero require na inne pliki rdzenia i zero zaleznosci npm. W projekcie
// z "type": "module" dziala dzieki package.json { "type": "commonjs" } obok kopii (P-007, 2.7.1).
//
// Twarde granice (D-41, D-42):
//   - nigdy nie dodaje flag omijajacych uprawnienia (--dangerously-*, --yolo, bypassPermissions, -f/--force);
//   - zadanie bez --write dostaje tryb tylko-do-odczytu narzedzia;
//   - nie czyta i nie wypisuje wartosci sekretow; sprawdza wylacznie CZY narzedzie jest zalogowane;
//   - nie pisze do docs/ — wpis w dzienniku i STATE naleza do komendy (D-44).
//
// Komunikaty CLI celowo bez polskich znakow diakrytycznych (L-0016): konsola Windows.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const KATALOG_WORK = ['.claude', 'relai', 'work', 'CREW'];
const DOMYSLNY_TIMEOUT_S = 1800;
const LIMIT_WYJSCIA = 4 * 1024 * 1024;

// Zamknieta lista narzedzi. Klucz = nazwa uzywana w listach modeli (MODELE-<narzedzie>.md).
const NARZEDZIA = {
  'claude-code': { cli: 'claude', etykieta: 'Claude Code', env: ['CLAUDECODE', 'CLAUDE_CODE_ENTRYPOINT'] },
  codex: { cli: 'codex', etykieta: 'Codex', env: ['CODEX_SANDBOX', 'CODEX_THREAD_ID', 'CODEX_HOME'] },
  cursor: { cli: 'agent', etykieta: 'Cursor', env: ['CURSOR_AGENT', 'CURSOR_TRACE_ID'] },
};

// Akapit dla rol AUTONOMICZNYCH (coder, tester): czlonek zalogi biegnie bez czlowieka, wiec tura
// zakonczona samym tekstem konczy zadanie. Zrodlo: [A-O55] "Unattended agentic runs" (odczyt
// 2026-09-24) — lista zadan, nazwane rodzaje niechcianych zatrzyman, nazwane zatrzymania chciane;
// dostawca zaleca go WYLACZNIE dla agentow bez czlowieka w petli, stad nie ma go recenzent
// ani zaden prompt rdzenia (E7 PROWADZENIE_END_TO_END, O06 + O07). Dwa ostatnie zdania
// (TESTY_I_SPOJNOSC E7, S5): zwykla przeszkoda jest do przepracowania, celowa blokada — do
// zgloszenia; bez rozroznienia model albo staje na pierwszym bledzie, albo obchodzi blokade.
const AUTONOMIA = [
  'Keep the parts of the task as a checklist in your report: "- [x]" done, "- [ ]" open. An open item',
  'carries the reason it is blocked, written as "(blocked: ...)".',
  'You run unattended: nobody answers until your turn ends, and a turn that ends with text ends the task.',
  'Do not end it with a summary that announces the next step instead of taking it, with an offer to go on,',
  'with a list of decisions that block nothing, or because a milestone feels like a good place to report.',
  'Stop only when every item is done and proven, or when an item cannot move without a human - then name',
  'the blocker. Actions that are risky or destructive still need confirmation, not a guess.',
  'An ordinary obstacle - a command that fails, an empty result, a busy file - is yours to work through:',
  'retry, fix the request or use another tool.',
  'A deliberate block - a file marked as not to be touched, a permission denial, a process gate - is',
  'reported as the blocker; never work around it.',
];

// Role subagentow — zamknieta lista i JEDNO ZRODLO tekstu ról (TESTY_I_SPOJNOSC E7, S12).
// Pliki agentow Claude Code (adapters/claude-code/agents/relai-*.md) niosa te same linie;
// instalator Cursora kopiuje je do .cursor/agents/ ze zmienionym frontmatterem. Tresc dotyczaca
// tylko Claude Code stoi w pliku agenta w sekcji ZNACZNIK_CLAUDE_CODE. Zgodnosc pilnuje
// porownajAgenta() — krok 15 core/tools/validate-adapters.js.
const ROLE = {
  coder: {
    etykieta: 'coder',
    zapis: true,
    preambula: [
      'You are a RelAI crew member in the role of CODER.',
      'Implement exactly the task below and nothing else. Touch only the files listed in the task;',
      'if the task cannot be done without touching another file, stop and report it instead of doing it.',
      'Keep code and identifiers in English. Never write a secret into a tracked file.',
      'Do not edit docs/STATE.md, docs/DZIENNIK.md or any file under docs/ — the orchestrator owns them.',
      'Working rules:',
      '- Read the files in scope before changing them; change the minimum that satisfies the task.',
      '- Do not refactor, rename or "improve" code outside the task, even when it looks tempting.',
      '- Run the verification the task names (test command, build, lint). If none is named, run the',
      '  narrowest check that proves the change works and say which one.',
      '- If the task is ambiguous, pick the reading a careful colleague would pick, state the assumption',
      '  in the report, and continue — do not stop to ask.',
    ].concat(AUTONOMIA, [
      'Finish with a section "## Report" listing: the checklist, files changed, how you verified the change',
      '(exact commands and results), and anything you deliberately left out.',
    ]),
  },
  tester: {
    etykieta: 'tester',
    zapis: true,
    preambula: [
      'You are a RelAI crew member in the role of TESTER.',
      'Write or extend tests for the task below; run them and report the exact command and result.',
      'Touch only test files and the files listed in the task. Never weaken an existing assertion',
      'to make a test pass — report the failure instead.',
      'Do not edit anything under docs/ — the orchestrator owns documentation.',
      'Working rules:',
      '- Run the test commands the task names: the orchestrator took them from `test-scope.js plan`.',
      '  Do not replace them with the full suite. If the task names none, run only the test files you',
      '  touched and say which command you used.',
      '- After each run, when the project has docs/TESTY.md, record it with the sections and kind from',
      '  the task: `node .claude/relai/tools/test-scope.js record --rodzaj <kind> --sekcje <A,B>',
      '  --komenda "<command>" --kod <exit code>`. Record only a run that really happened.',
      '- A test that fails because it describes behaviour the task deliberately changes is an outdated test:',
      '  report its name, the old assumption and the new one; do not weaken, skip or delete it.',
      '- Use the project\'s existing test runner and conventions; do not add a framework.',
      '- Test behaviour, not implementation details: the assertion should fail if the feature breaks.',
      '- A failing test that reveals a real defect is a valid result — say so plainly, do not paper over it.',
      '- Keep each test independent of the others and of the order they run in.',
    ].concat(AUTONOMIA, [
      'Finish with a section "## Report": the checklist, tests added, command run, pass/fail counts, gaps left.',
    ]),
  },
  reviewer: {
    etykieta: 'reviewer',
    zapis: false,
    preambula: [
      'You are a RelAI crew member in the role of REVIEWER. You are read-only: do not edit files.',
      'Review the change described below (use git diff for uncommitted work). Report every finding,',
      'including the ones you are unsure of, each as: file:line, severity (CRITICAL/HIGH/MEDIUM/LOW),',
      'confidence (high/medium/low), problem, fix. Do not filter findings yourself — the orchestrator',
      'decides which ones to act on, and a finding left out cannot be weighed at all.',
      'Check explicitly: secrets in tracked files, behaviour changes outside the task scope,',
      'missing or weakened tests, and anything that contradicts docs/DECYZJE.md.',
      'Working rules:',
      '- Read the surrounding code, not just the diff; a change can be wrong only in context.',
      '- Do not report style preferences unless they break a rule written in the project\'s documents.',
      '- Verify claims from the coder\'s report (a test "passed" is a claim until you see the command).',
      '- Shell commands are for read-only inspection only (git diff, git log, running the existing tests).',
      'Finish with a section "## Verdict": APPROVE, WARN or BLOCK, with one sentence of reason.',
    ],
  },
};

// Flagi, ktorych to narzedzie NIGDY nie sklada (D-41). Test regresyjny pilnuje tej listy.
const FLAGI_ZAKAZANE = [
  '--dangerously-skip-permissions', '--dangerously-bypass-approvals-and-sandbox',
  '--dangerously-bypass-hook-trust', '--allow-dangerously-skip-permissions', '--yolo',
  // Cursor CLI: -f/--force to ta sama flaga co --yolo ("Alias for --force", agent --help).
  '-f', '--force',
  'bypassPermissions', 'danger-full-access',
];

// Claude Code w trybie zapisu: Bash wylacznie z tych wzorcow (odczyt gita i uruchomienie testow),
// nigdy goly "Bash" ani goly "npx" — czlonek zalogi biegnie bez czlowieka, wiec nikt nie zatwierdzi
// polecenia. ZAMKNIETA LISTA (ryzyko 3 planu TESTY_I_SPOJNOSC): piec ostatnich wzorcow to komendy
// zakresowe i samo narzedzie zakresu — decyzja Lukasza w kroku ⚑ E7 (2026-12-20); nowy prefiks to
// decyzja czlowieka. sprawdzFlagi() odrzuca kazdy wzorzec Bash spoza listy.
// To NIE jest piaskownica: czlonek moze edytowac pliki, a kazdy runner z listy (takze stary
// npm test) uruchamia kod projektu. Lista chroni przed poleceniem przypadkowym, nie przed
// agentem przejetym przez wstrzykniecie (przeglad bezpieczenstwa E7, MEDIUM, ryzyko ZT3).
const BASH_ZAPISU = [
  'Bash(git status:*)', 'Bash(git diff:*)', 'Bash(git log:*)',
  'Bash(node --test:*)', 'Bash(npm test:*)', 'Bash(npm run test:*)', 'Bash(pytest:*)',
  'Bash(node .claude/relai/tools/test-scope.js:*)',
  'Bash(npx vitest:*)', 'Bash(npx jest:*)', 'Bash(npx playwright test:*)', 'Bash(go test:*)',
];

// Wartosci, ktore trafiaja do wiersza polecen (na Windows przez cmd.exe): biala lista znakow.
// Pierwszy znak nie jest myslnikiem, wiec wartosc nie udaje kolejnej flagi.
const MODEL_RE = /^[A-Za-z0-9][A-Za-z0-9._:\/\[\]=,-]{0,119}$/;
const BASE_RE = /^[A-Za-z0-9][A-Za-z0-9._\/-]{0,199}$/;

function sprawdzWartosc(nazwa, wartosc, re) {
  if (wartosc === undefined || wartosc === null || wartosc === '') return wartosc;
  if (!re.test(String(wartosc))) throw new Error('niedozwolona wartosc ' + nazwa + ': ' + JSON.stringify(String(wartosc)));
  return String(wartosc);
}

// --- pomocnicze --------------------------------------------------------------

function teraz() {
  return new Date().toISOString();
}

function katalogWork(cwd) {
  return path.join(cwd, ...KATALOG_WORK);
}

function czytajJson(plik, domyslne) {
  try { return JSON.parse(fs.readFileSync(plik, 'utf8')); } catch (_) { return domyslne; }
}

function zapiszJson(plik, dane) {
  fs.mkdirSync(path.dirname(plik), { recursive: true });
  fs.writeFileSync(plik, JSON.stringify(dane, null, 2) + '\n', 'utf8');
}

function bezpiecznyId(tekst) {
  return String(tekst || '').replace(/[^A-Za-z0-9_.-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64) || 'zadanie';
}

function nowyRunId() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '_' +
    p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
}

// Zmienne, po ktorych narzedzia rozpoznaja gospodarza (NARZEDZIA[*].env), poza zmiennymi
// narzedzia docelowego. Proces innego narzedzia ich nie dziedziczy: hook skanu sekretow
// Codeksa milknie, gdy widzi CLAUDECODE (P-013), wiec odziedziczona zmienna wylaczala guardrail.
function zmienneInnychGospodarzy(narzedzie) {
  return Object.entries(NARZEDZIA).filter(([id]) => id !== narzedzie).flatMap(([, n]) => n.env);
}

// cmd.exe rozwija %ZMIENNA% takze w cudzyslowie i konczy polecenie na nowej linii, wiec takiego
// argumentu nie da sie przekazac bezpiecznie. Tekst dowolny (prompt) idzie stdin-em.
const ZNAK_NIEDOZWOLONY_CMD = /[%\r\n\0]/;

// Domyslny wykonawca procesow. Testy podkladaja wlasny (L-0032: instrument mierzysz osobno).
// Na Windows pliki .cmd nie uruchamiaja sie przez spawnSync bez powloki (EINVAL od Node 18.20),
// wiec komenda idzie przez cmd.exe z jawnym cytowaniem kazdego argumentu. Argumenty to wylacznie
// flagi, sciezki i wartosci z bialej listy; tekst dowolny idzie stdin-em.
function wykonaj(cmd, args, opcje) {
  const o = opcje || {};
  const env = Object.assign({}, process.env, o.env || {});
  const usun = new Set((o.bezZmiennych || []).map((k) => k.toUpperCase()));
  for (const k of Object.keys(env)) if (usun.has(k.toUpperCase())) delete env[k];
  const wspolne = {
    cwd: o.cwd,
    input: o.stdin,
    encoding: 'utf8',
    timeout: (o.timeoutS || DOMYSLNY_TIMEOUT_S) * 1000,
    maxBuffer: LIMIT_WYJSCIA,
    windowsHide: true,
    env,
  };
  let wynik;
  if (process.platform === 'win32') {
    const zly = [cmd].concat(args).find((a) => ZNAK_NIEDOZWOLONY_CMD.test(String(a)));
    if (zly !== undefined) {
      return { status: null, stdout: '', stderr: '', error: 'argument z %, CR, LF albo NUL nie przejdzie bezpiecznie przez cmd.exe', timedOut: false };
    }
    const cyt =(a) => '"' + String(a).replace(/"/g, '\\"') + '"';
    const linia = [cyt(cmd)].concat(args.map(cyt)).join(' ');
    wynik = spawnSync('cmd.exe', ['/d', '/s', '/c', '"' + linia + '"'], Object.assign({ windowsVerbatimArguments: true }, wspolne));
  } else {
    wynik = spawnSync(cmd, args, wspolne);
  }
  return {
    status: wynik.status,
    stdout: String(wynik.stdout || ''),
    stderr: String(wynik.stderr || ''),
    error: wynik.error ? String(wynik.error.message || wynik.error) : '',
    timedOut: Boolean(wynik.error && wynik.error.code === 'ETIMEDOUT'),
  };
}

// Na Windows nazwa bez rozszerzenia nie wystarcza: claude jest .exe, codex i agent sa .cmd.
// Sciezke daje "where"; wynik jest zapamietywany na czas procesu.
const CACHE_CLI = {};

function sciezkaCli(narzedzie, env) {
  const e = env || process.env;
  const cli = NARZEDZIA[narzedzie].cli;
  if (process.platform !== 'win32') return cli;
  if (CACHE_CLI[cli]) return CACHE_CLI[cli];
  let znaleziona = '';
  try {
    const w = spawnSync('where.exe', [cli], { encoding: 'utf8', windowsHide: true, timeout: 10000 });
    znaleziona = String(w.stdout || '').split(/\r?\n/).map((l) => l.trim()).find((l) => /\.(exe|cmd|bat)$/i.test(l)) || '';
  } catch (_) { znaleziona = ''; }
  if (!znaleziona && narzedzie === 'cursor' && e.LOCALAPPDATA) {
    const lokalny = path.join(e.LOCALAPPDATA, 'cursor-agent', 'agent.cmd');
    if (fs.existsSync(lokalny)) znaleziona = lokalny;
  }
  CACHE_CLI[cli] = znaleziona || cli + '.cmd';
  return CACHE_CLI[cli];
}

// --- detect ------------------------------------------------------------------
// Fakty o srodowisku: ktore CLI jest w zasiegu, ktore jest zalogowane, ktore narzedzie jest
// gospodarzem sesji (po zmiennych srodowiska). Tryb wynika z faktow: "basic", gdy poza
// gospodarzem nie ma zadnego zalogowanego narzedzia; "full", gdy jest choc jedno.
// Wartosci sekretow nie sa czytane: sprawdzana jest wylacznie odpowiedz komendy statusu.

function gospodarz(env) {
  const e = env || process.env;
  for (const [id, n] of Object.entries(NARZEDZIA)) {
    if (n.env.some((k) => e[k])) return id;
  }
  return 'unknown';
}

function statusLogowania(narzedzie, exec, env) {
  const cli = sciezkaCli(narzedzie, env);
  const opcje = { timeoutS: 30 };
  if (narzedzie === 'claude-code') {
    const r = exec(cli, ['auth', 'status'], opcje);
    if (r.status !== 0) return { loggedIn: false, detail: 'auth status exit ' + r.status };
    const j = czytajJsonTekst(r.stdout);
    return { loggedIn: Boolean(j && j.loggedIn), detail: j && j.authMethod ? String(j.authMethod) : '' };
  }
  if (narzedzie === 'codex') {
    const r = exec(cli, ['login', 'status'], opcje);
    return { loggedIn: r.status === 0 && /logged in/i.test(r.stdout + r.stderr), detail: (r.stdout + r.stderr).trim().split('\n')[0] || '' };
  }
  const r = exec(cli, ['status'], opcje);
  return { loggedIn: r.status === 0 && /logged in/i.test(r.stdout + r.stderr), detail: (r.stdout + r.stderr).trim().split('\n')[0] || '' };
}

function czytajJsonTekst(tekst) {
  const i = String(tekst).indexOf('{');
  if (i < 0) return null;
  try { return JSON.parse(String(tekst).slice(i)); } catch (_) { return null; }
}

function zdolnoscNatywna(narzedzie, exec, env) {
  const cli = sciezkaCli(narzedzie, env);
  if (narzedzie === 'claude-code') return { subagents: true, source: 'Agent tool + plugin agents/' };
  if (narzedzie === 'codex') {
    const r = exec(cli, ['features', 'list'], { timeoutS: 30 });
    const linia = (r.stdout || '').split('\n').find((l) => /^multi_agent\s/.test(l.trim())) || '';
    const wlaczone = /\btrue\s*$/.test(linia.trim());
    return { subagents: wlaczone, source: 'codex features list: ' + (linia.trim() || 'brak linii multi_agent') };
  }
  return { subagents: true, source: '.cursor/agents/*.md (subagenci projektu)' };
}

function detect(opcje) {
  const o = opcje || {};
  const exec = o.exec || wykonaj;
  const env = o.env || process.env;
  const host = o.host || gospodarz(env);
  const runtimes = {};
  for (const id of Object.keys(NARZEDZIA)) {
    const cli = sciezkaCli(id, env);
    const w = exec(cli, ['--version'], { timeoutS: 30 });
    const dostepne = w.status === 0 && !w.error;
    const wersja = dostepne ? (w.stdout + w.stderr).trim().split('\n')[0] : '';
    const wpis = { label: NARZEDZIA[id].etykieta, cli, available: dostepne, version: wersja, loggedIn: false, detail: '', native: null };
    if (dostepne) {
      const s = statusLogowania(id, exec, env);
      wpis.loggedIn = s.loggedIn;
      wpis.detail = s.detail;
      wpis.native = zdolnoscNatywna(id, exec, env);
    } else {
      wpis.detail = w.error || ('exit ' + w.status);
    }
    runtimes[id] = wpis;
  }
  const zdalne = Object.keys(runtimes).filter((id) => id !== host && runtimes[id].available && runtimes[id].loggedIn);
  return { host, runtimes, remote: zdalne, mode: zdalne.length ? 'full' : 'basic', measuredAt: teraz() };
}

function detectReport(d) {
  const out = [];
  out.push('Gospodarz sesji: ' + (d.host === 'unknown' ? 'nierozpoznany (wez nazwe z listy modeli hooka startu)' : NARZEDZIA[d.host].etykieta));
  for (const [id, r] of Object.entries(d.runtimes)) {
    const stan = !r.available ? 'BRAK CLI' : (r.loggedIn ? 'zalogowane' : 'CLI jest, NIEZALOGOWANE');
    out.push('  ' + r.label + ' (' + id + '): ' + stan + (r.version ? ' — ' + r.version : '') +
      (r.native ? '; subagenci natywni: ' + (r.native.subagents ? 'tak' : 'nie') : ''));
  }
  out.push('Tryb: ' + d.mode + (d.mode === 'full' ? ' (zdalne: ' + d.remote.join(', ') + ')' : ' (poza gospodarzem nie ma zalogowanego narzedzia)'));
  return out;
}

// --- plan --------------------------------------------------------------------
// Wejscie: lista zadan { id, title, files: [], dependsOn: [], role, runtime, model }.
// Wyjscie: fale. Dwa zadania z tym samym plikiem NIGDY nie stoja w jednej fali — pozniejsze
// na liscie dostaje niejawna zaleznosc od wczesniejszego. Zaleznosci jawne (dependsOn) tez.
// Cykl konczy sie bledem, nie zgadywaniem.

function normalizujSciezke(p) {
  return String(p).replace(/\\/g, '/').replace(/^\.\//, '').toLowerCase();
}

function planWaves(zadania) {
  if (!Array.isArray(zadania) || !zadania.length) return { waves: [], conflicts: [], error: 'brak zadan' };
  const ids = new Set();
  for (const z of zadania) {
    if (!z || !z.id) return { waves: [], conflicts: [], error: 'zadanie bez id' };
    if (ids.has(z.id)) return { waves: [], conflicts: [], error: 'powtorzone id: ' + z.id };
    ids.add(z.id);
  }
  const zaleznosci = new Map(zadania.map((z) => [z.id, new Set((z.dependsOn || []).filter((d) => ids.has(d)))]));
  const konflikty = [];
  for (let i = 0; i < zadania.length; i++) {
    const a = new Set((zadania[i].files || []).map(normalizujSciezke));
    for (let j = i + 1; j < zadania.length; j++) {
      const wspolne = (zadania[j].files || []).map(normalizujSciezke).filter((f) => a.has(f));
      if (!wspolne.length) continue;
      konflikty.push({ first: zadania[i].id, second: zadania[j].id, files: wspolne });
      zaleznosci.get(zadania[j].id).add(zadania[i].id);
    }
  }
  const gotowe = new Set();
  const fale = [];
  let pozostale = zadania.map((z) => z.id);
  while (pozostale.length) {
    const fala = pozostale.filter((id) => Array.from(zaleznosci.get(id)).every((d) => gotowe.has(d)));
    if (!fala.length) return { waves: fale, conflicts: konflikty, error: 'cykl zaleznosci: ' + pozostale.join(', ') };
    fale.push(fala);
    fala.forEach((id) => gotowe.add(id));
    pozostale = pozostale.filter((id) => !gotowe.has(id));
  }
  return { waves: fale, conflicts: konflikty, error: '' };
}

function planReport(plan, zadania) {
  const out = [];
  if (plan.error) { out.push('BLAD planu: ' + plan.error); return out; }
  const poId = new Map((zadania || []).map((z) => [z.id, z]));
  plan.waves.forEach((fala, i) => {
    out.push('Fala ' + (i + 1) + (fala.length > 1 ? ' (rownolegle): ' : ' (pojedyncze): ') +
      fala.map((id) => { const z = poId.get(id) || {}; return id + (z.runtime ? '@' + z.runtime : '') + (z.role ? '/' + z.role : ''); }).join(', '));
  });
  for (const k of plan.conflicts) out.push('  konflikt plikow: ' + k.second + ' czeka na ' + k.first + ' (' + k.files.join(', ') + ')');
  if (!plan.conflicts.length) out.push('  konflikty plikow: brak');
  return out;
}

// --- komenda narzedzia -------------------------------------------------------
// Sklada wywolanie bez uruchamiania: testowalne i widoczne dla czlowieka przed startem.
// Tryb zapisu jest JAWNY (write=true); brak flagi = tryb tylko-do-odczytu narzedzia.

// Zmienne procesu czlonka zalogi w trybie zapisu (przeglad bezpieczenstwa E7, MEDIUM): npx bez TTY
// przyjmuje --yes i pobiera brakujaca paczke z rejestru; npm_config_yes=false konczy taki przebieg
// bledem "npx canceled due to missing packages" (zmierzone 2026-12-20). Runner zainstalowany
// w projekcie dziala bez zmian. Wartosc wygrywa ze zmiennymi wolajacego (run scala ja na koncu).
function envZapisu(write) { return write ? { npm_config_yes: 'false' } : {}; }

function buildCommand(narzedzie, o) {
  const opcje = o || {};
  const write = Boolean(opcje.write);
  if (!NARZEDZIA[narzedzie]) throw new Error('nieznane narzedzie: ' + narzedzie);
  const cwd = opcje.cwd || process.cwd();
  const cli = opcje.cli || sciezkaCli(narzedzie, opcje.env);
  sprawdzWartosc('--model', opcje.model, MODEL_RE);
  if (narzedzie === 'claude-code') {
    const args = ['-p', '--output-format', 'text'];
    if (opcje.model) args.push('--model', opcje.model);
    if (write) args.push('--permission-mode', 'acceptEdits', '--allowedTools', 'Read', 'Glob', 'Grep', 'Edit', 'Write', 'MultiEdit', 'NotebookEdit', ...BASH_ZAPISU);
    else args.push('--permission-mode', 'plan');
    return { cmd: cli, args, stdin: opcje.prompt || '', cwd, env: envZapisu(write) };
  }
  if (narzedzie === 'codex') {
    const args = ['exec', '--skip-git-repo-check', '--color', 'never', '-C', cwd];
    if (opcje.model) args.push('-m', opcje.model);
    if (write) args.push('-s', 'workspace-write', '-c', 'approval_policy="never"');
    else args.push('-s', 'read-only', '--ephemeral');
    if (opcje.lastMessageFile) args.push('-o', opcje.lastMessageFile);
    args.push('-');
    return { cmd: cli, args, stdin: opcje.prompt || '', cwd, env: envZapisu(write) };
  }
  if (narzedzie === 'cursor') {
    const args = ['-p', '--output-format', 'text', '--trust', '--workspace', cwd];
    if (opcje.model) args.push('--model', opcje.model);
    // Tryb zapisu bez -f/--force: -p ma dostep do zapisu plikow ("Has access to all tools",
    // agent --help), a -f to alias --yolo, czyli automatyczna zgoda na kazde polecenie powloki.
    if (!write) args.push('--mode', 'ask');
    // Prompt idzie stdin-em, jak w pozostalych narzedziach (zmierzone 2026-09-06: agent -p
    // czyta stdin; ten sam prompt wieloliniowy jako argument bywa czytany fragmentami).
    return { cmd: cli, args, stdin: opcje.prompt || '', cwd, env: envZapisu(write) };
  }
  throw new Error('nieznane narzedzie: ' + narzedzie);
}

function buildReviewCommand(narzedzie, o) {
  const opcje = o || {};
  const cwd = opcje.cwd || process.cwd();
  const cli = opcje.cli || sciezkaCli(narzedzie, opcje.env);
  sprawdzWartosc('--base', opcje.base, BASE_RE);
  sprawdzWartosc('--model', opcje.model, MODEL_RE);
  if (narzedzie === 'codex') {
    const args = ['review', '--color', 'never'];
    if (opcje.base) args.push('--base', opcje.base); else args.push('--uncommitted');
    if (opcje.model) args.push('-c', 'model="' + opcje.model + '"');
    // "-" = instrukcje recenzji ze stdin (codex review --help). Jako argument prompt wieloliniowy
    // byl ucinany przez cmd.exe na pierwszej nowej linii, a cudzyslow w nim otwieral wstrzykniecie.
    args.push('-');
    return { cmd: cli, args, stdin: opcje.prompt || ROLE.reviewer.preambula.join('\n'), cwd };
  }
  // Claude Code i Cursor: przeglad to zadanie tylko-do-odczytu z preambula recenzenta.
  return buildCommand(narzedzie, Object.assign({}, opcje, { write: false }));
}

// Flaga z myslnikiem: rowna albo z "=wartosc" (sam podciag "-f" siedzi w "--output-format").
// Wartosc bez myslnika (bypassPermissions, danger-full-access): podciag w dowolnym argumencie.
function zakazana(arg) {
  const a = String(arg);
  return FLAGI_ZAKAZANE.some((f) => (f.startsWith('-') ? a === f || a.startsWith(f + '=') : a.includes(f)));
}

function sprawdzFlagi(komenda) {
  const zle = komenda.args.filter(zakazana);
  if (zle.length) throw new Error('zakazana flaga w komendzie: ' + zle.join(' '));
  // Argument z nazwa narzedzia Bash (goly albo z wzorcem) tylko z zamknietej listy BASH_ZAPISU.
  // Wielkosc liter i spacja na poczatku nie omijaja straznika (przeglad bezpieczenstwa E7, LOW).
  const bash = komenda.args.filter((a) => /^\s*bash\b/i.test(String(a)) && !BASH_ZAPISU.includes(a));
  if (bash.length) throw new Error('Bash spoza listy w komendzie: ' + bash.join(' '));
  return komenda;
}

// --- prompt roli -------------------------------------------------------------

// Jedno zrodlo rol (TESTY_I_SPOJNOSC E7, S12): tresc pliku agenta po frontmatterze, bez linii
// pustych i bez sekcji ZNACZNIK_CLAUDE_CODE, ma byc linia w linie preambula roli. Zwraca liste
// bledow (pusta = zgodne); pierwsza rozbieznosc wystarczy, zeby wskazac plik. Komunikaty ASCII.
const ZNACZNIK_CLAUDE_CODE = { otwarcie: '<!-- relai: claude-code only -->', zamkniecie: '<!-- /relai: claude-code only -->' };

function porownajAgenta(rola, tresc, plik) {
  const r = ROLE[rola];
  if (!r) return [plik + ': nieznana rola ' + rola];
  let tekst = String(tresc).replace(/\r\n/g, '\n').replace(/^---\n[\s\S]*?\n---\n/, '');
  const { otwarcie, zamkniecie } = ZNACZNIK_CLAUDE_CODE;
  for (;;) {
    const a = tekst.indexOf(otwarcie);
    const z = tekst.indexOf(zamkniecie);
    if (a === -1 && z === -1) break;
    if (a === -1 || z === -1 || z < a) return [plik + ': sekcja Claude Code bez pary znacznikow otwarcia i zamkniecia'];
    tekst = tekst.slice(0, a) + tekst.slice(z + zamkniecie.length);
  }
  const linie = tekst.split('\n').map((l) => l.trimEnd()).filter((l) => l.trim() !== '');
  const wzor = r.preambula.map((l) => l.trimEnd());
  const n = Math.max(linie.length, wzor.length);
  for (let i = 0; i < n; i++) {
    if (linie[i] !== wzor[i]) {
      return [plik + ': tekst roli ' + rola + ' rozjechany z ROLE.' + rola + '.preambula w core/process/crew.js od linii ' + (i + 1)
        + ' roli (plik ' + linie.length + ' linii, zrodlo ' + wzor.length + ')'];
    }
  }
  return [];
}

function composePrompt(rola, trescZadania, o) {
  const opcje = o || {};
  const r = ROLE[rola];
  if (!r) throw new Error('nieznana rola: ' + rola + ' (dozwolone: ' + Object.keys(ROLE).join(', ') + ')');
  const czesci = [r.preambula.join('\n'), ''];
  if (opcje.files && opcje.files.length) czesci.push('Files in scope: ' + opcje.files.join(', '), '');
  czesci.push('## Task', '', String(trescZadania).trim(), '');
  if (opcje.done) czesci.push('## Done when', '', String(opcje.done).trim(), '');
  czesci.push('Working directory: ' + (opcje.cwd || process.cwd()), 'RelAI crew run: ' + (opcje.runId || '-') + ', task: ' + (opcje.taskId || '-'));
  return czesci.join('\n') + '\n';
}

// --- meldunek i kontynuacje (E7 PROWADZENIE_END_TO_END, O06 + O07) ---------------
// Meldunek jest dowodem ukonczenia wtedy, gdy ma sekcje "## Report", w niej JEDNA linia z poleceniem
// (w backtickach, nie sama sciezka pliku) i jego wynikiem, a lista zadan — w calym meldunku, nie tylko
// pod naglowkiem — nie ma punktow otwartych bez nazwanego blokera. Zamknieta lista brzmien wyniku
// (zasada 7): liczby testow, pass/fail, kod wyjscia. Samo "ok" wynikiem nie jest ("looks ok"),
// a polecenie i wynik w osobnych liniach nie sa dowodem — tak przeglad E7 pokazal falszywe przyjecie.
const WYNIK = /(\b\d+\s*\/\s*\d+\b|\b(?:pass(?:ed|es|ing)?|fail(?:ed|s|ures?)?|exit(?:\s*code)?\s*[:=]?\s*\d+|kod\s*\d+|\d+\s+(?:tests?|errors?|warnings?))\b|✔|✖)/i;
const POLECENIE = /`([^`\n]+)`/g;
const SAMA_SCIEZKA = /^[\w@.\/\\-]+\.[A-Za-z0-9]+$/;
const OTWARTY = /^\s*[-*]\s*\[ \]\s*(.+?)\s*$/gm;

function liniaDowodu(linia) {
  if (!WYNIK.test(linia)) return false;
  for (const m of linia.matchAll(POLECENIE)) if (!SAMA_SCIEZKA.test(m[1].trim())) return true;
  return false;
}
const BLOKER = /\b(?:blocked|blocker|zablokowan\w*)\b/i;
const KONTYNUACJE_MAX = 2;

function ocenMeldunek(tekst) {
  const t = String(tekst || '').replace(/\r\n/g, '\n');
  const m = t.match(/^#{1,3}\s*Report\b.*$/im);
  if (!m) return { kompletny: false, braki: ['report'], otwarte: [], zablokowane: [] };
  const raport = t.slice(m.index);
  const otwarte = [];
  const zablokowane = [];
  for (const p of t.matchAll(OTWARTY)) (BLOKER.test(p[1]) ? zablokowane : otwarte).push(p[1]);
  const braki = [];
  if (!raport.split('\n').some(liniaDowodu)) braki.push('proof');
  if (otwarte.length) braki.push('open');
  return { kompletny: braki.length === 0, braki, otwarte, zablokowane };
}

// Najwyzej KONTYNUACJE_MAX automatycznych kontynuacji na zadanie [A-O55: "two or three"];
// po nich zadanie idzie do czlowieka, zeby przebieg naprawde zablokowany skonczyl sie przegladem,
// a nie petla. `wyslane` = ile kontynuacji to zadanie juz dostalo.
function kontynuacja(ocena, wyslane) {
  if (ocena.kompletny) return { akcja: 'przyjmij', wiadomosc: '' };
  if ((Number(wyslane) || 0) >= KONTYNUACJE_MAX) return { akcja: 'czlowiek', wiadomosc: '' };
  let wiadomosc;
  if (ocena.braki.includes('report')) {
    wiadomosc = 'Your turn ended without the "## Report" section, so the task is not done. Finish it, then report the checklist, the files changed and the exact verification command with its result. If something is blocked, say what is blocking it.';
  } else if (ocena.otwarte.length) {
    wiadomosc = 'Your task list still has open items: ' + ocena.otwarte.join('; ') + '. Continue with them. If one is blocked, say what is blocking it as "(blocked: ...)".';
  } else {
    wiadomosc = 'Your report has no proof: run the check named in "Done when" (or the narrowest check that proves the change) and add the exact command with its result. If it cannot be run, say what is blocking it.';
  }
  return { akcja: 'kontynuuj', wiadomosc };
}

// --- run ---------------------------------------------------------------------
// Uruchamia JEDNO zadanie w JEDNYM narzedziu i zostawia slad w katalogu roboczym:
//   <id>.prompt.md, <id>.out.txt, <id>.err.txt, manifest.json (status zadan przebiegu).

function manifestPlik(cwd, runId) {
  return path.join(katalogWork(cwd), runId, 'manifest.json');
}

function zapiszStatus(cwd, runId, rekord) {
  const plik = manifestPlik(cwd, runId);
  const m = czytajJson(plik, { runId, createdAt: teraz(), tasks: [] });
  const i = m.tasks.findIndex((t) => t.id === rekord.id);
  if (i >= 0) m.tasks[i] = Object.assign({}, m.tasks[i], rekord); else m.tasks.push(rekord);
  m.updatedAt = teraz();
  zapiszJson(plik, m);
  return m;
}

function run(cwd, o) {
  const opcje = o || {};
  const exec = opcje.exec || wykonaj;
  const narzedzie = opcje.runtime;
  if (!NARZEDZIA[narzedzie]) throw new Error('nieznane narzedzie: ' + String(narzedzie) + ' (dozwolone: ' + Object.keys(NARZEDZIA).join(', ') + ')');
  const runId = bezpiecznyId(opcje.runId || nowyRunId());
  const taskId = bezpiecznyId(opcje.taskId || 'zadanie');
  const rola = opcje.role || (opcje.write ? 'coder' : 'reviewer');
  if (!ROLE[rola]) throw new Error('nieznana rola: ' + rola);
  const write = opcje.write === undefined ? ROLE[rola].zapis : Boolean(opcje.write);
  if (write && !ROLE[rola].zapis) throw new Error('rola ' + rola + ' jest tylko-do-odczytu; --write jest tu zakazane');

  const katalog = path.join(katalogWork(cwd), runId);
  fs.mkdirSync(katalog, { recursive: true });
  const tresc = opcje.prompt !== undefined ? String(opcje.prompt) : fs.readFileSync(opcje.promptFile, 'utf8');
  const prompt = opcje.raw ? tresc : composePrompt(rola, tresc, { files: opcje.files, cwd, runId, taskId, done: opcje.done });
  const promptPlik = path.join(katalog, taskId + '.prompt.md');
  fs.writeFileSync(promptPlik, prompt, 'utf8');
  const lastMessageFile = path.join(katalog, taskId + '.last.md');

  const komenda = sprawdzFlagi(buildCommand(narzedzie, {
    cwd, write, model: opcje.model, prompt, promptFile: promptPlik, lastMessageFile, env: opcje.env, cli: opcje.cli,
  }));
  const start = teraz();
  zapiszStatus(cwd, runId, { id: taskId, runtime: narzedzie, role: rola, model: opcje.model || '', write, status: 'running', startedAt: start, command: [komenda.cmd].concat(komenda.args) });

  const w = exec(komenda.cmd, komenda.args, { cwd, stdin: komenda.stdin, timeoutS: opcje.timeoutS, env: Object.assign({}, opcje.env, komenda.env), bezZmiennych: zmienneInnychGospodarzy(narzedzie) });
  const outPlik = path.join(katalog, taskId + '.out.txt');
  const errPlik = path.join(katalog, taskId + '.err.txt');
  fs.writeFileSync(outPlik, w.stdout, 'utf8');
  fs.writeFileSync(errPlik, w.stderr + (w.error ? '\n[spawn] ' + w.error : ''), 'utf8');
  let ostatnia = w.stdout;
  try { if (fs.existsSync(lastMessageFile)) ostatnia = fs.readFileSync(lastMessageFile, 'utf8'); } catch (_) { /* zostaje stdout */ }
  const ok = w.status === 0 && !w.error;
  const rekord = {
    id: taskId, runtime: narzedzie, role: rola, model: opcje.model || '', write,
    status: w.timedOut ? 'timeout' : (ok ? 'done' : 'failed'), exitCode: w.status, startedAt: start, finishedAt: teraz(),
    files: { prompt: promptPlik, out: outPlik, err: errPlik },
  };
  zapiszStatus(cwd, runId, rekord);
  return Object.assign({ ok, runId, output: ostatnia, stderr: w.stderr, spawnError: w.error }, rekord);
}

function review(cwd, o) {
  const opcje = o || {};
  const exec = opcje.exec || wykonaj;
  const narzedzie = opcje.runtime;
  if (!NARZEDZIA[narzedzie]) throw new Error('nieznane narzedzie: ' + String(narzedzie));
  const runId = bezpiecznyId(opcje.runId || nowyRunId());
  const taskId = bezpiecznyId(opcje.taskId || 'review-' + narzedzie);
  const katalog = path.join(katalogWork(cwd), runId);
  fs.mkdirSync(katalog, { recursive: true });
  const zakres = opcje.base ? 'Review the changes of this branch against base "' + opcje.base + '" (git diff ' + opcje.base + '...HEAD).' : 'Review the uncommitted changes (git diff, git diff --staged, untracked files).';
  const prompt = composePrompt('reviewer', zakres + '\n\n' + String(opcje.context || ''), { cwd, runId, taskId, files: opcje.files });
  const promptPlik = path.join(katalog, taskId + '.prompt.md');
  fs.writeFileSync(promptPlik, prompt, 'utf8');
  const komenda = sprawdzFlagi(buildReviewCommand(narzedzie, { cwd, model: opcje.model, base: opcje.base, prompt, promptFile: promptPlik, env: opcje.env, cli: opcje.cli }));
  const start = teraz();
  zapiszStatus(cwd, runId, { id: taskId, runtime: narzedzie, role: 'reviewer', model: opcje.model || '', write: false, status: 'running', startedAt: start, command: [komenda.cmd].concat(komenda.args) });
  const w = exec(komenda.cmd, komenda.args, { cwd, stdin: komenda.stdin, timeoutS: opcje.timeoutS, env: Object.assign({}, opcje.env, komenda.env), bezZmiennych: zmienneInnychGospodarzy(narzedzie) });
  const outPlik = path.join(katalog, taskId + '.out.txt');
  fs.writeFileSync(outPlik, w.stdout, 'utf8');
  fs.writeFileSync(path.join(katalog, taskId + '.err.txt'), w.stderr + (w.error ? '\n[spawn] ' + w.error : ''), 'utf8');
  const ok = w.status === 0 && !w.error;
  const rekord = { id: taskId, runtime: narzedzie, role: 'reviewer', model: opcje.model || '', write: false, status: w.timedOut ? 'timeout' : (ok ? 'done' : 'failed'), exitCode: w.status, startedAt: start, finishedAt: teraz(), files: { prompt: promptPlik, out: outPlik } };
  zapiszStatus(cwd, runId, rekord);
  const werdykt = (w.stdout.match(/\b(APPROVE|WARN|BLOCK)\b/) || [])[1] || '';
  return Object.assign({ ok, runId, output: w.stdout, stderr: w.stderr, spawnError: w.error, verdict: werdykt }, rekord);
}

// --- status ------------------------------------------------------------------

function status(cwd, runId) {
  const root = katalogWork(cwd);
  let przebiegi = [];
  try { przebiegi = fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort(); } catch (_) { przebiegi = []; }
  if (runId) przebiegi = przebiegi.filter((r) => r === runId);
  return przebiegi.map((r) => czytajJson(manifestPlik(cwd, r), { runId: r, tasks: [] }));
}

function statusReport(lista) {
  const out = [];
  if (!lista.length) { out.push('Brak przebiegow crew w .claude/relai/work/CREW/.'); return out; }
  for (const m of lista) {
    out.push('Przebieg ' + m.runId + ' (' + (m.tasks || []).length + ' zadan, ostatnia zmiana ' + (m.updatedAt || m.createdAt || '?') + ')');
    for (const t of (m.tasks || [])) {
      out.push('  ' + t.id + ' @' + t.runtime + '/' + t.role + (t.model ? ' [' + t.model + ']' : '') + ': ' + t.status +
        (t.exitCode !== undefined && t.exitCode !== null ? ' (exit ' + t.exitCode + ')' : '') + (t.write ? ' write' : ' read-only'));
    }
  }
  return out;
}

// --- setup -------------------------------------------------------------------
// Raport gotowosci z instrukcjami dla czlowieka. NICZEGO nie instaluje i nie loguje —
// instalacja i logowanie sa jawna czynnoscia czlowieka (D-42, D-70).

const INSTRUKCJE = {
  'claude-code': { install: 'npm install -g @anthropic-ai/claude-code', login: 'claude auth login' },
  codex: { install: 'npm install -g @openai/codex', login: 'codex login' },
  cursor: { install: 'cursor.com/cli (instalator agenta Cursor)', login: 'agent login' },
};

function setupReport(d) {
  const out = detectReport(d);
  for (const [id, r] of Object.entries(d.runtimes)) {
    if (!r.available) out.push('  -> ' + r.label + ': zainstaluj: ' + INSTRUKCJE[id].install + ' (RelAI tego nie robi za Ciebie)');
    else if (!r.loggedIn) out.push('  -> ' + r.label + ': zaloguj: ' + INSTRUKCJE[id].login + ' (RelAI tego nie robi za Ciebie)');
  }
  if (d.mode === 'basic') out.push('Tryb basic: orkiestracja zostaje w narzedziu gospodarza; drugie zalogowane narzedzie wlacza tryb full bez zadnej konfiguracji.');
  return out;
}

// --- CLI ---------------------------------------------------------------------

function parsujArgs(argv) {
  const flagi = {};
  const wolne = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const nazwa = a.slice(2);
      const nast = argv[i + 1];
      if (nast !== undefined && !nast.startsWith('--')) { flagi[nazwa] = nast; i++; } else flagi[nazwa] = true;
    } else wolne.push(a);
  }
  return { flagi, wolne };
}

const UZYCIE = [
  'Uzycie: node crew.js <detect|setup|plan|run|review|status> [opcje] [--json]',
  '  detect                       ktore narzedzia sa i sa zalogowane; tryb basic/full',
  '  setup                        to samo plus instrukcje instalacji/logowania (nic nie wykonuje)',
  '  plan <zadania.json>          fale zadan bez konfliktow plikow',
  '  run --runtime <r> --task <plik> [--role coder|tester|reviewer] [--write] [--model m]',
  '      [--run-id id] [--task-id id] [--files a,b] [--done kryterium] [--timeout s] [--raw]',
  '  review --runtime <r> [--base galaz] [--model m] [--run-id id] [--context plik]',
  '  status [--run-id id]',
  '  check --report <plik> [--continuations N]   meldunek czlonka zalogi: przyjmij / kontynuuj / czlowiek',
  '  prompt --role <rola> [--task <plik>] [--files a,b] [--done kryterium]   prompt roli (natywni subagenci gospodarza)',
  'Narzedzia: ' + Object.keys(NARZEDZIA).join(', ') + '. Role: ' + Object.keys(ROLE).join(', ') + '.',
];

function main(argv) {
  const { flagi, wolne } = parsujArgs(argv);
  const cmd = wolne[0];
  const json = Boolean(flagi.json);
  const cwd = path.resolve(flagi.cwd || process.cwd());
  const wypisz = (obiekt, linie) => { process.stdout.write(json ? JSON.stringify(obiekt, null, 2) + '\n' : linie.join('\n') + '\n'); };
  try {
    if (cmd === 'detect' || cmd === 'setup') {
      const d = detect({ host: flagi.host });
      wypisz(d, cmd === 'setup' ? setupReport(d) : detectReport(d));
      return 0;
    }
    if (cmd === 'plan') {
      const plik = wolne[1] || flagi.tasks;
      if (!plik) { process.stderr.write('plan: podaj plik z zadaniami (JSON, tablica)\n'); return 2; }
      const dane = JSON.parse(fs.readFileSync(plik, 'utf8'));
      const zadania = Array.isArray(dane) ? dane : (dane.tasks || []);
      const p = planWaves(zadania);
      wypisz(Object.assign({ tasks: zadania.map((z) => z.id) }, p), planReport(p, zadania));
      return p.error ? 1 : 0;
    }
    if (cmd === 'run') {
      if (!flagi.runtime || !flagi.task) { process.stderr.write('run: wymagane --runtime i --task <plik>\n'); return 2; }
      const r = run(cwd, {
        runtime: flagi.runtime, promptFile: path.resolve(flagi.task), role: flagi.role, write: flagi.write ? true : undefined,
        model: flagi.model, runId: flagi['run-id'], taskId: flagi['task-id'], raw: Boolean(flagi.raw), done: flagi.done,
        files: flagi.files ? String(flagi.files).split(',').map((s) => s.trim()).filter(Boolean) : [],
        timeoutS: flagi.timeout ? Number(flagi.timeout) : undefined,
      });
      wypisz(r, ['Zadanie ' + r.id + ' @' + r.runtime + '/' + r.role + ': ' + r.status + ' (exit ' + r.exitCode + ')', 'Przebieg: ' + r.runId + ' — pliki w ' + path.dirname(r.files.out), '', r.output || '(puste wyjscie)', r.spawnError ? '[spawn] ' + r.spawnError : '']);
      return r.ok ? 0 : 1;
    }
    if (cmd === 'review') {
      if (!flagi.runtime) { process.stderr.write('review: wymagane --runtime\n'); return 2; }
      const kontekst = flagi.context ? fs.readFileSync(path.resolve(flagi.context), 'utf8') : '';
      const r = review(cwd, { runtime: flagi.runtime, base: flagi.base, model: flagi.model, runId: flagi['run-id'], context: kontekst, timeoutS: flagi.timeout ? Number(flagi.timeout) : undefined });
      wypisz(r, ['Przeglad @' + r.runtime + ': ' + r.status + (r.verdict ? ' — werdykt ' + r.verdict : ' — werdyktu nie rozpoznano'), 'Przebieg: ' + r.runId, '', r.output || '(puste wyjscie)', r.spawnError ? '[spawn] ' + r.spawnError : '']);
      return r.ok ? 0 : 1;
    }
    if (cmd === 'prompt') {
      if (!flagi.role) { process.stderr.write('prompt: wymagane --role\n'); return 2; }
      const tresc = flagi.task ? fs.readFileSync(path.resolve(flagi.task), 'utf8') : '';
      const p = composePrompt(flagi.role, tresc, { cwd, runId: flagi['run-id'], taskId: flagi['task-id'], done: flagi.done, files: flagi.files ? String(flagi.files).split(',').map((x) => x.trim()).filter(Boolean) : [] });
      wypisz({ role: flagi.role, prompt: p }, [p]);
      return 0;
    }
    if (cmd === 'check') {
      if (!flagi.report) { process.stderr.write('check: wymagane --report <plik z meldunkiem>\n'); return 2; }
      const ocena = ocenMeldunek(fs.readFileSync(path.resolve(flagi.report), 'utf8'));
      const wyslane = Number(flagi.continuations) || 0;
      const d = kontynuacja(ocena, wyslane);
      wypisz(Object.assign({ decision: d.akcja, message: d.wiadomosc, continuationsSent: wyslane }, ocena), [
        'DECYZJA: ' + d.akcja + ' (kontynuacji wyslanych: ' + wyslane + ' z ' + KONTYNUACJE_MAX + ')',
        'Braki: ' + (ocena.braki.length ? ocena.braki.join(', ') : 'brak'),
        ocena.otwarte.length ? 'Otwarte: ' + ocena.otwarte.join('; ') : '',
        ocena.zablokowane.length ? 'Zablokowane (do czlowieka): ' + ocena.zablokowane.join('; ') : '',
        d.wiadomosc ? 'Wiadomosc kontynuacji:\n' + d.wiadomosc : '',
      ].filter(Boolean));
      return d.akcja === 'przyjmij' ? 0 : 1;
    }
    if (cmd === 'status') {
      const s = status(cwd, flagi['run-id']);
      wypisz(s, statusReport(s));
      return 0;
    }
    process.stdout.write(UZYCIE.join('\n') + '\n');
    return cmd ? 2 : 0;
  } catch (e) {
    process.stderr.write('RelAI crew: ' + (e && e.message ? e.message : String(e)) + '\n');
    return 1;
  }
}

if (require.main === module) {
  process.exit(main(process.argv.slice(2)));
}

module.exports = {
  NARZEDZIA, ROLE, FLAGI_ZAKAZANE, KATALOG_WORK,
  gospodarz, detect, detectReport, setupReport,
  planWaves, planReport,
  buildCommand, buildReviewCommand, sprawdzFlagi, composePrompt, BASH_ZAPISU,
  porownajAgenta, ZNACZNIK_CLAUDE_CODE,
  ocenMeldunek, kontynuacja, KONTYNUACJE_MAX, AUTONOMIA,
  run, review, status, statusReport, sciezkaCli, main,
  wykonaj, zmienneInnychGospodarzy,
};
