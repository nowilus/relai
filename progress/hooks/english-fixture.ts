import { mock, type TestBody } from 'claude-code/testing'
import type { On, RenderNode, TurnStepResult } from 'claude-code'
import { drawnWords, trailWords } from './drawn-fixture'

// Test-only: the agents' pane and bar in a project of either language (USPRAWNIENIA_PANELU E7). One screen is one state
// of the mod; `heard` is every word a person can meet on it: read, heard from a screen reader, shown under the pointer,
// or said by a command. The data (tasks, files, commands) is English in both projects, so it is never a Polish word.

export type Engine = Parameters<TestBody>[0]
export type Lang = 'pl' | 'en'
export type Surface = 'desktop' | 'terminal' | 'vscode'
export const SURFACES: readonly Surface[] = ['desktop', 'terminal', 'vscode']

const CWD = 'C:/proj'
const NOW = Date.parse('2026-10-09T12:00:00Z')
const SESSION = 'session-1'
const MEASURE = `${CWD}/.claude/relai/pomiary/2026-10-09-${SESSION}.jsonl`
const PRICES = `${CWD}/.claude/relai/panel/cennik.json`

const SETTINGS: Record<Lang, Record<string, string>> = {
  pl: { [`${CWD}/docs/USTAWIENIA.md`]: '# USTAWIENIA\n\nWersja RelAI: 3.13.1\n' },
  en: { [`${CWD}/docs/SETTINGS.md`]: '# SETTINGS\n\nRelAI version: 3.13.1\n' },
}

const rec = (agent: string, index: number, model = 'claude-opus-5-5') => JSON.stringify({
  v: 1, tool: 'claude-code', session: SESSION, turn: 'ta', index, agent, kind: 'step', model, at: NOW,
  input: 100, cacheRead: 10_000, cacheWrite: 2_000, output: 50, missing: null,
})

export type World = { disk: Record<string, string>, said: string[], broken: boolean, version: string | null }

/** The engine under the mod. */
export function world(on: On): World {
  const w: World = { disk: {}, said: [], broken: false, version: '2.1.355' }
  const key = (path: string) => path.replace(/\\/g, '/')
  mock.clock(on, { now: NOW })
  mock.store(on, {})
  const own = (e: unknown) => e as { plugin?: string, key?: string }
  on('state.get', ($, e, next) => (w.broken && own(e).plugin === 'relai-progress' && own(e).key === 'foldedGroups' ? { deny: 'state unavailable' } as never : next(e)))
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: CWD }))
  on('session.id', () => ({ value: SESSION }))
  on('session.version', () => ({ value: { version: w.version ?? '2.1.200' } }) as never)
  const has = (path: string) => key(path) in w.disk || Object.keys(w.disk).some((p) => p.startsWith(key(path) + '/'))
  on('fs.exists', ($, e) => ({ value: has(e.path) }))
  on('fs.read', ($, e) => (key(e.path) in w.disk ? { value: w.disk[key(e.path)] ?? '' } : { deny: 'ENOENT ' + e.path }))
  const stampOf = (text: string) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
  on('fs.stat', ($, e) => {
    const k = key(e.path)
    if (k in w.disk) return { value: { kind: 'file' as const, size: (w.disk[k] ?? '').length, mtimeMs: stampOf(w.disk[k] ?? ''), isLink: false } }
    return { deny: 'ENOENT ' + e.path }
  })
  on('fs.list', ($, e) => {
    const dir = key(e.path ?? '') + '/'
    const below = Object.keys(w.disk).filter((p) => p.startsWith(dir)).map((p) => p.slice(dir.length))
    return { value: below.map((name) => ({ name, kind: 'file' as const, size: (w.disk[dir + name] ?? '').length, mtimeMs: stampOf(w.disk[dir + name] ?? ''), isLink: false })) }
  })
  on('command.register', ($, e) => { w.said.push(String((e as { description?: string }).description ?? '')); return { value: undefined } as never })
  on('ui.open', () => ({ value: { isPlaced: true as const } }))
  on('ui.panes', () => ({ value: [] }))
  on('ui.close', () => ({ value: undefined }) as never)
  on('agent.spawn', ($, e) => ({ model: 'claude-opus-5-5', agentId: String((e as { prompt?: string }).prompt ?? 'a') }))
  on('turn.step', async function* ($, e) {
    const result: TurnStepResult = {
      turnId: e.turnId, index: e.index, answer: '', toolUses: [], stopReason: 'end_turn',
      usage: { input_tokens: 100, output_tokens: 50, cache_read_input_tokens: 150_000, cache_creation_input_tokens: 1_000, model: 'claude-opus-5-5' },
    }
    return result
  })
  on('turn.complete', ($, e) => ({ text: e.answer }))
  on('tool.call', () => ({ result: 'ok' }) as never)
  on('ui.render', { component: 'AbovePrompt' }, ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    return Box({ key: 'engine', children: [Text({ children: ['engine'] })] })
  })
  return w
}

const tick = () => new Promise((r) => setTimeout(r, 0))

