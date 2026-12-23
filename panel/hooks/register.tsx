// relai-panel: the RelAI band above the prompt. Active plan and stage from CLAUDE.md and the
// plan's STATUS.md, in one card of the RelAI cards above the prompt (BAND, E9), with a second row
// while a confirmation card waits (brief v2, AUDYT_MODOW Z1). The /relai-panel
// command opens a side pane with the forms of the 16 RelAI commands, the cheat sheet and the
// session phrases, drawn in the RelAI motif (E8): cards with the command icons, Kalam headings.
// Brief v2 (AUDYT_MODOW Z2): the title and the tabs in one row, "Teraz" with one main action, two
// recommended cards and twelve one-line rows, the costs' sections folded, "Pomoc" for the sheet
// and the phrases. A desktop draws the SVG; the terminal gets the same as text, in the same colors.
//
// The mod draws and calls; the core counts (plan PANEL_CLAUDE, section 5). Everything the band
// reckons with lives in ./core/*.mjs: a byte-identical copy of core/panel/ written by
// core/tools/sync-panel-core.js, because the engine refuses imports from outside the plugin.
//
// Silent outside a RelAI project. Never calls a model, never adds to the system prompt (R7).
// The network once, in one function (fetchPricingPage, E6, Aneks D): the Anthropic pricing page,
// only after "Tak" on the price-list card, never in the background. The documents tab (E6) shows
// the session-start layer and marks what the turn's writing tools changed.
// The prompt-cache timer is relai-cache-keeper's alone (E9, Aneks C):
// the band no longer draws one, so the same countdown never shows twice above the prompt.
//
// Split in E7 without a change of behavior: this file keeps the state, the collector, the reads
// and the presses, everything that takes `$` (P-023 pkt 10); band.tsx draws the plan bar,
// pane-parts.tsx the parts of every tab, pane-commands / -now / -help / -map / -docs / -costs.tsx the tabs.
// Split again in Z6 (AUDYT_MODOW), the same rule: what makes no `$` call of its own went out and
// acts through closures made here (ioOf, actsOf) — pane-io.ts the session, the root and the plan,
// tab-data.ts the tabs' data, card-answer.ts the answer to a card, memo.ts the tabs' memory. The
// $.state atoms stay here: the validator reads them only from this file.

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, RenderNode } from 'claude-code'
import { basename, join } from './fmt'
import type { PanelView } from '../types'
import { formOf, modOf } from './core/commands.mjs'
import { isReadOnlyPhrase } from './core/phrases.mjs'
import { THEME } from './core/theme.mjs'
import { barRule, stackBars } from './bar-card'
import { pathRule } from './core/pathrule.mjs'
import { holdsDrawing } from './bar-draw'
import { retone } from './skin'
import { compactRecord, fileName, isFileOf, mergeRecords, parseRecords, serializeRecords, stepRecord } from './core/measure.mjs'
import type { MeasureRecord } from './core/measure.mjs'
import { MUTED_FILE, PRICE_FILE, PRICING_PAGE, parseMuted, pricer, pricingCard, serializeMuted } from './core/pricing.mjs'
import { digestOf } from './core/digest.mjs'
import type { Digest } from './core/digest.mjs'
import { MAX_DEPTH, NUMSTAT_ARGV, UNTRACKED_ARGV, changedPaths, kindOf, parseNumstat, parseUntracked, shelf } from './core/documents.mjs'
import type { FileEntry } from './core/documents.mjs'
import { crewTag } from './core/attribution.mjs'
import { MERGE_FILE, mergeBlock, parseMerges, serializeMerges } from './core/flow.mjs'
import type { Merges } from './core/flow.mjs'
import { CLEAN_ARGV, cleanCard, cleanChoices, commandCard, consentFile, consentOf, consentPath, crewCard, crewDraft, crewTasksPath, hasConsent, isClosedStage, phraseCard, runOfTasks, setTask, stageArgs, togglePick, stageCard, stageToStart, stripConsent, usedConsent, withConsent } from './core/decisions.mjs'
import { HANDOFF_PATH, START_SERVER, START_TOOL, chatOf, deepLink, handoffFile, handoffOf, hasStartSession, isClassifierRefusal, linkedStage, openArgv, platformOf, startSessionArgs, usedHandoff } from './launch'
import type { ChatMode, StartOptions, Started } from './launch'
import { DETACH_TOOL, OPENED_PATH, OPEN_TOOL, SESSIONS_SERVER, SINCE_CONSENT, WINDOW_SERVER, answerText, effortOf, isAtLeast, modelIdOf, openedFile, openedOf, sessionIdOf } from './beside'
import { afterTurn, barNow, forgetBar, look, noteStage, pressStep, readNext } from './bar-acts'
import type { BarIo, StageAsk } from './bar-acts'
import { nextStep } from './next-step'
import type { ActionKey } from './next-step'
import { promptLink } from './core/progress.mjs'
import { globalPath, projectPath, sessionPath, thresholdsOf } from './core/limit-threshold.mjs'
import type { LimitRows, LimitWindow } from './pane-costs'
import type { Action, Card, CardResult, CleanChoices, CrewDraft } from './core/decisions.mjs'
import type { DocsData, PaneData, Prices } from './data'
import { bump, epochOf, forget, remember } from './memo'
import { fileKey, forgetRecords, othersFrom } from './records-memo'
import type { TabSlot } from './memo'
import { CREW_DIR, FRESH, MEASURE_DIR, forgetPlan, localDay, readWork, relaiRoot } from './pane-io'
import { focusOfPrompt, focusPath, isSameWork, parseFocus, serializeFocus, statusPathOf } from './focus'
import type { Focus, FocusTarget } from './focus'
import type { Ledger, PaneIo, Session } from './pane-io'
import { commandFacts, costData, docOpen, loadPrices, mapData, nowData, paneData, pricingState } from './tab-data'
import type { Shelf } from './tab-data'
import { answerCard, asDrawn } from './card-answer'
import type { Acts } from './card-answer'
import { planBar } from './plan-bar'
import { band } from './band'
import { QUIET, failure, isDrawable, isPassing, parts, tabOf } from './pane-parts'
import type { Ctx, Said } from './pane-parts'
import { costsView } from './pane-costs'
import { mapView } from './pane-map'
import { docsView } from './pane-docs'
import { commandTabs } from './pane-commands'
import { helpView } from './pane-help'
import { savingsTab } from './pane-savings'
import type { SavingsData, SavingsFilter } from './pane-savings'
import { LEDGER_DIR, parse as parseSavings } from './core/savings-ledger.mjs'
import { nowBar } from './pane-now'

type $T = EngineInterface

// Replaced, never mutated in place; a reload starts it over and session.start sets it again
let S: Session = FRESH

const set = (patch: Partial<Session>) => { S = { ...S, ...patch } }

// One call: a file that is not there rejects the read (AUDYT_MODOW Z4, was exists + read)
async function readText($: $T, path: string): Promise<string | null> {
  try {
    return await $.fs.read(path)
  } catch {
    return null
  }
}

// "Not there" and "there, but it will not open" (an antivirus holds it) are two answers: a file of the
// second kind is never written over, since what it holds is not known (C1-5, C1-23)
type OnDisk = { kind: 'text', text: string } | { kind: 'absent' } | { kind: 'unreadable' }
const UNREADABLE = 'pliku nie da się odczytać, więc panel go nie nadpisuje'

async function onDisk($: $T, path: string): Promise<OnDisk> {
  const text = await readText($, path)
  if (text !== null) return { kind: 'text', text }
  const cut = path.lastIndexOf('/')
  try {
    if (!(await $.fs.exists(path.slice(0, cut)))) return { kind: 'absent' }
    const isListed = (await $.fs.list(path.slice(0, cut))).some((x) => x.name === path.slice(cut + 1))
    return isListed ? { kind: 'unreadable' } : { kind: 'absent' }
  } catch {
    return { kind: 'unreadable' }
  }
}

// The files a read went through and their times: null when one cannot be asked, which reads again
async function stampOf($: $T, paths: readonly string[]): Promise<string | null> {
  try {
    // A file not there has a time too ("-"): its appearing moves the stamp (Z12, the focus file)
    return (await Promise.all(paths.map((p) => $.fs.stat(p).then((s) => `${s.mtimeMs}:${s.size}`, () => '-')))).join('|')
  } catch {
    return null
  }
}

// The reads the moved readers make (pane-io.ts, tab-data.ts, Z6), as closures over `$` made here:
// the callee never receives `$` itself (P-023 pkt 10). The session is read at each call, as before.
function ioOf($: $T): PaneIo {
  return {
    session: () => S,
    read: (path) => readText($, path),
    stamp: (paths) => stampOf($, paths),
    folders: (rel) => folders($, rel),
    records: (prices) => projectRecords($, prices),
    git: (argv) => runGit($, argv),
    now: () => $.clock.now(),
    writeError: () => writeError,
  }
}

// Refresh what the band reads from the project and the session after each turn
async function refresh($: $T) {
  const [{ plan, work }, usage] = await Promise.all([readWork(ioOf($), true), $.session.usage().catch(() => null)])
  set({
    plan,
    work,
    costUsd: usage?.cost ? usage.cost.usd : S.costUsd,
    startedAt: usage?.startedAt || S.startedAt,
    rateLimits: usage?.rateLimits?.length ? usage.rateLimits : S.rateLimits,
  })
}

// ---------- the collector ----------
// Every model request of a RelAI session, main loop and subagents (turn.step) and each
// compaction's own request (session.compact, which no step carries: relai-probe-e3, 2026-10-08),
// goes to .claude/relai/pomiary/<date>-<session>.jsonl, a file per session (plan, section 8).
// $.fs has no append: the session's records are held here and the file is written whole, by
// one writer, in order. The session id is asked at each write: /clear changes it within the
// process and raises no session.start (probe). A reload or a resume reads the file back first.

let ledger: Ledger | null = null // replaced, never mutated in place
let writes: Promise<void> = Promise.resolve()
let lastModel: string | null = null // the main loop's, which a compaction runs on
let isTurnTouched = false // a tool ran in this turn: what git said before it is old (E8)
// The crew task the main loop works on: set by a prompt carrying crew.js's line (a crew task run
// as its own session), cleared by the next prompt without it (E4)
let mainTask: string | null = null

// Each subagent's crew task, from the line under its prompt (agent.spawn): kept by the host in
// $.state, so a reload mid-run does not lose which agent works on which task (plan, section 8)
const agentTasks = atom({ plugin: 'relai-panel', key: 'agentTasks' } as const, {} as Record<string, string>)

// The session's file: the one it has, else a name of today; null when the folder cannot be listed
async function ledgerName($: $T, session: string): Promise<string | null> {
  const dir = join(S.cwd, MEASURE_DIR)
  try {
    const entries = (await $.fs.exists(dir)) ? await $.fs.list(dir) : []
    return entries.find((x) => x.kind === 'file' && isFileOf(x.name, session))?.name ?? fileName(new Date(await $.clock.now()), session)
  } catch {
    return null
  }
}

