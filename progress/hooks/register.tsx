// relai-progress: the subagents of a RelAI session, live, in the RelAI Agents pane
// (plan PANEL_CLAUDE, E9, Aneks C; AGENTS_KRABY).
//
// Based on savvy-progress by johnnyvizz (github.com/johnnyvizz/claude-kit, MIT; the license is in
// LICENSE-savvy-progress next to this plugin's manifest): its agents pane following agent.spawn, the
// subagent's turn.step and its turn.complete. What differs: an agent's cost is read from
// relai-panel's measurements, never counted a second time.
// The progress bar above the prompt is gone since 0.9.0 (USPRAWNIENIA_PANELU E8, D-96): the app shows
// the task list itself. In its place stands the agents' bar (agents-bar.tsx), only in a session that
// has agents; it and /relai-agents open the pane.
// The reckoning lives in ./core (agents.mjs, synced from core/panel/); this file draws and calls.
// One file with the hooks: the engine follows $ only into functions declared in this same file.

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'
import { retone } from './skin'
import { findProject } from './core/doc-names.mjs'
import { setLanguage, translator } from './core/lang.mjs'
import { EN } from './core/words-agent-pane.mjs'
import { sayName } from './core/mascots.mjs'
import { ancestors } from './core/plan-state.mjs'
import { agentCost, describeTool, finished, spawned, stepped, toolStep, upgraded } from './core/agents.mjs'
import type { AgentRun } from './core/agents.mjs'
import { isFileOf, parseRecords } from './core/measure.mjs'
import type { MeasureRecord } from './core/measure.mjs'
import { PRICE_FILE, newest, parsePriceFile, priceAt, priceLists } from './core/pricing.mjs'
import type { Version } from './core/pricing.mjs'
import { THEME } from './core/theme.mjs'
import { agentsBar } from './agents-bar'
import { barRule, stackBars } from './bar-card'
import { pathRule } from './core/pathrule.mjs'
import { holdsDrawing } from './bar-draw'
import { join, setFmtLanguage, tokens, usd } from './fmt'
import { agentsPane } from './pane-agents'
import type { AgentsPane, CardFrame } from './pane-agents'
import { ROOMS, trailAgents } from './pane-trail'
import { howOf, isLight } from './trail-how'
import type { GroupKey } from './pane-agents'

type $T = EngineInterface

const MEASURE_DIR = '.claude/relai/pomiary'
const tr = translator(EN)
// Outside RelAI no project says which language: one sentence in both (as the panel does)
const NOT_RELAI = 'Ten folder nie jest projektem RelAI, więc panel agentów nie ma czego pokazać. ' // pl:read
  + 'This folder is not a RelAI project, so the agents panel has nothing to show.'
const PANE_ID = 'relai-agents'
const PANE_TITLE = 'RelAI Agents'

const agents = atom({ plugin: 'relai-progress', key: 'agents' } as const, [] as AgentRun[])
// The RelAI Agents pane (AGENTS_KRABY P4): the groups folded and the agents whose steps are open
const foldedGroups = atom({ plugin: 'relai-progress', key: 'foldedGroups' } as const, [] as GroupKey[])
const openSteps = atom({ plugin: 'relai-progress', key: 'openSteps' } as const, [] as string[])
// Calibration 2026-10-23: the card's frame drawn under it or a Box frame; Łukasz picks live
const cardFrame = atom({ plugin: 'relai-progress', key: 'cardFrame' } as const, 'draw' as CardFrame)
// The agents' bar: whether it is open, and the agent on its card ('' the first one)
const isBarOpen = atom({ plugin: 'relai-progress', key: 'isBarOpen' } as const, false)
const barAgent = atom({ plugin: 'relai-progress', key: 'barAgent' } as const, '')
// The module's own; a reload starts them over and session.start sets them again
let cwd = ''
let isRelai = false
let engine: string | null = null // the running Claude Code, for what the trail look may use (trail-how.ts)

async function readText($: $T, path: string): Promise<string | null> {
  try {
    return (await $.fs.exists(path)) ? await $.fs.read(path) : null
  } catch {
    return null
  }
}

