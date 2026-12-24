// relai-panel: what the next-step row knows and what its buttons do (USPRAWNIENIA_PANELU E8, Aneks B).
//
// No `$` here (P-023 pkt 10): register.tsx makes the closures of BarIo and calls these functions from
// its hooks. Everything is read after a turn, at the session's start or on a press, never while
// drawing: the drawing takes `barNow()` as it stands. One press at a time; each checks the files
// again first, because the row may be an old picture (UP3) and another window may have been quicker.

import type { PaneIo } from './pane-io'
import { readRel } from './pane-io'
import { countedOf, statusPathOf, executorTool } from './focus'
import { promptLink, stageProgress } from './core/progress.mjs'
import { stageModel, topicOf } from './core/decisions.mjs'
import { translator, pl } from './core/lang.mjs'
import { EN } from './core/words-bar.mjs'
import type { BarSaid, NextInput, Opened, Ready } from './next-step'
import type { RepoState } from './repo-state'
import { REMOTE_ARGV, STATUS_ARGV, UNSENT_ARGV, commitLabel, commitPrompt, parseGitStatus, repoState } from './repo-state'
import type { WaitingSession } from './beside'
import {
  LIST_TOOL, OPENED_PATH, OPENED_TTL_MS, OPEN_TOOL, SESSIONS_SERVER, WINDOW_SERVER, answerText, askedOf, effortOf, hasTool, modelIdOf,
  modelWords, isConsented, openedFile, openedOf, overFile, readyStage, waitingSession, weakWords,
} from './beside'
import type { Started } from './launch'
import { START_TOOL_NAME, besideWords } from './launch'
import { failure } from './pane-parts'

/** The stage command this session ran; isSent: its start card is answered, by a press or in words. Held in $.state. */
export type StageAsk = { session: string, topic: string, stage: string, isSent: boolean }

export type BarIo = {
  io: PaneIo
  sessionId: () => Promise<string> // the live one: the module's lags after /clear (P-026)
  folder: () => Promise<string> // the project's name: a worktree goes by its main folder
  model: () => Promise<string | null>
  tools: () => Promise<string[]>
  call: (server: string, tool: string, args: Record<string, unknown>) => Promise<{ isError?: boolean, content: readonly unknown[] }>
  submit: (text: string, consent: string) => Promise<unknown> // as the person's words; `consent` names their press
  write: (rel: string, text: string) => Promise<unknown>
  // Writes the file only while nobody else holds it: isHeld answers for the text found there
  claim: (rel: string, text: string, isHeld: (text: string | null) => boolean) => Promise<boolean>
  openStage: (r: Ready) => Promise<Started>
  ask: () => Promise<StageAsk | null>
  keepAsk: (ask: StageAsk) => Promise<unknown>
  base: () => Promise<{ session: string, untracked: string[] } | null>
  keepBase: (b: { session: string, untracked: string[] }) => Promise<unknown>
  after: (ms: number, run: () => void) => void
  redraw: () => void
  rereadWork: () => Promise<unknown>
}

const tr = translator(EN)

type Bar = Pick<NextInput, 'ready' | 'opened' | 'consent' | 'repo'> & {
  waiting: WaitingSession | null // its title lives here alone: no file and no $.state holds it
  said: BarSaid | null
  points: { stage: string, done: number, total: number } | null // the boxes of the stage in progress
  folder: string // the project this window is in, and its git branch
  branch: string | null
}

const CALM: Bar = { ready: null, opened: null, consent: null, repo: null, waiting: null, said: null, points: null, folder: '', branch: null }

// Replaced, never mutated in place; a reload starts it over and session.start reads it again
let bar: Bar = CALM
let isBusy = false
let lookedAt: number | null = null
let isLookQueued = false
let lastUntracked: string[] | null = null
let forgetAt: number | null = null // when the trace shown now runs out

export const barNow = () => bar
const set = (patch: Partial<Bar>) => { bar = { ...bar, ...patch } }

export function forgetBar() {
  bar = CALM
  isBusy = false
  lookedAt = null
  isLookQueued = false
  lastUntracked = null
  forgetAt = null
}

// ---------- what the row knows ----------

const MODELS = '.claude/relai/MODELE-claude-code.md'