async function ledgerFor($: $T, session: string): Promise<Ledger> {
  if (ledger && ledger.session === session) return ledger
  const found = await ledgerName($, session)
  const name = found ?? fileName(new Date(await $.clock.now()), session)
  const path = join(join(S.cwd, MEASURE_DIR), name)
  const file: OnDisk = found === null ? { kind: 'unreadable' } : await onDisk($, path)
  const read = parseRecords(file.kind === 'text' ? file.text : null)
  const isUnread = file.kind === 'unreadable'
  if (isUnread) writeError = `${name}: ${UNREADABLE}`
  ledger = { session, path, name, records: read.records, bad: read.bad, isUnread }
  return ledger
}

// Z4: the records are kept here and the file written at the end of a turn, after a compaction and
// FLUSH_MS after a record nothing wrote yet — never at each request. A reload mid-turn loses at most
// those last seconds. A write that fails is said in the costs tab and tried again at the next flush.
const FLUSH_MS = 5_000
let isDirty = false
let isFlushQueued = false
let writeError = ''

// A session left by /clear whose file could not be written yet: kept until a write succeeds
let unwritten: Ledger[] = []

// The file as it stands with this window's records added: the same session open in another window
// writes to the same file, so what it added since is taken in, never written over (C1-5). A record
// both hold is the file's: its stage is set once, when it is made, and one that differs there was
// corrected by hand (AUDYT_MODOW Z12c: a session's history moved to the work it really was).
// A file that is there and will not open stops the write: the next flush tries again.
async function mergedWithDisk($: $T, given: Ledger): Promise<Ledger> {
  const name = given.isUnread ? await ledgerName($, given.session) : given.name
  if (name === null) throw new Error(UNREADABLE)
  const path = given.isUnread ? join(join(S.cwd, MEASURE_DIR), name) : given.path
  const file = await onDisk($, path)
  if (file.kind === 'unreadable') throw new Error(UNREADABLE)
  if (file.kind === 'absent') return { ...given, name, path, isUnread: false }
  const disk = parseRecords(file.text)
  return {
    ...given, name, path, isUnread: false,
    records: mergeRecords(disk.records, given.records), bad: [...disk.bad, ...given.bad.filter((x) => !disk.bad.includes(x))],
  }
}

async function writeOne($: $T, given: Ledger): Promise<boolean> {
  try {
    const l = await mergedWithDisk($, given)
    if (ledger === given) ledger = l
    await $.fs.write(l.path, serializeRecords(l.records, l.bad))
    return true
  } catch (err) {
    writeError = `${given.name}: ${err instanceof Error ? err.message : String(err)}`
    return false
  }
}

async function writeLedger($: $T) {
  const left: Ledger[] = []
  for (const l of unwritten) if (!(await writeOne($, l))) left.push(l)
  unwritten = left
  // A history not read yet is asked for again even with nothing new to write
  if (ledger && (isDirty || ledger.isUnread) && (await writeOne($, ledger))) isDirty = false
  if (!unwritten.length && !isDirty && !ledger?.isUnread) writeError = ''
}

function flush($: $T): Promise<void> {
  writes = writes.then(() => writeLedger($)).catch(() => undefined)
  return writes
}

// The open session's ledger, the one place where it changes hands, and only within `writes`: /clear
// changed the session, so the old one's records go to their own file first, or wait in `unwritten`;
// a session come back to takes its waiting records along.
async function switchTo($: $T, session: string): Promise<Ledger> {
  if (ledger && ledger.session !== session) {
    await writeLedger($)
    if (isDirty) unwritten = [...unwritten, ledger]
    isDirty = false
    const waiting = unwritten.find((l) => l.session === session)
    if (waiting) {
      unwritten = unwritten.filter((l) => l !== waiting)
      ledger = waiting
      isDirty = true
    }
  }
  return ledgerFor($, session)
}

// The same for a tab that only reads: after what is being written, never beside it
function currentLedger($: $T): Promise<Ledger> {
  const asked = writes.then(async () => switchTo($, await $.session.id().catch(() => S.id)))
  writes = asked.then(() => undefined, () => undefined)
  return asked
}

let collected = 0 // the requests handed to the collector, counted before they reach the ledger

function collect($: $T, make: (session: string) => MeasureRecord): Promise<void> {
  collected += 1
  writes = writes.then(async () => {
    const session = await $.session.id()
    const current = await switchTo($, session)
    const records = mergeRecords(current.records, [make(session)])
    if (records.length === current.records.length) return
    ledger = { ...current, records }
    isDirty = true
  }).catch(() => undefined)
  if (!isFlushQueued) {
    $.clock.after(FLUSH_MS, () => { isFlushQueued = false; void flush($) })
    isFlushQueued = true
  }
  return writes
}

// This session's records from the collector's memory, every other session's read back from its file
// A tab that reads the measurements opened: the session's file is written first, so the file holds
// what the tab shows
async function projectRecords($: $T, prices: Prices, onUnread: () => void = () => {}): Promise<{ current: Ledger, others: Digest[] }> {
  await flush($)
  const current = await currentLedger($)
  if (current.isUnread) onUnread()
  const dir = join(S.cwd, MEASURE_DIR)
  const entries = (await $.fs.exists(dir).catch(() => false)) ? await $.fs.list(dir).catch(() => []) : []
  const others = entries.filter((x) => x.kind === 'file' && x.name.endsWith('.jsonl') && x.name !== current.name)
  // A closed session's sums from memory while its file's name, size and time stand (audit F2)
  const price = pricer(prices.lists)
  return { current, others: await othersFrom(others, prices.key, async (name) => {
    const text = await readText($, join(dir, name))
    if (text === null) onUnread()
    return text === null ? null : digestOf(parseRecords(text).records, price)
  }) }
}

// What the costs are made of, as a stamp: this session's records, the other sessions' files, the
// price list, the merges, the muted reminders and the day ("dziś"). While it stands, coming back to
// the tab or a turn that measured nothing reckons nothing. This session's own file is left out: the
// tab writes it when it opens. null: something could not be asked, so it counts as moved.
async function costsStamp($: $T): Promise<string | null> {
  const dir = join(S.cwd, MEASURE_DIR)
  try {
    const id = await $.session.id()
    const listed = (await $.fs.exists(dir)) ? await $.fs.list(dir) : []
    const files = await stampOf($, [PRICE_FILE, MERGE_FILE, MUTED_FILE, 'docs/USTAWIENIA.md'].map((rel) => join(S.cwd, rel)))
    if (files === null) return null
    const others = listed.filter((x) => x.kind === 'file' && !isFileOf(x.name, id)).map(fileKey)
    return [id, collected, ledger?.session === id ? ledger.records.length : 0, writeError, localDay(await $.clock.now()), files, ...others].join('|')
  } catch {
    return null
  }
}

let costsSeen: string | null = null // the stamp the costs in memory were read at
// Something happened that may have moved them: looked into when the costs are next drawn, so a turn
// that ends with the tab closed asks for nothing
let areCostsDoubted = false
const doubtCosts = () => { areCostsDoubted = true }

async function readCosts($: $T) {
  // Asked before the read: what moves meanwhile makes the next look read again. This session's
  // records come in first, or their arrival would read as a move
  await flush($)
  await currentLedger($)
  const stamp = await costsStamp($)
  // A file that is there and would not open leaves the sums short, and its time does not tell: with
  // no stamp the next look reads again
  let isShort = false
  const onUnread = () => { isShort = true }
  const data = await costData({
    ...ioOf($),
    read: async (path) => {
      const file = await onDisk($, path)
      if (file.kind === 'unreadable') onUnread()
      return file.kind === 'text' ? file.text : null
    },
    records: (prices) => projectRecords($, prices, onUnread),
  })
  costsSeen = isShort ? null : stamp
  return data
}

// The costs read again only if what they are made of moved. One look at a time: a second drawing
// waits for the first one's answer, never goes on with the old costs meanwhile
let settled: Promise<void> = Promise.resolve()

function settleCosts($: $T): Promise<void> {
  if (areCostsDoubted) {
    areCostsDoubted = false
    settled = settled.then(async () => {
      const now = await costsStamp($)
      if (now === null || now !== costsSeen) bump('costs')
    })
  }
  return settled
}

// A tab the person opens shows the project as it is now; the costs, the dearest to reckon, are
// asked first whether anything moved
function freshen(tab: PanelView) {
  if (tab === 'help') return
  if (tab === 'costs') doubtCosts()
  bump(tab === 'costs' ? 'limits' : tab === 'commands' ? 'now' : tab)
}

async function folders($: $T, rel: string): Promise<string[]> {
  const dir = join(S.cwd, rel)
  const entries = (await $.fs.exists(dir).catch(() => false)) ? await $.fs.list(dir).catch(() => []) : []
  return entries.filter((x) => x.kind === 'dir').map((x) => x.name).sort()
}

// The panel's own file; the files of a crew run are never written (decision of 2026-10-09)
// A broken one, or one that will not open, is left as it is (C1-23), and so is one that no longer
// holds the merges the map was drawn from: `next` was made of those, so writing it would drop what
// came since (another window, a file mended by hand, one that would not open at the drawing). The
// map is drawn anew instead. A file that already holds `next` is the same press made twice.
async function saveMerges($: $T, drawn: Merges, next: Merges) {
  const file = await onDisk($, join(S.cwd, MERGE_FILE))
  const text = file.kind === 'text' ? file.text : null
  const why = file.kind === 'unreadable' ? UNREADABLE : mergeBlock(text)
  if (why) throw new Error(why)
  const kept = serializeMerges(parseMerges(text))
  const isMoved = kept !== serializeMerges(drawn) && kept !== serializeMerges(next)
  if (!isMoved) await $.fs.write(join(S.cwd, MERGE_FILE), serializeMerges(next))
  bump('map', 'costs')
  $.ui.invalidate('ui.render')
  if (isMoved) throw new Error('plik zmienił się od narysowania Mapy, więc panel go nie nadpisuje. Mapa jest już odświeżona, naciśnij jeszcze raz')
}

// ---------- documents (E6, Aneks E) ----------
// A shelf of tiles: CLAUDE.md, AGENTS.md and every .md / .html under docs/, grouped in
// ./core/documents.mjs. "Changed in this turn": the paths the writing tools of the turn's steps
// named (turn.step toolUses, main loop and subagents alike), kept from the first step of a main
// turn to the next. Lines changed since the last commit, the documents git does not track and a
// chosen document's diff come from git through the closed argv of the core (NUMSTAT_ARGV,
// UNTRACKED_ARGV, diffArgv): a read, no card needed.

// Kept by the host in $.state (Z4): the documents tab reads it and is drawn again when it moves,
// nothing else is; a reload keeps the turn's set
const turnChanged = atom({ plugin: 'relai-panel', key: 'turnChanged' } as const, { turn: '', paths: [] as string[] })

