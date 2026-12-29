#!/usr/bin/env node
'use strict';
// RelAI core / narzedzie: words-check — slowa panelu i paskow w dwoch jezykach (USPRAWNIENIA_PANELU E7).
//
// Czyta kod, nie ekran: dla kazdego pliku, ktory mowi przez tr (core/panel/lang.mjs), sprawdza, czy
//   1. kazde zdanie w tr`...`, tr('...'), pl('...'), tr.noun(...) i tr.count(...) ma pare w importowanym
//      pliku words-*.mjs (pl() w ktorymkolwiek, bo stala z jednego pliku mowi czesto inny),
//   2. nie zostal polski napis poza tr i pl (po polskich znakach; napis bez nich lapie straznik ekranu,
//      panel/hooks/english*.test.ts),
//   3. tr nie jest wolane przy ladowaniu modulu, zanim mod pozna jezyk projektu.
// Dla plikow words-*.mjs: te same miejsca na wartosci po obu stronach, para uzywana, jedno polskie
// zdanie ma wszedzie to samo angielskie. Napis, ktory czyta dokument albo jest kluczem, a nie slowem
// na ekranie, ma w tej linii komentarz `pl:read`; wieksza czesc pliku stoi miedzy `pl:read-start` a
// `pl:read-end`.
//
//   node plugin/core/tools/words-check.js                      # wszystkie pliki; kod 1, gdy cos jest zle
//   node plugin/core/tools/words-check.js panel/hooks/pane-costs.tsx ...   # wskazane, takze jeszcze bez tr
//   node plugin/core/tools/words-check.js --todo               # pliki z polskimi napisami, ktore nie uzywaja tr
//
// Komunikaty ASCII, tresc napisow jak w kodzie. Kod wyjscia: 0 = zgodne, 1 = znaleziska.

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const { REPO_ROOT, wPluginie } = require('./plugin-root.js');

