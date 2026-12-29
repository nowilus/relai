// RelAI core / panel: context-use — what takes the room of the conversation, for the section "Kontekst" of "Koszty"
// (USPRAWNIENIA_PANELU E6). Reads what `$.session.usage({ breakdown: 'summary' })` answers: rows are told apart by `kind`
// and `id`, never by the English `name`. Pure functions; same ESM rule and same copy as plan-state.mjs.
//
// Measured 2026-12-24 (one session on each version): 2.1.295 sends the rows without `id`, 2.1.353 and 2.1.355 with it.
// The attachments of `messageBreakdown` do not add up to the row they belong to (71 k beside a row of 13 k: the system
// prompt is counted in them again), so they never stand among the heaviest things.

import { pl } from './lang.mjs';

/** @typedef {'rules' | 'tool' | 'mcp' | 'agent' | 'skill' | 'person' | 'claude'} ThingKind */
/** @typedef {{ id: string, name: string, tokens: number }} ContextRow */
/** @typedef {{ kind: ThingKind, name: string, tokens: number }} ContextThing */
/** @typedef {{ window: number, used: number, compactAt: number | null, isCompacting: boolean, rows: ContextRow[], heaviest: ContextThing[] }} ContextUse */

const ROW_NAMES = Object.freeze({
  messages: pl('Rozmowa'),
  system_prompt: pl('Instrukcje Claude Code'),
  system_tools: pl('Opisy narzędzi'),
  mcp_tools: pl('Narzędzia z dołączonych usług'),
  mcp_instructions: pl('Instrukcje dołączonych usług'),
  custom_agents: pl('Opisy agentów'),
  memory_files: pl('Pliki z zasadami'),
  skills: pl('Opisy umiejętności'),
});
const OTHER = 'other';
const OTHER_NAME = pl('Pozostałe');
const HEAVIEST = 3;

const sizeOf = (/** @type {unknown} */ n) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0);
const listOf = (/** @type {unknown} */ x) => (Array.isArray(x) ? x.filter((i) => i && typeof i === 'object') : []);
const lastOf = (/** @type {unknown} */ path) => String(path ?? '').split(/[\\/]/).filter(Boolean).pop() ?? '';

// Where compaction runs: `autoCompactThreshold` is the effective window less a 13 k buffer and leaves
// CLAUDE_AUTOCOMPACT_PCT_OVERRIDE out, while compaction takes min(floor(effective × pct / 100), effective − 13 k)
// (P-046, read in 2.1.295; the same rule stands in cache-keeper/hooks/rings.ts)
const COMPACT_BUFFER = 13_000;

/**
 * The size at which Claude shortens the conversation by itself; null when it is not known.
 * @param {unknown} engine  autoCompactThreshold @param {string | undefined} pctOverride
 */
export function compactThreshold(engine, pctOverride) {
  const at = sizeOf(engine);
  if (!at) return null;
  const pct = pctOverride === undefined ? NaN : parseFloat(pctOverride);
  return pct > 0 && pct <= 100 ? Math.min(Math.floor((at + COMPACT_BUFFER) * (pct / 100)), at) : at;
}

/** The rows that take room, the heaviest first; one this build does not know goes to "Pozostałe". @param {any[]} categories @returns {ContextRow[]} */
function rowsOf(categories) {
  const used = categories.filter((c) => c.kind === 'used' && sizeOf(c.tokens));
  const known = used.filter((c) => Object.hasOwn(ROW_NAMES, c.id)).map((c) => ({ id: c.id, name: ROW_NAMES[/** @type {keyof typeof ROW_NAMES} */ (c.id)], tokens: c.tokens }));
  const rest = used.filter((c) => !Object.hasOwn(ROW_NAMES, c.id)).reduce((sum, c) => sum + c.tokens, 0);
  return [...known, ...(rest ? [{ id: OTHER, name: OTHER_NAME, tokens: rest }] : [])].sort((a, b) => b.tokens - a.tokens);
}

/** Single things inside the window, the heaviest first. @param {any} b @returns {ContextThing[]} */
function heaviestOf(b) {
  const said = b.messageBreakdown && typeof b.messageBreakdown === 'object' ? b.messageBreakdown : {};
  /** @type {ContextThing[]} */
  const all = [
    ...listOf(b.memoryFiles).map((f) => ({ kind: /** @type {const} */ ('rules'), name: lastOf(f.path), tokens: sizeOf(f.tokens) })),
    ...listOf(said.toolCallsByType).map((t) => ({ kind: /** @type {const} */ ('tool'), name: String(t.name ?? ''), tokens: sizeOf(t.callTokens) + sizeOf(t.resultTokens) })),
    ...listOf(b.mcpTools).filter((t) => t.isLoaded === true).map((t) => ({ kind: /** @type {const} */ ('mcp'), name: lastOf(String(t.name ?? '').replaceAll('__', '/')), tokens: sizeOf(t.tokens) })),
    ...listOf(b.agents).map((a) => ({ kind: /** @type {const} */ ('agent'), name: String(a.agentType ?? ''), tokens: sizeOf(a.tokens) })),
    ...listOf(b.skills?.skillFrontmatter).map((s) => ({ kind: /** @type {const} */ ('skill'), name: String(s.name ?? ''), tokens: sizeOf(s.tokens) })),
    { kind: /** @type {const} */ ('person'), name: pl('Twoje wiadomości'), tokens: sizeOf(said.userMessageTokens) },
    { kind: /** @type {const} */ ('claude'), name: pl('Odpowiedzi Claude'), tokens: sizeOf(said.assistantMessageTokens) },
  ];
  return all.filter((x) => x.tokens && x.name).sort((x, y) => y.tokens - x.tokens).slice(0, HEAVIEST);
}

/**
 * What the section shows, or null when the engine tells too little for it: no breakdown, no window, rows without `id`.
 * @param {any} breakdown  usage().context.breakdown @param {string | undefined} [pctOverride]  CLAUDE_AUTOCOMPACT_PCT_OVERRIDE
 * @returns {ContextUse | null}
 */
export function contextUse(breakdown, pctOverride) {
  if (!breakdown || typeof breakdown !== 'object') return null;
  const window = sizeOf(breakdown.rawMaxTokens);
  const categories = listOf(breakdown.categories);
  if (!window || !categories.some((c) => c.kind === 'used' && Object.hasOwn(ROW_NAMES, c.id))) return null;
  const rows = rowsOf(categories);
  const isCompacting = breakdown.isAutoCompactEnabled === true;
  return {
    window, rows, isCompacting,
    used: rows.reduce((sum, r) => sum + r.tokens, 0),
    compactAt: isCompacting ? compactThreshold(breakdown.autoCompactThreshold, pctOverride) : null,
    heaviest: heaviestOf(breakdown),
  };
}