// The document open under the shelf: "<group>|<path>", the group it was opened from; '' for none
const docPick = atom({ plugin: 'relai-panel', key: 'docPick' } as const, '')
const docMode = atom({ plugin: 'relai-panel', key: 'docMode' } as const, 'diff' as 'diff' | 'preview')
// Calibration 2026-10-09: the edited documents on top and the rest folded ("changed"), or every
// group open ("all"); tiles or a file tree
const docFilter = atom({ plugin: 'relai-panel', key: 'docFilter' } as const, 'changed' as 'changed' | 'all')
const docLayout = atom({ plugin: 'relai-panel', key: 'docLayout' } as const, 'tiles' as 'tiles' | 'tree')
// The savings tab's filter (MODY_OSZCZEDZANIA E2): this chat by default
const savingsFilter = atom({ plugin: 'relai-panel', key: 'savingsFilter' } as const, 'chat' as SavingsFilter)
// The page of the open document's diff (AUDYT_MODOW Z3: DIFF_PAGE rows a drawing), 0 for the first
const diffPage = atom({ plugin: 'relai-panel', key: 'diffPage' } as const, 0)


async function walkDocs($: $T, rel: string, depth: number): Promise<FileEntry[]> {
  const entries = await $.fs.list(join(S.cwd, rel)).catch(() => [])
  const nested = await Promise.all(entries.map(async (x): Promise<FileEntry[]> => {
    const p = `${rel}/${x.name}`
    if (x.kind === 'file' && kindOf(x.name) !== null) return [{ path: p, bytes: x.size, mtimeMs: x.mtimeMs }]
    return x.kind === 'dir' && depth < MAX_DEPTH ? walkDocs($, p, depth + 1) : []
  }))
  return nested.flat()
}

// git through a closed argv only; a failure is words, never a silent empty shelf
// The timeout stays under the hook's own budget (10 s, HookBudget): a git that hangs is said in
// words in the tab instead of taking the drawing down with it
async function runGit($: $T, argv: readonly string[]): Promise<{ text: string, error: string }> {
  try {
    const r = await $.process.run([...argv], { cwd: S.cwd, timeoutMs: 8_000 })
    return r.exitCode === 0 ? { text: r.stdout, error: '' } : { text: '', error: `git zakończył się kodem ${r.exitCode}${r.stderr ? ': ' + r.stderr.split(/\r?\n/).filter((l) => !/^warning:/.test(l))[0] : ''}` }
  } catch (err) {
    return { text: '', error: `git niedostępny: ${err instanceof Error ? err.message : String(err)}` }
  }
}

// The shelf: the documents' listing, their line counts and the new ones, two gits side by side
async function docsShelf($: $T, changed: readonly string[]): Promise<Shelf> {
  const root = (await $.fs.list(S.cwd).catch(() => [])).filter((x) => x.kind === 'file' && (x.name === 'CLAUDE.md' || x.name === 'AGENTS.md'))
    .map((x) => ({ path: x.name, bytes: x.size, mtimeMs: x.mtimeMs }))
  const files = [...root, ...(await walkDocs($, 'docs', 1))]
  const [counts, untracked] = await Promise.all([runGit($, NUMSTAT_ARGV), runGit($, UNTRACKED_ARGV)])
  const planDir = S.plan.kind === 'ok' && S.plan.statusPath.includes('/') ? S.plan.statusPath.slice(0, S.plan.statusPath.lastIndexOf('/')) : null
  return { ...shelf(files, { planDir, changed: [...changed], counts: parseNumstat(counts.text), untracked: parseUntracked(untracked.text) }), gitError: counts.error || untracked.error }
}

async function docsData($: $T, key: string, pick: string, mode: 'diff' | 'preview', changed: readonly string[]): Promise<DocsData> {
  const s = await remember('docs', key, () => docsShelf($, changed))
  const open = pick ? await remember('doc', `${key}|${pick}|${mode}`, () => docOpen(ioOf($), s, pick, mode)) : null
  return { ...s, now: await $.clock.now(), open }
}

// ---------- the price-list card (E6, Aneks D) ----------
// "Tak" on the card reads the page (fetchPricingPage), the second step shows the difference
// old–new per model and category, the second "Tak" writes PRICE_FILE. "Nie" at either step
// mutes the reminder of the models without a price until the list's date changes — in MUTED_FILE,
// so it holds in the next session too (C1-16).

// The panel's one network call, R7's single exception (Aneks D): the Anthropic pricing page, GET,
// no header, no body — nothing of the project leaves with it. Called from decide alone, after "Tak".
async function fetchPricingPage($: $T): Promise<{ ok: boolean, status: number, text: string } | { error: string }> {
  try {
    const r = await $.http.fetch(PRICING_PAGE)
    return { ok: r.ok, status: r.status, text: r.text }
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) }
  }
}

async function preparePricing($: $T) {
  const { prices, unpriced } = await pricingState(ioOf($))
  return offer($, pricingCard(await cardId($), { unpriced, date: prices.date, warning: prices.warning }))
}

// The models the card named, at the list's date it named: one met while the card waited was not asked
// about. A card kept from before it carried them names none
async function mutePricing($: $T, card: Card) {
  if (!card.asks?.models.length) return
  const path = join(S.cwd, MUTED_FILE)
  const file = await onDisk($, path)
  if (file.kind === 'unreadable') throw new Error(UNREADABLE)
  await $.fs.write(path, serializeMuted(parseMuted(file.kind === 'text' ? file.text : null), card.asks.models, card.asks.date))
  bump('costs')
  $.ui.invalidate('ui.render')
}

// ---------- the pane ----------
// The forms and the sheet are reckoned in ./core (commands.mjs, phrases.mjs); the tabs are drawn by
// pane-*.tsx and this file calls. Nothing reaches the chat but on a press of "Wyślij" or of a
// phrase: a command through $.command.run, a phrase through $.prompt.submit as the person's own
// words (plan, section 5). Without the relai plugin in the session the pane says so and sends
// nothing (plan, section 8). Everything that takes `$` stays in this file: the engine follows `$`
// only into functions declared in it and refuses the module otherwise (P-023 pkt 10).

const PANE_ID = 'relai-panel'
const PANE_TITLE = 'RelAI'

const view = atom({ plugin: 'relai-panel', key: 'view' } as const, 'commands' as PanelView)
const selected = atom({ plugin: 'relai-panel', key: 'selected' } as const, '')
const values = atom({ plugin: 'relai-panel', key: 'values' } as const, {} as Record<string, string>)
const query = atom({ plugin: 'relai-panel', key: 'query' } as const, '')
const fills = atom({ plugin: 'relai-panel', key: 'fills' } as const, {} as Record<string, string>)
// Tagged since 0.26: 0.25.0 kept a bare string here and drafts without the fields the panel does not
// know; under a tag the engine reads such a value as absent, so an update mid-session draws
const sent = atom({ plugin: 'relai-panel', key: 'sent' } as const, QUIET, { shape: 'said-2' })
const pressed = atom({ plugin: 'relai-panel', key: 'pressed' } as const, '')
const unfolded = atom({ plugin: 'relai-panel', key: 'unfolded' } as const, {} as Record<string, boolean>)
const picks = atom({ plugin: 'relai-panel', key: 'picks' } as const, [] as string[])
// Decisions (E5): the card waiting for "tak", the chat a stage starts in, the clean list, crew drafts
const confirm = atom({ plugin: 'relai-panel', key: 'confirm' } as const, null as Card | null)
// The chat a stage starts in (NOWA_SESJA): '' until the person picks, then chatOf takes the default
// of the surface — a new session on the desktop, /clear elsewhere
const chatKept = atom({ plugin: 'relai-panel', key: 'chat' } as const, '' as '' | ChatMode)
const cleanList = atom({ plugin: 'relai-panel', key: 'cleanList' } as const, null as CleanChoices | null)
const drafts = atom({ plugin: 'relai-panel', key: 'drafts' } as const, {} as Record<string, CrewDraft>, { shape: 'drafts-2' })

// How long a press answers: the card of the pressed control flashes, a send says "Wysłano"
const FLASH_MS = 900

function flash($: $T, key: string) {
  void update($, pressed, () => key)
  $.clock.after(FLASH_MS, () => { void update($, pressed, (k) => (k === key ? '' : k)) })
}

// The sent line (AUDYT_MODOW Z2, UX-16): a success goes after SENT_MS unless something newer took
// its place (compared before it is cleared, as the flash is); a failure stays until the next
// action. A tab chosen or a form opened or closed clears either. A reload cancels the wait and
// keeps the line in $.state: the next action clears it then.
const SENT_MS = 10_000
let saidSeq = 0 // module memory: which say the timer belongs to

async function say($: $T, text: string, kind: Said['kind']) {
  saidSeq += 1
  const seq = saidSeq
  const said: Said = { text, kind }
  await update($, sent, () => said)
  if (text && isPassing(said)) $.clock.after(SENT_MS, () => { if (seq === saidSeq) void update($, sent, (s) => (s.text === text ? QUIET : s)) })
}

function unsay($: $T) {
  saidSeq += 1
  return update($, sent, (s) => (s.text ? QUIET : s))
}

// A press on a card that no longer waits (UP3): the pane and the band draw again, and the line says
// why nothing ran, unless a line already stands there: what the answer did matters more
const ANSWERED: Said = { text: 'Ta karta jest już nieaktualna, to kliknięcie nic nie wysłało.', kind: 'info' }

async function sayAnswered($: $T) {
  await update($, sent, (s) => (s.text ? s : ANSWERED))
  $.clock.after(SENT_MS, () => { void update($, sent, (s) => (s.text === ANSWERED.text ? QUIET : s)) })
  $.ui.invalidate('ui.render')
}

// A press that writes or prepares something: what it could not do is said, never swallowed (C1-22)
function attempt($: $T, what: string, run: Promise<unknown>, todo = 'Spróbuj ponownie.') {
  void run.catch((err) => say($, failure(todo, what, err), 'error')).catch(() => undefined)
}

const NO_RELAI = 'Plugin relai nie jest zainstalowany w tej sesji — panel pokazuje formularze, ale niczego nie wyśle.'
const HEAVY = 'Rozwiniętych sekcji jest za dużo, żeby aplikacja narysowała tę zakładkę. Zwiń je i rozwiń tylko to, czego potrzebujesz.'
const NOT_RELAI = 'Ten folder nie jest projektem RelAI, więc panel nie ma czego pokazać — napisz „zacznijmy projekt”, żeby go zainicjować.'


// Read once per /relai-panel and after a reload: commands and KOMENDY.md change rarely mid-session
let data: PaneData | null = null

async function loadData($: $T, cwd: string): Promise<PaneData> {
  const list = await $.command.list().catch(() => [])
  let text: string | null = null
  try {
    const path = join(cwd, 'docs/KOMENDY.md')
    text = (await $.fs.exists(path)) ? await $.fs.read(path) : null
  } catch {
    text = null
  }
  data = paneData(list, text)
  return data
}

const NO_CARD = 'Nie przygotowano karty'
const UNANSWERED = 'Nie wykonano odpowiedzi na kartę'
const COPY_TODO = 'Zaznacz tekst w podglądzie i skopiuj go ręcznie.'

