// RelAI core / panel: polish — finds a Polish word in what an English project's panel says (USPRAWNIENIA_PANELU E7). For
// tests only: a mod's tests import it, so sync-panel-core.js gives them a copy; no code of a mod does.
//
// A word with a Polish letter speaks for itself. "Teraz", "Koszty" or "Tak" does not, so the finder also takes a lexicon:
// every word of the Polish sides of the pairs and of the same screen in a Polish project, less every word English uses
// too. What is no word is passed over: a path, a file, a command, a name with a digit or an underscore.

const POLISH_LETTER = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ„]/;
const EDGES = /^[^\p{L}\p{N}„/\\]+|[^\p{L}\p{N}/\\]+$/gu;
const NO_WORD = /[\p{N}_\\.@:]|^\/|\/.*\/|^relai-/u;

/** The words of a text, in small letters, names and paths left out. @param {string} text @returns {string[]} */
export function wordsIn(text) {
  return String(text).split(/\s+/).map((w) => w.replace(EDGES, '')).filter((w) => w !== '' && !NO_WORD.test(w))
    .flatMap((w) => w.split(/[^\p{L}„]+/u)).filter(Boolean).map((w) => w.toLowerCase());
}

/**
 * The words only Polish uses.
 * @param {Iterable<string>} polish  texts in Polish @param {Iterable<string>} english  texts in English
 * @returns {Set<string>}
 */
export function lexicon(polish, english) {
  const both = new Set([...english].flatMap(wordsIn));
  return new Set([...polish].flatMap(wordsIn).filter((w) => !both.has(w)));
}

/**
 * The Polish words of a text, each once.
 * @param {string} text @param {ReadonlySet<string>} known  lexicon()
 * @returns {string[]}
 */
export function polishIn(text, known) {
  const marked = String(text).split(/\s+/).filter((w) => POLISH_LETTER.test(w));
  return [...new Set([...marked, ...wordsIn(text).filter((w) => known.has(w))])];
}