// The project root: the nearest folder, from the session's cwd upwards, whose docs/USTAWIENIA.md
// carries the RelAI marker. The cwd follows every cd the model's shell makes (E9, P-021), so a
// mod that looked in the cwd alone went silent the moment the shell left the project's root.
// (docs/SETTINGS.md in an English project). The mod speaks the language of the project it found.
async function relaiRoot($: $T, cwd: string): Promise<string | null> {
  const found = await findProject((path) => readText($, path), ancestors(cwd))
  setLanguage(found?.language ?? null)
  setFmtLanguage(found?.language ?? null)
  return found?.root ?? null
}

// This session's records of relai-panel's collector; [] when it does not measure this session
async function sessionRecords($: $T): Promise<MeasureRecord[] | null> {
  const dir = join(cwd, MEASURE_DIR)
  if (!(await $.fs.exists(dir).catch(() => false))) return null
  const session = await $.session.id().catch(() => '')
  const file = (await $.fs.list(dir).catch(() => [])).find((x) => x.kind === 'file' && isFileOf(x.name, session))
  if (!file) return null
  // Parsed again only when the file moved (Z4): the pane draws after each agent's step
  const key = `${file.name}|${file.size}|${file.mtimeMs}`
  if (parsed && parsed.key === key) return parsed.records
  const records = parseRecords(await readText($, join(dir, file.name))).records
  parsed = { key, records }
  return records
}
let parsed: { key: string, records: MeasureRecord[] } | null = null

// The project's price list, as relai-panel's Costs tab prices the same records (AUDYT_MODOW Z5):
// PRICING with the versions saved in cennik.json laid over it, each record by its own list (R6).
// Read again only when the file's time or size moved; a file that cannot be read prices with
// PRICING alone and its error goes to the pane in words.
type Prices = { lists: Version[], date: string, error: string }
let prices: { key: string, value: Prices } | null = null

async function loadPrices($: $T): Promise<Prices> {
  const path = join(cwd, PRICE_FILE)
  const stat = await $.fs.stat(path).catch(() => null)
  const key = stat === null ? `${path}|none` : `${path}|${stat.mtimeMs}|${stat.size}`
  if (prices && prices.key === key) return prices.value
  let text: string | null = null
  if (stat !== null) {
    try {
      text = await $.fs.read(path)
    } catch (err) {
      // Not remembered: a read that failed once is tried again at the next drawing
      const lists = priceLists([])
      return { lists, date: newest(lists).date, error: tr`${PRICE_FILE}: odczyt nieudany (${err instanceof Error ? err.message : String(err)})` }
    }
  }
  const file = parsePriceFile(text)
  const lists = priceLists(file.versions)
  const value = { lists, date: newest(lists).date, error: file.error }
  prices = { key, value }
  return value
}

// What the agents cost, as the pane sums them: each agent from the collector's records with its
// id, priced by the project's list; a sum missing an agent's records is partial
type AgentCosts = { cost: (a: AgentRun) => ReturnType<typeof agentCost>, total: number | null, isPartial: boolean, records: MeasureRecord[] | null, pricing: Prices }
async function agentCosts($: $T, list: readonly AgentRun[]): Promise<AgentCosts> {
  const records = await sessionRecords($)
  const pricing = await loadPrices($)
  const price = (r: MeasureRecord) => priceAt(r, pricing.lists)
  const cost = (a: AgentRun) => (records === null ? null : agentCost(records, a.id, price))
  const costs = list.map(cost)
  const known = costs.filter((c) => c !== null && c.usd !== null).map((c) => c?.usd ?? 0)
  const total = known.length ? known.reduce((s, x) => s + x, 0) : null
  return { cost, total, isPartial: costs.some((c) => c === null || c.isPartial), records, pricing }
}

async function togglePane($: $T): Promise<string> {
  if ((await $.ui.panes()).some((p) => p.id === PANE_ID)) {
    await $.ui.close({ id: PANE_ID })
    return tr`Panel agentów zamknięty.`
  }
  const opened = await $.ui.open({ id: PANE_ID, title: PANE_TITLE })
  return opened.isPlaced ? tr`Panel agentów otwarty.` : tr`Panel agentów czeka na miejsce: ${opened.reason}`
}

// The list keeps the Polish names; what is drawn says them in the project's language
const named = (a: AgentRun): AgentRun => ({ ...a, name: sayName(a.name) })

// What the pane draws of an agent, as drawn: its context in the bars' own words
const drawnOf = (a: AgentRun) => [a.id, a.status, a.steps, tokens(a.context), a.model, a.endedAt ?? null]


