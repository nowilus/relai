'use strict';

// The words of the panel in two languages (USPRAWNIENIA_PANELU E7): lang.mjs, the pair files, and the check that keeps
// them whole (core/tools/words-check.js), each of its findings on a planted case.

const assert = require('node:assert/strict');
const test = require('node:test');

const { check, pairProblems, problemsOf, sources, todo } = require('../../tools/words-check.js');
const lang = require('../lang.mjs');
const { lexicon, polishIn, wordsIn } = require('../polish.mjs');

const inEnglish = (fn) => { lang.setLanguage('en'); try { return fn(); } finally { lang.setLanguage(null); } };
const PAIRS = { 'Koszt {1} z {2}': 'Of {2}, cost {1}', Tak: 'Yes', 'etap|etapy|etapów': 'stage|stages' };
const tr = lang.translator(PAIRS);

test('the language comes from the version line; a mention decides only without one', () => {
  assert.equal(lang.languageOf('**Wersja RelAI:** 3.13.1'), 'pl');
  assert.equal(lang.languageOf('# SETTINGS\n\n**RelAI version:** 3.13.1'), 'en');
  assert.equal(lang.languageOf('Dawniej RelAI version.\n\nWersja RelAI: 3.13.1'), 'pl');
  assert.equal(lang.languageOf('The Wersja RelAI row was renamed.\n\n- RelAI version: 3.13.1'), 'en');
  assert.equal(lang.languageOf('# README'), null);
  assert.equal(lang.languageOf(null), null);
});

test('Polish says what it always said; English its pair, with the values in its own order', () => {
  assert.equal(tr`Koszt ${3} z ${5}`, 'Koszt 3 z 5');
  assert.deepEqual([1, 2, 5, 12, 22].map((n) => tr.count(n, 'etap', 'etapy', 'etapów')), ['1 etap', '2 etapy', '5 etapów', '12 etapów', '22 etapy']);
  assert.equal(lang.decimal('12.4'), '12,4');
  inEnglish(() => {
    assert.equal(tr`Koszt ${3} z ${5}`, 'Of 5, cost 3');
    assert.equal(tr('Tak'), 'Yes');
    assert.equal(tr`Bez pary ${'x'}`, 'Bez pary x');
    assert.deepEqual([1, 2, 5].map((n) => tr.count(n, 'etap', 'etapy', 'etapów')), ['1 stage', '2 stages', '5 stages']);
    assert.equal(tr`Koszt ${'{2}'} z ${'$&'}`, 'Of $&, cost {2}', 'a value is never read as a hole or a pattern');
    assert.equal(lang.decimal('12.4'), '12.4');
  });
  assert.equal(lang.language(), 'pl');
});

test('every pair of the repository is whole, and every module that speaks two languages says nothing outside them', async () => {
  assert.deepEqual(await check(), []);
  assert.ok(sources().length > 80, 'the check sees the sources');
});

const HEAD = "import { pl, translator } from './core/lang.mjs'\nimport { EN } from './core/words-x.mjs'\nconst tr = translator(EN)\n";
const wrong = (code, pairs = {}, isStrict = true) => problemsOf('x.ts', HEAD + code, new Map([['words-x.mjs', pairs]]), isStrict);

test('the check finds a sentence without a pair, a bare Polish word and words said at load', () => {
  assert.match(wrong('const f = () => tr`Koszt ${n}`\n').join('\n'), /x\.ts:4 bez pary: "Koszt \{1\}"/);
  assert.deepEqual(wrong('const f = () => tr`Koszt ${n}`\n', { 'Koszt {1}': 'Cost {1}' }), []);
  assert.match(wrong("const f = (n) => tr.count(n, 'etap', 'etapy', 'etapów')\n").join('\n'), /bez pary: "etap\|etapy\|etapów"/);
  assert.match(wrong("const f = () => 'Zwiń'\n").join('\n'), /poza tr: "Zwiń"/);
  assert.match(wrong('const X = tr`Tak`\n', { Tak: 'Yes' }).join('\n'), /tr przy ladowaniu/);
  assert.match(wrong("const X = {\n  a: () => tr('Tak'),\n  b: tr('Tak'),\n}\n", { Tak: 'Yes' }).join('\n'), /^x\.ts:6 tr przy ladowaniu[^\n]*$/, 'in the middle of an object, and only the one outside a function');
  assert.deepEqual(wrong("export function f(a: string): string {\n  const { b } = g(a)\n  return tr('Tak') + b\n}\nconst m = [1].map((x) => tr('Tak'))\n", { Tak: 'Yes' }), []);
  assert.match(wrong("const f = (x) => tr(x ? 'Tak' : 'Teraz')\n", { Tak: 'Yes' }).join('\n'), /bez pary: "Teraz"/);
  assert.deepEqual(wrong("const X = pl('Tak')\n", { Tak: 'Yes' }), []);
  assert.match(wrong("const X = pl('Nie')\n").join('\n'), /bez pary: "Nie"/);
  assert.deepEqual(wrong("const re = /Próg/ // pl:read\n// zażółć w komentarzu\n"), []);
  assert.deepEqual(problemsOf('y.ts', "const a = 'Zwiń'\n", new Map(), false), [], 'a file not translated yet is on the list of --todo');
  assert.equal(problemsOf('y.ts', "const a = 'Zwiń'\n", new Map(), true).length, 1);
});

test('the check finds a pair with other holes, one nobody says, and two English words for one Polish', () => {
  const files = new Map([['x.ts', `${HEAD}const f = () => [tr\`Koszt \${n}\`, tr\`Tak\`]\n`]]);
  const said = pairProblems(new Map([['words-x.mjs', { 'Koszt {1}': 'Cost', Tak: 'Yes', Nie: 'No' }], ['words-y.mjs', { Tak: 'Sure' }]]), files).join('\n');
  assert.match(said, /words-x\.mjs: inne miejsca na wartosci: "Koszt \{1\}"/);
  assert.match(said, /words-x\.mjs: para nieuzywana: "Nie"/);
  assert.match(said, /words-y\.mjs: "Tak" ma tu "Sure", a w words-x\.mjs "Yes"/);
});

test('the finder of Polish words: letters of Polish, words only Polish says, never a path or a name', () => {
  const known = lexicon(['Uruchom etap planu', 'Koszty', 'Plan'], ['Run the stage', 'plan']);
  assert.deepEqual([...known].sort(), ['etap', 'koszty', 'planu', 'uruchom']);
  assert.deepEqual(polishIn('Koszty: the plan', known), ['koszty']);
  assert.deepEqual(polishIn('⚠ Zwiń', known), ['Zwiń']);
  assert.deepEqual(polishIn('Koszty/plan', known), ['koszty']);
  assert.deepEqual(polishIn('docs/plany/etap.md, PROMPT_ETAP_2.md, /relai:relai-stage', known), []);
  assert.deepEqual(wordsIn('“Costs”, (2) stage-by-stage'), ['costs', 'stage', 'by', 'stage']);
});

test('--todo names only files that say Polish words without pairs', () => {
  for (const f of todo()) assert.ok(f.count > 0 && !/words-|\.test\.|fixture/.test(f.file), f.file);
});
