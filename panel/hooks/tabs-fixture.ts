import { expect, mock, type TestBody } from 'claude-code/testing'
import type { On, RenderElement, RenderNode } from 'claude-code'
import { FORMS, MOD_FORMS } from './core/commands.mjs'
import { holdsDrawing } from './bar-draw'
import { drawnCells, isBarOfWords, wordsOf } from './drawn-fixture'
import { focusPath } from './focus'
import { DRAW_CHARS, DRAW_LIMIT, treeWeight } from './pane-parts'

// Test-only: a project, its session and the pane for the tests of "Teraz" and "Komendy" (USPRAWNIENIA_PANELU E5). The host
// is an object the test may change while the pane stands: the files, git, the session's commands, the cost, the limits.

export type Engine = Parameters<TestBody>[0]
export type Ui = Awaited<ReturnType<Engine['ui']['mount']>>

export const CWD = 'C:/proj'
export const NOW = new Date(2026, 11, 24, 12, 0).getTime()
export const MIN = 60_000
export const stagesOf = (n: number, name = (i: number) => `Etap numer ${i}`, status = (k: number) => (k === 0 ? 'ZREALIZOWANY 2026-12-20' : k === 1 ? 'W TOKU' : 'OCZEKUJE')) =>
  Array.from({ length: n }, (_, k) => `| E${k + 1} | ${name(k + 1)} | ${status(k)} | ${k === 1 ? '[PROMPT_ETAP_2.md](PROMPT_ETAP_2.md)' : '—'} | |`)
