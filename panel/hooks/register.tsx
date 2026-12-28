// relai-panel: the RelAI band above the prompt and the side pane that /relai-panel opens. The band: the active plan and
// its stage from CLAUDE.md and STATUS.md (BAND, E9), with a second row while a card waits. The pane: "Teraz" first, then
// "Komendy" and the other tabs; a desktop draws them (DESIGN.md 4.1b), every other surface gets the same in words.
//
// The mod draws and calls; the core counts (plan PANEL_CLAUDE, section 5). What is reckoned lives in ./core/*.mjs: a
// byte-identical copy of core/panel/ written by core/tools/sync-panel-core.js, because the engine refuses imports from
// outside the plugin.
//
// Silent outside a RelAI project. Never calls a model, never adds to the system prompt (R7). The network once, in one
// function (fetchPricingPage, Aneks D): the Anthropic pricing page, only after "Tak" on the price-list card. The
// prompt-cache timer is relai-cache-keeper's alone (E9, Aneks C).
//
// This file keeps the state and everything that takes `$` (P-023 pkt 10); the validator reads the $.state atoms only
// from here. The rest acts through closures made here, Host (./host.ts) and Acts: pane-*.tsx draw the tabs from
// pane-parts.tsx and pane-frame.tsx puts them together, pane-io.ts and tab-data.ts read, collector.ts and costs-watch.ts
// measure, pane-acts.ts, card-answer.ts, stage-session.ts and session-focus.ts do what the presses ask.

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'
import { basename } from './fmt'
import type { PanelView } from '../types'
import { barRule, stackBars } from './bar-card'
import { pathRule } from './core/pathrule.mjs'
import { holdsDrawing } from './bar-draw'
import { compactRecord, stepRecord } from './core/measure.mjs'
import { PRICING_PAGE } from './core/pricing.mjs'
import { changedPaths } from './core/documents.mjs'
import { crewTag } from './core/attribution.mjs'
import { MERGE_FILE } from './core/flow.mjs'
import { modOf } from './core/commands.mjs'
import { cleanCard, commandCard, hasConsent, stripConsent, togglePick, withConsent } from './core/decisions.mjs'
import type { Card, CardResult, CleanChoices, CrewDraft } from './core/decisions.mjs'
import { chatOf, linkedStage } from './launch'
import type { ChatMode } from './launch'
import { afterTurn, answerAsk, barNow, forgetBar, look, noteStage, pressStep, readNext } from './bar-acts'
import type { StageAsk } from './bar-acts'
import { nextStep } from './next-step'
import type { ActionKey } from './next-step'
import type { PaneData } from './data'
import { bump, epochOf, forget, remember } from './memo'
import { forgetRecords } from './records-memo'
import { pl, translator } from './core/lang.mjs'
import { EN } from './core/words-frame.mjs'
import type { TabSlot } from './memo'
import { FRESH, forgetPlan, readKind, readWork, relaiRoot } from './pane-io'
import { focusOfPrompt } from './focus'
import type { Session } from './pane-io'
import { commandFacts, mapData, nowData, paneData } from './tab-data'
import { answerCard, asDrawn } from './card-answer'
import type { Acts } from './card-answer'
import { planBar } from './plan-bar'
import { band } from './band'
import { QUIET, failure, parts, tabOf } from './pane-parts'
import type { Ctx, Said } from './pane-parts'
import { NOT_RELAI, brokenPane, wholePane } from './pane-frame'
import { answered, asSaid, strip } from './pane-strip'
import { once } from './once'
import { drawnFor } from './since'
import type { Can } from './since'
import { costsTab } from './pane-costs'
import { mapTab } from './pane-map'
import { docsView } from './pane-docs'
import type { DocFilter } from './docs-words'
import { commandsTab, foldsWith, openGroupOf } from './pane-commands'
import type { GroupId } from './pane-commands'
import { installTodo } from './command-form'
import { KEEPER, keeperNow, keeperOptions } from './keeper-now'
import { AT_REST, awake, joined, left, working as workingNow } from './live'
import { limitsNow, nowFigures } from './now-figures'
import { helpTab } from './pane-help'
import type { SavingsFilter } from './pane-savings'
import { canStartStage, nowTab } from './pane-now'
import type { Host, SaidMore } from './host'
import { folders } from './files'
import { collect, flush, projectRecords, writeErrorNow } from './collector'
import { doubtCosts, freshen, readCosts, settleCosts } from './costs-watch'
import { NO_PATHS, docsData, turnPaths } from './docs-shelf'
import { changeLimit, limitRows, savingsData } from './limits'
import { contextNow } from './context-now'
import { barIo, fileConsent, offersStart, prepareStage, stageFromLink, showSession, takeHandoff } from './stage-session'
import { abandonCrew, confirmCrew, dropDraft, editCrew, editTask, loadClean, mutePricing, PLAN_CARD, prepareCraft, preparePlan, preparePricing, pressPhrase, readCraft, runStep, saveMerges, sendCommand } from './pane-acts'
import { carry, chooseFocus, followFocus, syncSession } from './session-focus'

type $T = EngineInterface
const tr = translator(EN)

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

// The files a read went through and their times: null when one cannot be asked, which reads again
async function stampOf($: $T, paths: readonly string[]): Promise<string | null> {
  try {
    // A file not there has a time too ("-"): its appearing moves the stamp (Z12, the focus file)
    return (await Promise.all(paths.map((p) => $.fs.stat(p).then((s) => `${s.mtimeMs}:${s.size}`, () => '-')))).join('|')
  } catch {
    return null
  }
}