async function readReady(a: BarIo): Promise<{ ready: Ready | null, opened: Opened | null }> {
  const none = { ready: null, opened: null }
  const { plan, work, cwd } = a.io.session()
  if (plan.kind !== 'ok') return none
  const statusMd = await readRel(a.io, plan.statusPath)
  if (statusMd === null || executorTool(statusMd) !== null) return none
  const stage = readyStage(statusMd)
  if (stage === null) return none
  const topic = topicOf(plan.statusPath)
  const trace = openedOf(await readRel(a.io, OPENED_PATH), { now: await a.io.now(), cwd, topic, stage: stage.id })
  // The session opened for that stage is this one: its row is the start card's, not "already open"
  if (trace && work.focus?.kind === 'plan' && work.focus.plan === topic && work.focus.stage === stage.id) return none
  if (trace) forgetLater(a, trace.at, await a.io.now())
  const isOther = work.plan.kind !== 'ok' || topicOf(work.plan.statusPath) !== topic
  const link = promptLink(statusMd, stage.id, plan.statusPath)
  const [promptText, modelsMd, model, tools] = await Promise.all([link ? readRel(a.io, link) : null, readRel(a.io, MODELS), a.model(), a.tools()])
  const required = stageModel(promptText, statusMd)
  const isBeside = tools.includes(START_TOOL_NAME)
  return {
    ready: {
      topic, stage: stage.id, name: stage.name, isOther,
      model: modelIdOf(required, modelsMd, model), effort: effortOf(statusMd, promptText),
      // A link carries no model, so nothing is promised of it there
      warn: (isBeside ? modelWords : weakWords)(required, model, modelsMd),
      isBeside,
    },
    opened: trace ? { stage: stage.id, session: trace.session } : null,
  }
}

// The start card waits: /relai-stage ran in this session, and its stage still waits. A session too
// weak for the plan gets no button: the card there warns, and the person answers it in words.
async function readConsent(a: BarIo): Promise<{ stage: string } | null> {
  const ask = await a.ask()
  if (ask === null || ask.isSent || !ask.topic || !ask.stage || ask.session !== await a.sessionId()) return null
  const statusMd = await readRel(a.io, statusPathOf(ask.topic))
  if (statusMd === null) return null
  const stage = readyStage(statusMd, ask.stage)
  if (stage === null) {
    // That stage has started, by the person's own words: its card is answered for good
    await a.keepAsk({ ...ask, isSent: true })
    return null
  }
  const link = promptLink(statusMd, stage.id, statusPathOf(ask.topic))
  const [promptText, modelsMd, model] = await Promise.all([link ? readRel(a.io, link) : null, readRel(a.io, MODELS), a.model()])
  return weakWords(stageModel(promptText, statusMd), model, modelsMd) === '' ? { stage: stage.id } : null
}

// How far the session's own stage is, from the boxes of its prompt, as "Teraz" counts them
async function readPoints(a: BarIo): Promise<Bar['points']> {
  const { work } = a.io.session()
  const plan = countedOf(work.focus, work.plan)
  if (plan.kind !== 'ok' || !plan.stage || work.unit === 'paczek') return null
  const statusMd = await readRel(a.io, plan.statusPath)
  const link = statusMd === null ? null : promptLink(statusMd, plan.stage.id, plan.statusPath)
  const p = stageProgress(plan, link === null ? null : await readRel(a.io, link))
  return p && p.total > 0 ? { stage: plan.stage.id, done: p.done, total: p.total } : null
}

export async function readNext(a: BarIo, isAnswered = true) {
  const [next, consent, points] = await Promise.all([readReady(a), isAnswered ? readConsent(a) : null, readPoints(a)])
  set({ ...next, consent, points })
}

/** /relai-stage goes to this session's chat: its card will wait for the person. */
export async function noteStage(a: BarIo, args: string) {
  const asked = askedOf(args)
  const { plan } = a.io.session()
  const topic = asked.topic || (plan.kind === 'ok' ? topicOf(plan.statusPath) : '')
  // A command that names no stage means the one ready now; asked again later it would mean the next one
  const statusMd = asked.stage || !topic ? null : await readRel(a.io, statusPathOf(topic))
  const stage = asked.stage || (statusMd === null ? '' : readyStage(statusMd)?.id ?? '')
  await a.keepAsk({ session: await a.sessionId(), topic, stage, isSent: isConsented(args) })
}

