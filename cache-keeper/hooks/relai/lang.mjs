// RelAI core / panel: lang — the words of a mod in the language of its project (USPRAWNIENIA_PANELU E7).
//
// The code says everything in Polish, as it always did: tr`Koszt ${usd}`. In a Polish project those very words come
// back. In an English one the pair of the sentence does: its key is the sentence with {1}, {2}… where the values stand,
// so the English words may put them in another order. A sentence without a pair stays Polish: core/tools/words-check.js
// lists such ones, and the guard of the English panel (panel/hooks/english*.test.ts) fails on them.
//
// The pairs live in files of their own, words-<module>.mjs, one per module or per tab, and a module imports only its
// own: the copy a mod carries (sync-panel-core.js follows the imports) then holds no words the mod never says.
//
// The language is the project's, never the app's or the system's: "Wersja RelAI" in its settings is Polish, "RelAI
// version" English. The mod sets it once it has found the project's root; until then, and outside RelAI, it is Polish.
// Nothing said may therefore be worked out while a module loads: a constant keeps the Polish words in pl(), and tr()
// turns them into the project's where they are drawn. Same ESM rule and same copy as plan-state.mjs.

/** @typedef {'pl' | 'en'} Language */
/** @typedef {Readonly<Record<string, string>>} Pairs  the Polish words → the English ones; of a noun "one|few|many" → "one|many" */
/**
 * @typedef {((said: string | readonly string[], ...values: unknown[]) => string) & {
 *   noun: (n: number, one: string, few: string, many: string) => string,
 *   count: (n: number, one: string, few: string, many: string) => string }} Translator
 */

/** @type {Language} */
let current = 'pl';

/** @param {Language | null} to  null (no RelAI project here) is Polish */
export function setLanguage(to) {
  current = to === 'en' ? 'en' : 'pl';
}

/** @returns {Language} */
export const language = () => current;

// The version line of the settings, quoted, bold or in a list; a mention elsewhere in the text decides only without one
const VERSION_LINE = /^[\s>*_-]*(Wersja RelAI|RelAI version)[*_]*\s*:/m;
const MENTION = /Wersja RelAI|RelAI version/;

/**
 * The language of the project whose settings these are; null when they carry no RelAI marker.
 * @param {string | null} settingsText
 * @returns {Language | null}
 */
export function languageOf(settingsText) {
  const text = String(settingsText ?? '');
  const said = VERSION_LINE.exec(text)?.[1] ?? MENTION.exec(text)?.[0];
  return said === undefined ? null : said === 'RelAI version' ? 'en' : 'pl';
}

/** Polish words kept in a constant, to be said by tr() later; words-check.js knows them by this call. @param {string} words */
export const pl = (words) => words;

/** @param {string} words @param {readonly unknown[]} values */
const filled = (words, values) => (values.length ? words.replace(/\{(\d+)\}/g, (hole, i) => (Number(i) <= values.length ? String(values[Number(i) - 1]) : hole)) : words);

/** Polish: 1 punkt, 2–4 punkty, 5 punktów (12–14 too). @param {number} n @param {string} one @param {string} few @param {string} many */
function polishNoun(n, one, few, many) {
  if (n === 1) return one;
  const tens = n % 100;
  const last = n % 10;
  return last >= 2 && last <= 4 && (tens < 12 || tens > 14) ? few : many;
}

/**
 * The function a module says its words with, over the pairs of its own file; a later set wins over an earlier one.
 *   tr`Etap ${id} jest gotowy` · tr(TITLE) for a constant of pl() · tr.count(n, 'etap', 'etapy', 'etapów')
 * @param {...Pairs} sets
 * @returns {Translator}
 */
export function translator(...sets) {
  /** @type {Pairs} */
  const pairs = Object.assign({}, ...sets);
  const inLanguage = (/** @type {string} */ words) => (current === 'en' && Object.hasOwn(pairs, words) ? pairs[words] ?? words : words);
  /** @param {string | readonly string[]} said @param {...unknown} values */
  const tr = (said, ...values) => filled(inLanguage(typeof said === 'string' ? said : said.reduce((all, part, i) => `${all}{${i}}${part}`)), values);
  /** @param {number} n @param {string} one @param {string} few @param {string} many */
  const noun = (n, one, few, many) => {
    const forms = `${one}|${few}|${many}`;
    const own = inLanguage(forms);
    if (own === forms) return polishNoun(n, one, few, many);
    const [single = '', more = single] = own.split('|');
    return n === 1 ? single : more;
  };
  return Object.assign(tr, { noun, count: (/** @type {number} */ n, /** @type {string} */ one, /** @type {string} */ few, /** @type {string} */ many) => `${n} ${noun(n, one, few, many)}` });
}

/** A number in words with the project's decimal mark: "12.4" → "12,4" in Polish. @param {string} number */
export const decimal = (number) => (current === 'en' ? number : number.replace('.', ','));