// Everything the moved modules ask of the engine (host.ts), as closures over `$` made here: the callee
// never receives `$` itself (P-023 pkt 10). The session is read at each call, as before.
// Never a variable named `h` in this file: JSX compiles to calls of the global `h` (P-064)
function hostOf($: $T): Host {
  const host: Host = {
    session: () => S,
    read: (path) => readText($, path),
    stamp: (paths) => stampOf($, paths),
    folders: (rel) => folders(host, rel),
    records: (prices) => projectRecords(host, prices),
    git: (argv) => runGit($, argv),
    now: () => $.clock.now(),
    writeError: writeErrorNow,
    set,
    engine: () => engine,
    sessionId: () => $.session.id(),
    model: () => $.session.model(),
    cwd: () => $.session.cwd(),
    repo: () => $.session.repo(),
    context: async () => ({ breakdown: (await $.session.usage({ breakdown: 'summary' })).context?.breakdown, compactPct: await $.env.get('CLAUDE_AUTOCOMPACT_PCT_OVERRIDE').catch(() => undefined) }),
    exists: (path) => $.fs.exists(path),
    list: (path) => $.fs.list(path),
    stat: (path) => $.fs.stat(path),
    write: (path, text) => $.fs.write(path, text),
    writeIf: (path, text, version) => $.fs.write(path, text, { ifVersion: version }),
    after: (ms, run) => { $.clock.after(ms, run) },
    redraw: () => { $.ui.invalidate('ui.render') },
    commands: () => $.command.list(),
    command: (given) => $.command.run(given),
    submit: (given) => $.prompt.submit(given),
    tools: () => $.tool.list(),
    call: (server, tool, args) => $.mcp.call(server, tool, args),
    run: (argv, o) => (o.cwd === undefined ? $.process.run(argv, { timeoutMs: o.timeoutMs }) : $.process.run(argv, { cwd: o.cwd, timeoutMs: o.timeoutMs })),
    os: () => $.env.get('OS').catch(() => undefined),
    home: () => homeDir($),
    say: (text, kind, more) => say($, text, kind, more),
    work: (text) => work($, text),
    unsay: () => unsay($),
    cardId: () => cardId($),
    offer: (r) => offer($, r),
    paneData: async () => data ?? loadData($),
    sent: { read: () => read($, sent), update: (change) => update($, sent, change) },
    confirm: { read: () => read($, confirm), update: (change) => update($, confirm, change) },
    cleanList: { read: () => read($, cleanList), update: (change) => update($, cleanList, change) },
    drafts: { read: () => read($, drafts), update: (change) => update($, drafts, change) },
    stageAsk: { read: () => read($, stageAsk), update: (change) => update($, stageAsk, change) },
    repoBase: { read: () => read($, repoBase), update: (change) => update($, repoBase, change) },
  }
  return host
}

// Refresh what the band reads from the project and the session after each turn
async function refresh($: $T) {
  const [{ plan, work }, usage] = await Promise.all([readWork(hostOf($), true), $.session.usage().catch(() => null)])
  set({
    plan,
    work,
    costUsd: usage?.cost ? usage.cost.usd : S.costUsd,
    startedAt: usage?.startedAt || S.startedAt,
    rateLimits: usage?.rateLimits?.length ? usage.rateLimits : S.rateLimits,
  })
}

let lastModel: string | null = null // the main loop's, which a compaction runs on
let isTurnTouched = false // a tool ran in this turn: what git said before it is old (E8)
// The crew task the main loop works on: set by a prompt carrying crew.js's line (a crew task run
// as its own session), cleared by the next prompt without it (E4)
let mainTask: string | null = null

// Each subagent's crew task, from the line under its prompt (agent.spawn): kept by the host in
// $.state, so a reload mid-run does not lose which agent works on which task (plan, section 8)
const agentTasks = atom({ plugin: 'relai-panel', key: 'agentTasks' } as const, {} as Record<string, string>)

// ---------- documents (E6, Aneks E) ----------
// "Changed in this turn": the paths the writing tools of the turn's steps named (main loop and subagents alike), kept
// from the first step of a main turn to the next, a reload too (Z4). The rest comes from git through the core's closed
// argv (NUMSTAT_ARGV, UNTRACKED_ARGV, diffArgv): a read, no card needed.
const turnChanged = atom({ plugin: 'relai-panel', key: 'turnChanged' } as const, NO_PATHS)

// The open document, "<mode>@<list>|<path>" (docs-words.ts); '' for none. docMode: "Zmiany" or "Podgląd" as last chosen by hand; diffPage: its page
const docPick = atom({ plugin: 'relai-panel', key: 'docPick' } as const, '')
const docMode = atom({ plugin: 'relai-panel', key: 'docMode' } as const, 'diff' as 'diff' | 'preview')
const docFilter = atom({ plugin: 'relai-panel', key: 'docFilter' } as const, 'auto' as DocFilter)
const docList = atom({ plugin: 'relai-panel', key: 'docList' } as const, { key: '', page: 0 })
const docLayout = atom({ plugin: 'relai-panel', key: 'docLayout' } as const, 'tiles' as 'tiles' | 'tree')
// The filter of "Zaoszczędzone" (MODY_OSZCZEDZANIA E2): this chat by default
const savingsFilter = atom({ plugin: 'relai-panel', key: 'savingsFilter' } as const, 'chat' as SavingsFilter)
const diffPage = atom({ plugin: 'relai-panel', key: 'diffPage' } as const, 0 as number | { of: 'diff' | 'preview', page: number })

