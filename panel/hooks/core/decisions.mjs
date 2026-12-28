// RelAI core / panel: decisions — the confirmation card and what it may send (plan PANEL_CLAUDE, E5).
//
// R4: every panel action that changes state goes through a card; nothing is sent before "tak".
// D-35: the card in the panel is the consent to start a stage; /relai-stage reads it from a token
// in its arguments (--zgoda-panelu <card id>). The panel's own $.command.run does not pass through
// its own command.run hook (2.1.293, P-022), so the hook strips the token from everything it sees:
// typed text and other plugins' sends never carry a consent, the panel's send carries it whole.
// Aneks D: a card may have a second step (E6 asks again before writing the price list).
// NOWA_SESJA (2026-10-12): a stage may start in a new desktop session (step `newSession`). The
// command typed there passes that session's own hook, which cuts any token, so the consent goes
// by a file instead: one per stage, valid ten minutes, in this folder, once (consentOf).
//
// Pure logic only; the mod draws the card and runs the steps. Same ESM rule and same copy as
// plan-state.mjs (source here, synced copies in the plugins' hooks/core/).
// A card is made in the project's language (lang.mjs); "Nowy plan", compared by the mod, is said by cardTitle.

import { MODEL_WORDS, SECTIONS } from './doc-names.mjs';
import { decimal, language, pl, translator } from './lang.mjs';
import { EN as WORDS } from './words-decisions.mjs';
import { parseStatus, statusWords } from './plan-state.mjs';
import { checklistItems, promptLink } from './progress.mjs';
import { crewWaves } from './flow.mjs';

/**
 * @typedef {{ label: string, value: string, tone?: 'ok' | 'warn' }} Fact
 * @typedef {{ question: string, facts: Fact[] }} Step
 * @typedef {{ kind: 'clear' } | { kind: 'command', command: string, args: string } | { kind: 'submit', text: string }
 *   | { kind: 'write', path: string, text: string, expected?: string } | { kind: 'craft', isOn: boolean }
 *   | { kind: 'newSession', command: string, args: string, topic: string, stage: string, name: string, card: string }} Action
 *   write: a path relative to the project root, `expected` the text a crew's file held when its
 *   draft was opened; craft: the switch of the craft vocabulary (craft.mjs); newSession: a new desktop session with the command
 *   ready in it, the card's consent left in consentPath(topic, stage)
 * @typedef {'open' | 'second' | 'confirmed' | 'cancelled'} CardState
 * @typedef {{ topic: string, stage: string, statusPath: string, status: string, isActive: boolean }} StageRef
 *   the stage a card starts as it stood when the card was made; isActive: taken from the active plan
 * @typedef {{ models: string[], date: string }} Asked
 *   the models without a price the price-list card named and that list's date: what its "nie" mutes
 * @typedef {{ id: string, title: string, facts: Fact[], question: string, second: Step | null,
 *   actions: Action[], state: CardState, fetch: string | null, start?: StageRef, asks?: Asked }} Card
 *   fetch: a page the mod reads on the first "tak" to build the second step (E6, the price list);
 *   such a card has no actions until withSecond gives it the ones its second "tak" runs
 * @typedef {{ kind: 'card', card: Card } | { kind: 'blocked', reason: string }} CardResult
 * @typedef {{ id: string, title: string, files: string[], dependsOn: string[], role: string, runtime: string, model: string, raw?: Record<string, unknown> }} DraftTask
 *   raw: the task as the file holds it, with the fields the panel does not know (`done`, any other)
 * @typedef {{ run: string, tasks: DraftTask[], isEditable: boolean, reason: string, source: string }} CrewDraft
 *   source: the text of zadania.json the draft was made from
 * @typedef {{ id: string, name: string, bytes: number, count: number, question: string, isPicked: boolean }} CleanGroup
 * @typedef {{ path: string, reason: string }} Kept
 * @typedef {{ groups: CleanGroup[], kept: Kept[], error: string }} CleanChoices
 */

const tr = translator(WORDS);

/** A card's title as the person reads it; a title made in another language comes back as it is. @param {string} title */
export const cardTitle = (title) => tr(title);

/** The consent token /relai-stage reads; only a card's send carries it (P-022). */
export const CONSENT_FLAG = '--zgoda-panelu';

/** The clean report as JSON: a closed argv, nothing from a form enters it. */
export const CLEAN_ARGV = Object.freeze(['node', '.claude/relai/tools/clean-work.js', 'raport', '--json']);

/** Closed lists of a crew task, as core/process/crew.js knows them. */
export const ROLES = Object.freeze(['coder', 'tester', 'reviewer']);
export const RUNTIMES = Object.freeze(['claude-code', 'codex', 'cursor']);

const CARD_ID = /^[a-z0-9][a-z0-9-]{5,39}$/;
// As the form of /relai-crew takes it (commands.mjs ONE_MODEL): `claude-opus-5-6[1m]` is one word too
const MODEL = /^[A-Za-z0-9][A-Za-z0-9._/[\]-]*$/;
const TASK_ID = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
/** The only file a card may write: a crew run's task list. */
const CREW_TASKS = /^\.claude\/relai\/work\/CREW\/[A-Za-z0-9][A-Za-z0-9._-]*\/zadania\.json$/;

/** The folder of a crew run's files, relative to the project root. @param {string} run */
export function crewTasksPath(run) {
  return `.claude/relai/work/CREW/${run}/zadania.json`;
}

/**
 * A count with its Polish noun: 1 punkt, 2–4 punkty, 5+ punktów (12–14 too).
 * @param {number} n @param {string} one @param {string} few @param {string} many
 */
export function count(n, one, few, many) {
  if (n === 1) return `1 ${one}`;
  const tens = n % 100;
  const last = n % 10;
  return `${n} ${last >= 2 && last <= 4 && (tens < 12 || tens > 14) ? few : many}`;
}

