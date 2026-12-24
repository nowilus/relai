// relai-panel: what the pane's tabs draw from, read through PaneIo (./pane-io.ts) and shaped here;
// moved out of register.tsx in Z6 (AUDYT_MODOW) without a change of behavior. No `$` here
// (P-023 pkt 10): every read goes through a closure register.tsx made.

import { FORMS, MOD_FORMS, resolveName } from './core/commands.mjs'
import { parseSheet } from './core/phrases.mjs'
import { aggregate, requestSeries, turnSeries } from './core/measure.mjs'
import { digestOf, measuredModels, modelCosts, projectSummary, unpricedModels } from './core/digest.mjs'
import { MUTED_FILE, PRICE_FILE, cacheEffect, listPicker, newest, parseMuted, parsePriceFile, priceLists, pricer, staleDays, staleWarning } from './core/pricing.mjs'
import { KINDS, diffArgv, diffView } from './core/documents.mjs'
import type { Doc } from './core/documents.mjs'
import { textPages } from './docs-words'
import { stageCostsOf, taskCostsOf } from './core/attribution.mjs'
import type { StageCosts } from './core/attribution.mjs'
import { MERGE_FILE, crewRun, flowMap, parseMerges, splitStage } from './core/flow.mjs'
import type { Merges } from './core/flow.mjs'
import { daysBetween, listDate, projectVersion } from './core/decisions.mjs'
import type { Fact } from './core/decisions.mjs'
import { crewProgress, pick as pickProgress, promptLink, stageProgress } from './core/progress.mjs'
import type { CostData, DocsData, MapData, MapSession, NowData, OpenDoc, PaneData, Prices } from './data'
import { sumCost } from './data'
import { CREW_DIR, MEASURE_DIR, localDay, readKind, readRel } from './pane-io'
import type { PaneIo } from './pane-io'
import { branchProgress, cardPackets, cardPathOf, cardStatus, countedOf, executorTool, packetNow, statusPathOf } from './focus'
import { parseStatus } from './core/plan-state.mjs'
import type { FocusChoice, StagePick } from './data'
import { PLAN_ARCHIVES, readDoc } from './core/doc-names.mjs'
import { translator } from './core/lang.mjs'
import { EN } from './core/words-data.mjs'

const tr = translator(EN)

// The session's commands and the project's cheat sheet (register.tsx reads both, loadData)
export function paneData(list: readonly { name: string, description?: string }[], text: string | null): PaneData {
  const names: Record<string, string | null> = {}
  const descriptions: Record<string, string> = {}
  for (const f of [...FORMS, ...MOD_FORMS]) {
    const name = resolveName(f.command, list)
    names[f.command] = name
    descriptions[f.command] = list.find((c) => c.name === name)?.description ?? ''
  }
  // The relai plugin's commands only: a mod in the session says nothing of the plugin (E6)
  return { names, descriptions, hasRelai: FORMS.some((f) => names[f.command] !== null), sheet: parseSheet(text) }
}

// ---------- the price list (E6, Aneks D) ----------
// The built-in versions with those saved in the project's .claude/relai/panel/cennik.json, laid in
// time; each record priced by the version in force when it was measured (R6). Read when a
// tab draws: a save from the card shows at once.

export async function loadPrices(io: PaneIo): Promise<Prices> {
  const text = await readRel(io, PRICE_FILE)
  const file = parsePriceFile(text)
  const lists = priceLists(file.versions)
  const top = newest(lists)
  const days = staleDays(await readKind(io, 'settings'))
  return { lists, saved: file.versions, key: text ?? '', error: file.error, date: top.date, source: top.source, warning: staleWarning(top.date, localDay(await io.now()), days) }
}

// What the costs tab draws: this session from the collector's own records, the project from the
// digest of every session file in the measurements folder (this one's made here)
export async function costData(io: PaneIo): Promise<CostData> {
  const prices = await loadPrices(io)
  const { current, others } = await io.records(prices)
  const price = pricer(prices.lists)
  const own = digestOf(current.records, price)
  const all = [own, ...others]
  const now = new Date(await io.now())
  const isToday = (at: number) => { const d = new Date(at); return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate() }
  return {
    report: aggregate(current.records, price),
    records: current.records,
    series: turnSeries(current.records, price),
    calls: requestSeries(current.records, price),
    effect: cacheEffect(current.records, listPicker(prices.lists)),
    project: projectSummary(all, isToday),
    file: `${MEASURE_DIR}/${current.name}`,
    stages: stageCostsOf([own], await readMerges(io)),
    prices,
    unpriced: unpricedModels(all),
    models: modelCosts(all),
    muted: parseMuted(await readRel(io, MUTED_FILE)),
    writeError: io.writeError(),
  }
}

// What the price-list card asks about: the models measured without a price
export async function pricingState(io: PaneIo) {
  const prices = await loadPrices(io)
  const { current, others } = await io.records(prices)
  const all = [digestOf(current.records, pricer(prices.lists)), ...others]
  return { prices, unpriced: unpricedModels(all), measured: measuredModels(all) }
}