export async function spawn($: Engine, id: string, type: string, description: string) {
  await $.agent.spawn({ subagentType: type, description, prompt: id } as never)
}
export async function call($: Engine, agentId: string, tool: string, args: Record<string, unknown>) {
  await $.tool.call({ tool, agentId, ...args } as never)
  await tick()
}
export async function step($: Engine, agentId: string) {
  const s = $.turn.step({ turnId: 'ta', index: 0, model: 'claude-opus-5-5', messageCount: 1, agentId })
  for await (const _chunk of s) { /* the chunks are the engine's */ }
  await s.result
}
export async function end($: Engine, agentId: string, reason: 'answer' | 'aborted' | 'error') {
  await $.turn.complete({ answer: 'report', durationMs: 65_000, isAborted: reason === 'aborted', turnId: 'ta', agentId, reason } as never)
  await tick()
}

/** Every kind of step a card can hold, in one call each. */
export const CALLS: readonly [string, Record<string, unknown>][] = [
  ['Read', { file_path: `${CWD}/docs/STATE.md` }], ['Read', {}], ['NotebookRead', { notebook_path: `${CWD}/a.ipynb` }],
  ['Write', { file_path: `${CWD}/out.txt` }], ['Edit', { file_path: `${CWD}/src/cart.ts` }], ['NotebookEdit', { notebook_path: `${CWD}/a.ipynb` }],
  ['Grep', { pattern: 'total', path: `${CWD}/src` }], ['Glob', {}], ['Bash', { description: 'Run the tests' }], ['PowerShell', {}],
  ['WebSearch', { query: 'release notes' }], ['WebSearch', {}], ['WebFetch', { url: 'https://example.com/a' }], ['WebFetch', {}],
  ['Skill', { skill: 'docs' }], ['Agent', { description: 'Check the cart' }], ['Task', {}], ['SendMessage', {}], ['TodoWrite', {}],
  ['ToolSearch', {}], ['mcp__shop__list_items', {}], ['Frobnicate', {}],
]

/** Five agents in every state, the first with every kind of step, one with a measured cost and one on an unknown model. */
export async function crew($: Engine, w: World) {
  w.disk[MEASURE] = [rec('one', 0), rec('two', 0, 'claude-unknown-9-9')].join('\n') + '\n'
  await spawn($, 'one', 'Explore', 'Probe the cart')
  await spawn($, 'two', 'code-reviewer', 'Review the diff')
  await spawn($, 'three', 'security-reviewer', 'Audit the login')
  await spawn($, 'four', 'tdd-guide', 'Write the tests')
  await spawn($, 'five', 'general-purpose', 'Do the rest')
  for (const [tool, args] of CALLS) await call($, 'one', tool, args)
  await call($, 'two', 'Read', { file_path: `${CWD}/a.ts` })
  await step($, 'one')
  await end($, 'three', 'answer')
  await end($, 'four', 'aborted')
  await end($, 'five', 'error')
}

/** Enough agents for "+N" in the bar, "… N older" in the pane and dropped steps. */
export async function many($: Engine) {
  const types = ['Explore', 'code-reviewer', 'architect', 'writer', 'manager', 'developer', 'claude', 'tdd-guide', 'security-reviewer']
  for (let i = 0; i < 40; i += 1) await spawn($, `m${i}`, types[i % types.length]!, `Task number ${i}`)
  for (let i = 0; i < 45; i += 1) await call($, 'm39', 'Read', { file_path: `${CWD}/f${i}.ts` })
  for (let i = 0; i < 14; i += 1) await end($, `m${i}`, 'answer')
  for (let i = 14; i < 20; i += 1) await end($, `m${i}`, 'aborted')
}

export type Heard = { where: string, text: string }
const tooltips = (svg: string) => [...svg.matchAll(/<title>([^<]*)<\/title>/g)].map((m) => m[1] ?? '')
/** Every word the person can meet in a tree: read, heard from a reader of the screen, or shown under the pointer. */
export function heardIn(tree: unknown): Heard[] {
  const out: Heard[] = []
  const add = (where: string, ...texts: unknown[]) => { for (const t of texts) if (typeof t === 'string' && t.trim()) out.push({ where, text: t }) }
  const walk = (node: unknown): void => {
    if (typeof node === 'string') { add('text', node); return }
    if (!node || typeof node !== 'object') return
    const n = node as { type?: string, key?: unknown, props?: Record<string, unknown>, children?: unknown[] }
    const p = n.props ?? {}
    const at = `${n.type} ${String(n.key ?? p.key ?? '')}`.trim()
    add(at, p.label, p.placeholder, p.alt, p.title, p.description)
    if (n.type === 'Svg') {
      const svg = String(p.source ?? '')
      add(`${at} (letters)`, ...drawnWords(svg).map((d) => d.words), ...trailWords(svg))
      add(`${at} (tooltip)`, ...tooltips(svg))
    }
    for (const k of n.children ?? []) walk(k)
  }
  walk(tree)
  return out
}