// ---------- the card ----------

/**
 * A card in its first state. The id is the caller's (it has the clock and randomness); a bad id
 * or an empty action list is an error, because a card that cannot be told apart or sends nothing
 * must not be shown as a decision.
 * @param {{ id: string, title: string, facts: Fact[], question: string, actions: Action[], second?: Step | null, fetch?: string | null, start?: StageRef, asks?: Asked }} c
 * @returns {Card}
 */
export function makeCard(c) {
  if (!CARD_ID.test(String(c.id))) throw new Error(tr`karta: niepoprawne id ${c.id}`);
  const fetch = c.fetch ?? null;
  if (fetch !== null && !c.second) throw new Error(tr`karta z odczytem bez drugiego kroku`);
  if (!Array.isArray(c.actions) || (c.actions.length === 0 && fetch === null)) throw new Error(tr`karta bez działania`);
  return { id: c.id, title: c.title, facts: [...c.facts], question: c.question, second: c.second ?? null, actions: [...c.actions], state: 'open', fetch, ...(c.start ? { start: c.start } : {}), ...(c.asks ? { asks: c.asks } : {}) };
}

/** Does the card say a warning in the step it shows? Such a card is answered where its facts are. @param {Card} card */
export function hasWarning(card) {
  return shown(card).facts.some((f) => f.tone === 'warn');
}

/**
 * Is the card kept in the state still the one that was drawn? Two presses made on one drawing carry
 * the same id and state: the first moves the card, the second no longer finds it.
 * @param {Card | null} kept @param {Card} drawn
 */
export function isSameCard(kept, drawn) {
  return kept !== null && kept.id === drawn.id && kept.state === drawn.state;
}

/**
 * A card in its second step with what that step shows and what its "tak" runs: the step a read
 * of `fetch` produced. Only a card already in its second step moves; any other comes back as it was.
 * @param {Card} card @param {Step} step @param {Action[]} actions
 * @returns {Card}
 */
export function withSecond(card, step, actions) {
  if (card.state !== 'second') return card;
  return { ...card, second: { question: step.question, facts: [...step.facts] }, actions: [...actions] };
}

/**
 * The card after one answer. "nie" cancels from any live state; "tak" moves open → second (when
 * the card has one) → confirmed. A closed card does not move: an answer after the end changes nothing.
 * @param {Card} card @param {'tak' | 'nie'} answer
 * @returns {Card}
 */
export function answer(card, answer) {
  if (card.state === 'confirmed' || card.state === 'cancelled') return card;
  if (answer !== 'tak') return { ...card, state: 'cancelled' };
  if (card.state === 'open' && card.second) return { ...card, state: 'second' };
  return { ...card, state: 'confirmed' };
}

/**
 * What the mod may run now: the card's actions once confirmed, nothing in any other state.
 * @param {Card} card
 * @returns {Action[]}
 */
export function stepsToRun(card) {
  return card.state === 'confirmed' ? [...card.actions] : [];
}

/** The question and facts the card shows in its current state. @param {Card} card @returns {Step} */
export function shown(card) {
  return card.state === 'second' && card.second ? card.second : { question: card.question, facts: card.facts };
}

// ---------- the consent token ----------

/** @param {string} args @param {string} id */
export function withConsent(args, id) {
  if (!CARD_ID.test(id)) throw new Error(tr`zgoda: niepoprawne id ${id}`);
  return [stripConsent(args), CONSENT_FLAG, id].filter((x) => x !== '').join(' ');
}

/**
 * The arguments without any consent token, its value included; the hook runs this on every
 * command it sees (typed or sent by another plugin), so none of them carries a consent.
 * @param {string} args
 */
export function stripConsent(args) {
  return String(args).split(/\s+/).filter((x) => x !== '').reduce((/** @type {{ out: string[], skip: boolean }} */ s, w) => {
    if (s.skip) return { out: s.out, skip: false };
    if (w === CONSENT_FLAG) return { out: s.out, skip: true };
    if (w.startsWith(CONSENT_FLAG + '=')) return s;
    return { out: [...s.out, w], skip: false };
  }, { out: [], skip: false }).out.join(' ');
}

/** @param {string} args */
export function hasConsent(args) {
  return String(args).split(/\s+/).some((w) => w === CONSENT_FLAG || w.startsWith(CONSENT_FLAG + '='));
}

// ---------- the consent file (NOWA_SESJA) ----------

/** Where a card leaves its consent for a stage started in a new session. */
export const CONSENT_DIR = '.claude/relai/zgoda-etapu';

/** How long such a consent counts: the person presses Enter in the new session within it. */
export const CONSENT_TTL_MS = 10 * 60_000;

const TOPIC = /^[A-Za-z0-9_-]+$/;
const STAGE = /^E\d+$/;

/** The consent file of one stage, relative to the project root. @param {string} topic @param {string} stage */
export function consentPath(topic, stage) {
  if (!TOPIC.test(topic) || !STAGE.test(stage)) throw new Error(tr`zgoda: niepoprawny etap ${topic} ${stage}`);
  return `${CONSENT_DIR}/${topic}-${stage}.json`;
}

/**
 * A folder as one spelling: slashes forward, no trailing one, a Windows drive path in lower case.
 * @param {string} p
 */
export function samePath(p) {
  const s = String(p).replace(/\\/g, '/').replace(/\/+$/, '');
  return /^[A-Za-z]:\//.test(s) ? s.toLowerCase() : s;
}

/**
 * The file's text: the card that gave the consent, the stage, the folder and the time.
 * @param {{ card: string, topic: string, stage: string, cwd: string, at: number }} c
 */
export function consentFile(c) {
  if (!CARD_ID.test(c.card)) throw new Error(tr`zgoda: niepoprawne id ${c.card}`);
  consentPath(c.topic, c.stage);
  return JSON.stringify({ card: c.card, topic: c.topic, stage: c.stage, cwd: c.cwd, at: c.at }) + '\n';
}