/** The person wrote something else than a command: the start card is answered, in words, and a card shown before
 *  other work never comes back as "Zaczynamy". A yes starts the stage; after anything else it opens beside again. */
export async function answerAsk(a: BarIo, text: string) {
  if (text.trimStart().startsWith('/')) return
  const ask = await a.ask()
  if (ask === null || ask.isSent) return
  await a.keepAsk({ ...ask, isSent: true })
  set({ consent: null })
}

// ---------- git and the other sessions: after a turn, once a minute at most ----------

export const LOOK_MS = 60_000

async function readRepo(a: BarIo): Promise<RepoState | null> {
  const status = await a.io.git(STATUS_ARGV)
  if (status.error) {
    set({ branch: null })
    return null
  }
  const s = parseGitStatus(status.text)
  set({ branch: s.branch })
  const hasRemote = (await a.io.git(REMOTE_ARGV)).text.trim() !== ''
  const unsent = s.ahead ?? (hasRemote && s.isBorn ? Number((await a.io.git(UNSENT_ARGV)).text.trim()) || 0 : 0)
  const session = await a.sessionId()
  const kept = await a.base()
  // After /clear the new session begins with the files the last look saw, not with those its turn made
  const base = kept?.session === session ? kept : { session, untracked: lastUntracked ?? s.untracked }
  if (base !== kept) await a.keepBase(base)
  lastUntracked = s.untracked
  return repoState(s, { base: base.untracked, hasRemote, unsent })
}

async function readWaiting(a: BarIo): Promise<WaitingSession | null> {
  const names = await a.tools()
  if (!hasTool(names, SESSIONS_SERVER, LIST_TOOL) || !hasTool(names, WINDOW_SERVER, OPEN_TOOL)) return null
  try {
    return waitingSession(answerText(await a.call(SESSIONS_SERVER, LIST_TOOL, { limit: 20 }), tr`aplikacja nie oddała listy sesji`))
  } catch {
    return null // the app cannot say: no row, never a guess
  }
}

/** Reads both, or waits for its minute; the row follows by itself. */
export async function look(a: BarIo) {
  const now = await a.io.now()
  const wait = lookedAt === null ? 0 : lookedAt + LOOK_MS - now
  if (wait > 0) {
    if (isLookQueued) return
    isLookQueued = true
    a.after(wait, () => { isLookQueued = false; void look(a) })
    return
  }
  lookedAt = now
  const drawn = () => JSON.stringify([bar.repo, bar.waiting, bar.folder, bar.branch])
  const before = drawn()
  const [repo, waiting, folder] = await Promise.all([readRepo(a).catch(() => null), readWaiting(a), a.folder()])
  set({ repo, waiting, folder })
  const isMoved = drawn() !== before
  if (isMoved) a.redraw()
  // Only while the row may name it: a session answered meanwhile leaves the bar of an idle one
  if (waiting && !isLookQueued) {
    isLookQueued = true
    a.after(LOOK_MS, () => { isLookQueued = false; void look(a) })
  }
}

/** The main turn ended. isTouched: tools ran in it, so the counts from before it are old. */
export async function afterTurn(a: BarIo, t: { isAnswered: boolean, isTouched: boolean }) {
  set({ said: null, ...(t.isTouched ? { repo: null } : {}) })
  await readNext(a, t.isAnswered)
  a.redraw()
  await look(a)
}

// ---------- the buttons ----------

async function pressStart(a: BarIo) {
  const consent = await readConsent(a)
  const ask = await a.ask()
  if (consent === null || ask === null) {
    set({ consent: null, said: { text: tr`Ten etap już nie czeka na zgodę, nic nie wysłano`, kind: 'ok' } })
    return
  }
  await a.keepAsk({ ...ask, isSent: true })
  set({ consent: null, said: null })
  try {
    await a.submit(tr`Zaczynamy`, tr`Naciśnięto „Zaczynamy” na pasku RelAI: start etapu ${consent.stage}`)
  } catch (err) {
    await a.keepAsk(ask)
    set({ consent, said: { text: failure(tr`Napisz „Zaczynamy” w czacie.`, tr`Nie wysłano zgody`, err), kind: 'error' } })
  }
}