// git through a closed argv only; a failure is words, never a silent empty shelf. The timeout stays under the hook's own
// budget (10 s, HookBudget): a git that hangs is said in the tab instead of taking the drawing down with it
async function runGit($: $T, argv: readonly string[]): Promise<{ text: string, error: string }> {
  try {
    const r = await $.process.run([...argv], { cwd: S.cwd, timeoutMs: 8_000 })
    return r.exitCode === 0 ? { text: r.stdout, error: '' } : { text: '', error: tr`git zakończył się kodem ${r.exitCode}${r.stderr ? ': ' + r.stderr.split(/\r?\n/).filter((l) => !/^warning:/.test(l))[0] : ''}` }
  } catch (err) {
    return { text: '', error: tr`git niedostępny: ${err instanceof Error ? err.message : String(err)}` }
  }
}

// ---------- the price-list card (E6, Aneks D) ----------
// "Tak" reads the page, the second step shows the difference old–new, the second "Tak" writes PRICE_FILE. "Nie" at
// either step mutes the reminder until the list's date changes, in MUTED_FILE: in the next session too (C1-16).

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

// ---------- the pane ----------
// Nothing reaches the chat but on a press of "Wyślij", of a phrase or of "Tak" on a card: a command through
// $.command.run, words through $.prompt.submit as the person's own (plan, section 5). Without the relai plugin in the
// session the pane says so and sends nothing (section 8).

const PANE_ID = 'relai-panel'
const PANE_TITLE = 'RelAI'

const view = atom({ plugin: 'relai-panel', key: 'view' } as const, 'now' as PanelView)
const selected = atom({ plugin: 'relai-panel', key: 'selected' } as const, '')
// Who works now (live.ts): written only when it moves, read by "Teraz" and "Dokumenty" alone, so no other drawing follows a turn
const live = atom({ plugin: 'relai-panel', key: 'live' } as const, AT_REST)
const values = atom({ plugin: 'relai-panel', key: 'values' } as const, {} as Record<string, string>)
const query = atom({ plugin: 'relai-panel', key: 'query' } as const, '')
const fills = atom({ plugin: 'relai-panel', key: 'fills' } as const, {} as Record<string, string>)
// Tagged since 0.26, and tagged anew with each shape (said-3: the work, what to do next, a session):
// under another tag the engine reads the kept value as absent, so an update mid-session draws
const sent = atom({ plugin: 'relai-panel', key: 'sent' } as const, QUIET, { shape: 'said-3' })
const pressed = atom({ plugin: 'relai-panel', key: 'pressed' } as const, '')
const unfolded = atom({ plugin: 'relai-panel', key: 'unfolded' } as const, {} as Record<string, boolean>)
const picks = atom({ plugin: 'relai-panel', key: 'picks' } as const, [] as string[])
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

// What the strip under the tabs says (pane-strip.tsx, USPRAWNIENIA_PANELU E4): a result stays until "Schowaj" or the next
// action. Each sentence and each card brings the pane back to its start, where the strip is, never out of sight.
let working = '' // module memory: the work under way here; another one kept in $.state was cut off by a reload

function toStart($: $T) {
  void $.ui.scroll({ to: 'start', in: PANE_ID }).catch(() => undefined) // a closed pane has nothing to move
}

async function tell($: $T, said: Said) {
  await update($, sent, () => said)
  toStart($)
}

async function say($: $T, text: string, kind: Said['kind'], more: SaidMore = {}) {
  working = ''
  await tell($, { text, kind, ...(more.next ? { next: more.next } : {}), ...(more.session ? { session: more.session } : {}) })
}

async function work($: $T, text: string) {
  working = text
  await tell($, { text, kind: 'work' })
}

function unsay($: $T) {
  working = ''
  return update($, sent, (s) => (s.text ? QUIET : s))
}

// A press on a card that no longer waits (UP3): the pane and the band draw again, and the strip says
// why nothing ran (pane-strip.tsx, answered)
async function sayAnswered($: $T) {
  await update($, sent, answered)
  $.ui.invalidate('ui.render')
}

// A press that writes or prepares something: what it could not do is said, never swallowed (C1-22)
function attempt($: $T, what: string, run: Promise<unknown>, todo = tr`Spróbuj ponownie.`) {
  void run.catch((err) => say($, failure(todo, what, err), 'error')).catch(() => undefined)
}

// Read once per /relai-panel and after a reload: commands and the cheat sheet change rarely mid-session
let data: PaneData | null = null

async function loadData($: $T): Promise<PaneData> {
  const list = await $.command.list().catch(() => [])
  data = paneData(list, await readKind(hostOf($), 'sheet'))
  return data
}

const NO_CARD = pl('Nie przygotowano karty')
const UNANSWERED = pl('Nie wykonano odpowiedzi na kartę')
const COPY_TODO = pl('Zaznacz tekst w podglądzie i skopiuj go ręcznie.')

// The surface says whether the text reached a clipboard; a "no" is a failure, not a success (A2)
async function copyText($: $T, text: string, surface: 'terminal' | 'desktop' | 'vscode', next = '') {
  const r = await $.ui.copy({ text, surface })
  if (!r.isCopied) throw new Error(tr`schowek nie przyjął tekstu (${r.reason})`)
  await say($, tr`Skopiowano do schowka: ${text}`, 'ok', next ? { next } : {})
}

// The pane opened by the person's act shows the project as it is now; an open one is only raised
async function openPane($: $T) {
  await loadData($)
  bump('now', 'figures', 'map', 'savings', 'docs', 'limits')
  doubtCosts()
  $.ui.invalidate('ui.render')
  return $.ui.open({ id: PANE_ID, title: PANE_TITLE })
}

// "Wybierz pracę…" (AUDYT_MODOW Z13, Aneks B): "Teraz" with the focus choice unfolded, then the pane; the press itself
// chooses nothing. Both writes at once: one drawing for the press, not three (Z13 review)
async function pickWork($: $T) {
  await Promise.all([
    update($, unfolded, (m) => ({ ...m, 'now:focus': true })),
    update($, view, () => 'now' as const),
  ])
  await openPane($)
}