/**
 * Does the file give the consent for this stage now? Only when it parses, names this stage and
 * this folder, is not older than CONSENT_TTL_MS (nor from the future) and was never used.
 * @param {string | null} text @param {{ now: number, cwd: string, topic: string, stage: string }} w
 * @returns {{ ok: true, card: string } | { ok: false, reason: string }}
 */
export function consentOf(text, w) {
  if (text === null) return { ok: false, reason: tr`brak pliku zgody` };
  /** @type {any} */
  let v;
  try { v = JSON.parse(text); } catch { return { ok: false, reason: tr`plik zgody nieczytelny` }; }
  if (!v || typeof v !== 'object' || typeof v.card !== 'string' || !CARD_ID.test(v.card) || typeof v.at !== 'number') return { ok: false, reason: tr`plik zgody nieczytelny` };
  if (v.topic !== w.topic || v.stage !== w.stage) return { ok: false, reason: tr`zgoda na inny etap` };
  if (typeof v.cwd !== 'string' || samePath(v.cwd) !== samePath(w.cwd)) return { ok: false, reason: tr`zgoda z innego folderu` };
  if (v.usedAt !== undefined) return { ok: false, reason: tr`zgoda już użyta` };
  const age = w.now - v.at;
  if (!(age >= 0 && age <= CONSENT_TTL_MS)) return { ok: false, reason: tr`zgoda wygasła` };
  return { ok: true, card: v.card };
}

/** The file after its one use: the same consent with the time it was used. @param {string} text @param {number} at */
export function usedConsent(text, at) {
  return JSON.stringify({ ...JSON.parse(text), usedAt: at }) + '\n';
}

/**
 * The topic and stage of a /relai-stage typed as the new session has it ("TEMAT EN"); null for any
 * other shape, which no consent file may serve.
 * @param {string} args
 */
export function stageArgs(args) {
  const w = String(args).split(/\s+/).filter((x) => x !== '');
  return w.length === 2 && TOPIC.test(w[0] ?? '') && STAGE.test(w[1] ?? '') ? { topic: w[0] ?? '', stage: w[1] ?? '' } : null;
}

// ---------- the stage card ----------

// SPEC_STATUS names no label for the model, so the plans write it many ways (Aneks F of
// FILM_PREZENTACYJNY): labelled segments, and a bare segment that starts with the model name
const MODEL_LABEL = new RegExp(`^(?:${MODEL_WORDS}|modele|models)\\s*:\\s*`, 'i');
const MODEL_NAME = /^((?:Opus|Sonnet|Haiku|Fable)(?:\s+\d+(?:\.\d+)*)?|gpt-\d[\w.-]*)(?=[\s,]|$)/i;
const MODEL_TAIL = /^(?:,?\s+(?:w|in)\s[^,;]*)?(?:\s+(?:na|at) effort \S+?)?(?:,\s*(?:świeże sesje|fresh sessions?)[^;]*)?$/i; // pl:read

/**
 * The executing model from STATUS.md's metric line: "model wykonawczy: Opus, w Claude Code",
 * "Model wykonawczy etapów: **Opus 5.5 w świeżych sesjach**" or a bare "Opus 5.5 w Claude Code".
 * A segment of the line (split on "·" or "•") is cut before its first bracket; what stays must be
 * one model name of a closed list, optionally followed by "w <tool>" (comma allowed), "na effort
 * <level>" and "świeże sesje …" — a closed list of tails (C1-8). Several models, an unknown name or
 * no such segment — null, never a guess.
 * @param {string} statusMd
 * @returns {string | null}
 */
export function requiredModel(statusMd) {
  // The metric line may be wrapped in Markdown: its whole paragraph, joined
  const metric = String(statusMd).split(/\r?\n\s*\r?\n/).find((p) => /PLAN\.(?:html|md)/.test(p))?.replace(/\s*\r?\n\s*/g, ' ') ?? '';
  const segments = metric.split(/[·•]/).map((s) => s.replace(/\*\*/g, '').trim());
  const labelled = segments.filter((s) => MODEL_LABEL.test(s));
  const candidates = labelled.length > 0 ? labelled.map((s) => s.replace(MODEL_LABEL, '')) : segments;
  for (const c of candidates) {
    const v = (c.split('(')[0] ?? '').trim();
    const m = v.match(MODEL_NAME);
    if (m && m[1] && MODEL_TAIL.test(v.slice(m[1].length))) return m[1];
  }
  return null;
}

// The stage prompt names its one executor (SPEC_PROMPT_ETAPU): the header first, then the control line
const PROMPT_MODEL = [/(?:Wykonawca|Executor|Executing model):\s*\*\*([^*]+)\*\*/, /(?:w tym narzędziu|in this tool):\s*\*\*([^*]+)\*\*/]; // pl:read
const ANY_MODEL = /\b(?:Opus|Sonnet|Haiku|Fable|gpt-\d)/gi;

/**
 * The model of one stage: its prompt, else the plan's metric line. A plan may name two ("Opus 5.6,
 * etapy mechaniczne Sonnet 5.6"), and only the prompt says which one this stage is for. Two models in
 * the prompt's own words count as none — never a guess.
 * @param {string | null | undefined} promptText
 * @param {string} statusMd
 * @returns {string | null}
 */
export function stageModel(promptText, statusMd) {
  const text = String(promptText ?? '').replace(/\s*\r?\n(?:>\s?)?\s*/g, ' ');
  for (const re of PROMPT_MODEL) {
    const v = (text.match(re)?.[1] ?? '').split('(')[0]?.trim().replace(/^Claude\s+/i, '') ?? '';
    const name = v.match(MODEL_NAME)?.[1];
    if (name && v.match(ANY_MODEL)?.length === 1) return name;
  }
  return requiredModel(statusMd);
}

