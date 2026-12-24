// relai-panel: a session opened beside this one (USPRAWNIENIA_PANELU E8, Aneks B, P-084, P-087): the
// model and effort it starts with, the trace that stops a second one, and what the app's tools say.
//
// Pure: register.tsx calls the app (start_session, open_session_in, detach_session, list_sessions)
// and holds `$`. Opening beside is not the consent to start the stage (D-35): nothing here writes
// or reads .claude/relai/zgoda-etapu/.

import { modelFact, modelList, modelMatch, samePath, stageArgs, stripConsent } from './core/decisions.mjs'
import { translator } from './core/lang.mjs'
import { parseStatus } from './core/plan-state.mjs'
import { EN as WORDS } from './core/words-launch.mjs'
import { FOCUS_DIR } from './focus'

const tr = translator(WORDS)

export const WINDOW_SERVER = 'ccd_window'
export const OPEN_TOOL = 'open_session_in'
export const SESSIONS_SERVER = 'ccd_session_mgmt'
export const DETACH_TOOL = 'detach_session'
export const LIST_TOOL = 'list_sessions'

export const hasTool = (names: readonly string[], server: string, tool: string) => names.includes(`mcp__${server}__${tool}`)

// ---------- the model and the effort ----------

const listed = (required: string | null, modelsMd: string | null) =>
  modelList(modelsMd).find((m) => m.id !== '' && modelMatch(required, m.name) === 'match')

// This session's model as an id. The engine's own id goes first, without its window ("[1m]"): a project's
// old list ("Opus 5") must not send the new session back to an older model. A name is looked up.
function ownModel(session: string | null, modelsMd: string | null): { id: string, name: string } | null {
  const said = (session ?? '').replace(/\[[^\]]*\]\s*$/, '').trim()
  if (said === '') return null
  const list = modelList(modelsMd).filter((m) => m.id !== '')
  if (/^claude-[a-z0-9.-]+$/.test(said)) return { id: said, name: list.find((m) => m.id === said)?.name ?? said }
  const m = list.find((x) => x.alias === said.toLowerCase() || modelMatch(said, x.name) === 'match')
  return m ? { id: m.id, name: m.name } : null
}

// start_session takes the same family or a cheaper one and ignores anything higher
const FAMILIES = ['haiku', 'sonnet', 'opus', 'fable']
const rankOf = (model: string | null) => FAMILIES.findIndex((f) => (model ?? '').toLowerCase().includes(f))
const isAbove = (required: string | null, session: string | null) => rankOf(session) >= 0 && rankOf(required) > rankOf(session)

/**
 * The id start_session takes: the stage's model by the project's list, else this session's own — also
 * when this session is on that model, or below it. Never left out when either is known: without a
 * model the app starts its subagent one (P-096).
 */
export function modelIdOf(required: string | null, modelsMd: string | null, session: string | null): string | null {
  const own = ownModel(session, modelsMd)?.id ?? null
  if (own !== null && (modelMatch(required, session) === 'match' || isAbove(required, session))) return own
  return listed(required, modelsMd)?.id ?? own
}

const EFFORT = /\/effort\s+(low|medium|high|xhigh|max)\b/

/** The effort the stage prompt names first ("`/effort high`"), else the plan's metric line. */
export function effortOf(statusMd: string, promptText: string | null): string | null {
  const metric = statusMd.split(/\r?\n\s*\r?\n/).find((p) => /PLAN\.(?:html|md)/.test(p)) ?? ''
  return EFFORT.exec(promptText ?? '')?.[1] ?? EFFORT.exec(metric)?.[1] ?? /\b(?:na|at) effort (low|medium|high|xhigh|max)\b/.exec(metric)?.[1] ?? null
}

/** The app starts no session on a stronger model than the one that asks: said before the press, '' when fine. */
export function weakWords(required: string | null, session: string | null, modelsMd: string | null): string {
  if (required === null || session === null || modelFact(required, session, modelsMd).tone !== 'warn') return ''
  const name = modelList(modelsMd).find((m) => m.id === session)?.name ?? session
  return tr`Ta sesja działa na ${name}, więc nowa ruszy najwyżej na nim, a plan wymaga ${required}`
}

/** What the row says of the new session's model: too weak a session, or a model the plan did not name; '' when fine. */
export function modelWords(required: string | null, session: string | null, modelsMd: string | null): string {
  const weak = weakWords(required, session, modelsMd)
  if (weak !== '' || modelMatch(required, session) === 'match') return weak
  const own = ownModel(session, modelsMd)
  const isHigher = own !== null && isAbove(required, session)
  if (listed(required, modelsMd) && !isHigher) return ''
  const why = required === null ? tr`Plan nie wskazuje modelu etapu`
    : isHigher ? tr`Z tej sesji aplikacja nie otworzy ${required}`
      : modelsMd === null ? tr`Projekt nie ma listy modeli` : tr`Na liście modeli nie ma ${required}`
  const which = own ? tr`jak ta: na ${own.name}` : tr`na domyślnym modelu aplikacji`
  return tr`${why}, więc nowa sesja ruszy ${which}`
}

