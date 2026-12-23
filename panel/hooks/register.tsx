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
// acts through closures made here (hostOf, actsOf) — pane-io.ts the session, the root and the plan,
// tab-data.ts the tabs' data, card-answer.ts the answer to a card, memo.ts the tabs' memory. The
// $.state atoms stay here: the validator reads them only from this file.
// Split a third time in USPRAWNIENIA_PANELU E4: everything a module may ask of the engine is one set of
// closures, Host (./host.ts), made by hostOf. files.ts reads, collector.ts and costs-watch.ts measure,
// docs-shelf.ts, limits.ts and stage-session.ts serve their tabs and the plan bar, pane-acts.ts does what
// the presses ask, session-focus.ts keeps the session's work, pane-frame.tsx puts the pane together.

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'
import { join } from './fmt'
import type { PanelView } from '../types'
import { barRule, stackBars } from './bar-card'
import { pathRule } from './core/pathrule.mjs'
import { holdsDrawing } from './bar-draw'
import { compactRecord, stepRecord } from './core/measure.mjs'
import { PRICING_PAGE } from './core/pricing.mjs'
import { changedPaths } from './core/documents.mjs'
import { crewTag } from './core/attribution.mjs'
import { MERGE_FILE } from './core/flow.mjs'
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
import type { TabSlot } from './memo'
import { FRESH, forgetPlan, readWork, relaiRoot } from './pane-io'
import { focusOfPrompt } from './focus'
import type { Session } from './pane-io'
import { commandFacts, mapData, nowData, paneData } from './tab-data'
import { answerCard, asDrawn } from './card-answer'
import type { Acts } from './card-answer'
import { planBar } from './plan-bar'
import { band } from './band'
import { QUIET, failure, parts, tabOf } from './pane-parts'
import type { Ctx, Said } from './pane-parts'
import { brokenPane, wholePane } from './pane-frame'
import { answered, asSaid, strip } from './pane-strip'
import { once } from './once'
import { drawnFor } from './since'
import type { Can } from './since'
import { costsView } from './pane-costs'
import { mapView } from './pane-map'
import { docsView } from './pane-docs'
import { FORM_ON_TOP, commandTabs } from './pane-commands'
import { helpView } from './pane-help'
import { savingsTab } from './pane-savings'
import type { SavingsFilter } from './pane-savings'
import { canStartStage, nowBar } from './pane-now'
import type { Host, SaidMore } from './host'
import { folders } from './files'
import { collect, flush, projectRecords, writeErrorNow } from './collector'
import { doubtCosts, freshen, readCosts, settleCosts } from './costs-watch'
import { NO_PATHS, docsData, turnPaths } from './docs-shelf'
import { changeLimit, limitRows, limitsUsed, savingsData } from './limits'
import { barIo, fileConsent, launchViaNow, offersStart, prepareStage, stageFromLink, showSession, takeHandoff } from './stage-session'
import { abandonCrew, confirmCrew, dropDraft, editCrew, editTask, loadClean, mutePricing, preparePricing, pressPhrase, runStep, saveMerges, sendCommand } from './pane-acts'
import { carry, chooseFocus, followFocus, syncSession } from './session-focus'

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
    paneData: async () => data ?? loadData($, S.cwd),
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
// A shelf of tiles: CLAUDE.md, AGENTS.md and every .md / .html under docs/, grouped in
// ./core/documents.mjs. "Changed in this turn": the paths the writing tools of the turn's steps
// named (turn.step toolUses, main loop and subagents alike), kept from the first step of a main
// turn to the next. Lines changed since the last commit, the documents git does not track and a
// chosen document's diff come from git through the closed argv of the core (NUMSTAT_ARGV,
// UNTRACKED_ARGV, diffArgv): a read, no card needed.

// Kept by the host in $.state (Z4): the documents tab reads it and is drawn again when it moves,
// nothing else is; a reload keeps the turn's set
const turnChanged = atom({ plugin: 'relai-panel', key: 'turnChanged' } as const, NO_PATHS)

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
// Tagged since 0.26, and tagged anew with each shape (said-3: the work, what to do next, a session):
// under another tag the engine reads the kept value as absent, so an update mid-session draws
const sent = atom({ plugin: 'relai-panel', key: 'sent' } as const, QUIET, { shape: 'said-3' })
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

