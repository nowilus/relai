// RelAI core / panel: doc-names — how the documents of a RelAI project are called and what stands in them, in a Polish and
// in an English project (USPRAWNIENIA_PANELU E7). One place for every reader of plan-state, flow, decisions, phrases,
// progress, documents and the mods.
//
// The English spellings are those the RelAI process already reads: core/process/session-signals.js (the "Active plan"
// line, READY TO START, IN PROGRESS, DONE, COMPLETED, SKIPPED), core/process/humanize-continuous.js (AWAITING APPROVAL,
// ACCEPTED, COMPLETED, ON HOLD), the start hook's file names (JOURNAL.md, LESSONS.md…), the "Session phrases" of the
// Cursor rules. A few have no reader there yet (PENDING, OPEN, the headings of a table): those follow the words the
// English rules use for the thing. Both languages are read in every project: /relai-stage writes the Polish statuses
// into an English STATUS.md too. The value a reader gives back is always the Polish one, whatever the document said, so
// nothing that compares statuses has two languages to think of. Same ESM rule and same copy as plan-state.mjs.

import { languageOf } from './lang.mjs';

/* pl:read-start — words of documents, matched and never said */

/** @typedef {readonly (readonly [string, RegExp])[]} Spellings  the Polish value → its English spelling at the start of the text */

/** @type {Spellings} */
export const STAGE_SPELLINGS = Object.freeze([
  ['GOTOWY DO STARTU', /^READY TO START\b/i], ['ZREALIZOWANY', /^(?:DONE|COMPLETED)\b/i], ['POMINIĘTY', /^SKIPPED\b/i],
  ['OCZEKUJE', /^(?:PENDING|WAITING)\b/i], ['W TOKU', /^IN PROGRESS\b/i],
]);

/** @type {Spellings} */
export const PLAN_SPELLINGS = Object.freeze([
  ['CZĘŚCIOWO ZREALIZOWANY', /^PARTIALLY (?:DONE|COMPLETED)\b/i], ['DO AKCEPTACJI', /^AWAITING (?:APPROVAL|ACCEPTANCE)\b/i], ['ZAAKCEPTOWANY', /^ACCEPTED\b/i],
  ['ZREALIZOWANY', /^(?:DONE|COMPLETED)\b/i], ['WSTRZYMANY', /^ON HOLD\b/i], ['W TOKU', /^IN PROGRESS\b/i],
]);

/** @type {Spellings} */
export const BRANCH_SPELLINGS = Object.freeze([['PRZENIESIONA', /^MOVED\b/i], ['ZAMKNIĘTA', /^CLOSED\b/i], ['OTWARTA', /^OPEN\b/i]]);

/** The columns of the tables the panel reads, by their Polish name; an English one stands after it. */
const COLUMNS = Object.freeze({ Etap: ['Etap', 'Stage'], Nazwa: ['Nazwa', 'Name'], Status: ['Status'], Prompt: ['Prompt'] });

/**
 * Where a column of a stage table stands in its header, -1 when it has none.
 * @param {readonly string[]} header @param {keyof typeof COLUMNS} name
 */
export const columnOf = (header, name) => header.findIndex((c) => COLUMNS[name].includes(c));

/** The heading of a section, from the start of its line. */
export const SECTIONS = Object.freeze({
  branches: /^## (?:Odnogi|Branches\b)/,
  verification: /^## (?:Weryfikacja|Verification\b)/,
  phrases: /^## (?:Frazy, które działają|(?:Session )?phrases\b.*)$/i,
  commands: /^## (?:Komendy|Commands)$/i,
});

/** The head of a branch table: each column by how its name starts. */
export const BRANCH_COLUMNS = Object.freeze({ name: /^(?:odnoga|branch)/i, about: /^(?:o co|what|about)/i, source: /^(?:etap|source|stage)/i, status: /^status/i });

/** The names of the documents, the Polish one first. */
const FILES = Object.freeze({
  settings: ['docs/USTAWIENIA.md', 'docs/SETTINGS.md'],
  sheet: ['docs/KOMENDY.md', 'docs/COMMANDS.md'],
  journal: ['docs/DZIENNIK.md', 'docs/JOURNAL.md'],
  lessons: ['docs/LEKCJE.md', 'docs/LESSONS.md'],
  decisions: ['docs/DECYZJE.md', 'docs/DECISIONS.md'],
  pitfalls: ['docs/PULAPKI.md', 'docs/PITFALLS.md'],
  artifacts: ['docs/ARTEFAKTY.md', 'docs/ARTIFACTS.md'],
});

/** @typedef {keyof typeof FILES} DocKind */

/** The names a document goes by, in the order they are looked for. @param {DocKind} kind @returns {readonly string[]} */
export const filesOf = (kind) => FILES[kind];

/** The folders of closed work: a Polish project's and the one the process also knows (humanize-continuous.js). */
export const ARCHIVES = Object.freeze(['docs/archiwum/', 'docs/archive/']);

/** Where each of them keeps its closed plans: the folder is named in the project's language too. */
export const PLAN_ARCHIVES = Object.freeze(['docs/archiwum/plany', 'docs/archive/plans']);

/**
 * The model's label in the head of STATUS.md ("Model wykonawczy etapów: …"), at the start of a segment or in a line.
 */
export const MODEL_WORDS = 'model wykonawczy(?: etapów)?|(?:execut(?:ing|ion) model|model executing)(?: (?:of|for) (?:the )?stages)?';

/* pl:read-end */

/**
 * What the text starts with: the value of the closed list, and what stands after it. Null: not on the list, never a guess.
 * @param {string} text @param {readonly string[]} list @param {Spellings} spellings
 * @returns {{ value: string, rest: string } | null}
 */
export function spelled(text, list, spellings) {
  const said = text.replace(/\*\*/g, '').trim();
  const own = list.find((s) => said.startsWith(s));
  if (own !== undefined) return { value: own, rest: said.slice(own.length) };
  for (const [value, english] of spellings) {
    const m = english.exec(said);
    if (m && list.includes(value)) return { value, rest: said.slice(m[0].length) };
  }
  return null;
}

/**
 * The RelAI project a session stands in: the nearest of the folders whose settings carry the RelAI marker, and the
 * language the project is run in (lang.mjs).
 * @param {(path: string) => Promise<string | null>} read
 * @param {readonly string[]} dirs  the session's folder and each of its parents (ancestors)
 * @returns {Promise<{ root: string, language: import('./lang.mjs').Language } | null>}
 */
export async function findProject(read, dirs) {
  for (const root of dirs) {
    for (const file of FILES.settings) {
      const language = languageOf(await read(`${root}/${file}`));
      if (language !== null) return { root, language };
    }
  }
  return null;
}

/**
 * The first of a document's names that is there, with its text; null when none is.
 * @param {(path: string) => Promise<string | null>} read  a path relative to the project's root
 * @param {DocKind} kind
 * @returns {Promise<{ path: string, text: string } | null>}
 */
export async function readDoc(read, kind) {
  for (const path of FILES[kind]) {
    const text = await read(path);
    if (text !== null) return { path, text };
  }
  return null;
}