// The surface says whether the text reached a clipboard; a "no" is a failure, not a success (A2)
async function copyText($: $T, text: string, surface: 'terminal' | 'desktop' | 'vscode') {
  const r = await $.ui.copy({ text, surface })
  if (!r.isCopied) throw new Error(`schowek nie przyjął tekstu (${r.reason})`)
  await say($, `Skopiowano do schowka: ${text}`, 'ok')
}

// The pane opened by the person's act — /relai-panel, or "Wybierz pracę…" on the plan bar (Z13):
// the commands read again, the tabs' memory moved on, the pane placed (an open one is only raised)
async function openPane($: $T) {
  await loadData($, S.cwd)
  // The pane opened again shows the project as it is now
  bump('now', 'map', 'savings', 'docs', 'limits')
  doubtCosts()
  $.ui.invalidate('ui.render')
  return $.ui.open({ id: PANE_ID, title: PANE_TITLE })
}

// "Wybierz pracę…" (AUDYT_MODOW Z13, Aneks B): "Teraz" with the focus choice unfolded — the same
// fold "Zmień" turns — on the commands tab, then the pane; nothing is chosen by the press itself
// Both writes at once, then the pane: one drawing for the press, not three (Z13 review)
async function pickWork($: $T) {
  await Promise.all([
    update($, unfolded, (m) => ({ ...m, 'now:focus': true })),
    update($, view, () => 'commands' as const),
  ])
  await openPane($)
}

async function sendCommand($: $T, name: string, args: string, text: string) {
  try {
    if (name.endsWith('relai-stage')) await noteStage(barIo($), args)
    await $.command.run({ command: name, args })
    await say($, `Wysłano do czatu: ${text}`, 'ok')
  } catch (err) {
    await say($, failure('Spróbuj ponownie albo wpisz komendę w czacie.', `Nie wysłano ${text}`, err), 'error')
  }
}

// ---------- the plan-limit thresholds (LIMIT_CHECKPOINT E4, Aneks B) ----------
// The Koszty tab shows both thresholds as relai-cache-keeper reads them (the same core reader) and
// changes them through the keeper's own command: its cards ask the number and the scope, and the
// keeper writes the files. A command another plugin registered runs through its hook (P-022 pkt 1).

const LIMIT_ARGS: Readonly<Record<LimitWindow, string>> = { five: 'limit-warn', week: 'limit-warn-week' }
const LIMIT_WATCH_MS = 2000 // after "Zmień", how often the tab looks whether a threshold file moved
const LIMIT_WATCH_FOR_MS = 3 * 60_000 // and for how long: the person answers two cards

async function homeDir($: $T): Promise<string> {
  return (await $.env.get('USERPROFILE').catch(() => '')) || (await $.env.get('HOME').catch(() => '')) || ''
}

// ---------- savings (MODY_OSZCZEDZANIA E2) ----------
// The ledger of the token-saving mods: one file per session and day under ~/.claude (E1). Every
// file is read and parsed together, so a duplicate across files counts once; the BenAI ledger
// (~/.claude/mods-logs/) is never read.
async function savingsData($: $T): Promise<SavingsData> {
  const home = await homeDir($)
  const dir = home ? join(home, `.claude/${LEDGER_DIR}`) : ''
  const names = dir && (await $.fs.exists(dir).catch(() => false))
    ? (await $.fs.list(dir).catch(() => [])).filter((x) => x.kind === 'file' && x.name.endsWith('.jsonl')).map((x) => x.name)
    : []
  const texts = await Promise.all(names.map((n) => readText($, join(dir, n))))
  const { records, bad } = parseSavings(texts.filter((t): t is string => t !== null))
  const prices = await loadPrices(ioOf($))
  const today = localDay(await $.clock.now())
  return {
    records, bad, files: names.length, error: home ? prices.error : 'Nie znam katalogu domowego — rejestru nie da się odczytać.',
    session: await $.session.id().catch(() => ''), mainModel: await $.session.model().catch(() => null),
    lists: prices.lists, isToday: (ts: string) => localDay(Date.parse(ts)) === today,
  }
}

async function limitFiles($: $T): Promise<string[]> {
  const sessionFile = sessionPath(S.cwd, await $.session.id().catch(() => ''))
  return [...(sessionFile ? [sessionFile] : []), projectPath(S.cwd), globalPath(await homeDir($))]
}

// Read when the tab opens (Z3: a redraw reads no file); after "Zmień" the watch below moves the
// memory on. A failed read rejects, so the memory keeps no failure and the next opening reads again.
async function limitRows($: $T): Promise<LimitRows> {
  const where = { root: S.cwd, home: await homeDir($), sessionId: await $.session.id().catch(() => '') }
  return thresholdsOf({ read: (path: string) => readText($, path) }, where)
}

// What each window has used, as the engine last reported (Aneks E's ruler); null: no figure
const LIMIT_KIND: Readonly<Record<LimitWindow, string>> = { five: 'five_hour', week: 'seven_day' }
function limitsUsed(limits: Session['rateLimits']): Record<LimitWindow, number | null> {
  const used = (w: LimitWindow) => {
    const p = limits.find((l) => l.kind === LIMIT_KIND[w])?.percentUsed
    return typeof p === 'number' && Number.isFinite(p) ? Math.round(p) : null
  }
  return { five: used('five'), week: used('week') }
}

let limitWatch = 0 // the watch after the latest "Zmień"; an older one stops

// The name the keeper's command goes by in this session: its own, else an old alias — and an alias
// only when the list says the keeper registered it, since /cache may be another plugin's (C1-9).
// An empty list tells nothing: then its own name is tried, never an alias.
const KEEPER = 'relai-cache-keeper'
async function keeperCommand($: $T): Promise<string | null> {
  const list = await $.command.list().catch(() => [])
  if (list.length === 0) return KEEPER
  const isKeepers = (c: { plugin?: string }) => c.plugin === KEEPER || c.plugin?.startsWith(KEEPER + '@') === true
  if (list.some((c) => c.name === KEEPER && (c.plugin === undefined || isKeepers(c)))) return KEEPER
  return ['cache', 'ckp-cache'].find((name) => list.some((c) => c.name === name && isKeepers(c))) ?? null
}

// A value button (Aneks E) passes its number: the keeper skips its value card and asks the scope
async function changeLimit($: $T, window: LimitWindow, value?: number) {
  const before = await stampOf($, await limitFiles($))
  const args = value === undefined ? LIMIT_ARGS[window] : `${LIMIT_ARGS[window]} ${value}`
  const command = await keeperCommand($)
  if (command === null) {
    await say($, 'Próg limitu zmienia plugin relai-cache-keeper, a w tej sesji go nie ma. Zainstaluj go albo włącz i otwórz panel ponownie.', 'error')
    return
  }
  try {
    await $.command.run({ command, args })
  } catch (err) {
    await say($, failure(`Spróbuj ponownie albo wpisz /${command} ${args} w czacie.`, 'Nie zmieniono progu limitu', err), 'error')
    return
  }
  // The cards answer later: redraw the tab once a threshold file has moved
  const started = await $.clock.now()
  const watch = ++limitWatch
  const look = async () => {
    if (watch !== limitWatch) return
    if ((await stampOf($, await limitFiles($))) !== before) {
      bump('limits') // the tab's memory (Z3) moves on, so the next draw reads the thresholds again
      return $.ui.invalidate('ui.render')
    }
    if ((await $.clock.now()) - started < LIMIT_WATCH_FOR_MS) $.clock.after(LIMIT_WATCH_MS, () => { void look() })
  }
  $.clock.after(LIMIT_WATCH_MS, () => { void look() })
}

async function sendPhrase($: $T, text: string) {
  try {
    await $.prompt.submit({ text, asUser: true })
    await say($, `Wysłano do czatu: ${text}`, 'ok')
  } catch (err) {
    await say($, failure('Spróbuj ponownie albo napisz frazę w czacie.', `Nie wysłano „${text}”`, err), 'error')
  }
}

// A phrase pressed: one that only reads goes at once, any other through a card (B3 nr 13)
async function pressPhrase($: $T, phrase: string, text: string, effect: string) {
  if (isReadOnlyPhrase(phrase)) return sendPhrase($, text)
  return offer($, phraseCard(await cardId($), text, effect))
}

// ---------- decisions (E5) ----------
// R4: nothing that changes state leaves the pane before "tak" on a card. The core builds the card
// and answers what may run (stepsToRun: nothing unless confirmed); the mod only draws and runs it.