// What the strip under the tabs says (pane-strip.tsx, USPRAWNIENIA_PANELU E4): a result or a failure stays
// until "Schowaj" or the next action, on every tab. Each sentence, a repeated one too, and each card brings
// the pane back to its start, where the strip is: a press far down the tab is never answered out of sight.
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
function attempt($: $T, what: string, run: Promise<unknown>, todo = 'Spróbuj ponownie.') {
  void run.catch((err) => say($, failure(todo, what, err), 'error')).catch(() => undefined)
}

const NOT_RELAI = 'Ten folder nie jest projektem RelAI, więc panel nie ma czego pokazać — napisz „zacznijmy projekt”, żeby go zainicjować.'

// Read once per /relai-panel and after a reload: commands and KOMENDY.md change rarely mid-session
let data: PaneData | null = null

async function loadData($: $T, cwd: string): Promise<PaneData> {
  const list = await $.command.list().catch(() => [])
  data = paneData(list, await readText($, join(cwd, 'docs/KOMENDY.md')))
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

async function homeDir($: $T): Promise<string> {
  return (await $.env.get('USERPROFILE').catch(() => '')) || (await $.env.get('HOME').catch(() => '')) || ''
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
    rereadWork: async () => { set(await readWork(hostOf($), true)); bump('now', 'map', 'docs') },
  }
}

async function decide($: $T, card: Card, said: 'tak' | 'nie', names: Record<string, string | null>) {
  return answerCard(actsOf($), card, said, names)
}