async function pressOpen(a: BarIo) {
  await a.rereadWork()
  await readNext(a)
  const r = bar.ready
  if (r === null) {
    set({ said: { text: tr`Żaden etap nie czeka teraz na start, nic nie otwarto`, kind: 'ok' } })
    return
  }
  set({ said: null })
  if (bar.opened) return // the row says so and shows the session
  const { cwd } = a.io.session()
  const trace = { topic: r.topic, stage: r.stage, cwd, at: await a.io.now(), by: `${await a.sessionId()}-${Math.random().toString(36).slice(2, 8)}`, session: null }
  const isHeld = (text: string | null) => openedOf(text, { now: trace.at, cwd, topic: r.topic, stage: r.stage }) !== null
  if (!(await a.claim(OPENED_PATH, openedFile(trace), isHeld))) {
    await readNext(a)
    return
  }
  set({ said: { text: tr`Otwieram ${r.stage}…`, kind: 'busy' } })
  a.redraw()
  try {
    const started = await a.openStage(r)
    await a.write(OPENED_PATH, openedFile({ ...trace, session: started.session })).catch(() => undefined)
    set({ opened: { stage: r.stage, session: started.session }, said: { text: besideWords(r.stage, started), kind: 'ok' } })
    forgetLater(a, trace.at, await a.io.now())
  } catch (err) {
    await a.write(OPENED_PATH, overFile(trace)).catch(() => undefined)
    set({ said: { text: failure(tr`Spróbuj ponownie albo otwórz nową sesję i wpisz w niej /relai-stage.`, tr`Nie otwarto ${r.stage}`, err), kind: 'error' } })
  }
}

// Whichever window left the trace: an idle one drops "już otwarty" by itself
function forgetLater(a: BarIo, at: number, now: number) {
  const due = at + OPENED_TTL_MS + 1_000
  if (forgetAt === due) return
  forgetAt = due
  a.after(Math.max(0, due - now), () => {
    if (forgetAt === due) void forgetOpened(a)
  })
}

// The trace ran out: the files say whether the stage has started since
async function forgetOpened(a: BarIo) {
  await a.rereadWork()
  set({ said: null })
  await readNext(a)
  a.redraw()
}

const WHERE = pl('Znajdziesz ją na liście sesji po lewej.')

async function pressShow(a: BarIo, id: string | null) {
  if (id === null) return
  set({ said: null })
  try {
    answerText(await a.call(WINDOW_SERVER, OPEN_TOOL, { session_id: id, target: 'split' }), tr`aplikacja odmówiła`)
    if (bar.waiting?.id === id) set({ waiting: null })
  } catch (err) {
    set({ said: { text: failure(tr(WHERE), tr`Nie otwarto sesji obok`, err), kind: 'error' } })
  }
}

async function pressCommit(a: BarIo) {
  // The row may be an old picture: the folder is asked again, and an unread one goes by the last look
  const repo = await readRepo(a).catch(() => null) ?? bar.repo
  const label = repo ? commitLabel(repo) : null
  if (repo === null || label === null) {
    set({ repo, said: { text: tr`Nie ma już czego zapisać, nic nie wysłano`, kind: 'ok' } })
    return
  }
  set({ repo: null, said: null })
  try {
    await a.submit(commitPrompt(repo), tr`Naciśnięto „${label}” na pasku RelAI`)
  } catch (err) {
    set({ repo, said: { text: failure(tr`Napisz polecenie w czacie.`, tr`Nie wysłano „${label}”`, err), kind: 'error' } })
  }
}

const PRESS = {
  start: pressStart,
  open: pressOpen,
  show: (a: BarIo) => pressShow(a, bar.opened?.session ?? null),
  session: (a: BarIo) => pressShow(a, bar.waiting?.id ?? null),
  commit: pressCommit,
} as const

/** One press at a time: the second click of a double one finds the first at work and does nothing. */
export async function pressStep(a: BarIo, key: keyof typeof PRESS) {
  if (isBusy) return
  isBusy = true
  try {
    await PRESS[key](a)
  } catch (err) {
    set({ said: { text: failure(tr`Spróbuj ponownie.`, tr`Nie wykonano kliknięcia`, err), kind: 'error' } })
  } finally {
    isBusy = false
    a.redraw()
  }
}