export const statusOf = (plan: string, stages: string[], metric = '**ZAAKCEPTOWANY 2026-12-20** · model wykonawczy: Opus, w Claude Code') => [
  `# STATUS — plan ${plan}`, '', `[PLAN.html](PLAN.html) · ${metric}`, '',
  '| Etap | Nazwa | Status | Prompt | Uwagi |', '|---|---|---|---|---|', ...stages,
].join('\n')
export const PROMPT = ['# PROMPT_ETAP_2', '', '## Weryfikacja', '', '- [x] Rdzeń planu', '- [ ] Sonda mostka', '- [ ] Testy'].join('\n')
export const STATUS_X = `${CWD}/docs/plany/PANEL_X/STATUS.md`
export const PLAN: Record<string, string> = {
  [`${CWD}/docs/USTAWIENIA.md`]: '# USTAWIENIA\n\nWersja RelAI: 3.13.1\n',
  [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: [PANEL_X](docs/plany/PANEL_X/STATUS.md) — w toku.\n',
  [STATUS_X]: statusOf('PANEL_X', stagesOf(3)),
  [`${CWD}/docs/plany/PANEL_X/PROMPT_ETAP_2.md`]: PROMPT,
}
export const PLANLESS = { ...PLAN, [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: brak\n' }
export const RELAI = FORMS.map((f) => 'relai:' + f.command)
export const ALL = [...RELAI, ...MOD_FORMS.map((f) => f.command)]
export const focusFile = (focus: Record<string, unknown>) => ({ [`${CWD}/${focusPath('session-1')}`]: JSON.stringify({ source: 'manual', at: NOW, ...focus }) })

/** The version a test may claim: the asked one, or 2.1.295 where the engine under the test is that old and would refuse the newer props. */
export const versionFor = ($: unknown, asked: string): string =>
  holdsDrawing(($ as { ui: { resolve: (e: unknown) => never } }).ui.resolve({ surface: 'desktop', component: 'Pane' })) ? asked : '2.1.295'

export type Host = {
  disk: Record<string, string>, cwd: string, commands: string[], cost: unknown, limits: unknown[], version: string | null, clean: string
  numstat: (argv: readonly string[]) => string, untracked: string, branch: string
  describe: (name: string) => string, prompts: string[], ran: string[], clock: { advance: (ms: number) => Promise<unknown> }
}

export function world(on: On, files: Record<string, string> = PLAN, given: Partial<Host> = {}): Host {
  const clock = mock.clock(on, { now: NOW })
  mock.store(on, {})
  const host: Host = { disk: { ...files }, cwd: CWD, commands: ALL, cost: { usd: 3.4 }, limits: [{ kind: 'five_hour', percentUsed: 62, resetsAt: new Date(NOW + 180 * MIN).toISOString() }, { kind: 'seven_day', percentUsed: 40 }],
    version: '2.1.355', clean: '{"grupy":[],"chronione":[]}', numstat: () => '', untracked: '', branch: 'main', describe: (name) => `opis ${name}`, prompts: [], ran: [], clock: clock as never, ...given }
  const key = (path: string) => path.replace(/\\/g, '/')
  const has = (path: string) => key(path) in host.disk
  if (host.version) on('session.version', ($) => ({ value: { version: versionFor($, host.version ?? ''), base: versionFor($, host.version ?? '') } as never }))
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: host.cwd }))
  on('session.id', () => ({ value: 'session-1' }))
  on('session.model', () => ({ value: 'claude-opus-5-6' }))
  on('session.repo', () => ({ value: { root: host.cwd, branch: host.branch } as never }))
  on('session.usage', () => ({ value: { startedAt: NOW, context: { tokens: 1000 } as never, ...(host.cost ? { cost: host.cost } : {}), rateLimits: host.limits } as never }))
  on('fs.exists', ($, e) => ({ value: has(e.path) || Object.keys(host.disk).some((p) => p.startsWith(key(e.path) + '/')) }))
  on('fs.read', ($, e) => (has(e.path) ? { value: host.disk[key(e.path)] ?? '' } : { deny: 'ENOENT ' + e.path }))
  on('fs.write', ($, e) => { host.disk[key(e.path)] = e.text; return { value: undefined } })
  on('fs.stat', ($, e) => (has(e.path) ? { value: { kind: 'file' as const, size: (host.disk[key(e.path)] ?? '').length, mtimeMs: 1, isLink: false } } : { deny: 'ENOENT ' + e.path }))
  on('fs.list', ($, e) => {
    const dir = key(e.path ?? '') + '/'
    const names = new Map<string, 'file' | 'dir'>()
    for (const p of Object.keys(host.disk).filter((x) => x.startsWith(dir))) {
      const rest = p.slice(dir.length)
      const cut = rest.indexOf('/')
      names.set(cut < 0 ? rest : rest.slice(0, cut), cut < 0 ? 'file' : 'dir')
    }
    return { value: [...names].map(([name, kind]) => ({ name, kind, size: 1, mtimeMs: NOW, isLink: false })) }
  })
  on('process.run', ($, e) => {
    const out = e.argv[0] === 'node' ? host.clean : e.argv.includes('--numstat') ? host.numstat(e.argv) : e.argv.includes('--others') ? host.untracked
      : e.argv.includes('--show-current') || e.argv.includes('--abbrev-ref') ? host.branch : ''
    return { value: { exitCode: 0, stdout: out, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } as never }
  })
  on('command.list', () => ({ value: host.commands.map((name) => ({ name, description: host.describe(name), source: 'plugin' as const })) }))
  on('command.run', ($, e) => { host.ran.push(`${e.command} ${e.args ?? ''}`.trim()); return { text: 'ok' } })
  on('prompt.submit', ($, e) => { host.prompts.push(e.text); return { text: e.text } })
  on('ui.copy', () => ({ value: { isCopied: true } as never }))
  on('ui.render', { component: 'AbovePrompt' }, ($, e) => { const { Box } = $.ui.resolve(e); return Box({ key: 'engine', children: [] }) })
  on('ui.open', () => ({ value: { isPlaced: true as const } }))
  on('agent.spawn', ($, e) => ({ model: 'claude-opus-5-6', agentId: `agent-${String((e as { prompt?: string }).prompt)}` }))
  on('turn.complete', () => ({ text: '' }) as never)
  on('session.end', () => ({ sessionId: 'session-1' }) as never)
  on('turn.step', async function* ($, e) {
    return { turnId: e.turnId, index: e.index, answer: 'x', toolUses: [], stopReason: 'end_turn', usage: { input_tokens: 1, output_tokens: 1, model: 'claude-opus-5-6' } } as never
  })
  return host
}

export const start = ($: Engine) => $.session.start({ cwd: CWD, surface: 'desktop', isInteractive: true })
export const mount = ($: Engine, columns = 100, surface: 'desktop' | 'terminal' | 'vscode' = 'desktop') =>
  $.ui.mount({ plugin: 'relai-panel', surface, component: 'Pane' as const, requestId: 'relai-panel',
    props: { title: 'RelAI', isFocused: true, bodyColumns: columns, placement: 'dock' as const, scroll: { offset: 0, bodyRows: 60 }, view: {} } })
