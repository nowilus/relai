// RelAI core / panel: phrases — the session phrases and the cheat sheet, read from docs/KOMENDY.md.
//
// The source is the project's own KOMENDY.md, never a list in code (WYWIAD.md: "the sources are
// the real procedures and the project's cheat sheet"). One row of the "Frazy, które działają"
// table is one action: its phrases as the file quotes them („…"), the first one sent; a phrase with
// an ellipsis is a template the person completes before sending. Rows the parser does not
// recognise are counted, never dropped in silence. An English project has the same file as docs/COMMANDS.md, with
// "Phrases that work" and “…” quotes (doc-names.mjs). Same ESM rule and same copy as plan-state.mjs.

import { SECTIONS } from './doc-names.mjs';
import { translator } from './lang.mjs';
import { cells } from './plan-state.mjs';
import { EN } from './words-phrases.mjs';

const tr = translator(EN);

/**
 * @typedef {{ phrases: string[], phrase: string, isTemplate: boolean, effect: string }} Phrase
 * @typedef {{ command: string, forms: string[], what: string, when: string }} SheetRow
 * @typedef {{ phrases: Phrase[], commands: SheetRow[], rejected: number, reason: string | null }} Sheet
 */

const ELLIPSIS = '…';

/** The phrases that only read the project (plan USPRAWNIENIA_PANELU, sekcja 8): a closed list. */
const READ_ONLY = Object.freeze(['kontynuujemy pracę', "let's continue", 'sprawdź status', 'status check']); // pl:read

/**
 * Does the phrase only read? Then one click sends it; any other phrase, an unknown one too, goes
 * through a card.
 * @param {string} phrase
 */
export function isReadOnlyPhrase(phrase) {
  return READ_ONLY.includes(String(phrase).trim().toLowerCase().replace(/’/g, "'"));
}

/** The heading of a Polish sheet: its phrases stand in Polish quotes only. */
const POLISH_PHRASES = /^## Frazy/; // pl:read

/**
 * The table rows of one "## " section: the lines from its heading to the next "## ".
 * @param {string[]} all
 * @param {RegExp} heading
 * @returns {string[] | null}  null when the section is missing
 */
function sectionRows(all, heading) {
  const start = all.findIndex((l) => heading.test(l.trim()));
  if (start < 0) return null;
  const rest = all.slice(start + 1);
  const end = rest.findIndex((l) => l.startsWith('## '));
  return (end < 0 ? rest : rest.slice(0, end))
    .filter((l) => l.trim().startsWith('|'))
    .slice(2); // header and separator
}

/**
 * Phrases quoted in a cell („…" or „…”; in an English sheet “…” or "…" too), examples in parentheses left out.
 * @param {string} cell @param {boolean} [isEnglish]
 * @returns {string[]}
 */
export function quoted(cell, isEnglish = false) {
  const bare = cell.replace(/\([^)]*\)/g, '');
  const said = (/** @type {RegExp} */ quotes) => [...bare.matchAll(quotes)].map((m) => (m[1] ?? '').trim()).filter(Boolean);
  const polish = said(/„([^"”]+)["”]/g); // pl:read
  return polish.length || !isEnglish ? polish : said(/[“"]([^“”"]+)["”]/g);
}

/**
 * The phrase sent for a template: the ellipsis replaced by the person's words.
 * A phrase without an ellipsis is sent as it is; a template with nothing to put in is not sent.
 * @param {Phrase} p
 * @param {string} fill
 * @returns {{ isOk: boolean, text: string, error: string | null }}
 */
export function buildPhrase(p, fill) {
  if (!p.isTemplate) return { isOk: true, text: p.phrase, error: null };
  const v = String(fill ?? '').trim();
  if (!v) return { isOk: false, text: p.phrase, error: tr`uzupełnij miejsce „…”` };
  if (/[\r\n]/.test(v)) return { isOk: false, text: p.phrase, error: tr`jedna linia, bez znaku nowej linii` };
  const i = p.phrase.indexOf(ELLIPSIS);
  const before = p.phrase.slice(0, i).replace(/\s+$/, '');
  const after = p.phrase.slice(i + 1).replace(/^\s+/, '');
  const text = [before, v, after].filter(Boolean).join(' ');
  return { isOk: true, text, error: null };
}

/**
 * The cheat sheet of a project: its phrases and its command rows, from the text of KOMENDY.md.
 * @param {string | null} text
 * @returns {Sheet}
 */
export function parseSheet(text) {
  if (text === null) return { phrases: [], commands: [], rejected: 0, reason: tr`nie można odczytać docs/KOMENDY.md` };
  const all = String(text).split(/\r?\n/);
  const phraseRows = sectionRows(all, SECTIONS.phrases);
  const commandRows = sectionRows(all, SECTIONS.commands);
  if (phraseRows === null && commandRows === null) {
    return { phrases: [], commands: [], rejected: 0, reason: tr`docs/KOMENDY.md bez sekcji „Komendy” i „Frazy, które działają”` };
  }
  const isEnglish = !all.some((l) => POLISH_PHRASES.test(l.trim()));
  let rejected = 0;

  /** @type {Phrase[]} */
  const phrases = [];
  for (const row of phraseRows ?? []) {
    const [said = '', effect = ''] = cells(row);
    const list = quoted(said, isEnglish);
    const first = list[0];
    if (first === undefined) { rejected += 1; continue; }
    phrases.push({ phrases: list, phrase: first, isTemplate: first.includes(ELLIPSIS), effect });
  }

  /** @type {SheetRow[]} */
  const commands = [];
  for (const row of commandRows ?? []) {
    const [cmd = '', what = '', when = ''] = cells(row);
    const forms = [...cmd.matchAll(/`(\/relai-[^`]*)`/g)].map((m) => m[1] ?? '');
    const base = forms[0]?.match(/^\/(relai-[a-z]+)/)?.[1];
    if (base === undefined) { rejected += 1; continue; }
    commands.push({ command: base, forms, what, when });
  }
  return { phrases, commands, rejected, reason: null };
}

/**
 * Rows of the sheet holding the query, case-insensitive, in any of their texts.
 * @param {Sheet} sheet
 * @param {string} query
 * @returns {{ commands: SheetRow[], phrases: Phrase[] }}
 */
export function searchSheet(sheet, query) {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return { commands: sheet.commands, phrases: sheet.phrases };
  const has = (/** @type {string[]} */ texts) => texts.some((t) => t.toLowerCase().includes(q));
  return {
    commands: sheet.commands.filter((r) => has([...r.forms, r.what, r.when])),
    phrases: sheet.phrases.filter((p) => has([...p.phrases, p.effect])),
  };
}