async function homeDir($: $T): Promise<string> {
  return (await $.env.get('USERPROFILE').catch(() => '')) || (await $.env.get('HOME').catch(() => '')) || ''
}

// The scene of "Teraz" follows the work, written only when it moves; a failed write is a picture less, never a turn stopped
async function noteWork($: $T, change: (was: typeof AT_REST, now: number) => typeof AT_REST) {
  try {
    const [was, now] = await Promise.all([read($, live), $.clock.now()])
    if (change(was, now) !== was) await update($, live, (is) => change(is, now))
  } catch { /* the scene stays as it was */ }
}

// The cache keeper's options for its form; an engine without the config list leaves them unsaid
const keeperRows = async ($: $T) => keeperOptions(await $.config.list())

const NEW_PLAN = 'nowy plan' // the words of "Przygotuj plan…", kept beside the phrases' own

// ---------- decisions (E5) ----------
// R4: nothing that changes state leaves the pane before "Tak": the core says what may run (stepsToRun), the mod runs it.

async function cardId($: $T): Promise<string> {
  return `karta-${(await $.clock.now()).toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

async function offer($: $T, r: CardResult) {
  if (r.kind === 'blocked') {
    await say($, failure(tr`Popraw formularz albo plan i przygotuj kartę ponownie.`, tr`Nie przygotowano karty: ${r.reason}`), 'error')
    return
  }
  await unsay($)
  await update($, confirm, () => r.card)
  toStart($)
}

// The answer to the card (card-answer.ts, Z6): its effects as closures over `$` made here
function actsOf($: $T): Acts {
  return {
    io: hostOf($),
    changeCard: (change) => update($, confirm, change),
    say: (text, kind, more) => say($, text, kind, more),
    work: (text) => work($, text),
    sayAnswered: () => sayAnswered($),
    mutePricing: (card) => mutePricing(hostOf($), card),
    fetchPricingPage: () => fetchPricingPage($),
    runStep: (a, names) => runStep(hostOf($), a, names),
    dropDraft: (run) => dropDraft(hostOf($), run),
    rereadWork: async () => { set(await readWork(hostOf($), true)); bump('now', 'figures', 'map', 'docs') },
  }
}

async function decide($: $T, card: Card, said: 'tak' | 'nie', names: Record<string, string | null>) {
  await answerCard(actsOf($), card, said, names)
  // The words went out with "Tak": the field is free for the next plan; a failed send keeps them
  if (said === 'tak' && card.title === PLAN_CARD && (await read($, sent)).kind !== 'error') await update($, fills, (m) => ({ ...m, [NEW_PLAN]: '' }))
}

// ---------- the next step on the plan bar (E8, bar-acts.ts) ----------

const stageAsk = atom({ plugin: 'relai-panel', key: 'stageAsk' } as const, null as StageAsk | null)
const repoBase = atom({ plugin: 'relai-panel', key: 'repoBase' } as const, null as { session: string, untracked: string[] } | null)
// The stage pressed on the plan bar, while the session stands at the stage it was pressed at: a new
// stage in progress takes the card back
const barStage = atom({ plugin: 'relai-panel', key: 'barStage' } as const, { at: '', id: '' })

let engine: string | null = null // the engine's version, read at session.start

// ---------- hooks ----------

export const register: Register = (on) => {
  // D-35 (E5): a consent token reaches /relai-stage only in the pane's own send, which this hook
  // never sees (2.1.293, P-022). Typed text and other plugins' sends lose it here — and only a
  // card's consent file (NOWA_SESJA) gives the command typed in a new session its token back.
  on('command.run', async ($, e, next) => {
    const host = hostOf($)
    if (!e.command.endsWith('relai-stage')) return next(e)
    const args = hasConsent(e.args) ? stripConsent(e.args) : e.args
    // Only the person's own Enter: never the bridge, the SDK, a trigger or another plugin (review)
    const card = e.origin?.kind === 'composer' ? await fileConsent(host, args).catch(() => null) : null
    await noteStage(barIo(host), card === null ? args : withConsent(args, card)).catch(() => undefined)
    if (card !== null) return next({ ...e, args: withConsent(args, card) })
    return args === e.args ? next(e) : next({ ...e, args })
  }).catch(($, e, next) => {
    // The guard failed: a token nobody checked still never passes (D-35), the command goes without it
    if (next.called || !e.command.endsWith('relai-stage') || !hasConsent(e.args)) return next(e)
    return next({ ...e, args: stripConsent(e.args) })
  })

  on('session.start', async ($, e, next) => {
    const host = hostOf($)
    const here = await $.session.cwd()
    const root = await relaiRoot(host, here)
    const isRelai = root !== null
    const cwd = root ?? here
    S = { ...FRESH, id: await $.session.id(), cwd, isRelai, loadedAt: await $.clock.now() }
    carry(null)
    forget()
    forgetBar()
    engine = await $.session.version().then((v) => v.base ?? v.version, () => null)
    forgetPlan()
    forgetRecords()
    bump()
    await update($, live, () => AT_REST)
    // Registered everywhere, so outside RelAI the command can say so in one sentence (plan, section 8)
    // immediate: typed while Claude answers, the pane opens at once; its hook reads no turn state
    await $.command.register({ name: 'relai-panel', description: tr`Panel RelAI, zakładki: Teraz, Komendy, Koszty, Dokumenty, Mapa, Pomoc`, immediate: true }).catch(() => undefined)
    if (!isRelai) return next(e)
    // NOWA_SESJA: the focus of a session a card opened, and a look at the app's start_session
    await takeHandoff(host).catch(() => undefined)
    await offersStart(host).catch(() => undefined)
    await refresh($)
    await readNext(barIo(host)).catch(() => undefined)
    $.clock.after(0, () => { void look(barIo(host)) })
    return next(e)
  })

  // The pane opens only from the command, the person's own act: it seats at any width and never
  // pops up by itself in a narrow terminal (plan, section 8)
  on('command.run', { command: 'relai-panel' }, async ($) => {
    // Typed right after a reload, before session.start has found the root: look once more first
    if (!S.isRelai) {
      const root = await relaiRoot(hostOf($), await $.session.cwd())
      if (root !== null) set({ isRelai: true, cwd: root })
    }
    if (!S.isRelai) return { text: NOT_RELAI }
    const opened = await openPane($)
    // The pane is its own answer: a text here would be read by the model (A1b)
    return opened.isPlaced ? {} : { text: tr`Panel RelAI czeka na miejsce: ${opened.reason}` }
  }).catch(($, _e, next) => ({ text: tr`Nie otwarto panelu RelAI: ${next.error.message ?? next.error.kind}. Wpisz /relai-panel jeszcze raz.` }))

  on('ui.render', { component: 'Pane', requestId: PANE_ID }, async ($, e) => {
    const host = hostOf($)
    const { isRelai, cwd } = S
    if (e.surface === 'mobile') {
      const { Text } = $.ui.resolve(e)
      return <Text>{tr`Formularze RelAI wymagają terminala albo aplikacji desktopowej.`}</Text>
    }
    const el = $.ui.resolve(e)
    const { Box, Text } = el
    // Decided by the surface, not by `'Svg' in el`: the terminal's table carries the key at run time and drops what it
    // draws (2.1.293, measured by theme.test.ts in E8)
    const Svg = (e.surface === 'desktop' || e.surface === 'vscode') && 'Svg' in el ? el.Svg : null
    const isGui = Svg !== null
    const isDrawn = e.surface === 'desktop' && holdsDrawing(el) // the trail look; in words where a Button holds no drawing
    if (!isRelai) return <Box key="not-relai"><Text>{NOT_RELAI}</Text></Box>
    const d = data ?? (await loadData($))
    const width = Math.max(30, e.props.bodyColumns)
    const [kept, picked, all, q, filled, last, flashed, folds, chosen, waiting, chatNow, clean, crewDrafts] = await Promise.all([
      read($, view), read($, selected), read($, values), read($, query), read($, fills), read($, sent), read($, pressed), read($, unfolded), read($, picks),
      read($, confirm), read($, chatKept), read($, cleanList), read($, drafts),
    ])
    const pending = waiting ? asDrawn(waiting) : null
    const canNew = e.surface === 'desktop'
    const chat = chatOf(chatNow, canNew)
    const tab = tabOf(kept)
    // The form opens above the tiles, so the pane goes to its start; a tile pressed again closes it where it is
    const pick = (c: string) => { void update($, selected, (s) => (s === c ? '' : c)).then(() => { if (picked !== c) toStart($) }) }
    const choose = (v: PanelView) => { freshen(v); void update($, view, () => v) }

    // The tabs are drawn by pane-*.tsx, which never see `$` (P-023 pkt 10): each gets its data and callbacks made here
    const isUnfolded = (key: string, byDefault: boolean) => folds[key] ?? byDefault
    const fold = (key: string, byDefault: boolean) => { void update($, unfolded, (m) => ({ ...m, [key]: !(m[key] ?? byDefault) })) }

    // The tab's data from memory (Z3): read again only when its key moves on
    const id = tab === 'help' ? '' : await $.session.id()
    if (tab === 'costs') await settleCosts(host)
    const key = (slot: TabSlot) => `${id}|${epochOf(slot)}`
    const isNow = tab === 'now'
    const now = isNow || tab === 'commands' ? await remember('now', key('now'), () => nowData(host)) : null
    const at = await $.clock.now()
    const [figures, crowd] = isNow ? await Promise.all([remember('figures', `${key('figures')}|${S.work.tag}`, () => nowFigures(host)), read($, live)]) : [null, AT_REST]
    const costs = tab === 'costs' ? await remember('costs', key('costs'), () => readCosts(host)) : null
    const craft = tab === 'help' ? await remember('craft', key('craft'), () => readCraft(host)) : null
    const map = tab === 'map' ? await remember('map', key('map'), () => mapData(host)) : null
    const [savings, savingsNow, context] = costs ? await Promise.all([remember('savings', key('savings'), () => savingsData(host)).catch(() => null), read($, savingsFilter), remember('context', key('context'), () => contextNow(host))]) : [null, 'chat' as const, null]
    const [pickNow, modeNow, filterNow, layoutNow, pageNow, changedNow, liveNow, listNow] = tab === 'docs'
      ? await Promise.all([read($, docPick), read($, docMode), read($, docFilter), read($, docLayout), read($, diffPage), read($, turnChanged), read($, live), read($, docList)])
      : ['', 'diff' as const, 'auto' as const, 'tiles' as const, 0, NO_PATHS, AT_REST, { key: '', page: 0 }]
    const docs = tab === 'docs' ? await docsData(host, key('docs'), pickNow, modeNow, changedNow.paths) : null
    // The cache keeper's form says what is set now (U22)
    const isKeeper = tab === 'commands' && picked === KEEPER
    const options = isKeeper ? await remember('keeper', key('limits'), () => keeperRows($)).catch(() => ({})) : {}
    const limits = costs || isKeeper ? await remember('limits', key('limits'), () => limitRows(host)).catch(() => null) : null
    const said = asSaid(last, working)
    const draw = (can: Can) => {
      const c: Ctx = { el, Svg, isDrawn, can, isGui, width, flashed, flash: (key) => flash($, key), isUnfolded, fold }
      const p = parts(c)
      const copy = (text: string, next = '') => { attempt($, tr`Nie skopiowano`, copyText($, text, e.surface as 'terminal' | 'desktop' | 'vscode', next), tr(COPY_TODO)) }
      // The very stage the card names goes on, not the plan's first ready one (C1-14). While a card waits for an answer
      // the tab keeps its place without its own main button: one at a time
      const shownStage = now?.plan.kind === 'ok' ? now.plan.stage?.id ?? '' : ''
      const bar = barNow()
      const trail = costs ? costsTab(c, p, {
        costs, savings, context, session: S, isSavedKept: (kept as string) === 'savings', preparePricing: () => { attempt($, tr(NO_CARD), preparePricing(host)) },
        limits: { rows: limits, now: limitsNow(S.rateLimits, at), change: (w, v) => { attempt($, tr`Nie zmieniono progu limitu`, changeLimit(host, w, v)) } },
        // A press leaves the kept "Oszczędności" of 0.26.1 behind, or the part would open again
        setFolds: (folds) => { void Promise.all([update($, unfolded, (m) => ({ ...m, ...folds })), update($, view, (v) => ((v as string) === 'savings' ? 'costs' : v))]) },
        savingsUi: { filter: savingsNow, setFilter: (f) => { void update($, savingsFilter, () => f) } },
      }) : now && figures ? nowTab(c, p, {
        now, figures, active: S.plan, project: { name: bar.folder || basename(cwd), branch: bar.branch }, live: awake(crowd, at), costUsd: S.costUsd, limits: S.rateLimits, at, isAsked: pending !== null,
        start: canStartStage(S) && !pending ? () => { attempt($, tr(NO_CARD), prepareStage(host, '', '', chat, shownStage)) } : null,
        plan: {
          about: filled[NEW_PLAN] ?? '',
          setAbout: (v) => { void update($, fills, (m) => ({ ...m, [NEW_PLAN]: v })) },
          prepare: (about) => { attempt($, tr(NO_CARD), preparePlan(host, about)) },
        },
        focus: {
          isOpen: isUnfolded('now:focus', false),
          toggle: () => fold('now:focus', false),
          choose: (t) => { fold('now:focus', false); attempt($, tr`Nie zapisano wyboru pracy`, chooseFocus(host, t)) },
        },
        keeper: { isMissing: (d.names[KEEPER] ?? null) === null, copyInstall: () => copy(modOf(KEEPER)?.install ?? '', installTodo()) },
        go: choose,
      }) : now ? commandsTab(c, p, {
        data: d, plan: S.plan, stagePick: now.stagePick, picked, values: all, chat, canNew, clean, pick,
        group: openGroupOf(folds), openGroup: (id: GroupId | '') => { void update($, unfolded, (m) => ({ ...m, ...foldsWith(id) })) },
        keeperNow: (setting) => keeperNow(setting, options, limits),
        setValue: (k, v) => { void update($, values, (m) => ({ ...m, [k]: v })) },
        setChat: (x) => { void update($, chatKept, () => x) },
        prepareStage: (topic, stage, mode) => { attempt($, tr(NO_CARD), prepareStage(host, topic, stage, mode)) },
        copy,
        prepareCommand: (command) => { attempt($, tr(NO_CARD), commandFacts(host, command).then(async (facts) => offer($, commandCard(await cardId($), command, facts)))) },
        sendCommand: (name, args, text) => { once(`send ${name} ${args}`, FLASH_MS, host.after, () => sendCommand(host, name, args, text)) },
        loadClean: () => { void loadClean(host) },
        toggleClean: (id) => { void update($, cleanList, (l) => (l ? togglePick(l, id) : l)) },
        prepareClean: (list) => { attempt($, tr(NO_CARD), cardId($).then((id) => offer($, cleanCard(id, list)))) },
      }) : null
      const shownTab = trail ?? (docs ? docsView(c, p, docs, {
        chosen: modeNow, filter: filterNow, layout: layoutNow, page: pageNow, list: listNow, isWorking: liveNow.isWorking,
        open: (at) => { void update($, diffPage, () => 0).then(() => update($, docPick, () => at)) },
        show: (at, m) => { void Promise.all([update($, docMode, () => m), update($, diffPage, () => 0)]).then(() => update($, docPick, () => at)) },
        turn: (x) => { void update($, unfolded, (m) => ({ ...m, ...x })) },
        setPage: (n) => { void update($, diffPage, () => n) }, setList: (l) => { void update($, docList, () => l) },
        setFilter: (f) => { void update($, docFilter, () => f) }, setLayout: (l) => { void update($, docLayout, () => l) },
      }) : map ? mapTab(c, p, map, {
        chosen, drafts: crewDrafts, isAsked: pending !== null, unread: S.plan.kind === 'unknown' ? S.plan.reason : '', start: canStartStage(S) && !pending ? (stage) => { attempt($, tr(NO_CARD), prepareStage(host, '', '', chat, stage)) } : null,
        togglePick: (id) => { void update($, picks, (x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id])) },
        clearPicks: (run) => update($, picks, (x) => x.filter((y) => !y.startsWith(run + '/'))),
        // false: not saved, the reason said — the picked tasks then stay picked
        saveMerges: (drawn, m) => saveMerges(host, drawn, m).then(() => true, async (err) => { await say($, failure(tr`Zaznaczenie zostaje.`, tr`Nie zapisano ${MERGE_FILE}`, err), 'error'); return false }),
        editCrew: (run) => { attempt($, tr`Nie otwarto składu przebiegu ${run}`, editCrew(host, run)) },
        editTask: (run, id, field, v) => { attempt($, tr`Nie zmieniono ${id}`, editTask(host, run, id, field, v)) },
        dropDraft: (run) => { attempt($, tr`Nie porzucono zmian przebiegu ${run}`, abandonCrew(host, run)) },
        confirmCrew: (run) => { attempt($, tr(NO_CARD), confirmCrew(host, run)) },
      }) : helpTab(c, p, {
        data: d, query: q, fills: filled, craft,
        prepareCraft: (isOn) => { attempt($, tr(NO_CARD), prepareCraft(host, isOn)) },
        setQuery: (x) => { void update($, query, () => x) },
        pressPhrase: (phrase, text, effect) => {
          const send = async () => { const sending = pressPhrase(host, phrase, text, effect); attempt($, tr`Nie wysłano „${text}”`, sending); return sending }
          once(`phrase ${text}`, FLASH_MS, host.after, send)
        },
        setFill: (phrase, v) => { void update($, fills, (m) => ({ ...m, [phrase]: v })) },
        // Above the tiles, in sight at once (U3), whatever group it stands in
        openForm: (command) => { bump('now', 'limits'); void update($, selected, () => command).then(() => update($, view, () => 'commands' as const)).then(() => toStart($)) },
      }))
      return wholePane(el, p, {
        tab, choose, hasRelai: d.hasRelai, ...shownTab,
        // An open form or document can be the heavy part too, a long /relai-clean list above all
        foldAll: () => { void Promise.all([update($, unfolded, () => ({})), update($, docPick, () => '')]).then(() => update($, selected, () => '')) },
        strip: strip(c, p, {
          card: pending, said,
          decide: (answer) => { if (pending) attempt($, tr(UNANSWERED), decide($, pending, answer, d.names)) },
          dismiss: () => { void unsay($) },
          showSession: (session) => { once(`show ${session}`, FLASH_MS, host.after, () => showSession(host, session)) },
        }),
      }, isDrawn)
    }
    return drawnFor(engine, draw) // (R1)
  }).catch(async ($, e, next) => {
    // It threw or overran its budget: the pane says so and keeps its tabs, instead of closing without a word (Z3)
    if (e.surface === 'mobile') return next(e)
    const why = next.error.kind === 'timeout' ? tr`liczyła się dłużej niż pozwala silnik` : next.error.message ?? tr`nieznany błąd`
    const tab = tabOf(await read($, view).catch(() => 'now'))
    return brokenPane($.ui.resolve(e), { isGui: e.surface !== 'terminal', columns: e.props.bodyColumns, tab, choose: (v) => { freshen(v); void update($, view, () => v) }, why })
  })

  // Each request, main loop and subagents, to the collector, tagged with the stage in progress and the crew task (E4).
  // The plan is read again at each: a stage turns W TOKU mid-turn, and the request that follows belongs to it.
  on('turn.step', async function* ($, e, next) {
    const host = hostOf($)
    if (S.isRelai) await noteWork($, (was, at) => (e.agentId ? joined(was, e.agentId, at) : workingNow(was, true)))
    const result = yield* next(e)
    if (!S.isRelai) return result
    // Documents (E6): a main turn's first step starts the turn's set of changed files over; every step, a subagent's
    // too, adds the paths its writing tools name. Reckoned inside the update: two agents' steps never lose a path
    const toolPaths = result ? changedPaths(result.toolUses, S.cwd) : []
    let isMoved = false
    await update($, turnChanged, (was) => {
      const now = turnPaths(was, e.turnId, !e.agentId, toolPaths)
      isMoved = now !== was && (was.paths.length > 0 || now.paths.length > 0)
      return now
    })
    if (isMoved) bump('docs') // the shelf's "w tej turze" moved
    if (result?.toolUses.length) isTurnTouched = true
    // The stage procedure begun by Claude itself ("następny etap") ends in the same start card
    const skill = e.agentId ? undefined : result?.toolUses.find((t) => t.name === 'Skill' && /(?:^|:)relai-stage$/.test(String((t.input as { skill?: unknown }).skill)))
    if (skill) await noteStage(barIo(host), String((skill.input as { args?: unknown }).args ?? '')).catch(() => undefined)
    const at = await $.clock.now()
    // No response at all (stopReason null): no request reached the API, nothing to measure.
    // A response without usage is a measurement missing, recorded as such.
    if (result && (result.usage || result.stopReason !== null)) {
      const usage = result.usage
      if (!e.agentId) lastModel = usage ? usage.model : e.model
      await syncSession(host)
      const { plan, work } = await readWork(host)
      if (JSON.stringify(plan) !== JSON.stringify(S.plan) || JSON.stringify(work) !== JSON.stringify(S.work)) bump('now', 'map', 'docs') // the map and the shelf follow the plan
      set({ plan, work })
      // The stage this session works on (Z12): its focus, else the active plan's stage in progress
      const stage = work.tag
      const task = e.agentId ? ((await read($, agentTasks))[e.agentId] ?? null) : mainTask
      void collect(host, (session) => stepRecord({ session, turn: e.turnId, index: e.index, agent: e.agentId ?? null, model: e.model, at, usage, stage, task }))
    }
    return result
  })

  // A subagent started for a crew task: its id joined to the task named under its prompt
  on('agent.spawn', async ($, e, next) => {
    const r = await next(e)
    if (S.isRelai && r?.agentId) {
      const id = r.agentId
      await noteWork($, (was, at) => joined(was, id, at, { type: e.subagentType, description: e.description }))
    }
    const task = S.isRelai ? crewTag(e.prompt) : null
    if (task && r && r.agentId) {
      const id = r.agentId
      await update($, agentTasks, (m) => ({ ...m, [id]: task }))
    }
    return r
  }).catch(($, e, next) => next(e)) // replayed, never started twice (the engine's CatchHandler)

  // The session's focus (Z12): the stage prompt or thread card a prompt names becomes this session's work, unless the
  // person chose it by hand; after /clear the new session goes on with the focus of the one it replaced
  on('prompt.submit', async ($, e, next) => {
    const host = hostOf($)
    // NOWA_SESJA: the stage command a card's link typed arrives as text (the app's U+FF0F); with the
    // card's consent file the panel runs it as its own send, else it goes on as typed (fail-safe)
    const started = e.origin?.kind === 'composer' ? await stageFromLink(host, e.text).catch(() => null) : null
    if (started !== null) return { drop: started }
    if (S.isRelai) {
      // The command a session was opened with may come as text: its start card waits all the same
      const asked = linkedStage(e.text)
      if (asked !== null) await noteStage(barIo(host), asked).catch(() => undefined)
      else if (e.origin?.kind === 'composer' || e.origin?.kind === 'bridge') await answerAsk(barIo(host), e.text).catch(() => undefined)
      mainTask = crewTag(e.text)
      await followFocus(host, focusOfPrompt(e.text)).catch(() => undefined)
    }
    return next(e)
  }).catch(($, e, next) => next(e)) // the person's words always go on

  on('session.end', async ($, e, next) => {
    if (S.isRelai && e.reason === 'clear') await noteWork($, () => AT_REST)
    if (S.isRelai && e.reason === 'clear') carry(S.work.focus ? { from: S.id, focus: S.work.focus } : null)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.complete', async ($, e, next) => {
    const host = hostOf($)
    const r = await next(e)
    if (!S.isRelai) return r
    // A subagent's turn too, before it returns: relai-progress reads its cost from the file
    const agent = e.agentId
    await noteWork($, (was) => (agent ? left(was, agent) : workingNow(was, false)))
    if (agent) {
      await flush(host)
      return r
    }
    const written = flush(host)
    // The plan if its files moved; the cost comes with session.measure, not asked again (Z4)
    await syncSession(host)
    set(await readWork(host))
    // Any file may have moved under the turn's tools; the costs only with what they are made of
    bump('now', 'figures', 'map', 'savings', 'context', 'docs', 'limits')
    doubtCosts()
    $.ui.invalidate('ui.render')
    // The next step after the answer has gone back: git and the session list never hold the turn's end
    const turn = { isAnswered: e.reason === 'answer', isTouched: isTurnTouched }
    isTurnTouched = false
    $.clock.after(0, () => { void afterTurn(barIo(host), turn).catch(() => undefined) })
    // The turn ends with its measurements on the disk: another window, or relai-progress, reads them
    await written
    return r
  })

  on('session.compact', async ($, e, next) => {
    const host = hostOf($)
    const r = await next(e)
    if (!S.isRelai) return r
    // Usage is absent when no request was made (a reused summary, a hook's own): nothing to measure
    const usage = r && 'usage' in r ? r.usage : undefined
    if (usage) {
      const at = await $.clock.now()
      const stage = S.work.tag
      // A /compact outside a turn has no turn.complete after it: the costs read again on their own
      void collect(host, (session) => compactRecord({ session, agent: e.agentId ?? null, model: lastModel, at, usage, stage, task: e.agentId ? null : mainTask })).then(() => flush(host)).then(() => bump('costs', 'map', 'context'))
    } else bump('context')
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
    const toPane = () => { attempt($, tr`Nie otwarto panelu`, openPane($), tr`Otwórz panel komendą /relai-panel.`) }
    const waiting = pending ? {
      card: pending,
      decide: (said: 'tak' | 'nie') => { attempt($, tr(UNANSWERED), (async () => decide($, pending, said, (data ?? await loadData($)).names))()) },
      see: toPane,
    } : null
    // No work chosen (Z13): the bar's "Wybierz pracę…" opens the pane on the choice
    // A failure is said in the pane's sent line, as every other action says it (UX-16)
    const pick = () => pickWork($).catch((err) => say($, failure(tr`Otwórz panel komendą /relai-panel i wybierz pracę w „Teraz”.`, tr`Nie otwarto panelu`, err), 'error'))
    // The one next step (E8): the row as the last look left it, nothing read here. The press returns
    // its promise: the engine counts what is sent before it settles as the person's own act
    const bar = barNow()
    const step = nextStep({ ...bar, isCard: waiting !== null, isAsking: S.work.isAsking, isWorking: e.props.isWorking })
    const row = step ? { step, press: (key: ActionKey) => (key === 'pick' ? pick() : pressStep(barIo(hostOf($)), key)) } : null
    const el = $.ui.resolve(e)
    const at = S.work.plan.kind === 'ok' ? `${S.work.plan.plan}/${S.work.plan.stage?.id ?? ''}` : ''
    const pressed = await read($, barStage)
    // The desktop app alone draws inside a Button; VS Code and mobile show its label, and the terminal's table carries
    // the Svg key too: they keep the text bar, and so does an older desktop app that refuses a drawing in a Button
    const ours = e.surface === 'desktop' && holdsDrawing(el)
      ? planBar(el, { columns: e.props.bodyColumns, work: S.work, waiting, next: row, points: bar.points, chosen: pressed.at === at ? pressed.id : '',
          project: bar.folder ? { name: bar.folder, branch: bar.branch } : null,
          onStage: (id) => { update($, barStage, () => ({ at, id })).catch(() => undefined) },
          onPane: toPane })
      : band(el, e.surface !== 'terminal', e.props.bodyColumns, S.work, toPane, waiting, row)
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