// ---------- a stage that may start ----------

const STOPPED_PLAN = ['DO AKCEPTACJI', 'WSTRZYMANY', 'ZREALIZOWANY']

/**
 * The stage that waits for its start, by STATUS.md: `wanted`, else the plan's first ready one. Null
 * when a stage is in progress, the plan is not accepted, paused or closed, or that stage does not
 * wait. A plan whose status is not recognised keeps its stage: the new session asks before it starts.
 */
export function readyStage(statusMd: string, wanted: string | null = null): { id: string, name: string } | null {
  const { planStatus, stages } = parseStatus(statusMd)
  if (STOPPED_PLAN.includes(planStatus ?? '') || stages.some((s) => s.status === 'W TOKU')) return null
  const stage = stages.find((s) => s.status === 'GOTOWY DO STARTU' && (wanted === null || s.id === wanted))
  return stage ? { id: stage.id, name: stage.name } : null
}

/** What a /relai-stage names: a topic and a stage, one of them, or neither; the token never counts. */
export function askedOf(args: string): { topic: string, stage: string } {
  const plain = stripConsent(args)
  const both = stageArgs(plain)
  if (both) return both
  const words = plain.split(/\s+/).filter(Boolean)
  return { topic: words.find((w) => !/^E\d+$/.test(w) && /^[A-Za-z0-9_-]+$/.test(w)) ?? '', stage: words.find((w) => /^E\d+$/.test(w)) ?? '' }
}

/** The card of the pane already gave the consent: no second one is asked on the bar. */
export const isConsented = (args: string): boolean => stripConsent(args).trim() !== args.trim()

// ---------- the trace of an opened stage ----------
// One file beside the focus handoff: whichever window presses first writes it, the others read it. It
// counts ten minutes in this folder, for that stage; a start that failed gives the turn back.

export const OPENED_PATH = `${FOCUS_DIR}/otwarte-obok.json`
export const OPENED_TTL_MS = 10 * 60_000

export type OpenedTrace = { topic: string, stage: string, cwd: string, at: number, by: string, session: string | null }

export function openedFile(t: OpenedTrace): string {
  return JSON.stringify(t) + '\n'
}

/** The trace when it speaks of this stage in this folder now, else null. */
export function openedOf(text: string | null, w: { now: number, cwd: string, topic: string, stage: string }): OpenedTrace | null {
  if (text === null) return null
  try {
    const v = JSON.parse(text) as Partial<OpenedTrace> & { isOver?: boolean }
    if (v.isOver || v.topic !== w.topic || v.stage !== w.stage || typeof v.cwd !== 'string' || samePath(v.cwd) !== samePath(w.cwd)) return null
    if (typeof v.at !== 'number' || w.now < v.at || w.now - v.at > OPENED_TTL_MS) return null
    return { topic: v.topic, stage: v.stage, cwd: v.cwd, at: v.at, by: String(v.by ?? ''), session: typeof v.session === 'string' ? v.session : null }
  } catch {
    return null
  }
}

/** The trace of a start that did not happen: the next press may try again. */
export function overFile(t: OpenedTrace): string {
  return JSON.stringify({ ...t, isOver: true }) + '\n'
}

// ---------- what the app's tools answer ----------

type ToolAnswer = { isError?: boolean, content: readonly unknown[] }

/** The text of a tool's answer; one that says it failed throws its own words. */
export function answerText(r: ToolAnswer, what: string): string {
  const text = r.content.map((b) => (b !== null && typeof b === 'object' && 'text' in b ? String((b as { text: unknown }).text) : '')).join(' ').trim()
  if (r.isError) throw new Error(text || what)
  return text
}

/** The new session's id in start_session's answer ("session_id: local_…"). */
export function sessionIdOf(text: string): string | null {
  return /\bsession_id:\s*(local_[A-Za-z0-9-]+)/.exec(text)?.[1] ?? null
}

export type WaitingSession = { id: string, title: string }

/**
 * Of the person's other sessions the one that has waited longest for an answer. `state` is the
 * app's word and may be missing (an app that cannot say): then there is none, never a guess.
 */
export function waitingSession(text: string): WaitingSession | null {
  const from = text.indexOf('[')
  const to = text.lastIndexOf(']')
  if (from < 0 || to < from) return null
  let rows: unknown
  try { rows = JSON.parse(text.slice(from, to + 1)) } catch { return null }
  if (!Array.isArray(rows)) return null
  const waiting = (rows as Record<string, unknown>[])
    .filter((r) => r !== null && typeof r === 'object' && r.state === 'needs_input' && r.isArchived !== true && typeof r.sessionId === 'string' && typeof r.title === 'string' && r.title !== '')
    .sort((a, b) => (Date.parse(String(a.lastActivityAt)) || 0) - (Date.parse(String(b.lastActivityAt)) || 0))[0]
  return waiting ? { id: String(waiting.sessionId), title: String(waiting.title) } : null
}