// ---------- the next step on the plan bar (E8) ----------
// bar-acts.ts reads and presses through these closures; the atoms outlive a reload of the module.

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
    // Registered everywhere, so outside RelAI the command can say so in one sentence (plan, section 8)
    // immediate: typed while Claude answers, the pane opens at once; its hook reads no turn state
    await $.command.register({ name: 'relai-panel', description: 'Panel RelAI, zakładki: Komendy, Koszty, Oszczędności, Dokumenty, Mapa, Pomoc', immediate: true }).catch(() => undefined)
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
    return opened.isPlaced ? {} : { text: `Panel RelAI czeka na miejsce: ${opened.reason}` }
  }).catch(($, _e, next) => ({ text: `Nie otwarto panelu RelAI: ${next.error.message ?? next.error.kind}. Wpisz /relai-panel jeszcze raz.` }))

  on('ui.render', { component: 'Pane', requestId: PANE_ID }, async ($, e) => {
    const host = hostOf($)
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
    // A form opened by its row stands under it; one Pomoc opened stands on top (FORM_ON_TOP)
    const onTop = (is: boolean) => update($, unfolded, (m) => ((m[FORM_ON_TOP] ?? false) === is ? m : { ...m, [FORM_ON_TOP]: is }))
    const pick = (c: string) => { void onTop(false).then(() => update($, selected, (s) => (s === c ? '' : c))) }
    const choose = (v: PanelView) => { freshen(v); void update($, view, () => v) }

    // The tabs are drawn by pane-*.tsx, which never see `$` (P-023 pkt 10, E7): each gets the
    // element table and the pane's parts (pane-parts.tsx), its data, and callbacks made here
    // Folds: the map's sections, plans and stages, the documents' groups and folders, the costs' sections
    const isUnfolded = (key: string, byDefault: boolean) => folds[key] ?? byDefault
    const fold = (key: string, byDefault: boolean) => { void update($, unfolded, (m) => ({ ...m, [key]: !(m[key] ?? byDefault) })) }

    // The tab's data from memory (Z3): read again only when its key moves on
    const id = tab === 'help' ? '' : await $.session.id()
    if (tab === 'costs') await settleCosts(host)
    const key = (slot: TabSlot) => `${id}|${epochOf(slot)}`
    const now = tab === 'commands' ? await remember('now', key('now'), () => nowData(host)) : null
    const costs = tab === 'costs' ? await remember('costs', key('costs'), () => readCosts(host)) : null
    const map = tab === 'map' ? await remember('map', key('map'), () => mapData(host)) : null
    const savings = tab === 'savings' ? await remember('savings', key('savings'), () => savingsData(host)) : null
    const savingsNow = tab === 'savings' ? await read($, savingsFilter) : 'chat'
    const [pickNow, modeNow, filterNow, layoutNow, pageNow, changedNow] = tab === 'docs'
      ? await Promise.all([read($, docPick), read($, docMode), read($, docFilter), read($, docLayout), read($, diffPage), read($, turnChanged)])
      : ['', 'diff' as const, 'changed' as const, 'tiles' as const, 0, NO_PATHS]
    const docs = tab === 'docs' ? await docsData(host, key('docs'), pickNow, modeNow, changedNow.paths) : null
    const limits = costs ? await remember('limits', key('limits'), () => limitRows(host)).catch(() => null) : null
    const said = asSaid(last, working)
    const draw = (can: Can) => {
      const c: Ctx = { el, Svg, can, isGui, width, flashed, flash: (key) => flash($, key), isUnfolded, fold }
      const p = parts(c)
      const body = now ? commandTabs(c, p, {
        data: d, plan: S.plan, stagePick: now.stagePick, picked, values: all, chat, canNew, clean, pick,
        setValue: (k, v) => { void update($, values, (m) => ({ ...m, [k]: v })) },
        setChat: (x) => { void update($, chatKept, () => x) },
        prepareStage: (topic, stage, mode) => { attempt($, NO_CARD, prepareStage(host, topic, stage, mode)) },
        copy: (text) => { attempt($, 'Nie skopiowano', copyText($, text, e.surface), COPY_TODO) },
        prepareCommand: (command) => { attempt($, NO_CARD, commandFacts(host, command).then(async (facts) => offer($, commandCard(await cardId($), command, facts)))) },
        sendCommand: (name, args, text) => { once(`send ${name} ${args}`, FLASH_MS, host.after, () => sendCommand(host, name, args, text)) },
        loadClean: () => { void loadClean(host) },
        toggleClean: (id) => { void update($, cleanList, (l) => (l ? togglePick(l, id) : l)) },
        prepareClean: (list) => { attempt($, NO_CARD, cardId($).then((id) => offer($, cleanCard(id, list)))) },
      }).commandsView() : costs ? costsView(c, p, costs, {
        session: S, launchVia: launchViaNow(), preparePricing: () => { attempt($, NO_CARD, preparePricing(host)) },
        limits, used: limitsUsed(S.rateLimits),
        changeLimit: (w, v) => { attempt($, 'Nie zmieniono progu limitu', changeLimit(host, w, v)) },
      }) : savings ? savingsTab(c, p, savings, {
        filter: savingsNow,
        setFilter: (f) => { void update($, savingsFilter, () => f) },
      }) : map ? mapView(c, p, map, {
        isUnfolded, fold, chosen, drafts: crewDrafts,
        togglePick: (id) => { void update($, picks, (x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id])) },
        clearPicks: (run) => update($, picks, (x) => x.filter((y) => !y.startsWith(run + '/'))),
        // false: not saved, the reason said — the picked tasks then stay picked
        saveMerges: (drawn, m) => saveMerges(host, drawn, m).then(() => true, async (err) => { await say($, failure('Zaznaczenie zostaje.', `Nie zapisano ${MERGE_FILE}`, err), 'error'); return false }),
        editCrew: (run) => { attempt($, `Nie otwarto składu przebiegu ${run}`, editCrew(host, run)) },
        editTask: (run, id, field, v) => { attempt($, `Nie zmieniono ${id}`, editTask(host, run, id, field, v)) },
        dropDraft: (run) => { attempt($, `Nie porzucono zmian przebiegu ${run}`, abandonCrew(host, run)) },
        confirmCrew: (run) => { attempt($, NO_CARD, confirmCrew(host, run)) },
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
        pressPhrase: (phrase, text, effect) => {
          const send = async () => { const sending = pressPhrase(host, phrase, text, effect); attempt($, `Nie wysłano „${text}”`, sending); return sending }
          once(`phrase ${text}`, FLASH_MS, host.after, send)
        },
        setFill: (phrase, v) => { void update($, fills, (m) => ({ ...m, [phrase]: v })) },
        // On top of the commands, in sight at once (U3), whatever group its row stands in
        openForm: (command) => { bump('now'); void update($, selected, () => command).then(() => onTop(true)).then(() => update($, view, () => 'commands' as const)).then(() => toStart($)) },
      })
      // On the commands tab "Teraz" opens the sheet. While a card waits it keeps its place without its
      // own "Start etapu…": one main button at a time
      // The very stage the bar names goes on the card, not the plan's first ready one (C1-14)
      const shownStage = now?.plan.kind === 'ok' ? now.plan.stage?.id ?? '' : ''
      const top = now ? nowBar(c, p, now, canStartStage(S) && !pending ? () => { attempt($, NO_CARD, prepareStage(host, '', '', chat, shownStage)) } : null, {
        isOpen: isUnfolded('now:focus', false),
        toggle: () => fold('now:focus', false),
        choose: (t) => { fold('now:focus', false); attempt($, 'Nie zapisano wyboru pracy', chooseFocus(host, t)) },
      }) : null
      return wholePane(el, p, {
        tab, choose, hasRelai: d.hasRelai, top, body, foldAll: () => { void update($, unfolded, () => ({})) },
        strip: strip(c, p, {
          card: pending, said,
          decide: (answer) => { if (pending) attempt($, UNANSWERED, decide($, pending, answer, d.names)) },
          dismiss: () => { void unsay($) },
          showSession: (session) => { once(`show ${session}`, FLASH_MS, host.after, () => showSession(host, session)) },
        }),
      })
    }
    return drawnFor(engine, draw) // (R1)
  }).catch(async ($, e, next) => {
    // A drawing that threw or overran its budget: the pane says so and keeps its tabs, so the
    // person can leave the tab, instead of the engine closing the pane without a word (Z3)
    if (e.surface === 'mobile') return next(e)
    const why = next.error.kind === 'timeout' ? 'liczyła się dłużej niż pozwala silnik' : next.error.message ?? 'nieznany błąd'
    const tab = tabOf(await read($, view).catch(() => 'commands'))
    return brokenPane($.ui.resolve(e), { isGui: e.surface !== 'terminal', columns: e.props.bodyColumns, tab, choose: (v) => { freshen(v); void update($, view, () => v) }, why })
  })

  // Each request, main loop and subagents, to the collector, tagged with the stage in progress and
  // the crew task (E4). The plan is read again at each request: a stage turns W TOKU mid-turn, and
  // the request that follows already belongs to it.
  on('turn.step', async function* ($, e, next) {
    const host = hostOf($)
    const result = yield* next(e)
    if (!S.isRelai) return result
    // Documents (E6): a main turn's first step starts the turn's set of changed files over; every
    // step, a subagent's too, adds the paths its writing tools name (probe relai-probe-e6)
    // (Z4: a write of its own state draws the documents tab again, never the bands above the prompt)
    // Reckoned inside the update, on the value as it stands: two agents' steps never lose a path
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
    if (S.isRelai && e.reason === 'clear') carry(S.work.focus ? { from: S.id, focus: S.work.focus } : null)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.complete', async ($, e, next) => {
    const host = hostOf($)
    const r = await next(e)
    if (!S.isRelai) return r
    // A subagent's turn too, before it returns: relai-progress reads its cost from the file
    if (e.agentId) {
      await flush(host)
      return r
    }
    const written = flush(host)
    // The plan if its files moved; the cost comes with session.measure, not asked again (Z4)
    await syncSession(host)
    set(await readWork(host))
    // Any file may have moved under the turn's tools; the costs only with what they are made of
    bump('now', 'map', 'savings', 'docs', 'limits')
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
      void collect(host, (session) => compactRecord({ session, agent: e.agentId ?? null, model: lastModel, at, usage, stage, task: e.agentId ? null : mainTask })).then(() => flush(host)).then(() => bump('costs', 'map'))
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
    const toPane = () => { attempt($, 'Nie otwarto panelu', openPane($), 'Otwórz panel komendą /relai-panel.') }
    const waiting = pending ? {
      card: pending,
      decide: (said: 'tak' | 'nie') => { attempt($, UNANSWERED, (async () => decide($, pending, said, (data ?? await loadData($, S.cwd)).names))()) },
      see: toPane,
    } : null
    // No work chosen (Z13): the bar's "Wybierz pracę…" opens the pane on the choice
    // A failure is said in the pane's sent line, as every other action says it (UX-16)
    const pick = () => pickWork($).catch((err) => say($, failure('Otwórz panel komendą /relai-panel i wybierz pracę w „Teraz”.', 'Nie otwarto panelu', err), 'error'))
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