/** Weight of a class: a session of the same or a higher one works on (CLAUDE.md, "Reguły procesu"). */
const CLASS_RANK = Object.freeze({ cheap: 0, balanced: 1, strong: 2 });
const FAMILY = /^(opus|sonnet|haiku|fable)((?: \d{1,2}){0,2})(?: |$)/;

/**
 * The models of a MODELE-<tool>.md list: "strong: Opus 5.6 | alias: opus | id: claude-opus-5-6 | …".
 * Any other line is skipped (the list's own parsing rules: a class outside the three is silence).
 * @param {string | null} md
 * @returns {{ cls: 'strong' | 'balanced' | 'cheap', name: string, alias: string, id: string }[]}
 */
export function modelList(md) {
  /** @type {{ cls: 'strong' | 'balanced' | 'cheap', name: string, alias: string, id: string }[]} */
  const out = [];
  for (const line of String(md ?? '').split(/\r?\n/)) {
    const m = line.match(/^(strong|balanced|cheap):\s*([^|<]+?)\s*\|(.*)$/);
    if (!m || !m[2]) continue;
    const field = (/** @type {string} */ key) => {
      const v = (m[3] ?? '').split('|').map((x) => x.trim()).find((x) => x.startsWith(key + ':'))?.slice(key.length + 1).trim() ?? '';
      return v === '-' ? '' : v;
    };
    out.push({ cls: /** @type {'strong' | 'balanced' | 'cheap'} */ (m[1]), name: m[2], alias: field('alias'), id: field('id') });
  }
  return out;
}

/** "opus" and [5, 6] from any spelling of a Claude model; null for another name. @param {string} name */
function familyOf(name) {
  const m = words(name).trim().match(FAMILY);
  return m && m[1] ? { family: m[1], version: (m[2] ?? '').trim().split(' ').filter(Boolean).map(Number) } : null;
}

/**
 * The class of a model by the list: the entry it names, else the class of its family when the list
 * holds that family in the same or a newer version (Opus 5.5 beside Opus 5.6). A model newer than
 * the list, or of no family on it, is null: never a guess.
 * @param {string | null} model @param {ReturnType<typeof modelList>} list
 * @returns {'strong' | 'balanced' | 'cheap' | null}
 */
export function classOf(model, list) {
  if (!model || !String(model).trim()) return null;
  const own = words(model);
  const named = list.find((x) => [x.name, x.id, x.alias].some((n) => n !== '' && words(n) === own));
  if (named) return named.cls;
  const f = familyOf(model);
  if (!f) return null;
  const isCovered = (/** @type {number[]} */ listed) => {
    for (let i = 0; i < Math.max(listed.length, f.version.length); i++) {
      const d = (listed[i] ?? 0) - (f.version[i] ?? 0);
      if (d !== 0) return d > 0;
    }
    return true;
  };
  return list.find((x) => { const y = familyOf(x.name); return y !== null && y.family === f.family && isCovered(y.version); })?.cls ?? null;
}

/**
 * The card's word on the model: a warning only when the session's class is lower than the plan's
 * (C1-8); the same or a higher class works on; what cannot be compared is said, without advice.
 * @param {string | null} required @param {string | null} session @param {string | null} modelsMd
 * @returns {Fact}
 */
export function modelFact(required, session, modelsMd) {
  const label = 'Model';
  if (!required) return { label, value: (session ? tr`sesja: ${session}; ` : '') + tr`plan nie wskazuje modelu` };
  const match = modelMatch(required, session);
  if (match === 'unknown') return { label, value: tr`plan wymaga: ${required}; modelu sesji nie odczytano` };
  if (match === 'match') return { label, value: tr`${session} — zgodny z planem (${required})`, tone: 'ok' };
  const list = modelList(modelsMd);
  const have = classOf(session, list);
  const want = classOf(required, list);
  if (have === null || want === null) {
    const why = list.length === 0 ? tr`brak listy modeli` : tr`na liście modeli z ${listDate(modelsMd) ?? tr`nieznanego dnia`} nie ma: ${have === null ? session : required}`;
    return { label, value: tr`sesja: ${session}, plan wymaga: ${required} — klas nie porównano (${why})` };
  }
  if (CLASS_RANK[have] < CLASS_RANK[want]) return { label, value: tr`sesja: ${session} (${have}), plan wymaga: ${required} (${want}) — przełącz przed startem`, tone: 'warn' };
  return { label, value: tr`sesja: ${session} (${have}), plan wskazuje: ${required} (${want}) — ${have === want ? tr`ta sama klasa` : tr`wyższa klasa`}, można zaczynać`, tone: 'ok' };
}

/** A model's words, the context window's suffix ("[1m]") left out. @param {string} s */
const words = (s) => ' ' + String(s).toLowerCase().replace(/\[[^\]]*\]/g, '').trim().replace(/^claude[-\s]/, '').replace(/[-_.\s/]+/g, ' ').trim() + ' ';

/**
 * Does the session's model (as /model shows it, or its id) name the required one? "Opus" is met
 * by "Opus 5.5" and "claude-opus-5-5"; "Opus 5.5" by both, not by "Opus 6". Unknown when either
 * side is missing — never a guess.
 * @param {string | null} required @param {string | null} session
 * @returns {'match' | 'mismatch' | 'unknown'}
 */
export function modelMatch(required, session) {
  if (!required || !session || !String(session).trim()) return 'unknown';
  return words(session).includes(words(required)) ? 'match' : 'mismatch';
}

/**
 * The stage a start without arguments takes: the one GOTOWY DO STARTU, else the one W TOKU
 * (the command then asks "dokończyć czy od nowa").
 * @param {ReturnType<typeof parseStatus>['stages']} stages @param {string | null} wanted
 */
function stageOf(stages, wanted) {
  if (wanted) return stages.find((s) => s.id === wanted) ?? null;
  return stages.find((s) => s.status === 'GOTOWY DO STARTU') ?? stages.find((s) => s.status === 'W TOKU') ?? null;
}