export async function open($: Engine, columns = 100, surface: 'desktop' | 'terminal' | 'vscode' = 'desktop') {
  await start($)
  await $.command.run({ command: 'relai-panel' } as never)
  return mount($, columns, surface)
}
export const step = async ($: Engine, turnId: string, agentId?: string) => {
  const s = $.turn.step({ turnId, index: 0, model: 'claude-opus-5-6', messageCount: 1, ...(agentId ? { agentId } : {}) } as never)
  for await (const _chunk of s) { /* the engine's */ }
  await s.result
}

export type Any = RenderNode | undefined
export const P = (n: Any) => ((n && typeof n !== 'string' ? n.props : {}) ?? {}) as Record<string, unknown>
export const kids = (n: Any): RenderNode[] => (n && typeof n !== 'string' ? (n as { children?: RenderNode[] }).children ?? [] : [])
export function* walk(n: Any): Generator<RenderElement> {
  if (!n || typeof n === 'string') return
  yield n
  for (const k of kids(n)) yield* walk(k)
}
/** Does this engine hold a drawing in a Button? Asked of the bar above the prompt, whose own code decides it. */
export async function isDrawingEngine($: Engine): Promise<boolean> {
  await start($)
  const band = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 160, scroll: { offset: 0, bodyRows: 9 }, view: {} } } as never)
  const isInWords = await isBarOfWords(band as never)
  await band.unmount()
  return !isInWords
}

// ---------- how tall it stands ----------
export const CELL = 7.5
const LINE = 20
const keyOf = (n: RenderNode) => String((n as { key?: string }).key ?? P(n).key ?? '')
/** How far down the pane the element under `key` ends, CSS px, its texts broken at the pane's width; null: not there. */
export function endOf(tree: Any, key: string, px: number): number | null {
  let found: number | null = null
  const room = (p: Record<string, unknown>, side: 'X' | 'Y') => Number(p[`padding${side}`] ?? p.padding ?? 0)
  const place = (n: RenderNode, top: number, w: number): number => {
    const tall = heightOf(n, top, w)
    if (typeof n !== 'string' && keyOf(n) === key) found = top + tall
    return tall
  }
  const heightOf = (n: RenderNode, top: number, w: number): number => {
    if (typeof n === 'string') return 0
    const p = P(n)
    if (n.type === 'Svg') return Number(p.height ?? 0)
    if (n.type === 'Button') return drawnCells(n) === null ? 28 : Number(P(kids(n).find((k) => P(k).height !== undefined)).height)
    if (n.type === 'Input' || n.type === 'Select') return 28
    if (n.type === 'Text') return Math.ceil((wordsOf(n).length * 6.8) / Math.max(1, w)) * LINE
    const border = p.borderStyle ? 2 : 0
    const inner = w - 2 * (room(p, 'X') * CELL + border)
    const start = top + room(p, 'Y') * LINE + border
    const flow = kids(n).filter((k) => P(k).position !== 'absolute')
    const isRow = p.flexDirection === 'row' && !(p.flexWrap === 'wrap' && flow.every((k) => typeof k !== 'string' && k.type === 'Box'))
    const gap = Number(p.rowGap ?? p.gap ?? 0) * LINE
    let at = start
    flow.forEach((k, i) => { if (!isRow) at += (i ? gap : 0) + place(k, at + (i ? gap : 0), inner) })
    const body = isRow ? Math.max(0, ...flow.map((k) => place(k, start, inner))) : at - start
    for (const over of kids(n).filter((k) => P(k).position === 'absolute')) place(over, start + Number(P(over).top ?? 0) * LINE, inner)
    return body + 2 * (room(p, 'Y') * LINE + border)
  }
  if (tree) place(tree, 0, px)
  return found
}

export const drawings = (tree: Any) => [...walk(tree)].filter((n) => n.type === 'Svg')
/** What the scene says: its drawing's alt, or its sentence where nothing is drawn. */
export const sceneSays = async (ui: Ui) => String(P(drawings(await ui.find({ key: 'scene' }))[0]).alt ?? wordsOf(await ui.drawn()))
export const has = async (ui: Ui, key: string) => (await ui.find({ key })) !== undefined
export const within = (tree: Any) => {
  expect(JSON.stringify(tree).length).toBeLessThanOrEqual(DRAW_CHARS)
  expect(treeWeight(tree)).toBeLessThanOrEqual(DRAW_LIMIT)
}
