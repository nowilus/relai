// Test only: a session with measurements, a savings ledger, limits and a broken-down context for the tests of "Koszty"
// (USPRAWNIENIA_PANELU E6). It stands on the project of tabs-fixture.ts and answers before it.

import type { On, RenderNode } from 'claude-code'
import { fileName, serializeRecords, stepRecord } from './core/measure.mjs'
import type { MeasureRecord } from './core/measure.mjs'
import { CWD, NOW, P, PLAN, kids, walk, world } from './tabs-fixture'
import type { Any, Host } from './tabs-fixture'
import { wordsOf } from './drawn-fixture'

export const HOME = 'C:/Users/T'
export const LEDGER = `${HOME}/.claude/relai/oszczednosci/rejestr`
export const MEASURES = `${CWD}/.claude/relai/pomiary`
const MODELS = ['claude-opus-5-6', 'claude-sonnet-5-6', 'claude-haiku-5-5', 'claude-opus-5-5', 'claude-sonnet-5-5']

/** `calls` requests shared by `agents` (the first is the main conversation), `stages` and `models`; `plan` lengthens the names. */
export function measured(o: { agents: number, stages: number, calls: number, models: number, plan?: string }): Record<string, string> {
  const records: MeasureRecord[] = Array.from({ length: o.calls }, (_, i) => {
    const agent = i % o.agents === 0 ? null : `agent-${String(i % o.agents).padStart(2, '0')}-abcdef`
    const model = MODELS[i % o.models] ?? `claude-nieznany-${i % o.models}`
    const usage = { input_tokens: 3 + (i % 7), cache_read_input_tokens: 40_000 + i * 11, cache_creation_input_tokens: 2_000, output_tokens: 300 + (i % 9) * 40, model }
    return stepRecord({ session: 'session-1', turn: `t${Math.floor(i / 4)}`, index: i % 4, agent, model, at: NOW - (o.calls - i) * 30_000, usage, stage: `${o.plan ?? 'PANEL_X'}/E${(i % o.stages) + 1}`, task: null })
  })
  return { [`${MEASURES}/${fileName(new Date(NOW), 'session-1')}`]: serializeRecords(records) }
}

export const saved = (id: string, before: number, after: number, more: Record<string, unknown> = {}) => JSON.stringify({
  ts: '2026-12-24T09:00:00.000Z', session: 'session-1', tool_use_id: id, mod: 'relai-browser', part: '0', tool: 'Read', action: 'shrink', before, after, measured: false, ...more })
export const describedImage = saved('d1', 1844, 300, { action: 'describe', measured: true, helper: { model: 'claude-haiku-5-5', in: 2000, out: 350 } })
export const routed = (id: string, from = 'opus') => saved(id, 0, 0, { before: undefined, after: undefined, mod: 'relai-model-router', tool: 'Agent', action: 'route-changed', from, to: 'haiku', measured: true,
  helper: { model: 'claude-haiku-5-5', in: 400, out: 45 }, subagent: { model: 'claude-haiku-5-5', in: 140000, out: 1000, cacheRead: 0, cacheWrite: 0 } })
export const ledger = (...lines: string[]) => ({ [`${LEDGER}/2026-12-24-session-1.jsonl`]: lines.join('\n') + '\n' })

const row = (id: string | undefined, kind: string, name: string, tokens: number) => ({ ...(id ? { id } : {}), kind, name, tokens, color: 'inactive', isDeferred: kind === 'deferred' })
/** The answer of 2.1.355 to `{ breakdown: 'summary' }` (one session, 2026-12-24), its names made general. */
export const breakdownOf = (hasIds = true) => {
  const id = (x: string) => (hasIds ? x : undefined)
  return {
    categories: [
      row(id('system_prompt'), 'used', 'System prompt', 3759), row(id('system_tools'), 'used', 'System tools', 30755), row(id('mcp_instructions'), 'used', 'MCP server instructions', 1146),
      row(id('mcp_tools_deferred'), 'deferred', 'MCP tools (deferred)', 15897), row(id('custom_agents'), 'used', 'Custom agents', 4815), row(id('memory_files'), 'used', 'Memory files', 11803),
      row(id('skills'), 'used', 'Skills', 9977), row(id('messages'), 'used', 'Messages', 137745), row(id('autocompact_buffer'), 'buffer', 'Autocompact buffer', 33000), row(id('free_space'), 'free', 'Free space', 767000),
    ],
    totalTokens: 200000, maxTokens: 1000000, rawMaxTokens: 1000000, percentage: 20, isAutoCompactEnabled: true, autoCompactThreshold: 967000,
    memoryFiles: [{ path: `${CWD}/CLAUDE.md`, type: 'Project', tokens: 3388 }, { path: `${HOME}/.claude/rules/security.md`, type: 'User', tokens: 900 }],
    mcpTools: [{ name: 'mcp__linear__create_issue', serverName: 'linear', tokens: 99000, isLoaded: false }], agents: [{ agentType: 'planner', source: 'userSettings', tokens: 120 }],
    skills: { totalSkills: 1, includedSkills: 1, tokens: 74, skillFrontmatter: [{ name: 'frontend-design', source: 'userSettings', tokens: 74 }] },
    messageBreakdown: { toolCallTokens: 9000, toolResultTokens: 90000, attachmentTokens: 71279, assistantMessageTokens: 21000, userMessageTokens: 1700, redirectedContextTokens: 0, unattributedTokens: 0,
      toolCallsByType: [{ name: 'Read', callTokens: 2000, resultTokens: 70000 }, { name: 'Bash', callTokens: 7000, resultTokens: 20000 }], attachmentsByType: [{ name: 'prompt_snapshot', tokens: 40645 }] },
  }
}