const CORE = wPluginie('core/panel');
const FOLDERS = [CORE, 'panel/hooks', 'progress/hooks', 'cache-keeper/hooks', 'mods/hooks'];
const POLISH = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ„]/;
// A slash opens a regular expression after one of these; otherwise it divides
const BEFORE_REGEX = /(?:^|[(,=:[!&|?{;]|\breturn|=>)\s*$/;
// A status as the documents write it, in capitals: compared, never said (U20: every surface says statusWords)
const STATUS = /^[A-ZĄĆĘŁŃÓŚŹŻ]+(?: [A-ZĄĆĘŁŃÓŚŹŻ]+)*$/;

/**
 * @typedef {{ kind: 'string' | 'template' | 'regex' | 'comment' | 'code', text: string, parts?: string[], at: number }} Token
 *   parts: of a template, the pieces between its values; the code inside ${} comes as tokens of its own
 */

/** The code cut into strings, templates, comments, regular expressions and the rest. @param {string} source @returns {Token[]} */
function tokensOf(source) {
  /** @type {Token[]} */
  const out = [];
  let i = 0;
  let code = '';
  let codeAt = 0;
  const flush = () => { if (code) out.push({ kind: 'code', text: code, at: codeAt }); code = ''; };
  const add = (token) => { flush(); out.push(token); };
  const string = (quote) => {
    const at = i;
    let j = i + 1;
    while (j < source.length && source[j] !== quote && source[j] !== '\n') j += source[j] === '\\' ? 2 : 1;
    // No closing quote on the line: an apostrophe in the text of an element, not a string
    if (source[j] !== quote) return false;
    add({ kind: 'string', text: cooked(source.slice(i + 1, j)), at });
    i = j + 1;
    return true;
  };
  const template = () => {
    const at = i;
    /** @type {string[]} */
    const parts = [];
    const own = { kind: /** @type {const} */ ('template'), text: '', parts, at };
    add(own);
    let piece = '';
    i += 1;
    while (i < source.length) {
      const c = source[i];
      if (c === '\\') { piece += source.slice(i, i + 2); i += 2; continue; }
      if (c === '`') { i += 1; break; }
      if (c === '$' && source[i + 1] === '{') {
        parts.push(cooked(piece));
        piece = '';
        i += 2;
        walk('}');
        i += 1;
        flush();
        continue;
      }
      piece += c;
      i += 1;
    }
    parts.push(cooked(piece));
    own.text = parts.reduce((all, p, n) => `${all}{${n}}${p}`);
  };
  /** Code up to its closing brace, or to the end. @param {string} until */
  function walk(until) {
    let depth = 0;
    while (i < source.length) {
      const c = source[i];
      const two = source.slice(i, i + 2);
      if (until && depth === 0 && c === until) return;
      if (two === '//') {
        const end = source.indexOf('\n', i);
        add({ kind: 'comment', text: source.slice(i, end < 0 ? undefined : end), at: i });
        i = end < 0 ? source.length : end;
        continue;
      }
      if (two === '/*') {
        const end = source.indexOf('*/', i);
        add({ kind: 'comment', text: source.slice(i, end + 2), at: i });
        i = end + 2;
        continue;
      }
      if ((c === "'" || c === '"') && string(c)) continue;
      if (c === '`') { template(); continue; }
      if (c === '/' && BEFORE_REGEX.test(code || lastCode(out))) {
        const m = /^\/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[a-z]*/.exec(source.slice(i));
        if (m) { add({ kind: 'regex', text: m[0], at: i }); i += m[0].length; continue; }
      }
      if (c === '{') depth += 1;
      if (c === '}') depth -= 1;
      if (!code) codeAt = i;
      code += c;
      i += 1;
    }
  }
  walk('');
  flush();
  return out;
}

/** What stands before the place: the last code, unless a value came after it. @param {Token[]} out */
function lastCode(out) {
  const last = out.filter((t) => t.kind !== 'comment').at(-1);
  return last === undefined ? '' : last.kind === 'code' ? last.text : 'x';
}

/** A literal as the program sees it. @param {string} raw */
const cooked = (raw) => raw.replace(/\\(?:u\{([0-9a-fA-F]+)\}|u([0-9a-fA-F]{4})|(\r?\n)|([\s\S]))/g, (_, braced, hex, newline, c) =>
  braced || hex ? String.fromCodePoint(parseInt(braced || hex, 16)) : newline ? '' : c === 'n' ? '\n' : c === 't' ? '\t' : c);

/**
 * Finds tr where a module runs it while it loads: outside every function. Fed with the code of a file piece by piece.
 * @returns {(code: string) => number[]} the places in the piece
 */
function loadFinder() {
  /** Each open bracket: is it the body of a function, and has an arrow been met in it since the last comma. */
  let open = [{ isBody: false, isAfterArrow: false }];
  return (code) => {
    /** @type {number[]} */
    const found = [];
    for (const m of code.matchAll(/\n(?=(?:const|let|export|function|async|import|type|class)\b)|=>|\bfunction\b|\btr(?:\.(?:noun|count))?(?:\(|$)|[{}()[\],;]/g)) {
      const last = open[open.length - 1] ?? { isBody: false, isAfterArrow: false };
      const what = m[0];
      if (what === '\n') open = [{ isBody: false, isAfterArrow: false }];
      else if (what === '=>' || what === 'function') last.isAfterArrow = true;
      else if (what.startsWith('tr')) {
        if (!open.some((b) => b.isBody || b.isAfterArrow)) found.push(m.index);
        if (what.endsWith('(')) open.push({ isBody: false, isAfterArrow: false });
      } else if (what === ',' || what === ';') last.isAfterArrow = false;
      else if (/[{([]/.test(what)) open.push({ isBody: what === '{' && /\)\s*$/.test(code.slice(0, m.index)), isAfterArrow: false });
      else if (open.length > 1) open.pop();
    }
    return found;
  };
}

/** The lines a `pl:read` mark covers. @param {string} source @param {Token[]} tokens */
function readLines(source, tokens) {
  const lineOf = lineFinder(source);
  const covered = new Set();
  let from = 0;
  for (const t of tokens.filter((x) => x.kind === 'comment')) {
    const line = lineOf(t.at);
    if (t.text.includes('pl:read-start')) from = line;
    else if (t.text.includes('pl:read-end')) { for (let n = from; n <= line; n++) covered.add(n); from = 0; } else if (t.text.includes('pl:read')) covered.add(line);
  }
  return covered;
}

/** @param {string} source */
function lineFinder(source) {
  const starts = [0];
  for (let i = source.indexOf('\n'); i >= 0; i = source.indexOf('\n', i + 1)) starts.push(i + 1);
  return (/** @type {number} */ at) => {
    let line = starts.length;
    while (line > 1 && (starts[line - 1] ?? 0) > at) line -= 1;
    return line;
  };
}

/**
 * What a file says: its sentences by the way they are said, and the Polish words it says on its own.
 * @param {string} source
 */
function scan(source) {
  const text = source.replace(/\r\n/g, '\n');
  const tokens = tokensOf(text);
  const lineOf = lineFinder(text);
  const read = readLines(text, tokens);
  /** @type {{ how: 'tr' | 'pl' | 'noun', words: string, line: number }[]} */
  const said = [];
  /** @type {{ words: string, line: number }[]} */
  const bare = [];
  /** @type {number[]} */
  const early = [];
  /** @type {string[] | null} */
  let forms = null; // the three forms of a noun under way
  let formsLine = 0;
  let isMarked = false; // inside pl( … )
  let isChoosing = false; // inside tr(x ? 'one' : 'other')
  const loads = loadFinder();
  const spoken = tokens.filter((t) => t.kind !== 'comment');
  spoken.forEach((t, k) => {
    const before = spoken[k - 1]?.kind === 'code' ? spoken[k - 1].text : '';
    const line = lineOf(t.at);
    if (t.kind === 'code') {
      if (forms && /\)/.test(t.text) && forms.length === 3) forms = null;
      if (/\btr\.(?:noun|count)\([^)]*$/.test(t.text)) { forms = []; formsLine = line; }
      if (/\bpl\(\s*$/.test(t.text)) isMarked = true;
      else if (/\)/.test(t.text)) isMarked = false;
      if (POLISH.test(t.text) && !read.has(line)) bare.push({ words: t.text.split('\n').find((l) => POLISH.test(l))?.trim() ?? '', line: lineOf(t.at + t.text.search(POLISH)) });
      for (const at of loads(t.text)) early.push(lineOf(t.at + at));
      if (/\btr\([^()]*\?\s*$/.test(t.text)) isChoosing = true;
      else if (/\)/.test(t.text)) isChoosing = false;
      return;
    }
    if (t.kind === 'regex') { if (POLISH.test(t.text) && !read.has(line)) bare.push({ words: t.text, line }); return; }
    if (forms && t.kind === 'string' && forms.length < 3) {
      forms.push(t.text);
      if (forms.length === 3) said.push({ how: 'noun', words: forms.join('|'), line: formsLine });
      return;
    }
    if (t.kind === 'template' ? /\btr$/.test(before) : /\btr\(\s*$/.test(before)) { said.push({ how: 'tr', words: t.text, line }); return; }
    if (isChoosing && t.kind === 'string') { said.push({ how: 'tr', words: t.text, line }); return; }
    if (isMarked) { said.push({ how: 'pl', words: t.text, line }); return; }
    if (POLISH.test(t.text) && !STATUS.test(t.text) && !read.has(line)) bare.push({ words: t.text, line });
  });
  return { said, bare, early };
}

/** The pair files a module imports, by name. @param {string} source */
const pairFiles = (source) => [...source.matchAll(/from\s*['"][^'"]*\/(words-[\w-]+\.mjs)['"]/g)].map((m) => m[1]);
const isSpeaking = (source) => /from\s*['"][^'"]*\/lang\.mjs['"]/.test(source) && /\btranslator\b/.test(source);

/** Every file with words of a mod, its copies of the core and its tests left out. @returns {string[]} paths from the root */
function sources() {
  return FOLDERS.flatMap((dir) => fs.readdirSync(path.join(REPO_ROOT, dir)).filter((n) => /\.(?:mjs|tsx?)$/.test(n) && !/(?:\.test\.|fixture)/.test(n) && !/^(?:words-|lang\.mjs|polish\.mjs|letters\.mjs)/.test(n)).map((n) => `${dir}/${n}`));
}

/** The pairs of each words-*.mjs. @returns {Promise<Map<string, Record<string, string>>>} */
async function pairs() {
  const names = fs.readdirSync(path.join(REPO_ROOT, CORE)).filter((n) => /^words-[\w-]+\.mjs$/.test(n)).sort();
  return new Map(await Promise.all(names.map(async (n) => /** @type {const} */ ([n, (await import(pathToFileURL(path.join(REPO_ROOT, CORE, n)).href)).EN]))));
}

/**
 * What is wrong in one file, in words. `isStrict` false: a file that does not use tr yet is left alone.
 * @param {string} rel @param {string} source @param {Map<string, Record<string, string>>} all @param {boolean} isStrict
 */
function problemsOf(rel, source, all, isStrict) {
  if (!isStrict && !isSpeaking(source)) return [];
  const { said, bare, early } = scan(source);
  const own = pairFiles(source).map((n) => all.get(n) ?? {});
  const has = (sets, words) => sets.some((s) => Object.hasOwn(s, words));
  return [
    ...said.filter((s) => (s.how === 'pl' ? !has([...all.values()], s.words) : !has(own, s.words))).map((s) => `${rel}:${s.line} bez pary: ${JSON.stringify(s.words)}`),
    ...bare.map((b) => `${rel}:${b.line} poza tr: ${JSON.stringify(b.words)}`),
    ...early.map((line) => `${rel}:${line} tr przy ladowaniu modulu: uzyj pl() i tr() tam, gdzie sie rysuje`),
  ];
}

const holes = (/** @type {string} */ s) => [...s.matchAll(/\{\d+\}/g)].map((m) => m[0]).sort().join('');

/**
 * What is wrong with the pairs themselves.
 * @param {Map<string, Record<string, string>>} all @param {Map<string, string>} files  each source by its path
 */
function pairProblems(all, files) {
  /** @type {string[]} */
  const out = [];
  /** @type {Map<string, { english: string, file: string }>} */
  const first = new Map();
  const scanned = [...files].map(([, source]) => ({ said: scan(source).said, from: pairFiles(source) }));
  const marked = new Set(scanned.flatMap((s) => s.said.filter((x) => x.how === 'pl').map((x) => x.words)));
  for (const [file, set] of all) {
    const used = new Set(scanned.filter((s) => s.from.includes(file)).flatMap((s) => s.said.map((x) => x.words)));
    for (const [polish, english] of Object.entries(set)) {
      const isNoun = polish.split('|').length === 3;
      if (isNoun ? english.split('|').length !== 2 : holes(polish) !== holes(english)) out.push(`${file}: inne miejsca na wartosci: ${JSON.stringify(polish)}`);
      if (POLISH.test(english) || !english.trim()) out.push(`${file}: angielska strona po polsku albo pusta: ${JSON.stringify(polish)}`);
      if (!used.has(polish) && !marked.has(polish)) out.push(`${file}: para nieuzywana: ${JSON.stringify(polish)}`);
      const seen = first.get(polish);
      if (seen === undefined) first.set(polish, { english, file });
      else if (seen.english !== english) out.push(`${file}: ${JSON.stringify(polish)} ma tu ${JSON.stringify(english)}, a w ${seen.file} ${JSON.stringify(seen.english)}`);
    }
  }
  return out;
}

/** @param {string[]} [only]  paths from the root, checked strictly; none: every file, the pairs too */
async function check(only = []) {
  const all = await pairs();
  const read = (/** @type {string} */ rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
  if (only.length) return only.flatMap((rel) => problemsOf(rel.replace(/\\/g, '/'), read(rel), all, true));
  const files = new Map(sources().map((rel) => [rel, read(rel)]));
  return [...[...files].flatMap(([rel, source]) => problemsOf(rel, source, all, false)), ...pairProblems(all, files)];
}

/** Files that still say Polish words without tr, with how many. @returns {{ file: string, count: number }[]} */
function todo() {
  return sources().map((file) => ({ file, source: fs.readFileSync(path.join(REPO_ROOT, file), 'utf8') })).filter((f) => !isSpeaking(f.source))
    .map((f) => ({ file: f.file, count: scan(f.source).bare.length })).filter((f) => f.count > 0);
}

async function main(argv) {
  if (argv.includes('--todo')) {
    for (const f of todo()) process.stdout.write(`${String(f.count).padStart(4)}  ${f.file}\n`);
    return 0;
  }
  const problems = await check(argv.filter((a) => !a.startsWith('--')));
  for (const p of problems) process.stderr.write(`[words-check] ${p}\n`);
  if (!problems.length) process.stdout.write('[words-check] zgodne\n');
  return problems.length ? 1 : 0;
}

if (require.main === module) main(process.argv.slice(2)).then((code) => { process.exitCode = code; });

module.exports = { check, pairProblems, problemsOf, scan, sources, todo };