// ---------- the map (E4) ----------
// Plans from docs/plany/ and the archives of closed ones (doc-names.mjs), crew runs from .claude/relai/work/CREW/, the
// person's merges from the panel's own file; the cost of each stage over every measured session
// of the project. All of it read when the map draws: the files change while the work goes on.

const PLAN_DIRS = [['docs/plany', 'open'] as const, ...PLAN_ARCHIVES.map((dir) => [dir, 'archive'] as const)]

export async function readMerges(io: PaneIo): Promise<Merges> {
  return parseMerges(await readRel(io, MERGE_FILE))
}

export async function mapData(io: PaneIo): Promise<MapData> {
  const plans = (await Promise.all(PLAN_DIRS.map(async ([dir, place]) => Promise.all((await io.folders(dir)).map(async (name) => {
    const statusMd = await readRel(io, `${dir}/${name}/STATUS.md`)
    return statusMd === null ? null : { name, place, statusMd }
  }))))).flat().filter((p): p is { name: string, place: 'open' | 'archive', statusMd: string } => p !== null)
  const plan = io.session().plan
  const active = plan.kind === 'ok' ? plan.plan : null
  const merges = await readMerges(io)
  const runs = await Promise.all((await io.folders(CREW_DIR)).map(async (run) => crewRun(run,
    await readRel(io, `${CREW_DIR}/${run}/zadania.json`), await readRel(io, `${CREW_DIR}/${run}/manifest.json`), merges)))
  const prices = await loadPrices(io)
  const { current, others } = await io.records(prices)
  const all = [digestOf(current.records, pricer(prices.lists)), ...others]
  const untagged = all.map((d) => d.untaggedSince).filter((at): at is number => at !== null)
  const untaggedSince = untagged.length ? localDay(Math.min(...untagged)) : null
  const cost = stageCostsOf(all, merges)
  return { nodes: flowMap(active, plans), runs: runs.reverse(), merges, cost, tasks: taskCostsOf(all, merges), active, untaggedSince, prices, session: await sessionOf(io, cost) }
}

// "Ta sesja" (AUDYT_MODOW Z14): the session's work from the focus the bars draw (Z12) and its cost
// from the rows the measurements' tags made — a thread's every packet ("CARD/Zn") and the card's own
// tag, a stage's row (a plan with no stage in progress: all its rows), outside "poza etapem". The
// thread's card is the one read this adds, made when the tab opens (Z3), never when it draws.
async function sessionOf(io: PaneIo, cost: StageCosts): Promise<MapSession | null> {
  const w = io.session().work
  if (w.isAsking) return { kind: 'asking' }
  const rows = (isOwn: (tag: string) => boolean) => sumCost(cost.rows.filter((r) => isOwn(r.tag)).map((r) => r.group))
  if (w.focus?.kind === 'branch') {
    const card = w.focus.card
    const text = await readRel(io, cardPathOf(card))
    const packets = cardPackets(text ?? '')
    return { kind: 'branch', card, status: text === null ? null : cardStatus(text), packets, now: packetNow(packets), cost: rows((t) => t === card || t.startsWith(`${card}/`)) }
  }
  if (w.focus?.kind === 'outside') return { kind: 'outside', cost: sumCost([cost.outside.group]) }
  // A plan that cannot be read says why, never a section that vanishes (Z14 review)
  if (w.plan.kind === 'unknown') return { kind: 'unknown', reason: w.plan.reason }
  if (w.plan.kind !== 'ok') return null
  const { plan, stage } = w.plan
  return { kind: 'plan', plan, stage, cost: rows((t) => (stage ? t === `${plan}/${stage.id}` : splitStage(t)?.plan === plan)) }
}

// ---------- documents (E6, Aneks E) ----------

export type Shelf = Omit<DocsData, 'now' | 'open'>

// The document open under the shelf: only what its mode draws — its diff (one git) or its text
// (one read), never both
export async function docOpen(io: PaneIo, all: readonly Doc[], doc: Doc, mode: 'diff' | 'preview'): Promise<OpenDoc> {
  // A document git does not track has no earlier version to differ from: the window says so
  if (mode === 'diff' && doc.isNew) return { mode, doc, diff: null, diffError: '', preview: null }
  if (mode === 'diff') {
    const argv = diffArgv(doc.path, all)
    const diff = argv ? await io.git(argv) : { text: '', error: tr`ścieżka spoza listy dokumentów` }
    return { mode, doc, diff: diff.error ? null : diffView(diff.text), diffError: diff.error, preview: null }
  }
  // A binary file (PDF) is neither read nor drawn: its window says so
  const text = KINDS[doc.ext]?.show === 'none' ? null : await readRel(io, doc.path)
  return { mode, doc, diff: null, diffError: '', preview: text === null ? null : textPages(doc.path, text) }
}

// ---------- the commands tab ----------