async function cardId($: $T): Promise<string> {
  return `karta-${(await $.clock.now()).toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

async function offer($: $T, r: CardResult) {
  if (r.kind === 'blocked') {
    await say($, failure('Popraw formularz albo plan i przygotuj kartę ponownie.', `Nie przygotowano karty: ${r.reason}`), 'error')
    return
  }
  await unsay($)
  await update($, confirm, () => r.card)
}

// One step of a confirmed card; a command goes by the name the session knows it under
async function runStep($: $T, a: Action, names: Record<string, string | null>) {
  if (a.kind === 'clear') return $.command.run({ command: 'clear' })
  if (a.kind === 'command') {
    if (a.command === 'relai-stage') await noteStage(barIo($), a.args)
    return $.command.run({ command: names[a.command] ?? a.command, args: a.args })
  }
  if (a.kind === 'write') return $.fs.write(join(S.cwd, a.path), a.text)
  if (a.kind === 'newSession') return openSession($, a, names[a.command] ?? a.command)
  return $.prompt.submit({ text: a.text, asUser: true })
}

// The answer to the card (card-answer.ts, Z6): its effects as closures over `$` made here
function actsOf($: $T): Acts {
  return {
    io: ioOf($),
    changeCard: (change) => update($, confirm, change),
    say: (text, kind) => say($, text, kind),
    sayAnswered: () => sayAnswered($),
    mutePricing: (card) => mutePricing($, card),
    fetchPricingPage: () => fetchPricingPage($),
    runStep: (a, names) => runStep($, a, names),
    dropDraft: (run) => dropDraft($, run),
    rereadWork: async () => { set(await readWork(ioOf($), true)); bump('now', 'map', 'docs') },
  }
}

async function decide($: $T, card: Card, said: 'tak' | 'nie', names: Record<string, string | null>) {
  return answerCard(actsOf($), card, said, names)
}

// ---------- a stage in a new session (NOWA_SESJA) ----------
// The card's one step: the consent file and the focus handoff first (the new session's panel reads
// them), then the session itself — the app's start_session when the session offers it, else the
// deep link through the system's URL handler, no shell. The window of "Tak" keeps its conversation.

// What the last look at the tools found, for the Koszty tab's line; null before the first look
let launchVia: 'link' | 'app' | null = null

async function offersStart($: $T): Promise<boolean> {
  const tools = await $.tool.list().catch(() => [])
  launchVia = hasStartSession(tools.map((t) => t.name)) ? 'app' : 'link'
  return launchVia === 'app'
}

async function platform($: $T) {
  const os = await $.env.get('OS').catch(() => undefined)
  if (os === 'Windows_NT') return platformOf(os, null)
  const r = await $.process.run(['uname', '-s'], { timeoutMs: 5_000 }).catch(() => null)
  return platformOf(os, r && r.exitCode === 0 ? r.stdout : null)
}

// name: the command as this session knows it (relai:relai-stage), so the new session's text is
// the one the form's preview shows
async function openSession($: $T, a: Extract<Action, { kind: 'newSession' }>, name: string): Promise<Started> {
  const at = await $.clock.now()
  // A session the app opened for this stage in the last minutes: a second one would only double it (E8)
  const held = openedOf(await readText($, join(S.cwd, OPENED_PATH)), { now: at, cwd: S.cwd, topic: a.topic, stage: a.stage })
  if (held?.session) throw new Error(`${a.stage} jest już otwarty w nowej sesji, znajdziesz ją na liście po lewej`)
  const consent = join(S.cwd, consentPath(a.topic, a.stage))
  const file = consentFile({ card: a.card, topic: a.topic, stage: a.stage, cwd: S.cwd, at })
  await $.fs.write(consent, file)
  await handFocus($, a, at)
  try {
    const started = await launch($, a, `/${name} ${a.args}`, { ...(await planOptions($, a)), isConsented: true })
    // The bar of every window then says the stage is open already (E8), as after its own button
    await $.fs.write(join(S.cwd, OPENED_PATH), openedFile({ topic: a.topic, stage: a.stage, cwd: S.cwd, at, by: a.card, session: started.session })).catch(() => undefined)
    await readNext(barIo($)).catch(() => undefined)
    $.ui.invalidate('ui.render')
    return started
  } catch (err) {
    // Nothing opened (or the app declined): the consent must not outlive the card (review)
    await $.fs.write(consent, usedConsent(file, await $.clock.now())).catch(() => undefined)
    await dropFocus($)
    throw err
  }
}

type StageOf = { topic: string, stage: string, name: string }

// The focus is a label, not a condition of the start: a failed write never stops it. Both ids of
// this session — the live one and the module's, which lags after /clear (P-026 pkt 3) — are
// excluded from taking it
async function handFocus($: $T, a: { topic: string, stage: string }, at: number) {
  const from = [...new Set([await $.session.id(), S.id])]
  await $.fs.write(join(S.cwd, HANDOFF_PATH), handoffFile({ focus: { kind: 'plan', plan: a.topic, stage: a.stage }, from, cwd: S.cwd, at })).catch(() => undefined)
}

async function dropFocus($: $T) {
  const path = join(S.cwd, HANDOFF_PATH)
  const text = await readText($, path)
  if (text !== null) await $.fs.write(path, usedHandoff(text, await $.clock.now())).catch(() => undefined)
}

// The model and the effort the plan names for the stage (P-084): the app's default is another one
async function planOptions($: $T, a: { topic: string, stage: string }): Promise<{ model: string | null, effort: string | null }> {
  const path = statusPathOf(a.topic)
  const statusMd = await readText($, join(S.cwd, path))
  if (statusMd === null) return { model: null, effort: null }
  const link = promptLink(statusMd, a.stage, path)
  return { model: modelIdOf(statusMd, await readText($, join(S.cwd, '.claude/relai/MODELE-claude-code.md'))), effort: effortOf(statusMd, link ? await readText($, join(S.cwd, link)) : null) }
}

// Beside this session (P-087), then on its own, so archiving this one never takes it along (P-084).
// Neither undoes a start that worked: not placed beside is said, not failed.
async function placeBeside($: $T, session: string): Promise<boolean> {
  const isBeside = await $.mcp.call(WINDOW_SERVER, OPEN_TOOL, { session_id: session, target: 'split' })
    .then((r) => { answerText(r, 'aplikacja odmówiła'); return true }).catch(() => false)
  await $.mcp.call(SESSIONS_SERVER, DETACH_TOOL, { session_id: session }).catch(() => undefined)
  return isBeside
}

async function launch($: $T, a: StageOf, text: string, options: StartOptions): Promise<Started> {
  if (await offersStart($)) {
    let r: Awaited<ReturnType<typeof $.mcp.call>> | null = null
    try {
      r = await $.mcp.call(START_SERVER, START_TOOL, startSessionArgs(a.topic, a.stage, text, a.name, options))
    } catch (err) {
      // Auto mode: the classifier, not the person, refused the call — the link below still opens it
      if (!isClassifierRefusal(err instanceof Error ? err.message : String(err))) throw err
    }
    if (r !== null) {
      const session = sessionIdOf(answerText(r, 'aplikacja odmówiła startu sesji'))
      return { via: 'app', session, isBeside: session !== null && (await placeBeside($, session)) }
    }
  }
  const os = await platform($)
  if (os === null) throw new Error('nie rozpoznano systemu, więc nie ma czym otworzyć linku')
  const r = await $.process.run(openArgv(os, deepLink(S.cwd, text)), { timeoutMs: 15_000 })
  if (r.exitCode !== 0) throw new Error(`otwarcie linku zakończyło się kodem ${r.exitCode}${r.stderr ? ': ' + r.stderr.slice(0, 120) : ''}`)
  return { via: 'link', session: null, isBeside: false }
}

// ---------- the next step on the plan bar (E8) ----------
// bar-acts.ts reads and presses through these closures; the atoms outlive a reload of the module.

const stageAsk = atom({ plugin: 'relai-panel', key: 'stageAsk' } as const, null as StageAsk | null)
const repoBase = atom({ plugin: 'relai-panel', key: 'repoBase' } as const, null as { session: string, untracked: string[] } | null)
// The stage pressed on the plan bar, while the session stands at the stage it was pressed at: a new
// stage in progress takes the card back
const barStage = atom({ plugin: 'relai-panel', key: 'barStage' } as const, { at: '', id: '' })

let engine: string | null = null // the engine's version, read at session.start

// The file written only while nobody holds it: by its version where the engine compares it (two
// windows, one winner), else written and read back
async function claimFile($: $T, rel: string, text: string, isHeld: (text: string | null) => boolean): Promise<boolean> {
  const path = join(S.cwd, rel)
  const stat = await $.fs.stat(path).catch(() => null)
  if (isHeld(await readText($, path))) return false
  const version = stat === null ? 0 : (stat as { version?: number }).version
  // An engine before 2.1.333 leaves the condition out and answers nothing: then the text decides
  const r = version === undefined ? undefined : await $.fs.write(path, text, { ifVersion: version }) as { isSet: boolean } | undefined
  if (r !== undefined) return r.isSet
  if (version === undefined) await $.fs.write(path, text)
  return (await readText($, path)) === text
}

function barIo($: $T): BarIo {
  return {
    io: ioOf($),
    sessionId: () => $.session.id(),
    folder: async () => basename((await $.session.repo().catch(() => null))?.root ?? S.cwd),
    model: () => $.session.model().catch(() => null),
    tools: () => $.tool.list().then((l) => l.map((t) => t.name), () => []),
    call: (server, tool, args) => $.mcp.call(server, tool, args),
    submit: async (text, consent) => {
      const r = await $.prompt.submit({ text, asUser: true, ...(isAtLeast(engine, SINCE_CONSENT) ? { consent } : {}) })
      // Another plugin's hook may drop the words: that is an answer, not a rejection
      if (r && 'drop' in r && r.drop) throw new Error(String(r.drop))
    },
    write: (rel, text) => $.fs.write(join(S.cwd, rel), text),
    claim: (rel, text, isHeld) => claimFile($, rel, text, isHeld),
    openStage: async (r) => {
      await handFocus($, r, await $.clock.now())
      const name = (data ?? await loadData($, S.cwd)).names['relai-stage'] ?? 'relai:relai-stage'
      try {
        return await launch($, r, `/${name} ${r.topic} ${r.stage}`, { model: r.model, effort: r.effort, isConsented: false })
      } catch (err) {
        await dropFocus($) // nothing opened: no later session may take the stage for its work
        throw err
      }
    },
    ask: () => read($, stageAsk),
    keepAsk: (ask) => update($, stageAsk, () => ask),
    base: () => read($, repoBase),
    keepBase: (b) => update($, repoBase, () => b),
    after: (ms, run) => { $.clock.after(ms, run) },
    redraw: () => { $.ui.invalidate('ui.render') },
    rereadWork: async () => { set(await readWork(ioOf($), true)) },
  }
}

// The command typed in the new session passes this session's hook (origin composer): a consent file
// for exactly this stage, in this folder, ten minutes old at most and never used, gives it the token
// the procedure reads (D-35 unchanged). The file is marked used before the command runs.
async function fileConsent($: $T, args: string): Promise<string | null> {
  const st = stageArgs(args)
  if (st === null) return null
  if (!S.isRelai) {
    const root = await relaiRoot(ioOf($), await $.session.cwd())
    if (root === null) return null
    set({ isRelai: true, cwd: root })
  }
  const path = join(S.cwd, consentPath(st.topic, st.stage))
  const text = await readText($, path)
  const now = await $.clock.now()
  const c = consentOf(text, { now, cwd: S.cwd, topic: st.topic, stage: st.stage })
  if (!c.ok || text === null) return null
  await $.fs.write(path, usedConsent(text, now))
  return c.card
}

// The person's Enter on the text the link typed: with a valid consent file the command goes as the
// panel's own send, which carries the token past every command.run hook (P-022 pkt 1), as the
// fresh chat's does; the prompt itself is dropped with a line saying so. Null: not such a prompt.
async function stageFromLink($: $T, text: string): Promise<string | null> {
  const args = linkedStage(text)
  if (args === null) return null
  const card = await fileConsent($, args)
  if (card === null) return null
  const name = (data ?? await loadData($, S.cwd)).names['relai-stage'] ?? 'relai:relai-stage'
  // After this hook answered: the dropped prompt leaves the session idle for the command
  $.clock.after(1, () => {
    void $.command.run({ command: name, args: withConsent(args, card) })
      .catch((err) => say($, failure('Wpisz /relai-stage w czacie — procedura zapyta o zgodę.', `Nie uruchomiono ${args}`, err), 'error'))
  })
  return `Start etapu ${args} z karty panelu (zgoda ${card}).`
}

// At session.start: the focus a card handed to the session it opened, taken once
async function takeHandoff($: $T) {
  const path = join(S.cwd, HANDOFF_PATH)
  const text = await readText($, path)
  const now = await $.clock.now()
  const target = handoffOf(text, { now, cwd: S.cwd, session: S.id })
  if (target === null || text === null) return
  await $.fs.write(path, usedHandoff(text, now))
  const own = join(S.cwd, focusPath(S.id))
  if (parseFocus(await readText($, own)) === null) await $.fs.write(own, serializeFocus({ ...target, source: 'auto', at: now }))
}

// The stage card from the plan the form names, else the active one
// shown: the stage "Teraz" names, when its button asks. A session that ran a stage to its end still
// names it: then the card is for the plan's next ready one, as before 0.26
async function prepareStage($: $T, topic: string, asked: string, chat: ChatMode, shown = '') {
  const isActive = !topic
  const statusPath = topic ? `docs/plany/${topic}/STATUS.md` : S.plan.kind === 'ok' ? S.plan.statusPath : null
  if (statusPath === null) return offer($, { kind: 'blocked', reason: 'brak aktywnego planu — wpisz TEMAT planu' })
  const statusMd = await readText($, join(S.cwd, statusPath))
  if (statusMd === null) return offer($, { kind: 'blocked', reason: `nie można odczytać ${statusPath}` })
  const stage = asked || (shown && !isClosedStage(statusMd, shown) ? shown : '')
  const id = stageToStart(statusMd, stage || null)
  const link = id ? promptLink(statusMd, id, statusPath) : null
  const promptText = link ? await readText($, join(S.cwd, link)) : null
  const sessionModel = await $.session.model().catch(() => null)
  const modelsMd = await readText($, join(S.cwd, '.claude/relai/MODELE-claude-code.md'))
  const isNew = chat === 'new'
  const via = isNew && (await offersStart($)) ? 'app' : 'link'
  return offer($, stageCard({ id: await cardId($), statusMd, statusPath, promptText, stage: stage || null, sessionModel, modelsMd, isActive, isFresh: chat === 'fresh', isNew, via }))
}

const CLEAN_TODO = 'Spróbuj „Wczytaj ponownie” albo wpisz /relai-clean w czacie.'

// The clean report through the one fixed argv (CLEAN_ARGV); nothing from a form enters it
async function loadClean($: $T) {
  try {
    const r = await $.process.run([...CLEAN_ARGV], { cwd: S.cwd, timeoutMs: 120_000 })
    const list = cleanChoices(r.exitCode === 0 ? r.stdout : null)
    await update($, cleanList, () => list)
    if (list.error) await say($, failure(CLEAN_TODO, `Nie wczytano listy: ${list.error}${r.stderr ? ' — ' + r.stderr.slice(0, 120) : ''}`), 'error')
    else await unsay($)
  } catch (err) {
    // The list kept from before would read as today's: the failure takes its place (C1-10)
    await update($, cleanList, () => ({ groups: [], kept: [], error: err instanceof Error ? err.message : String(err) }))
    await say($, failure(CLEAN_TODO, 'Nie wczytano listy', err), 'error')
  }
}

// A crew run's draft: editable only while the run has no manifest.json (E5, 1c)
async function editCrew($: $T, run: string) {
  const dir = join(S.cwd, `${CREW_DIR}/${run}`)
  const draft = crewDraft(run, await readText($, join(S.cwd, crewTasksPath(run))), await readText($, join(dir, 'manifest.json')))
  if (!draft.isEditable) return say($, failure('Skład zmienisz tylko przed startem przebiegu i z poprawnym zadania.json.', `Skład przebiegu ${run} bez edycji: ${draft.reason}`), 'error')
  await unsay($)
  return update($, drafts, (m) => ({ ...m, [run]: draft }))
}

// The card holds the crew as it was approved: once the draft moves on, or goes, that card would write
// what the person no longer sees. It leaves, and the editor's button makes a new one
async function dropCrewCard($: $T, run: string): Promise<boolean> {
  let isDropped = false
  await update($, confirm, (kept) => {
    isDropped = kept !== null && kept.actions.some((a) => a.kind === 'write' && runOfTasks(a.path) === run)
    return isDropped ? null : kept
  })
  return isDropped
}

async function abandonCrew($: $T, run: string) {
  await dropCrewCard($, run)
  await dropDraft($, run)
}

// The draft as it stands at the press: the last letter may not be drawn yet
async function confirmCrew($: $T, run: string) {
  const draft = (await read($, drafts))[run]
  if (draft) await offer($, crewCard(await cardId($), draft))
}

const dropDraft = ($: $T, run: string) => update($, drafts, (m) => Object.fromEntries(Object.entries(m).filter(([k]) => k !== run)))

// One field of one task, on the draft as it stands now: letters typed faster than the pane draws
// never bring an older draft back (C1-15). A value outside its list stays out, with the reason said
async function editTask($: $T, run: string, id: string, key: 'role' | 'runtime' | 'model', value: string) {
  let error = ''
  await update($, drafts, (m) => {
    const draft = m[run]
    if (!draft) return m
    const r = setTask(draft, id, key, value)
    error = r.error
    return r.error ? m : { ...m, [run]: r.draft }
  })
  if (error) await say($, failure(key === 'model' ? 'Wpisz nazwę modelu bez spacji albo zostaw puste.' : 'Wybierz inną wartość z listy.', `Nie zmieniono ${id}: ${error}`), 'error')
  else if (await dropCrewCard($, run)) await say($, 'Skład się zmienił, więc karta zniknęła. Zatwierdź go ponownie.', 'info')
  // The next letters leave that sentence standing; only an error they have mended goes
  else await update($, sent, (s) => (s.kind === 'error' ? QUIET : s))
}

// ---------- the session's focus (Z12, Aneks A) ----------
// One file a session (focus.ts, FOCUS_DIR), written and read here.
// A prompt that names a stage prompt or a thread card sets it (source "auto"); "Zmień" in "Teraz"
// sets it by hand, and a hand-set focus is never overwritten by a prompt.

// The focus of a session /clear replaced, handed to the session that follows (P-020 pkt 4: the id
// changes, no session.start); module memory: a reload between the two loses it, the next prompt
// that names a file sets it again
let carried: { from: string, focus: Focus } | null = null

async function writeFocus($: $T, f: Focus) {
  const id = await syncSession($)
  await $.fs.write(join(S.cwd, focusPath(id)), serializeFocus(f))
  set(await readWork(ioOf($), true))
  bump('now', 'map')
  $.ui.invalidate('ui.render')
}

// The session the engine runs now: after /clear the id changes with no session.start, and its first
// turn may come from the plugin's own send, which raises no prompt.submit here (P-022 pkt 1), so
// every turn asks. A new id takes the focus /clear handed over (once, and only to the session that
// followed the one it came from; a hand-set choice stays hand-set), and its files are read anew.
async function syncSession($: $T): Promise<string> {
  const id = await $.session.id()
  if (id === S.id) return id
  set({ id })
  const handed = carried && carried.from !== id ? carried.focus : null
  carried = null
  if (handed && parseFocus(await readText($, join(S.cwd, focusPath(id)))) === null) {
    await $.fs.write(join(S.cwd, focusPath(id)), serializeFocus({ ...handed, at: await $.clock.now() }))
  }
  set(await readWork(ioOf($), true))
  bump()
  $.ui.invalidate('ui.render')
  return id
}

async function followFocus($: $T, target: FocusTarget | null) {
  const id = await syncSession($)
  if (target === null) return
  const current = parseFocus(await readText($, join(S.cwd, focusPath(id))))
  if (current?.source === 'manual' || isSameWork(current, target)) return
  return writeFocus($, { ...target, source: 'auto', at: await $.clock.now() })
}

async function chooseFocus($: $T, target: FocusTarget | 'outside') {
  const at = await $.clock.now()
  return writeFocus($, target === 'outside' ? { kind: 'outside', source: 'manual', at } : { ...target, source: 'manual', at })
}

// ---------- hooks ----------

export const register: Register = (on) => {
  // D-35 (E5): a consent token reaches /relai-stage only in the pane's own send, which this hook
  // never sees (2.1.293, P-022). Typed text and other plugins' sends lose it here — and only a
  // card's consent file (NOWA_SESJA) gives the command typed in a new session its token back.
  on('command.run', async ($, e, next) => {
    if (!e.command.endsWith('relai-stage')) return next(e)
    const args = hasConsent(e.args) ? stripConsent(e.args) : e.args
    // Only the person's own Enter: never the bridge, the SDK, a trigger or another plugin (review)
    const card = e.origin?.kind === 'composer' ? await fileConsent($, args).catch(() => null) : null
    await noteStage(barIo($), card === null ? args : withConsent(args, card)).catch(() => undefined)
    if (card !== null) return next({ ...e, args: withConsent(args, card) })
    return args === e.args ? next(e) : next({ ...e, args })
  }).catch(($, e, next) => {
    // The guard failed: a token nobody checked still never passes (D-35), the command goes without it
    if (next.called || !e.command.endsWith('relai-stage') || !hasConsent(e.args)) return next(e)
    return next({ ...e, args: stripConsent(e.args) })
  })

  on('session.start', async ($, e, next) => {
    const here = await $.session.cwd()
    const root = await relaiRoot(ioOf($), here)
    const isRelai = root !== null
    const cwd = root ?? here
    S = { ...FRESH, id: await $.session.id(), cwd, isRelai, loadedAt: await $.clock.now() }
    carried = null
    forget()
    forgetBar()
    engine = await $.session.version().then((v) => v.base ?? v.version, () => null)
    forgetPlan()
    forgetRecords()
    bump()
    // Registered everywhere, so outside RelAI the command can say so in one sentence (plan, section 8)
    // immediate: typed while Claude answers, the pane opens at once; its hook reads no turn state
    await $.command.register({ name: 'relai-panel', description: 'Panel RelAI: etap i komendy, koszty i oszczędności, dokumenty, mapa planów, pomoc', immediate: true }).catch(() => undefined)
    if (!isRelai) return next(e)
    // NOWA_SESJA: the focus of a session a card opened, and a look at the app's start_session
    await takeHandoff($).catch(() => undefined)
    await offersStart($).catch(() => undefined)
    await refresh($)
    await readNext(barIo($)).catch(() => undefined)
    $.clock.after(0, () => { void look(barIo($)) })
    return next(e)
  })

  // The pane opens only from the command, the person's own act: it seats at any width and never
  // pops up by itself in a narrow terminal (plan, section 8)
  on('command.run', { command: 'relai-panel' }, async ($) => {
    // Typed right after a reload, before session.start has found the root: look once more first
    if (!S.isRelai) {
      const root = await relaiRoot(ioOf($), await $.session.cwd())
      if (root !== null) set({ isRelai: true, cwd: root })
    }
    if (!S.isRelai) return { text: NOT_RELAI }
    const opened = await openPane($)
    // The pane is its own answer: a text here would be read by the model (A1b)
    return opened.isPlaced ? {} : { text: `Panel RelAI czeka na miejsce: ${opened.reason}` }
  }).catch(($, _e, next) => ({ text: `Nie otwarto panelu RelAI: ${next.error.message ?? next.error.kind}. Wpisz /relai-panel jeszcze raz.` }))

  on('ui.render', { component: 'Pane', requestId: PANE_ID }, async ($, e) => {
    const { isRelai, cwd } = S
    if (e.surface === 'mobile') {
      const { Text } = $.ui.resolve(e)
      return <Text>Formularze RelAI wymagają terminala albo aplikacji desktopowej.</Text>
    }
    const el = $.ui.resolve(e)
    const { Box, Text } = el
    // A desktop draws SVG: icons and Kalam headings. The terminal gets text in the same colors.
    // Decided by the surface, not by `'Svg' in el`: the terminal's table carries the key at run
    // time and drops what it draws (2.1.293, measured by theme.test.ts in E8).
    const Svg = (e.surface === 'desktop' || e.surface === 'vscode') && 'Svg' in el ? el.Svg : null
    const isGui = Svg !== null
    if (!isRelai) return <Box key="not-relai"><Text>{NOT_RELAI}</Text></Box>
    const d = data ?? (await loadData($, cwd))
    const width = Math.max(30, e.props.bodyColumns)
    const [kept, picked, all, q, filled, last, flashed, folds, chosen, waiting, chatNow, clean, crewDrafts] = await Promise.all([
      read($, view), read($, selected), read($, values), read($, query), read($, fills), read($, sent), read($, pressed), read($, unfolded), read($, picks),
      read($, confirm), read($, chatKept), read($, cleanList), read($, drafts),
    ])
    const pending = waiting ? asDrawn(waiting) : null
    const canNew = e.surface === 'desktop'
    const chat = chatOf(chatNow, canNew)
    const tab = tabOf(kept)
    // Opening or closing a form, or choosing a tab, clears the sent line: it spoke of the last one (UX-16)
    const pick = (c: string) => { void unsay($).then(() => update($, selected, (s) => (s === c ? '' : c))) }
    const choose = (v: PanelView) => { freshen(v); void unsay($).then(() => update($, view, () => v)) }

    // The tabs are drawn by pane-*.tsx, which never see `$` (P-023 pkt 10, E7): each gets the
    // element table and the pane's parts (pane-parts.tsx), its data, and callbacks made here
    // Folds: the map's sections, plans and stages, the documents' groups and folders, the costs' sections
    const isUnfolded = (key: string, byDefault: boolean) => folds[key] ?? byDefault
    const fold = (key: string, byDefault: boolean) => { void update($, unfolded, (m) => ({ ...m, [key]: !(m[key] ?? byDefault) })) }
    const c: Ctx = { el, Svg, isGui, width, flashed, last, flash: (key) => flash($, key), isUnfolded, fold }
    const p = parts(c)
    const { heading, sentLine } = p

    // The tab's data from memory (Z3): read again only when its key moves on
    const id = tab === 'help' ? '' : await $.session.id()
    if (tab === 'costs') await settleCosts($)
    const key = (slot: TabSlot) => `${id}|${epochOf(slot)}`
    const now = tab === 'commands' ? await remember('now', key('now'), () => nowData(ioOf($))) : null
    const costs = tab === 'costs' ? await remember('costs', key('costs'), () => readCosts($)) : null
    const map = tab === 'map' ? await remember('map', key('map'), () => mapData(ioOf($))) : null
    const savings = tab === 'savings' ? await remember('savings', key('savings'), () => savingsData($)) : null
    const savingsNow = tab === 'savings' ? await read($, savingsFilter) : 'chat'
    const [pickNow, modeNow, filterNow, layoutNow, pageNow, changedNow] = tab === 'docs'
      ? await Promise.all([read($, docPick), read($, docMode), read($, docFilter), read($, docLayout), read($, diffPage), read($, turnChanged)])
      : ['', 'diff' as const, 'changed' as const, 'tiles' as const, 0, { turn: '', paths: [] as string[] }]
    const docs = tab === 'docs' ? await docsData($, key('docs'), pickNow, modeNow, changedNow.paths) : null
    const body = now ? commandTabs(c, p, {
      data: d, plan: S.plan, stagePick: now.stagePick, picked, values: all, chat, canNew, clean, pick,
      setValue: (k, v) => { void update($, values, (m) => ({ ...m, [k]: v })) },
      setChat: (x) => { void update($, chatKept, () => x) },
      prepareStage: (topic, stage, mode) => { attempt($, NO_CARD, prepareStage($, topic, stage, mode)) },
      copy: (text) => { attempt($, 'Nie skopiowano', copyText($, text, e.surface), COPY_TODO) },
      prepareCommand: (command) => { attempt($, NO_CARD, commandFacts(ioOf($), command).then(async (facts) => offer($, commandCard(await cardId($), command, facts)))) },
      sendCommand: (name, args, text) => { void sendCommand($, name, args, text) },
      loadClean: () => { void loadClean($) },
      toggleClean: (id) => { void update($, cleanList, (l) => (l ? togglePick(l, id) : l)) },
      prepareClean: (list) => { attempt($, NO_CARD, cardId($).then((id) => offer($, cleanCard(id, list)))) },
    }).commandsView() : costs ? costsView(c, p, costs, {
      session: S, launchVia, preparePricing: () => { attempt($, NO_CARD, preparePricing($)) },
      limits: await remember('limits', key('limits'), () => limitRows($)).catch(() => null), used: limitsUsed(S.rateLimits),
      changeLimit: (w, v) => { attempt($, 'Nie zmieniono progu limitu', changeLimit($, w, v)) },
    }) : savings ? savingsTab(c, p, savings, {
      filter: savingsNow,
      setFilter: (f) => { void update($, savingsFilter, () => f) },
    }) : map ? mapView(c, p, map, {
      isUnfolded, fold, chosen, drafts: crewDrafts,
      togglePick: (id) => { void update($, picks, (x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id])) },
      clearPicks: (run) => update($, picks, (x) => x.filter((y) => !y.startsWith(run + '/'))),
      // false: not saved, the reason said — the picked tasks then stay picked
      saveMerges: (drawn, m) => saveMerges($, drawn, m).then(() => true, async (err) => { await say($, failure('Zaznaczenie zostaje.', `Nie zapisano ${MERGE_FILE}`, err), 'error'); return false }),
      editCrew: (run) => { attempt($, `Nie otwarto składu przebiegu ${run}`, editCrew($, run)) },
      editTask: (run, id, field, v) => { attempt($, `Nie zmieniono ${id}`, editTask($, run, id, field, v)) },
      dropDraft: (run) => { attempt($, `Nie porzucono zmian przebiegu ${run}`, abandonCrew($, run)) },
      confirmCrew: (run) => { attempt($, NO_CARD, confirmCrew($, run)) },
    }) : docs ? docsView(c, p, docs, {
      pick: pickNow, mode: modeNow, filter: filterNow, layout: layoutNow, page: pageNow, isUnfolded, fold,
      toggleDoc: (id) => { void update($, diffPage, () => 0).then(() => update($, docPick, (x) => (x === id ? '' : id))) },
      closeDoc: () => { void update($, diffPage, () => 0).then(() => update($, docPick, () => '')) },
      setPage: (n) => { void update($, diffPage, () => n) },
      setMode: (m) => { void update($, docMode, () => m) },
      setFilter: (f) => { void update($, docFilter, () => f) },
      setLayout: (l) => { void update($, docLayout, () => l) },
    }) : helpView(c, p, {
      data: d, query: q, fills: filled,
      setQuery: (x) => { void update($, query, () => x) },
      pressPhrase: (phrase, text, effect) => { attempt($, `Nie wysłano „${text}”`, pressPhrase($, phrase, text, effect)) },
      setFill: (phrase, v) => { void update($, fills, (m) => ({ ...m, [phrase]: v })) },
      // A mod form unfolds the folded "Mody" group, whatever fold was kept (E6)
      openForm: (command) => { bump('now'); void unsay($).then(() => update($, selected, () => command)).then(() => (modOf(command) ? update($, unfolded, (m) => ({ ...m, 'commands:mods': true })) : undefined)).then(() => update($, view, () => 'commands' as const)) },
    })
    // On the commands tab "Teraz" stands under the header and a waiting card takes its place; on
    // the other tabs the card stands there alone (brief v2 §6.2)
    // "Start etapu…" only for the active plan's own work: not while this session counts elsewhere (Z12)
    const isActiveWork = !S.work.isAsking && (S.work.focus === null || (S.work.focus.kind === 'plan' && S.plan.kind === 'ok' && S.work.focus.plan === S.plan.plan))
    const canStart = S.plan.kind === 'ok' && S.plan.stage !== null && isActiveWork
    // The very stage the bar names goes on the card, not the plan's first ready one (C1-14)
    const shownStage = now?.plan.kind === 'ok' ? now.plan.stage?.id ?? '' : ''
    const top = pending ? p.confirmCard(pending, (said) => { attempt($, UNANSWERED, decide($, pending, said, d.names)) })
      : now ? nowBar(c, p, now, canStart ? () => { attempt($, NO_CARD, prepareStage($, '', '', chat, shownStage)) } : null, {
        isOpen: isUnfolded('now:focus', false),
        toggle: () => fold('now:focus', false),
        choose: (t) => { fold('now:focus', false); attempt($, 'Nie zapisano wyboru pracy', chooseFocus($, t)) },
      }) : null
    const isSentInDrawer = tab === 'commands' && picked !== '' && formOf(picked) !== undefined
    const paneOf = (isFilled: boolean) => (
      <Box key="relai-pane" flexDirection="column" gap={1}>
        <Box key="pane-head" flexDirection="row" flexWrap="wrap" alignItems="center" columnGap={2}>
          {heading('hero', THEME.accent)}
          {p.tabs(tab, choose)}
        </Box>
        {d.hasRelai ? [] : [<Box key="no-relai"><Text color={THEME.mark}>{NO_RELAI}</Text></Box>]}
        {p.sheet('pane-sheet', p.ruled('pane', [...(top ? [top] : []), <Box key="body" flexDirection="column" gap={1}>{body}</Box>]), isFilled)}
        {sentLine && !isSentInDrawer ? [sentLine] : []}
      </Box>
    ) as RenderNode
    // Both appearances of the app (WYGLAD_PANELU E3): texts and frames in theme keys, drawings two-tone.
    // The filled sheet draws its tab twice (P-044); a tab so heavy that the two would pass what the
    // desktop draws (DRAW_LIMIT, P-023 pkt 7) stands in the sheet's frame alone, never vanishes.
    const whole = retone(paneOf(true)) as RenderNode
    if (isDrawable(whole)) return whole
    const frame = retone(paneOf(false)) as RenderNode
    if (isDrawable(frame)) return frame
    // So much unfolded that even the frame alone passes what the desktop draws (E4, live 2026-10-15:
    // every fold of the map open, a blank pane after each reload, the folds being kept): the tabs
    // and one way back instead of nothing
    return retone(
      <Box key="relai-pane" flexDirection="column" gap={1}>
        {p.tabs(tab, choose)}
        <Box key="pane-heavy" flexDirection="column" gap={1}>
          <Text color={THEME.mark}>{HEAVY}</Text>
          {p.btn('fold-all', 'Zwiń wszystko', 'primary', () => { void update($, unfolded, () => ({})) })}
        </Box>
      </Box>,
    ) as RenderNode
  }).catch(async ($, e, next) => {
    // A drawing that threw or overran its budget: the pane says so and keeps its tabs, so the
    // person can leave the tab, instead of the engine closing the pane without a word (Z3)
    if (e.surface === 'mobile') return next(e)
    const el = $.ui.resolve(e)
    const { Box, Text } = el
    const why = next.error.kind === 'timeout' ? 'liczyła się dłużej niż pozwala silnik' : next.error.message ?? 'nieznany błąd'
    const tab = tabOf(await read($, view).catch(() => 'commands'))
    const p = parts({ el, Svg: null, isGui: e.surface !== 'terminal', width: Math.max(30, e.props.bodyColumns), flashed: '', last: QUIET, flash: () => undefined,
      isUnfolded: (_key, byDefault) => byDefault, fold: () => undefined })
    return retone(
      <Box key="relai-pane" flexDirection="column" gap={1}>
        {p.tabs(tab, (v) => { freshen(v); void update($, view, () => v) })}
        <Box key="pane-error"><Text color={THEME.accentText}>{`⚠ Panel nie narysował tej zakładki: ${why}. Wybierz inną zakładkę albo otwórz /relai-panel ponownie.`}</Text></Box>
      </Box>,
    ) as RenderNode
  })

  // Each request, main loop and subagents, to the collector, tagged with the stage in progress and
  // the crew task (E4). The plan is read again at each request: a stage turns W TOKU mid-turn, and
  // the request that follows already belongs to it.
  on('turn.step', async function* ($, e, next) {
    const result = yield* next(e)
    if (!S.isRelai) return result
    // Documents (E6): a main turn's first step starts the turn's set of changed files over; every
    // step, a subagent's too, adds the paths its writing tools name (probe relai-probe-e6)
    // (Z4: a write of its own state draws the documents tab again, never the bands above the prompt)
    // Reckoned inside the update, on the value as it stands: two agents' steps never lose a path
    const toolPaths = result ? changedPaths(result.toolUses, S.cwd) : []
    let isMoved = false
    await update($, turnChanged, (was) => {
      const base = !e.agentId && was.turn !== e.turnId ? { turn: e.turnId, paths: [] as string[] } : was
      const named = toolPaths.filter((p) => !base.paths.includes(p))
      if (base === was && !named.length) return was
      isMoved = was.paths.length > 0 || named.length > 0
      return { ...base, paths: [...base.paths, ...named] }
    })
    if (isMoved) bump('docs') // the shelf's "w tej turze" moved
    if (result?.toolUses.length) isTurnTouched = true
    // The stage procedure begun by Claude itself ("następny etap") ends in the same start card
    const skill = e.agentId ? undefined : result?.toolUses.find((t) => t.name === 'Skill' && /(?:^|:)relai-stage$/.test(String((t.input as { skill?: unknown }).skill)))
    if (skill) await noteStage(barIo($), String((skill.input as { args?: unknown }).args ?? '')).catch(() => undefined)
    const at = await $.clock.now()
    // No response at all (stopReason null): no request reached the API, nothing to measure.
    // A response without usage is a measurement missing, recorded as such.
    if (result && (result.usage || result.stopReason !== null)) {
      const usage = result.usage
      if (!e.agentId) lastModel = usage ? usage.model : e.model
      await syncSession($)
      const { plan, work } = await readWork(ioOf($))
      if (JSON.stringify(plan) !== JSON.stringify(S.plan) || JSON.stringify(work) !== JSON.stringify(S.work)) bump('now', 'map', 'docs') // the map and the shelf follow the plan
      set({ plan, work })
      // The stage this session works on (Z12): its focus, else the active plan's stage in progress
      const stage = work.tag
      const task = e.agentId ? ((await read($, agentTasks))[e.agentId] ?? null) : mainTask
      void collect($, (session) => stepRecord({ session, turn: e.turnId, index: e.index, agent: e.agentId ?? null, model: e.model, at, usage, stage, task }))
    }
    return result
  })

  // A subagent started for a crew task: its id joined to the task named under its prompt
  on('agent.spawn', async ($, e, next) => {
    const r = await next(e)
    const task = S.isRelai ? crewTag(e.prompt) : null
    if (task && r && r.agentId) {
      const id = r.agentId
      await update($, agentTasks, (m) => ({ ...m, [id]: task }))
    }
    return r
  }).catch(($, e, next) => next(e)) // replayed, never started twice (the engine's CatchHandler)

  // The session's focus (Z12): the stage prompt or thread card a prompt names becomes this
  // session's work, unless the person chose it by hand; after /clear the new session goes on with
  // the focus of the one it replaced
  on('prompt.submit', async ($, e, next) => {
    // NOWA_SESJA: the stage command a card's link typed arrives as text (the app's U+FF0F); with the
    // card's consent file the panel runs it as its own send, else it goes on as typed (fail-safe)
    const started = e.origin?.kind === 'composer' ? await stageFromLink($, e.text).catch(() => null) : null
    if (started !== null) return { drop: started }
    if (S.isRelai) {
      // The command a session was opened with may come as text: its start card waits all the same
      const asked = linkedStage(e.text)
      if (asked !== null) await noteStage(barIo($), asked).catch(() => undefined)
      mainTask = crewTag(e.text)
      await followFocus($, focusOfPrompt(e.text)).catch(() => undefined)
    }
    return next(e)
  }).catch(($, e, next) => next(e)) // the person's words always go on

  on('session.end', async ($, e, next) => {
    if (S.isRelai && e.reason === 'clear') carried = S.work.focus ? { from: S.id, focus: S.work.focus } : null
    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.complete', async ($, e, next) => {
    const r = await next(e)
    if (!S.isRelai) return r
    // A subagent's turn too, before it returns: relai-progress reads its cost from the file
    if (e.agentId) {
      await flush($)
      return r
    }
    const written = flush($)
    // The plan if its files moved; the cost comes with session.measure, not asked again (Z4)
    await syncSession($)
    set(await readWork(ioOf($)))
    // Any file may have moved under the turn's tools; the costs only with what they are made of
    bump('now', 'map', 'savings', 'docs', 'limits')
    doubtCosts()
    $.ui.invalidate('ui.render')
    // The next step after the answer has gone back: git and the session list never hold the turn's end
    const turn = { isAnswered: e.reason === 'answer', isTouched: isTurnTouched }
    isTurnTouched = false
    $.clock.after(0, () => { void afterTurn(barIo($), turn).catch(() => undefined) })
    // The turn ends with its measurements on the disk: another window, or relai-progress, reads them
    await written
    return r
  })

  on('session.compact', async ($, e, next) => {
    const r = await next(e)
    if (!S.isRelai) return r
    // Usage is absent when no request was made (a reused summary, a hook's own): nothing to measure
    const usage = r && 'usage' in r ? r.usage : undefined
    if (usage) {
      const at = await $.clock.now()
      const stage = S.work.tag
      // A /compact outside a turn has no turn.complete after it: the costs read again on their own
      void collect($, (session) => compactRecord({ session, agent: e.agentId ?? null, model: lastModel, at, usage, stage, task: e.agentId ? null : mainTask })).then(() => flush($)).then(() => bump('costs', 'map'))
    }
    return r
  }).catch(($, e, next) => next(e))

  on('session.measure', async ($, e, next) => {
    if (S.isRelai) {
      // The costs tab's engine counter comes from here, not from usage() after the turn (Z4); the
      // plan bar no longer shows a cost (Z1), so nothing above the prompt is drawn again for it
      if (e.cost) set({ costUsd: e.cost.usd })
      // The Koszty tab's ruler (Aneks E): a window moved a whole point; drawn with the next redraw
      if (e.rateLimits?.length) set({ rateLimits: e.rateLimits })
    }
    return next(e)
  })

  // One band instance for every plugin: draw ours above whatever the plugins beneath draw
  // (the other RelAI cards among them), never instead of it
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (!S.isRelai || e.props.hasSurvey) return next(e)
    const below = await next(e)
    // A card waiting for "Tak" opens the bar's second row (brief v2 §1). Read here, the atom
    // subscribes this drawing: the row comes and goes with the card, nobody invalidating. Its
    // answer is the pane's own decide (R4, D-35); the commands' names are asked on the press,
    // never in the drawing, when the pane has not loaded them since the module began.
    const kept = await read($, confirm)
    const pending = kept ? asDrawn(kept) : null
    const waiting = pending ? {
      card: pending,
      decide: (said: 'tak' | 'nie') => { attempt($, UNANSWERED, (async () => decide($, pending, said, (data ?? await loadData($, S.cwd)).names))()) },
      see: () => { attempt($, 'Nie otwarto panelu', openPane($), 'Otwórz panel komendą /relai-panel.') },
    } : null
    // No work chosen (Z13): the bar's "Wybierz pracę…" opens the pane on the choice
    // A failure is said in the pane's sent line, as every other action says it (UX-16)
    const pick = () => pickWork($).catch((err) => say($, failure('Otwórz panel komendą /relai-panel i wybierz pracę w „Teraz”.', 'Nie otwarto panelu', err), 'error'))
    // The one next step (E8): the row as the last look left it, nothing read here. The press returns
    // its promise: the engine counts what is sent before it settles as the person's own act
    const bar = barNow()
    const step = nextStep({ ...bar, isCard: waiting !== null, isAsking: S.work.isAsking, isWorking: e.props.isWorking })
    const row = step ? { step, press: (key: ActionKey) => (key === 'pick' ? pick() : pressStep(barIo($), key)) } : null
    const el = $.ui.resolve(e)
    const at = S.work.plan.kind === 'ok' ? `${S.work.plan.plan}/${S.work.plan.stage?.id ?? ''}` : ''
    const pressed = await read($, barStage)
    // The desktop app alone draws inside a Button; VS Code and mobile show its label, and the terminal's table carries
    // the Svg key too: they keep the text bar, and so does an older desktop app that refuses a drawing in a Button
    const ours = e.surface === 'desktop' && holdsDrawing(el)
      ? planBar(el, { columns: e.props.bodyColumns, work: S.work, waiting, next: row, points: bar.points, chosen: pressed.at === at ? pressed.id : '',
          project: bar.folder ? { name: bar.folder, branch: bar.branch } : null,
          onStage: (id) => { update($, barStage, () => ({ at, id })).catch(() => undefined) } })
      : band(el, e.surface !== 'terminal', e.props.bodyColumns, S.work, waiting, row)
    if (!below) return ours
    const { Box } = $.ui.resolve(e)
    // No width here: the engine refuses its own node under a Box with "width" and draws its own
    // instead, which drops every band (live, desktop, 2.1.293; plugin test does not see it)
    // No gap: the path under the bar brings the air
    return <Box key="relai-panel" flexDirection="column">{[ours, barRule($.ui.resolve(e), e.surface === 'desktop' || e.surface === 'vscode', e.props.bodyColumns, pathRule, below, 1), below]}</Box>
  }).catch(($, e, next) => next(e)) // a bar that cannot be drawn never takes the others with it

  // The band's arrangement: the RelAI bars in their order, the path between them (stackBars); other plugins in place
  on('ui.render', { component: 'AbovePromptList' }, async ($, e, next) => {
    const { rows } = e.props
    if (!Array.isArray(rows)) return next(e)
    return stackBars($.ui.resolve(e), e.surface === 'desktop' || e.surface === 'vscode', e.props.bodyColumns, pathRule, rows, (part) => next({ ...e, props: { ...e.props, rows: part } }))
  })
}