// "14.10 14:00" of a Polish screen as "2026-10-14 14:00" of an English one, and one decimal mark for both
const POLISH_DAY = /(\d{1,2})\.(\d{2}) (?=\d{2}:\d{2})/g
const FIGURE = /\d+(?:\.\d+)*/g
/** Every figure of a screen in the order it is met; the words of the two languages differ, the figures must not. */
export const figuresOf = (heard: readonly Heard[]): string[] =>
  heard.filter((h) => h.where !== 'command description').map((h) => h.text).join(' ').replace(POLISH_DAY, '2026-$2-$1 ').replace(/(\d),(\d)/g, '$1.$2').match(FIGURE) ?? []

export type Screen = { name: string, build?: ($: Engine, w: World) => Promise<unknown>, at: 'pane' | 'bar' | 'command', press?: string[], columns?: number, isOld?: boolean, hasSpace?: boolean }

export const SCREENS: readonly Screen[] = [
  { name: 'pane, no agents', at: 'pane' },
  { name: 'pane, agents in every state', build: crew, at: 'pane' },
  { name: 'pane, agents in every state, narrow', build: crew, at: 'pane', columns: 31 },
  { name: 'pane, agents in two columns', build: crew, at: 'pane', columns: 130 },
  { name: 'pane, steps open', build: crew, at: 'pane', press: ['steps-one', 'steps-three'] },
  { name: 'pane, box frame', build: crew, at: 'pane', press: ['frame-switch', 'steps-one'] },
  { name: 'pane, groups folded', build: crew, at: 'pane', press: ['fold-running', 'fold-done', 'fold-broken'] },
  { name: 'pane, older app', build: crew, at: 'pane', isOld: true, press: ['steps-one'] },
  { name: 'pane, no measurement file', build: async ($) => { await spawn($, 'one', 'Explore', 'Probe the cart') }, at: 'pane' },
  { name: 'pane, many agents', build: many, at: 'pane', press: ['steps-m39'] },
  { name: 'pane, many agents, older app', build: many, at: 'pane', isOld: true, press: ['steps-m39'] },
  { name: 'pane, a price list of the wrong shape', build: async ($, w) => { w.disk[PRICES] = '{"v":1,"versions":[{}]}'; await crew($, w) }, at: 'pane' },
  { name: 'pane, a drawing that failed', build: async ($, w) => { await spawn($, 'one', 'Explore', 'Probe the cart'); w.broken = true }, at: 'pane' },
  { name: 'bar, closed', build: crew, at: 'bar' },
  { name: 'bar, closed, narrow', build: crew, at: 'bar', columns: 40 },
  { name: 'bar, one at work', build: async ($) => { await spawn($, 'one', 'Explore', 'Probe the cart') }, at: 'bar' },
  { name: 'bar, open', build: crew, at: 'bar', press: ['agents-toggle'] },
  { name: 'bar, open, a finished one chosen', build: crew, at: 'bar', press: ['agents-toggle', 'tile-three'] },
  { name: 'bar, open, narrow', build: crew, at: 'bar', press: ['agents-toggle'], columns: 60 },
  { name: 'bar, open, many', build: many, at: 'bar', press: ['agents-toggle'] },
  { name: 'bar, closed, many', build: many, at: 'bar' },
  { name: 'command', build: async ($, w) => {
    for (let i = 0; i < 2; i += 1) w.said.push(String((await $.command.run({ command: 'relai-agents', args: '' } as never) as { text?: string }).text ?? ''))
  }, at: 'command' },
]

export type Seen = { heard: Heard[], tree: string }

/** One screen on one surface in a project of one language. */
export async function see($: Engine, w: World, s: Screen, surface: Surface, lang: Lang): Promise<Seen> {
  w.said = []
  w.broken = false
  w.version = s.isOld ? '2.1.200' : '2.1.355'
  w.disk = { ...SETTINGS[lang] }
  await $.session.start({ cwd: CWD, surface: 'terminal', isInteractive: true })
  await s.build?.($, w)
  let tree: unknown = null
  if (s.at !== 'command') {
    const columns = s.columns ?? (s.at === 'bar' ? 140 : 100)
    const ui = await $.ui.mount(s.at === 'pane'
      ? { plugin: 'relai-progress', surface, component: 'Pane', requestId: 'relai-agents', props: { title: 'RelAI Agents', isFocused: true, bodyColumns: columns, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} } } as never
      : { plugin: 'relai-progress', surface, component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: columns, scroll: { offset: 0, bodyRows: 9 }, view: {} } } as never)
    for (const key of s.press ?? []) if (await ui.find({ key })) await ui.press({ key })
    tree = await ui.drawn()
    // What a press opened or folded is pressed back, so the next opening starts as this one did
    for (const key of [...(s.press ?? [])].reverse()) if (await ui.find({ key })) await ui.press({ key })
    await ui.unmount()
  }
  const heard = [...heardIn(tree), ...w.said.filter(Boolean).map((text) => ({ where: 'said', text }))]
  return { heard, tree: JSON.stringify([tree, w.said]).replace(/"(handle|id)":\d+/g, '"$1":0') }
}

export type { RenderNode }