export type CostsGiven = Partial<Host> & { breakdown?: unknown, env?: Record<string, string> }
export type CostsHost = Host & { asked: (string | undefined)[], given: CostsGiven }

/** The world of tabs-fixture.ts with a home folder and an engine that breaks the context down when asked. */
export function costsWorld(on: On, files: Record<string, string> = {}, given: CostsGiven = {}): CostsHost {
  const asked: (string | undefined)[] = []
  const kept = { ...given }
  const state: { host: Host | null } = { host: null }
  on('session.usage', ($, e) => {
    const detail = (e as { breakdown?: string } | undefined)?.breakdown
    if (detail) asked.push(detail)
    if (detail && kept.breakdown instanceof Error) throw kept.breakdown
    const { cost, limits } = state.host!
    return { value: { startedAt: NOW, context: { tokens: 1000, window: 1000000, ...(detail && kept.breakdown ? { breakdown: kept.breakdown } : {}) }, rateLimits: limits, ...(cost ? { cost } : {}) } as never }
  })
  on('env.get', ($, e) => ({ value: e.name === 'USERPROFILE' ? HOME : kept.env?.[e.name] }))
  const { breakdown: _breakdown, env: _env, ...more } = given
  // The engine takes one hook an event: the usage of tabs-fixture.ts stays out, the one above answers
  const rest = ((event: string, ...given: unknown[]) => (event === 'session.usage' ? undefined : (on as (...a: unknown[]) => unknown)(event, ...given))) as unknown as On
  const host = world(rest, { ...PLAN, ...files }, more)
  state.host = host
  return Object.assign(host, { asked, given: kept })
}

/** Every word a person can read or hear on the tab: texts, the words of the drawings, their alt and the buttons' labels. */
export function heard(node: Any): string {
  const all = [wordsOf(node as RenderNode)]
  for (const n of walk(node)) {
    if (n.type === 'Svg') all.push(String(P(n).alt ?? ''))
    if (n.type === 'Button') all.push(String(P(n).label ?? kids(n).filter((k) => typeof k === 'string').join('')))
  }
  return all.join('\n')
}
export const buttonsOf = (node: Any) => [...walk(node)].filter((n) => n.type === 'Button').map((n) => String((n as { key?: string }).key ?? P(n).key ?? ''))

/** What stands in $.state before the new code reads it (as in clicks.test.ts); call it before the world. */
export function leftBehind(on: On, old: Record<string, unknown>): Record<string, unknown> {
  const held = { ...old }
  let version = 1
  on('state.get', ($, e, next) => {
    const x = e as unknown as { plugin?: string, key?: string }
    return x.plugin === 'relai-panel' && x.key !== undefined && x.key in held ? { value: { value: held[x.key], version } } as never : next(e)
  })
  on('state.set', ($, e, next) => {
    const x = e as unknown as { plugin?: string, key?: string, value?: unknown }
    if (x.plugin !== 'relai-panel' || x.key === undefined || !(x.key in held)) return next(e)
    held[x.key] = x.value
    version += 1
    return { value: { isSet: true, version } } as never
  })
  return held
}