/** The id of the stage a card would start, null when none; the mod reads its prompt by it. @param {string} statusMd @param {string | null} wanted */
export function stageToStart(statusMd, wanted) {
  return stageOf(parseStatus(statusMd).stages, wanted)?.id ?? null;
}

/** The topic from a STATUS.md path: the plan folder. @param {string} statusPath */
export function topicOf(statusPath) {
  const parts = String(statusPath).replace(/\\/g, '/').split('/');
  return parts.length >= 2 ? parts[parts.length - 2] ?? '' : '';
}

/** "E5 z E9": the highest stage number of the table. @param {{ id: string }[]} stages @param {string} id */
function ofAll(stages, id) {
  const top = Math.max(...stages.map((s) => Number(s.id.slice(1)) || 0));
  return tr`${id} z E${top}`;
}

/**
 * The working folder from the prompt's "Zakres etapu" opening line, else derived from topic and
 * stage and said so.
 * @param {string | null} promptText @param {string} topic @param {string} id
 */
export function workDir(promptText, topic, id) {
  const m = String(promptText ?? '').match(/(?:Katalog roboczy tego etapu|Work(?:ing)? (?:directory|folder) (?:of|for) this stage):\s*`([^`]+)`/i);
  if (m && m[1]) return { path: m[1], isDerived: false };
  return { path: `.claude/relai/work/${topic}/${id}/`, isDerived: true };
}

/** Boxes of the prompt's "Weryfikacja" section only. @param {string | null} promptText */
export function verificationCount(promptText) {
  if (promptText === null) return null;
  const lines = String(promptText).split(/\r?\n/);
  const start = lines.findIndex((l) => SECTIONS.verification.test(l));
  if (start < 0) return 0;
  const end = lines.findIndex((l, i) => i > start && /^## /.test(l));
  return checklistItems(lines.slice(start, end < 0 ? undefined : end).join('\n'), 'v').length;
}

/**
 * What the card says of the chat. A new session is opened by the app's own start_session when the
 * app offers it ('app'), else by a deep link the person sends with Enter ('link').
 * @param {boolean} isFresh @param {boolean} isNew @param {'link' | 'app'} via
 */
function chatWords(isFresh, isNew, via) {
  if (isNew) {
    return via === 'app'
      ? tr`nowa, obok tej — zapyta tam o start; ta sesja zostaje`
      : tr`nowa, w osobnym oknie — komenda czeka w polu, Enter tam; ta sesja zostaje; zgoda ważna 10 min`;
  }
  return isFresh ? tr`świeża — /clear, potem komenda etapu` : tr`ta — komenda idzie do czatu tej sesji`;
}

/**
 * The /relai-stage card from real files. Blocked, with the reason, when the command would not
 * start a stage anyway: plan waiting for acceptance, no stage to start, the asked stage absent.
 * isNew (NOWA_SESJA): the card's one step opens a new session; isFresh then means nothing.
 * @param {{ id: string, statusMd: string, statusPath: string, promptText: string | null,
 *   stage?: string | null, sessionModel: string | null, modelsMd?: string | null, isActive?: boolean,
 *   isFresh: boolean, isNew?: boolean, via?: 'link' | 'app' }} x
 *   modelsMd: the tool's model list (MODELE-claude-code.md); isActive: the plan is the active one
 * @returns {CardResult}
 */
export function stageCard(x) {
  const { planStatus, stages } = parseStatus(x.statusMd);
  const topic = topicOf(x.statusPath);
  if (planStatus === 'DO AKCEPTACJI') return { kind: 'blocked', reason: tr`plan ${topic} czeka na akceptację — żaden etap nie startuje` };
  const s = stageOf(stages, x.stage ?? null);
  if (!s) return { kind: 'blocked', reason: x.stage ? tr`w planie ${topic} nie ma etapu ${x.stage}` : tr`plan ${topic} nie ma etapu do startu` };
  // The consent file is named by them: a name it cannot carry is said now, not after "Tak" (review)
  if (x.isNew === true && !(TOPIC.test(topic) && STAGE.test(s.id))) return { kind: 'blocked', reason: tr`nowa sesja nie przyjmie ${topic} ${s.id} — wybierz sesję „świeża”` };
  const dir = workDir(x.promptText, topic, s.id);
  const checks = verificationCount(x.promptText);
  const prompt = promptLink(x.statusMd, s.id, x.statusPath);
  /** @type {Fact[]} */
  const facts = [
    modelFact(stageModel(x.promptText, x.statusMd), x.sessionModel, x.modelsMd ?? null),
    { label: 'Plan', value: `${topic} · ${planStatus === null ? tr`status nierozpoznany` : language() === 'en' ? statusWords(planStatus) : planStatus}` },
    { label: tr`Etap`, value: `${ofAll(stages, s.id)} · ${s.name} · ${statusWords(s.status)}`, ...(s.status === 'GOTOWY DO STARTU' ? {} : { tone: /** @type {const} */ ('warn') }) },
    { label: tr`Katalog roboczy`, value: dir.isDerived ? tr`${dir.path} (prompt go nie podaje)` : dir.path },
    { label: tr`Weryfikacja`, value: checks === null ? tr`brak promptu etapu — komenda go wygeneruje` : tr.count(checks, 'punkt', 'punkty', 'punktów') },
    { label: tr`Sesja`, value: chatWords(x.isFresh, x.isNew === true, x.via ?? 'link') },
  ];
  if (s.status === 'W TOKU') facts.push({ label: tr`Uwaga`, value: tr`etap w toku — komenda zapyta: dokończyć czy od nowa`, tone: 'warn' });
  const args = withConsent(`${topic} ${s.id}`, x.id);
  /** @type {Action[]} */
  const actions = x.isNew === true
    ? [{ kind: 'newSession', command: 'relai-stage', args: `${topic} ${s.id}`, topic, stage: s.id, name: s.name, card: x.id }]
    : [...(x.isFresh ? [/** @type {Action} */ ({ kind: 'clear' })] : []), { kind: 'command', command: 'relai-stage', args }];
  const start = { topic, stage: s.id, statusPath: x.statusPath, status: s.status, isActive: x.isActive === true };
  return { kind: 'card', card: makeCard({ id: x.id, title: tr`Start etapu ${s.id}` + (prompt ? '' : tr` (bez promptu)`), facts, question: tr`Zaczynamy?`, actions, start }) };
}

const CLOSED_STAGE = ['ZREALIZOWANY', 'POMINIĘTY'];

/** Whether STATUS.md has the stage closed. @param {string} statusMd @param {string} id */
export function isClosedStage(statusMd, id) {
  return parseStatus(statusMd).stages.some((s) => s.id === id && CLOSED_STAGE.includes(s.status));
}

/**
 * The stage a card starts; null for any other card. A card kept from before 0.26 carries no `start`:
 * its stage is read from its action, with no status it stood at.
 * @param {Card} card
 * @returns {StageRef | null}
 */
export function stageRef(card) {
  if (card.start) return card.start;
  for (const a of card.actions) {
    const args = a.kind === 'newSession' ? { topic: a.topic, stage: a.stage }
      : a.kind === 'command' && a.command === 'relai-stage' ? stageArgs(stripConsent(a.args)) : null;
    if (args) return { ...args, statusPath: `docs/plany/${args.topic}/STATUS.md`, status: '', isActive: false };
  }
  return null;
}

/**
 * Why a stage card no longer holds, from the files as they are now; '' when it does: its plan gone
 * from its place, another plan active, the stage gone or closed since the card was made. A stage
 * already closed when the card was made is the person's own choice, and the command asks about it.
 * @param {StageRef} ref @param {string | null} statusMd
 * @param {{ kind: string, statusPath?: string }} active  parseActivePlan of CLAUDE.md
 */
export function staleStage(ref, statusMd, active) {
  if (ref.isActive && active.kind === 'plan' && active.statusPath !== ref.statusPath) return tr`aktywny plan to już nie ${ref.topic}`;
  if (ref.isActive && active.kind === 'none') return tr`plan ${ref.topic} nie jest już aktywny`;
  if (statusMd === null) return tr`nie można odczytać ${ref.statusPath} — plan mógł trafić do archiwum`;
  const now = parseStatus(statusMd).stages.find((s) => s.id === ref.stage);
  if (!now) return tr`w planie ${ref.topic} nie ma już etapu ${ref.stage}`;
  if (CLOSED_STAGE.includes(now.status) && now.status !== ref.status) return tr`etap ${ref.stage} jest już ${statusWords(now.status)}`;
  return '';
}

// ---------- a session phrase ----------

/**
 * The card of a phrase that changes the project (B3 nr 13): the exact text that goes to the chat
 * and what the cheat sheet says it does.
 * @param {string} id @param {string} text @param {string} effect
 * @returns {CardResult}
 */
export function phraseCard(id, text, effect) {
  if (!text.trim()) return { kind: 'blocked', reason: tr`pusta fraza` };
  /** @type {Fact[]} */
  const facts = [{ label: tr`Do czatu`, value: text }, ...(effect ? [{ label: tr`Co się stanie`, value: effect }] : [])];
  return { kind: 'card', card: makeCard({ id, title: tr`Fraza „${text}”`, facts, question: tr`Wysłać do czatu?`, actions: [{ kind: 'submit', text }] }) };
}

/** The text of the stage prompt to copy: the command a fresh session runs, without consent. @param {string} statusPath @param {string} stage */
export function copyText(statusPath, stage) {
  return `/relai-stage ${topicOf(statusPath)} ${stage}`;
}

// ---------- the crew draft ----------

/** @param {unknown} x @returns {string[]} */
const strings = (x) => (Array.isArray(x) ? x.filter((v) => typeof v === 'string') : []);

const STARTED = pl('przebieg wystartował — pliki przebiegu nietknięte');

/** The fields the editor knows, in the shapes it needs. @param {Record<string, any>} t */
const knownFields = (t) => ({
  id: String(t.id), title: typeof t.title === 'string' ? t.title : '', files: strings(t.files), dependsOn: strings(t.dependsOn),
  role: typeof t.role === 'string' ? t.role : '', runtime: typeof t.runtime === 'string' ? t.runtime : '', model: typeof t.model === 'string' ? t.model : '',
});

/** @param {any} t */
const hasId = (t) => Boolean(t) && typeof t === 'object' && typeof t.id === 'string' && t.id.trim() !== '';

/**
 * A run's tasks as a draft. Editable only before the start: a run with a manifest.json is
 * running or done, and its files stay untouched (E5, 1c). A task without an id closes the draft:
 * it could be neither shown nor kept (C1-4).
 * @param {string} run @param {string | null} tasksText @param {string | null} manifestText
 * @returns {CrewDraft}
 */
export function crewDraft(run, tasksText, manifestText) {
  /** @type {unknown} */
  let raw;
  try { raw = tasksText === null ? undefined : JSON.parse(tasksText); } catch { raw = undefined; }
  const source = tasksText ?? '';
  if (!Array.isArray(raw)) return { run, tasks: [], isEditable: false, reason: tr`zadania.json nieczytelny`, source };
  const tasks = raw.filter(hasId).map((t) => ({ ...knownFields(t), raw: t }));
  if (manifestText !== null) return { run, tasks, isEditable: false, reason: tr(STARTED), source };
  const nameless = raw.findIndex((t) => !hasId(t));
  if (nameless >= 0) return { run, tasks, isEditable: false, reason: tr`zadanie nr ${nameless + 1} w zadania.json nie ma pola id`, source };
  return { run, tasks, isEditable: true, reason: '', source };
}

/** The run a path of a crew's task list belongs to, null for any other path. @param {string} path */
export function runOfTasks(path) {
  return CREW_TASKS.test(path) ? path.split('/').at(-2) ?? null : null;
}

/**
 * Why a crew's task list must not be written now, from the files just before the write; '' when it
 * may be: the run started, or its file moved since the draft was opened (C1-3).
 * @param {{ isStarted: boolean, tasksText: string | null, expected?: string }} x
 */
export function crewWriteBlock(x) {
  if (x.isStarted) return tr(STARTED);
  if (x.expected === undefined) return tr`karta powstała przed aktualizacją panelu`;
  if (x.tasksText !== x.expected) return tr`zadania.json zmienił się od otwarcia edycji`;
  return '';
}

/**
 * Validate one field's value; '' when fine, else the reason.
 * @param {'role' | 'runtime' | 'model' | 'title' | 'files' | 'dependsOn'} key @param {unknown} value
 */
function badValue(key, value) {
  if (key === 'role') return ROLES.includes(/** @type {string} */ (value)) ? '' : tr`rola spoza listy: ${value}`;
  if (key === 'runtime') return RUNTIMES.includes(/** @type {string} */ (value)) ? '' : tr`narzędzie spoza listy: ${value}`;
  if (key === 'model') return value === '' || MODEL.test(String(value)) ? '' : tr`niepoprawna nazwa modelu: ${value}`;
  if (key === 'title') return typeof value === 'string' && !/[\r\n]/.test(value) ? '' : tr`tytuł z łamaniem wiersza`;
  const arr = strings(value);
  if (!Array.isArray(value) || arr.length !== value.length) return tr`lista z wartością niebędącą tekstem`;
  if (key === 'files') return arr.some((f) => f.split(/[\\/]/).includes('..')) ? tr`ścieżka wychodzi poza projekt` : '';
  return '';
}

/**
 * The draft with one task's field changed; an error (and the draft unchanged) when it is closed,
 * the task is absent or the value fails its list.
 * @param {CrewDraft} d @param {string} id @param {'role' | 'runtime' | 'model' | 'title' | 'files' | 'dependsOn'} key @param {unknown} value
 * @returns {{ draft: CrewDraft, error: string }}
 */
export function setTask(d, id, key, value) {
  if (!d.isEditable) return { draft: d, error: d.reason || tr`szkic zamknięty` };
  if (!d.tasks.some((t) => t.id === id)) return { draft: d, error: tr`nie ma zadania ${id}` };
  const bad = badValue(key, value);
  if (bad) return { draft: d, error: bad };
  const v = Array.isArray(value) ? [...value] : value;
  return { draft: { ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...t, [key]: v } : t)) }, error: '' };
}

/**
 * @param {CrewDraft} d @param {DraftTask} task
 * @returns {{ draft: CrewDraft, error: string }}
 */
export function addTask(d, task) {
  if (!d.isEditable) return { draft: d, error: d.reason || tr`szkic zamknięty` };
  if (!TASK_ID.test(task.id)) return { draft: d, error: tr`niepoprawne id zadania: ${task.id}` };
  if (d.tasks.some((t) => t.id === task.id)) return { draft: d, error: tr`powtórzone id: ${task.id}` };
  for (const key of /** @type {const} */ (['role', 'runtime', 'model', 'title', 'files', 'dependsOn'])) {
    const bad = badValue(key, task[key]);
    if (bad) return { draft: d, error: bad };
  }
  return { draft: { ...d, tasks: [...d.tasks, { ...task, files: [...task.files], dependsOn: [...task.dependsOn] }] }, error: '' };
}

/** The draft without a task; the others lose their dependency on it. @param {CrewDraft} d @param {string} id */
export function removeTask(d, id) {
  if (!d.isEditable) return { draft: d, error: d.reason || tr`szkic zamknięty` };
  return { draft: { ...d, tasks: d.tasks.filter((t) => t.id !== id).map((t) => ({ ...t, dependsOn: t.dependsOn.filter((x) => x !== id) })) }, error: '' };
}

/** Waves of the draft by the rule the run uses. @param {CrewDraft} d */
export function draftWaves(d) {
  return crewWaves(d.tasks);
}

/**
 * A task as the file will hold it: the object it was read from with only the edited fields changed,
 * so what the panel does not know (`done`, any other field) stays (C1-4).
 * @param {DraftTask} t
 */
function taskToWrite(t) {
  const { raw, ...fields } = t;
  if (!raw) return fields;
  const before = /** @type {Record<string, unknown>} */ (knownFields(raw));
  const edited = Object.entries(fields).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(before[k]));
  return { ...raw, ...Object.fromEntries(edited) };
}

/** The draft as zadania.json, two-space JSON with a newline. @param {CrewDraft} d */
export function serializeDraft(d) {
  return JSON.stringify(d.tasks.map(taskToWrite), null, 2) + '\n';
}

/**
 * The card that approves a draft: the panel writes zadania.json and tells the chat. Blocked while
 * the waves have an error (a cycle) or the draft is closed.
 * @param {string} id @param {CrewDraft} d
 * @returns {CardResult}
 */
export function crewCard(id, d) {
  if (!d.isEditable) return { kind: 'blocked', reason: d.reason };
  const tasksPath = crewTasksPath(d.run);
  if (!CREW_TASKS.test(tasksPath)) return { kind: 'blocked', reason: tr`niepoprawna nazwa przebiegu: ${d.run}` };
  const w = draftWaves(d);
  if (w.error) return { kind: 'blocked', reason: w.error };
  const facts = w.waves.map((wave, i) => ({ label: tr`Fala ${i + 1}`, value: wave.map((tid) => {
    const t = d.tasks.find((x) => x.id === tid);
    return `${tid} @${t?.runtime || '?'}/${t?.role || '?'}${t?.model ? ' [' + t.model + ']' : ''}`;
  }).join(', ') }));
  const text = tr`Załoga, przebieg ${d.run}: skład zatwierdzony w panelu (${tr.count(d.tasks.length, 'zadanie', 'zadania', 'zadań')}, ${tr.count(w.waves.length, 'fala', 'fale', 'fal')}) i zapisany w ${tasksPath}. Zaczynamy według tego pliku.`;
  return { kind: 'card', card: makeCard({ id, title: tr`Załoga ${d.run}`, facts, question: tr`Zapisać skład i zacząć?`, actions: [{ kind: 'write', path: tasksPath, text: serializeDraft(d), expected: d.source }, { kind: 'submit', text }] }) };
}

// ---------- the clean list ----------

/** @param {number} b */
const mb = (b) => decimal((b / (1024 * 1024)).toFixed(2)) + ' MB';

/**
 * The groups of the clean report, none picked; protected entries listed apart with their reason.
 * @param {string | null} reportText
 * @returns {CleanChoices}
 */
export function cleanChoices(reportText) {
  /** @type {any} */
  let r;
  try { r = reportText === null ? null : JSON.parse(reportText); } catch { r = null; }
  if (!r || !Array.isArray(r.grupy)) return { groups: [], kept: [], error: tr`raport sprzątania nieczytelny` };
  const groups = r.grupy.filter((/** @type {any} */ g) => g && typeof g.id === 'string').map((/** @type {any} */ g) => ({
    id: g.id, name: String(g.nazwa ?? g.id), bytes: Number(g.bajty) || 0, count: Array.isArray(g.pozycje) ? g.pozycje.length : 0,
    question: String(g.pytanie ?? ''), isPicked: false,
  }));
  const kept = (Array.isArray(r.chronione) ? r.chronione : []).map((/** @type {any} */ p) => ({
    path: String(p?.wzgledna ?? p?.sciezka ?? '?'), reason: String(p?.chronione?.powod ?? tr`chronione`),
  }));
  return { groups, kept, error: '' };
}

/** @param {CleanChoices} c @param {string} id @returns {CleanChoices} */
export function togglePick(c, id) {
  return { ...c, groups: c.groups.map((g) => (g.id === id ? { ...g, isPicked: !g.isPicked } : g)) };
}

/**
 * The card for picked groups: /relai-clean runs with the decision in its argument. Blocked when
 * nothing is picked — there is nothing to confirm.
 * @param {string} id @param {CleanChoices} c
 * @returns {CardResult}
 */
export function cleanCard(id, c) {
  const picked = c.groups.filter((g) => g.isPicked);
  if (!picked.length) return { kind: 'blocked', reason: tr`nic nie zaznaczono` };
  const left = c.groups.filter((g) => !g.isPicked);
  const total = picked.reduce((s, g) => s + g.bytes, 0);
  /** @type {Fact[]} */
  const facts = picked.map((g) => ({ label: tr`Skasować`, value: `${g.name} — ${tr.count(g.count, 'poz.', 'poz.', 'poz.')}, ${mb(g.bytes)}`, tone: /** @type {const} */ ('warn') }));
  if (left.length) facts.push({ label: tr`Zostaje`, value: left.map((g) => g.name).join('; ') });
  // The command itself, the decision as its argument: the host refuses a prompt that begins with
  // "/" from a plugin (2.1.293, P-022), and the command's own procedure must load with it
  const args = [
    tr`decyzja z karty panelu, potwierdzona przez człowieka: skasować grupy ${picked.map((g) => '`' + g.id + '`').join(', ')} (${mb(total)})`,
    left.length ? tr`; zostawić tym razem ${left.map((g) => '`' + g.id + '`').join(', ')}` : '',
    tr`; grupy chronione bez zmian`,
  ].join('');
  return { kind: 'card', card: makeCard({ id, title: tr`Sprzątanie artefaktów`, facts, question: tr`Skasować ${tr.count(picked.length, 'grupę', 'grupy', 'grup')} (${mb(total)})?`, actions: [{ kind: 'command', command: 'relai-clean', args }] }) };
}

// ---------- /relai-update and /relai-models ----------

/** "Wersja RelAI:" (English "RelAI version:") from the project's settings; null when absent. @param {string | null} md */
export function projectVersion(md) {
  const line = String(md ?? '').split(/\r?\n/).find((l) => /(?:Wersja RelAI|RelAI version):/.test(l));
  const m = line ? line.match(/(?:Wersja RelAI|RelAI version):\**\s*\**\s*(\d+\.\d+\.\d+)/) : null;
  return m && m[1] ? m[1] : null;
}

/** "list-date:" of a MODELE file; null when absent. @param {string | null} md */
export function listDate(md) {
  const m = String(md ?? '').match(/^list-date:\s*(\d{4}-\d{2}-\d{2})/m);
  return m && m[1] ? m[1] : null;
}

/**
 * The card that sends /relai-update or /relai-models; the choice of changes stays in the chat.
 * @param {string} id @param {'relai-update' | 'relai-models'} command @param {Fact[]} facts
 * @returns {CardResult}
 */
export function commandCard(id, command, facts) {
  const question = command === 'relai-update' ? tr`Uruchomić aktualizację? Zmiany wybierzesz w czacie.` : tr`Odświeżyć listę modeli? Komenda zapyta o ruch sieciowy.`;
  return { kind: 'card', card: makeCard({ id, title: '/' + command, facts, question, actions: [{ kind: 'command', command, args: '' }] }) };
}

/** Whole days between two YYYY-MM-DD dates (b − a); null when either is not a date. @param {string | null} a @param {string | null} b */
export function daysBetween(a, b) {
  if (!a || !b) return null;
  const t = (/** @type {string} */ s) => Date.parse(s + 'T00:00:00Z');
  const d = (t(b) - t(a)) / 86400000;
  return Number.isFinite(d) ? Math.round(d) : null;
}