export const register: Register = (on) => {
  on('session.start', async ($, e, next) => {
    const here = await $.session.cwd()
    const root = await relaiRoot($, here)
    isRelai = root !== null
    cwd = root ?? here
    engine = await $.session.version().then((v) => v.base ?? v.version, () => null)
    // Registered everywhere, so outside RelAI the command can say so in one sentence
    await $.command.register({ name: 'relai-agents', description: tr`RelAI Agents: subagenci sesji jako postacie ról, ich kroki, kontekst i koszt` }).catch(() => undefined)
    if (!isRelai) return next(e)
    // A list kept by 0.5.0 has no roles, names, colours or tool steps yet (AGENTS_KRABY P3)
    await update($, agents, (list) => upgraded(list))
    return next(e)
  })

  on('command.run', { command: 'relai-agents' }, async ($) => {
    // Typed right after a reload, before session.start has found the root: look once more first
    if (!isRelai) {
      const root = await relaiRoot($, await $.session.cwd())
      if (root !== null) {
        isRelai = true
        cwd = root
      }
    }
    if (!isRelai) return { text: NOT_RELAI }
    return { text: await togglePane($) }
  })

  // A subagent's tool call: the card's live line and its list of steps (AGENTS_KRABY P3). Written
  // without waiting, so the call itself never waits on the pane; one unfiltered hook, as any tool
  on('tool.call', async ($, e, next) => {
    const id = e.agentId
    if (isRelai && id) {
      const step = describeTool(String(e.tool), e as unknown as Record<string, unknown>, cwd)
      update($, agents, (list) => [...toolStep(list, id, step)]).catch(() => undefined)
    }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('agent.spawn', async ($, e, next) => {
    const started = await next(e)
    if (!isRelai || started.deny !== undefined || !started.agentId) return started
    const id = started.agentId
    const at = await $.clock.now()
    await update($, agents, (list) => spawned(list, { id, type: e.subagentType, description: e.description, model: started.model, at }))
    return started
  }).catch(($, e, next) => next(e))

  on('turn.step', async function* ($, e, next) {
    const result = yield* next(e)
    const id = e.agentId
    if (!isRelai || !id || !result || !result.usage) return result
    const usage = result.usage
    // Written only when something drawn moved (Z4): the pane's words, not each token
    const list = await read($, agents)
    const after = stepped(list, id, usage)
    // The write counts again on the list as it is then: a tool step written meanwhile stays (review 2026-10-23)
    if (JSON.stringify(after.map(drawnOf)) !== JSON.stringify(list.map(drawnOf))) await update($, agents, (now) => [...stepped(now, id, usage)])
    return result
  })

  on('turn.complete', async ($, e, next) => {
    const r = await next(e)
    if (!isRelai) return r
    const id = e.agentId
    if (id) {
      const at = await $.clock.now()
      await update($, agents, (list) => [...finished(list, id, e.reason, at)])
      // relai-panel writes the agent's measurements when its turn ends: the pane reads them again
      $.clock.after(1_000, () => { $.ui.invalidate('ui.render') })
    }
    return r
  })

  // The RelAI Agents pane (AGENTS_KRABY P4): drawn by pane-agents.tsx from the list, the costs and
  // what the person folded or opened
  on('ui.render', { component: 'Pane', requestId: PANE_ID }, async ($, e) => {
    const el = $.ui.resolve(e)
    const isGui = e.surface !== 'terminal'
    const list = await read($, agents)
    const { cost, total, isPartial, records, pricing } = await agentCosts($, list)
    // Records there but no price for their model is not "no measurement" (live 2026-10-09)
    const sum = total === null ? tr`brak pomiaru` : `${usd(total)}${isPartial ? tr` (suma częściowa)` : ''}`
    const about = tr`Koszt z pomiarów relai-panel, cennik z ${pricing.date}.`
      + (records === null ? tr` Brak pliku pomiarów tej sesji: relai-panel jej nie mierzy.` : '')
      + (pricing.error ? tr` Cennik projektu pominięty — ${pricing.error}; liczę cennikiem wbudowanym.` : '')
    const pane: AgentsPane = {
      list: list.map(named),
      now: await $.clock.now(),
      columns: e.props.bodyColumns,
      cost,
      sum,
      about,
      folded: await read($, foldedGroups),
      openSteps: await read($, openSteps),
      onFold: (g) => { update($, foldedGroups, (x) => (x.includes(g) ? x.filter((y) => y !== g) : [...x, g])).catch(() => undefined) },
      onSteps: (id) => { update($, openSteps, (x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id])).catch(() => undefined) },
      frame: await read($, cardFrame),
      onFrame: () => { update($, cardFrame, (x) => (x === 'draw' ? 'box' : 'draw')).catch(() => undefined) },
    }
    // The trail look where the surface holds it (NOWY_WYGLAD E4); a heavy session first loses the light under the
    // pointer, then figures and older agents, and at last stands in the cards of before
    const how = howOf(el, { surface: e.surface, columns: e.props.bodyColumns, version: engine })
    if (how.isDrawn && e.surface === 'desktop') {
      const desk = $.ui.resolve(e)
      for (const [i, room] of [ROOMS[0]!, ...ROOMS].entries()) {
        const drawn = trailAgents(desk, { ...how, isLit: how.isLit && i === 0 }, pane, room)
        if (isLight(drawn)) return drawn
      }
    }
    // Both appearances of the app (WYGLAD_PANELU E4): texts and frames in theme keys, drawings two-tone
    return retone(agentsPane(el, isGui, pane))
  }).catch(async ($, e, next) => {
    // A drawing that threw or overran its budget: the pane says so in words instead of the engine
    // closing it without a word (audit F3, the pattern of relai-panel). Nothing read here: the read
    // that failed would fail again; an agent's next step draws the pane anew by itself
    if (e.surface === 'mobile') return next(e)
    const { Box, Text } = $.ui.resolve(e)
    const why = next.error.kind === 'timeout' ? tr`liczył się dłużej, niż pozwala silnik` : next.error.message ?? tr`nieznany błąd`
    return retone(
      <Box key="agents-error" flexDirection="column" rowGap={1}>
        <Text key="agents-error-title" bold color={THEME.title}>{PANE_TITLE}</Text>
        <Text key="agents-error-why" color={THEME.accentText}>{tr`⚠ Panel agentów nie narysował się: ${why}.`}</Text>
        <Text key="agents-error-todo" color={THEME.body}>{tr`Narysuje się ponownie przy następnym kroku agenta. Jeśli komunikat zostaje, zamknij panel i otwórz go ponownie komendą /relai-agents.`}</Text>
      </Box>,
    )
  })

  // The agents' bar (E8, Aneks C): drawn above whatever the plugins beneath draw, never instead of
  // it, and only once the session has agents. Costs are read only for the open bar, which shows them
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (!isRelai || e.props.hasSurvey) return next(e)
    const list = await read($, agents)
    if (!list.length) return next(e)
    const below = await next(e)
    const el = $.ui.resolve(e)
    const isGui = e.surface === 'desktop' && holdsDrawing(el) // elsewhere, and in an older app, the bar is words
    const isOpen = await read($, isBarOpen)
    const chosen = await read($, barAgent)
    const cost = isOpen ? (await agentCosts($, list)).cost : () => null
    const ours = agentsBar(el, isGui, {
      list: list.map(named), now: await $.clock.now(), columns: e.props.bodyColumns, isOpen, chosen, cost,
      onToggle: () => { update($, isBarOpen, (x) => !x).catch(() => undefined) },
      onAgent: (id) => { update($, barAgent, () => id).then(() => update($, isBarOpen, () => true)).catch(() => undefined) },
      onPane: () => { togglePane($).catch(() => undefined) },
    })
    if (!below) return ours
    const { Box } = el
    // No width here (P-017 pkt 2); the path under the bar brings the air
    return <Box key="relai-progress" flexDirection="column">{[ours, barRule(el, e.surface === 'desktop' || e.surface === 'vscode', e.props.bodyColumns, pathRule, below, 2), below]}</Box>
  }).catch(($, e, next) => next(e))

  // The band's arrangement: the RelAI bars in their order, the path between them (stackBars); other plugins in place
  on('ui.render', { component: 'AbovePromptList' }, async ($, e, next) => {
    const { rows } = e.props
    if (!Array.isArray(rows)) return next(e)
    return stackBars($.ui.resolve(e), e.surface === 'desktop' || e.surface === 'vscode', e.props.bodyColumns, pathRule, rows, (part) => next({ ...e, props: { ...e.props, rows: part } }))
  })
}