// What /relai-update and /relai-models show before the card: the state from the project's files
export async function commandFacts(io: PaneIo, command: 'relai-update' | 'relai-models'): Promise<Fact[]> {
  if (command === 'relai-update') {
    const settings = await readDoc((rel) => readRel(io, rel), 'settings')
    const v = projectVersion(settings?.text ?? null)
    return [{ label: tr`Projekt`, value: v ? `RelAI ${v} (${settings?.path})` : tr`wersji nie odczytano z docs/USTAWIENIA.md`, ...(v ? {} : { tone: 'warn' as const }) }]
  }
  const date = listDate(await readRel(io, '.claude/relai/MODELE-claude-code.md'))
  const age = daysBetween(date, localDay(await io.now()))
  return [{ label: tr`Lista modeli`, value: date ? tr`z ${date}` + (age !== null ? tr` · ${tr.count(age, 'dzień', 'dni', 'dni')} temu` : '') : tr`brak listy .claude/relai/MODELE-claude-code.md`, ...(date ? {} : { tone: 'warn' as const }) }]
}

// "Teraz" (brief v2 §6.2): the active plan and the progress from the files — the newest live
// crew run, else the stage prompt's boxes — with this plugin's own copy of the core
// (./core/progress.mjs). Read through remember (Z3), never per drawing.
// What "Zmień" offers (Łukasz, 2026-10-25 — it used to list the CLAUDE.md plan's stages, a Codex
// plan's too, and every open thread card): each plan in docs/plany/ run in Claude Code that has a
// stage to work on, once, with that stage (W TOKU, else GOTOWY DO STARTU) — closed plans and plans
// waiting for acceptance have none — and outside any plan. A thread is still picked up from its prompt.
type HerePlan = { plan: string, stage: { id: string, name: string } }
async function herePlans(io: PaneIo): Promise<HerePlan[]> {
  const out: HerePlan[] = []
  for (const plan of await io.folders('docs/plany')) {
    const statusMd = await readRel(io, statusPathOf(plan))
    if (statusMd === null || executorTool(statusMd) !== null) continue
    const { stages } = parseStatus(statusMd)
    const st = stages.find((s) => s.status === 'W TOKU') ?? stages.find((s) => s.status === 'GOTOWY DO STARTU')
    if (st) out.push({ plan, stage: { id: st.id, name: st.name } })
  }
  return out
}

function focusChoices(plans: HerePlan[]): FocusChoice[] {
  const out: FocusChoice[] = plans.map(({ plan, stage }) => ({ key: `plan:${plan}:${stage.id}`, label: `${plan} · ${stage.id}${stage.name ? ` ${stage.name}` : ''}`, target: { kind: 'plan', plan, stage: stage.id } }))
  return [...out, { key: 'outside', label: tr`poza planem`, target: 'outside' }]
}

// "Polecane teraz" never offers a stage of a plan run in another tool (2026-10-25)
async function stagePickOf(io: PaneIo, plans: HerePlan[]): Promise<StagePick> {
  const active = io.session().plan
  const tool = active.kind === 'ok' ? executorTool(await readRel(io, active.statusPath)) : null
  if (active.kind !== 'ok' || tool === null) return { kind: 'active' }
  const first = plans[0]
  return first ? { kind: 'plan', ...first } : { kind: 'elsewhere', plan: active.plan, tool }
}

// The reads of one refresh, each file once: STATUS.md of the active plan serves the choice of work,
// the recommended stage and the progress alike
function onceEach(io: PaneIo): PaneIo {
  const seen = new Map<string, Promise<string | null>>()
  return { ...io, read: (path) => {
    const text = seen.get(path) ?? io.read(path)
    seen.set(path, text)
    return text
  } }
}

export async function nowData(given: PaneIo): Promise<NowData> {
  const io = onceEach(given)
  const work = io.session().work
  const plan = work.plan
  const plans = await herePlans(io)
  const choices = focusChoices(plans)
  const stagePick = await stagePickOf(io, plans)
  const run = (await io.folders(CREW_DIR)).at(-1)
  const crew = run ? crewProgress(run, await readRel(io, `${CREW_DIR}/${run}/zadania.json`),
    await readRel(io, `${CREW_DIR}/${run}/manifest.json`), await io.now()) : null
  // A thread: its packets are the progress (Z12)
  if (work.focus?.kind === 'branch' && !work.isAsking) {
    const own = branchProgress(await readRel(io, cardPathOf(work.focus.card)))
    const fallback = { kind: 'stage' as const, title: work.label, done: 0, total: 0, percent: null, items: [], words: tr`karta bez paczek do odhaczenia` }
    return { plan, work, choices, stagePick, progress: pickProgress(crew, own ?? fallback) }
  }
  let promptText: string | null = null
  let link: string | null = null
  if (plan.kind === 'ok' && plan.stage) {
    const statusMd = await readRel(io, plan.statusPath)
    link = statusMd === null ? null : promptLink(statusMd, plan.stage.id, plan.statusPath)
    promptText = link === null ? null : await readRel(io, link)
  }
  return { plan, work, choices, stagePick, progress: pickProgress(crew, stageProgress(countedOf(work.focus, plan), promptText, link ?? 'prompt')) }
}