const CELL = 7.5
const LINE = 20
/** How far down the pane the element under `key` ends, CSS px (the model of now-tab.test.ts); null: not there. */
export function endOf(tree: Any, key: string, px: number): number | null {
  let found: number | null = null
  const place = (n: RenderNode, top: number, w: number): number => {
    const tall = tallOf(n, top, w)
    if (typeof n !== 'string' && String((n as { key?: string }).key ?? P(n).key ?? '') === key) found = top + tall
    return tall
  }
  const tallOf = (n: RenderNode, top: number, w: number): number => {
    if (typeof n === 'string') return 0
    const p = P(n)
    const image = kids(n).find((k) => P(k).height !== undefined)
    if (n.type === 'Svg') return Number(p.height ?? 0)
    if (n.type === 'Button') return image ? Number(P(image).height) : 28
    if (n.type === 'Text') return Math.ceil((wordsOf(n).length * 6.8) / Math.max(1, w)) * LINE
    const border = p.borderStyle ? 2 : 0
    const [padX, padY] = [Number(p.paddingX ?? p.padding ?? 0), Number(p.paddingY ?? p.padding ?? 0)]
    const inner = w - 2 * (padX * CELL + border)
    const start = top + padY * LINE + border
    const flow = kids(n).filter((k) => P(k).position !== 'absolute')
    const isRow = p.flexDirection === 'row' && !(p.flexWrap === 'wrap' && flow.every((k) => typeof k !== 'string' && k.type === 'Box'))
    const gap = Number(p.rowGap ?? p.gap ?? 0) * LINE
    let at = start
    flow.forEach((k, i) => { if (!isRow) at += (i ? gap : 0) + place(k, at + (i ? gap : 0), inner) })
    const body = isRow ? Math.max(0, ...flow.map((k) => place(k, start, inner))) : at - start
    for (const over of kids(n).filter((k) => P(k).position === 'absolute')) place(over, start + Number(P(over).top ?? 0) * LINE, inner)
    return body + 2 * (padY * LINE + border)
  }
  place(tree as RenderNode, 0, px)
  return found
}

// ---------- the tab, part by part: one part stands open at a time, one split of "Wydane" too ----------
const PARTS = ['spent', 'saved', 'limits', 'context', 'pricing'] as const
const SPLITS = ['stages', 'models', 'agents', 'parts', 'turns'] as const
/** What stands only in an open part. A Text has no key for ui.find, so it is looked for in the whole tree. */
const MARK: Record<string, string> = { saved: 'sv-f-chat', limits: 'limit-change-five', context: 'cost-context', pricing: 'cost-pricing' }
export type Tab = { drawn: () => Promise<unknown>, press: (q: { key: string }) => Promise<unknown> }
export const keysOf = (tree: Any) => new Set([...walk(tree)].map((n) => String((n as { key?: string }).key ?? P(n).key ?? '')))
export async function openParts(ui: Tab): Promise<string[]> {
  const keys = keysOf((await ui.drawn()) as Any)
  return PARTS.filter((id) => (id === 'spent' ? keys.has('cost-tiles') || keys.has('cost-project') : keys.has(MARK[id]!)))
}
export async function openPart(ui: Tab, id: string) {
  if (!(await openParts(ui)).includes(id)) await ui.press({ key: `fold-costs:${id}` })
}
/** "Wydane" split one way, and what every one of its groups is made of. */
export async function splitBy(ui: Tab, split: string) {
  await openPart(ui, 'spent')
  await ui.press({ key: `cost-split-${split}` })
}

/** Everything the tab can say and every button it has, part by part and split by split. */
export async function readAll(ui: Tab): Promise<{ words: string, buttons: Set<string>, trees: Any[] }> {
  const trees: Any[] = []
  const drawn = async () => (await ui.drawn()) as Any
  await ui.press({ key: 'tab-costs' })
  await openPart(ui, 'spent')
  if (!buttonsOf(await drawn()).includes('cost-split-stages')) trees.push(await drawn())
  else for (const split of SPLITS) {
    await splitBy(ui, split)
    if (split === 'models' || split === 'agents') for (const k of buttonsOf(await drawn()).filter((x) => x.startsWith(`cost-${split}-`))) await ui.press({ key: k })
    trees.push(await drawn())
  }
  for (const id of PARTS.slice(1)) {
    if (!buttonsOf(await drawn()).includes(`fold-costs:${id}`)) continue
    await openPart(ui, id)
    trees.push(await drawn())
  }
  return { words: trees.map(heard).join('\n').replaceAll(String.fromCharCode(0xa0), ' '), buttons: new Set(trees.flatMap(buttonsOf)), trees }
}
