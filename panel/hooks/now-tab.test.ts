import { describe, expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On, RenderElement, RenderNode } from 'claude-code'
import { FORMS, MODS, MOD_FORMS } from './core/commands.mjs'
import { heightFor } from './core/scene.mjs'
import { pressCommand, showCommand } from './commands-fixture'
import { drawnCells, tileSays, wordsOf } from './drawn-fixture'
import { DRAW_CHARS, DRAW_LIMIT, treeWeight } from './pane-parts'
import { versionFor } from './tabs-fixture'

// The first tab and the commands as the person meets them (USPRAWNIENIA_PANELU E5): "Teraz" opens the pane and leads to
// every other tab, a project without a plan has a way to one, every command can be reached, and neither the narrow pane
// nor the heaviest project pushes the question out of sight or the tab out of what the desktop draws.

type Engine = Parameters<TestBody>[0]
type Ui = Awaited<ReturnType<Engine['ui']['mount']>>

const CWD = 'C:/proj'
const NOW = new Date(2026, 11, 24, 12, 0).getTime()
const stagesOf = (n: number, name = (i: number) => `Etap numer ${i}`) => Array.from({ length: n }, (_, k) => `| E${k + 1} | ${name(k + 1)} | ${k === 0 ? 'ZREALIZOWANY 2026-12-20' : k === 1 ? 'W TOKU' : 'OCZEKUJE'} | ${k === 1 ? '[PROMPT_ETAP_2.md](PROMPT_ETAP_2.md)' : '—'} | |`)
const statusOf = (plan: string, stages: string[]) => [
  `# STATUS — plan ${plan}`, '', '[PLAN.html](PLAN.html) · **ZAAKCEPTOWANY 2026-12-20** · model wykonawczy: Opus, w Claude Code', '',
  '| Etap | Nazwa | Status | Prompt | Uwagi |', '|---|---|---|---|---|', ...stages,
].join('\n')
const PROMPT = ['# PROMPT_ETAP_2', '', '## Weryfikacja', '', '- [x] Rdzeń planu', '- [ ] Sonda mostka', '- [ ] Testy'].join('\n')
const PLAN: Record<string, string> = {
  [`${CWD}/docs/USTAWIENIA.md`]: '# USTAWIENIA\n\nWersja RelAI: 3.13.1\n',
  [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: [PANEL_X](docs/plany/PANEL_X/STATUS.md) — w toku.\n',
  [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: statusOf('PANEL_X', stagesOf(3)),
  [`${CWD}/docs/plany/PANEL_X/PROMPT_ETAP_2.md`]: PROMPT,
}
const PLANLESS = { ...PLAN, [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: brak\n' }
const ALL = [...FORMS.map((f) => 'relai:' + f.command), ...MOD_FORMS.map((f) => f.command)]

type World = { commands?: string[], model?: string, old?: Record<string, unknown>, git?: { numstat: string, untracked: string } | 'fails' | 'no commit', limits?: unknown[] }

function world(on: On, files: Record<string, string> = PLAN, w: World = {}) {
  const disk = { ...files }
  const calls = { prompts: [] as string[], commands: [] as string[], copies: [] as string[], processes: [] as string[][] }
  const key = (path: string) => path.replace(/\\/g, '/')
  if (w.old) {
    const held = { ...w.old }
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
  }
  mock.clock(on, { now: NOW })
  mock.store(on, {})
  on('session.version', ($) => ({ value: { version: versionFor($, '2.1.355'), base: versionFor($, '2.1.355') } as never })) // with the light under the pointer, as the app draws
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: CWD }))
  on('session.id', () => ({ value: 'session-1' }))
  on('session.model', () => ({ value: 'claude-opus-5-6' }))
  on('session.usage', () => ({ value: { startedAt: NOW, context: { tokens: 1000 } as never, cost: { usd: 3.4 },
    rateLimits: (w.limits ?? [{ kind: 'five_hour', percentUsed: 62, resetsAt: new Date(NOW + 3 * 3_600_000).toISOString() }, { kind: 'seven_day', percentUsed: 40 }]) as never } }))
  on('fs.exists', ($, e) => ({ value: key(e.path) in disk || Object.keys(disk).some((p) => p.startsWith(key(e.path) + '/')) }))
  on('fs.read', ($, e) => (key(e.path) in disk ? { value: disk[key(e.path)] ?? '' } : { deny: 'ENOENT ' + e.path }))
  on('fs.write', ($, e) => { disk[key(e.path)] = e.text; return { value: undefined } })
  on('fs.stat', ($, e) => (key(e.path) in disk ? { value: { kind: 'file' as const, size: (disk[key(e.path)] ?? '').length, mtimeMs: 1, isLink: false } } : { deny: 'ENOENT ' + e.path }))
  on('fs.list', ($, e) => {
    const dir = key(e.path ?? '') + '/'
    const names = new Map<string, 'file' | 'dir'>()
    for (const p of Object.keys(disk).filter((x) => x.startsWith(dir))) {
      const rest = p.slice(dir.length)
      const cut = rest.indexOf('/')
      names.set(cut < 0 ? rest : rest.slice(0, cut), cut < 0 ? 'file' : 'dir')
    }
    return { value: [...names].map(([name, kind]) => ({ name, kind, size: 1, mtimeMs: NOW, isLink: false })) }
  })
  on('process.run', ($, e) => {
    calls.processes.push([...e.argv])
    if (w.git === 'fails') return { deny: 'brak programu git' }
    if (w.git === 'no commit') return { value: { exitCode: 128, stdout: '', stderr: "fatal: bad revision 'HEAD'", isStdoutTruncated: false, isStderrTruncated: false } as never }
    const out = e.argv.includes('--numstat') ? w.git?.numstat ?? '' : e.argv.includes('--others') ? w.git?.untracked ?? '' : ''
    return { value: { exitCode: 0, stdout: out, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } as never }
  })
  on('command.list', () => ({ value: (w.commands ?? ALL).map((name) => ({ name, description: `opis ${name}`, source: 'plugin' as const })) }))
  on('command.run', ($, e) => { calls.commands.push(`${e.command} ${e.args ?? ''}`.trim()); return { text: 'ok' } })
  on('prompt.submit', ($, e) => { calls.prompts.push(e.text); return { text: e.text } })
  on('ui.copy', ($, e) => { calls.copies.push(e.text); return { value: { isCopied: true } as never } })
  on('ui.open', () => ({ value: { isPlaced: true as const } }))
  on('agent.spawn', ($, e) => ({ model: 'claude-opus-5-6', agentId: `agent-${String((e as { prompt?: string }).prompt)}` }))
  return calls
}

async function open($: Engine, columns = 100, surface: 'desktop' | 'terminal' | 'vscode' = 'desktop') {
  await $.session.start({ cwd: CWD, surface: 'desktop', isInteractive: true })
  await $.command.run({ command: 'relai-panel' } as never)
  return $.ui.mount({ plugin: 'relai-panel', surface, component: 'Pane' as const, requestId: 'relai-panel',
    props: { title: 'RelAI', isFocused: true, bodyColumns: columns, placement: 'dock' as const, scroll: { offset: 0, bodyRows: 60 }, view: {} } })
}

type Any = RenderNode | undefined
const P = (n: Any) => ((n && typeof n !== 'string' ? n.props : {}) ?? {}) as Record<string, unknown>
const kids = (n: Any): RenderNode[] => (n && typeof n !== 'string' ? (n as { children?: RenderNode[] }).children ?? [] : [])
function* walk(n: Any): Generator<RenderElement> {
  if (!n || typeof n === 'string') return
  yield n
  for (const k of kids(n)) yield* walk(k)
}
const keyOf = (n: Any) => String((n as { key?: string } | undefined)?.key ?? P(n).key ?? '')
const drawings = (tree: Any) => [...walk(tree)].filter((n) => n.type === 'Svg')

describe('"Teraz", the tab the pane opens on', () => {
  test('the stage, the cost, the limit and the documents at once; each tile leads to its tab', async ($, on) => {
    world(on, PLAN, { git: { numstat: '3\t1\tdocs/STATE.md\n2\t0\tCLAUDE.md\n-\t-\tdocs/obraz.png\n', untracked: 'docs/plany/PANEL_X/NOWY.md\n' } })
    const ui = await open($)
    expect(wordsOf(await ui.find({ key: 'now-card' }))).toContain('PANEL_X · E2 z 3')
    const words = wordsOf(await ui.find({ key: 'now-tiles' }))
    expect(words).toContain('Koszt tej sesji')
    expect(words).toContain('3.40')
    expect(words).toContain('Limit 5 godzin')
    expect(words).toContain('zostało 38 %')
    expect(words).toContain('odnowi się o 15:00')
    expect(await tileSays(ui, 't-docs')).toStartWith('Zmienione dokumenty: 3') // a picture is not a document
    expect(await tileSays(ui, 't-plan')).toStartWith('Postęp planu: 1 z 3')
    for (const [tile, landmark] of [['t-cost', 'cost-tiles'], ['t-limit', 'cost-tiles'], ['t-docs', 'docs-turn'], ['t-plan', 'map-active']] as const) {
      await ui.press({ key: 'tab-now' })
      expect(`${tile}: ${await ui.find({ key: landmark }) !== undefined}`).toBe(`${tile}: false`)
      await ui.press({ key: tile })
      expect(`${tile}: ${await ui.find({ key: landmark }) !== undefined}`).toBe(`${tile}: true`)
    }
    await ui.unmount()
  })

  test('a repository before its first commit says so', async ($, on) => {
    world(on, PLAN, { git: 'no commit' })
    const ui = await open($)
    expect(await tileSays(ui, 't-docs')).toContain('nie ma tu jeszcze żadnego commita')
    await ui.unmount()
  })

  test('no limits reported: no tile of them and no word of the keeper; git that fails is said, never a zero', async ($, on) => {
    world(on, PLAN, { limits: [], git: 'fails', commands: FORMS.map((f) => 'relai:' + f.command) })
    const ui = await open($)
    expect(await ui.find({ key: 't-limit' })).toBeUndefined()
    expect(await ui.find({ key: 'now-keeper' })).toBeUndefined()
    expect(await tileSays(ui, 't-docs')).toStartWith('Zmienione dokumenty: nie widać. git nie odpowiada')
    await ui.unmount()
  })

  test('without the cache keeper: the use of the limit stays, and one press copies how to add the mod', async ($, on) => {
    const calls = world(on, PLAN, { commands: FORMS.map((f) => 'relai:' + f.command) })
    const ui = await open($)
    expect(await ui.find({ key: 't-limit' })).toBeDefined()
    await ui.press({ key: 'now-keeper-copy' })
    expect(calls.copies).toEqual([MODS.find((m) => m.id === 'relai-cache-keeper')!.install])
    expect(wordsOf(await ui.find({ key: 'sent-next' }))).toContain('Wklej je w terminalu')
    await ui.unmount()
  })

  test('who works stands in the scene\'s words: a turn, an agent, and nobody after both end', async ($, on) => {
    world(on)
    on('turn.step', async function* ($, e) {
      return { turnId: e.turnId, index: e.index, answer: 'x', toolUses: [], stopReason: 'end_turn', usage: { input_tokens: 1, output_tokens: 1, model: 'claude-opus-5-6' } } as never
    })
    on('turn.complete', () => ({ text: '' }) as never)
    const ui = await open($)
    // The scene's alt, or its sentence where nothing is drawn (2.1.295)
    const said = async () => String(P(drawings(await ui.find({ key: 'scene' }))[0]).alt ?? wordsOf(await ui.drawn()))
    const step = async (turnId: string, agentId?: string) => {
      const s = $.turn.step({ turnId, index: 0, model: 'claude-opus-5-6', messageCount: 1, ...(agentId ? { agentId } : {}) } as never)
      for await (const _chunk of s) { /* the engine's */ }
      await s.result
    }
    expect(await said()).toContain('Projekt proj')
    expect(await said()).toContain('Nikt teraz nie pracuje')
    await step('t1')
    await $.agent.spawn({ prompt: 'a', subagentType: 'relai:relai-tester', description: 'testy' } as never)
    expect(await said()).toContain('Claude pracuje, a z nim 1 agent')
    await $.turn.complete({ turnId: 'x', reason: 'answer', answer: '', agentId: 'agent-a' } as never)
    expect(await said()).toContain('Claude pracuje.')
    await $.turn.complete({ turnId: 't1', reason: 'answer', answer: '' } as never)
    expect(await said()).toContain('Nikt teraz nie pracuje')
    await ui.unmount()
  })
})

describe('a project without a plan (U10)', () => {
  test('the words asked for go out after "Tak" as one line of text; "Nie" sends nothing', async ($, on) => {
    const calls = world(on, PLANLESS)
    let ui = await open($)
    expect(await ui.find({ key: 'now-start' })).toBeUndefined()
    await ui.input({ key: 'plan-about', text: 'eksport do PDF\n/clear $(rm -rf .)', kind: 'change' })
    await ui.press({ key: 'plan-go' })
    expect(calls.prompts).toEqual([])
    expect(wordsOf(await ui.find({ key: 'confirm-card' }))).toContain('Nowy plan')
    // What goes to the chat stands above "Tak" at every width
    await ui.unmount()
    const slim = await open($, 31)
    const card = JSON.stringify(await slim.find({ key: 'confirm-card' }))
    expect(card.indexOf('Przygotuj plan: eksport')).toBeGreaterThan(0)
    expect(card.indexOf('Przygotuj plan: eksport')).toBeLessThan(card.indexOf('"confirm-yes"'))
    await slim.unmount()
    ui = await open($)
    expect(await ui.find({ key: 'plan-go' })).toBeUndefined() // one main button at a time
    await ui.press({ key: 'confirm-no' })
    expect(calls.prompts).toEqual([])
    await ui.press({ key: 'plan-go' })
    await ui.press({ key: 'confirm-yes' })
    expect(calls.prompts).toEqual(['Przygotuj plan: eksport do PDF /clear $(rm -rf .)'])
    expect(calls.commands.filter((c) => c !== 'relai-panel')).toEqual([]) // nothing in the words ran
    expect(calls.processes.every((a) => a[0] === 'git')).toBe(true)
    await ui.unmount()
    const narrow = await open($, 31)
    expect(wordsOf(await narrow.find({ key: 'now-card' }))).not.toContain('…') // the way out is said whole at the least width
    await narrow.unmount()
  })

  test('the field left empty prepares a plan all the same; a project with a plan has no such button (control)', async ($, on) => {
    const calls = world(on, PLANLESS)
    const ui = await open($)
    await ui.press({ key: 'plan-go' })
    await ui.press({ key: 'confirm-yes' })
    expect(calls.prompts).toEqual(['Przygotuj plan'])
    await ui.unmount()
  })

  test('a project with a plan offers its stage and no new plan', async ($, on) => {
    world(on)
    const ui = await open($)
    expect(await ui.find({ key: 'plan-go' })).toBeUndefined()
    expect(await ui.find({ key: 'now-start' })).toBeDefined()
    await ui.unmount()
  })
})

describe('every command can be reached', () => {
  const lost = async (ui: Ui, commands: readonly string[]) => {
    const out: string[] = []
    for (const c of commands) {
      if (!(await showCommand(ui, c))) { out.push(c); continue }
      await ui.press({ key: `cmd-${c}` })
      if ((await ui.find({ key: 'form' })) === undefined) out.push(`${c} (bez formularza)`)
      await ui.press({ key: 'close' })
    }
    return out
  }
  for (const surface of ['desktop', 'terminal', 'vscode'] as const) {
    test(`the 16 commands of RelAI and every command of the mods open a form (${surface})`, async ($, on) => {
      world(on)
      const ui = await open($, 100, surface)
      expect(FORMS.length).toBe(16)
      expect(await lost(ui, [...FORMS, ...MOD_FORMS].map((f) => f.command))).toEqual([])
      await ui.unmount()
    })
  }

  test('the same check names a command that has no tile (planted case)', async ($, on) => {
    world(on)
    const ui = await open($)
    expect(await lost(ui, ['relai-tour', 'relai-zgubiona'])).toEqual(['relai-zgubiona'])
    await ui.unmount()
  })

  test('the keeper\'s form says in Polish what is set now, and the command keeps its own words (U22)', async ($, on) => {
    const calls = world(on)
    const ui = await open($)
    await pressCommand(ui, 'relai-cache-keeper')
    const field = await ui.find({ key: 'f-setting' })
    expect(JSON.stringify(P(field).options)).toContain('próg limitu 5 godzin')
    await ui.select({ key: 'f-setting', value: 'limit-warn' })
    expect(wordsOf(await ui.find({ key: 'form-now' }))).toMatch(/Teraz ustawione: \d+ %/)
    await ui.input({ key: 'f-limit', text: '90' })
    await ui.press({ key: 'send' })
    expect(calls.commands.at(-1)).toBe('relai-cache-keeper limit-warn 90')
    await ui.unmount()
  })
})

// ---------- how tall it stands ----------
const CELL = 7.5
const LINE = 20
/** How far down the pane the element under `key` ends, CSS px, its texts broken at the pane's width; null: not there. */
function endOf(tree: RenderNode, key: string, px: number): number | null {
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
  place(tree, 0, px)
  return found
}
// 2.1.295 draws no picture in a Button, so the tab stands in words there and no scene pushes anything
const isInWords = (tree: Any) => ![...walk(tree)].some((n) => n.type === 'Button' && drawnCells(n) !== null)
const VISIBLE = 480 // half of a small laptop's window (trail-draw.test.tsx, NW1)

describe('the narrow pane, 31 columns, with its scene (NW1)', () => {
  test('the question and "Tak" stand without scrolling', async ($, on) => {
    world(on)
    const ui = await open($, 31)
    await ui.press({ key: 'now-start' })
    const tree = (await ui.drawn()) as RenderNode
    if (isInWords(tree)) return expect(drawings(await ui.find({ key: 'now' }))).toEqual([])
    expect(drawings(await ui.find({ key: 'scene' })).map((n) => P(n).height)).toEqual([heightFor(31 * CELL)]) // the scene is there
    const end = endOf(tree, 'confirm-yes', Math.floor(31 * CELL))
    expect(end).toBeGreaterThan(100)
    expect(end).toBeLessThan(VISIBLE)
    await ui.unmount()
  })

  for (const [what, about] of [['no words', ''], ['5000 letters', 'Eksport raportu do PDF. '.repeat(210)]] as const) test(`the card of a new plan with ${what}: what goes out by its beginning, then "Tak", without scrolling`, async ($, on) => {
    world(on, PLANLESS)
    const ui = await open($, 31)
    if (about) await ui.input({ key: 'plan-about', text: about, kind: 'change' })
    await ui.press({ key: 'plan-go' })
    const tree = (await ui.drawn()) as RenderNode
    const card = wordsOf(await ui.find({ key: 'confirm-card' }))
    expect(card.indexOf('Przygotuj plan')).toBeGreaterThan(0)
    expect(card.indexOf('Przygotuj plan')).toBeLessThan(card.indexOf('Wysłać do czatu?'))
    expect(card.includes(about.trim())).toBe(true) // whole on the card, under the buttons where it is long
    if (isInWords(tree)) return
    const end = endOf(tree, 'confirm-yes', Math.floor(31 * CELL))
    expect(end).toBeGreaterThan(200)
    expect(end).toBeLessThan(VISIBLE)
    await ui.unmount()
  })

  test('at rest the main button stands without scrolling; the same measure sees a tall scene push it away', async ($, on) => {
    world(on)
    const ui = await open($, 31)
    const tree = (await ui.drawn()) as RenderNode
    if (isInWords(tree)) return expect(drawings(await ui.find({ key: 'now' }))).toEqual([])
    const end = endOf(tree, 'now-start', Math.floor(31 * CELL))
    expect(end).toBeGreaterThan(heightFor(31 * CELL) + 100)
    expect(end).toBeLessThan(VISIBLE)
    const tall = JSON.parse(JSON.stringify(tree), (k, v: unknown) => (v === heightFor(31 * CELL) ? 420 : v)) as RenderNode
    expect(endOf(tall, 'now-start', Math.floor(31 * CELL))).toBeGreaterThan(VISIBLE)
    await ui.unmount()
  })
})

describe('the heaviest project stays under what the desktop draws', () => {
  const LONG = 'Ujednolicenie bardzo długiej nazwy etapu przez całą szerokość panelu i jeszcze dalej'
  const plans = Object.fromEntries(Array.from({ length: 14 }, (_, i) => [`${CWD}/docs/plany/PLAN_NUMER_${i}/STATUS.md`, statusOf(`PLAN_NUMER_${i}`, stagesOf(20, () => LONG))]))
  const HEAVY = { ...PLAN, ...plans, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: statusOf('PANEL_X', stagesOf(40, () => LONG)),
    [`${CWD}/docs/plany/PANEL_X/PROMPT_ETAP_2.md`]: ['# P', '', '## Weryfikacja', '', ...Array.from({ length: 60 }, (_, i) => `- [${i < 20 ? 'x' : ' '}] ${LONG} ${i}`)].join('\n') }
  const within = (tree: RenderNode) => {
    expect(Math.max(...drawings(tree).map((n) => String(P(n).source).length))).toBeLessThan(131_072)
    expect(JSON.stringify(tree).length).toBeLessThanOrEqual(DRAW_CHARS)
    expect(treeWeight(tree)).toBeLessThanOrEqual(DRAW_LIMIT)
  }

  for (const columns of [31, 94]) {
    test(`"Teraz" with 40 stages, 60 points, 24 agents and 14 plans to choose from (${columns} columns)`, async ($, on) => {
      world(on, HEAVY)
      const ui = await open($, columns)
      for (let i = 0; i < 24; i++) await $.agent.spawn({ prompt: String(i), subagentType: 'relai:relai-tester', description: 'x' } as never)
      expect(String(P(drawings(await ui.find({ key: 'scene' }))[0]).alt ?? wordsOf(await ui.drawn()))).toContain('24 agen')
      await ui.press({ key: 'now-focus-change' })
      // The program saw the data first (L-0406)
      const tree = (await ui.drawn()) as RenderNode
      expect([...walk(await ui.find({ key: 'now-focus-list' }))].filter((n) => n.type === 'Button').length).toBeGreaterThanOrEqual(14)
      expect(wordsOf(await ui.find({ key: 'now-card' }))).toContain('20 z 60')
      expect(await ui.find({ key: 'pane-heavy' })).toBeUndefined()
      within(tree)
      await ui.unmount()
    })

    test(`"Komendy" with every group in turn, the longest form open and a card waiting (${columns} columns)`, async ($, on) => {
      world(on, HEAVY)
      const ui = await open($, columns)
      await pressCommand(ui, 'relai-stage')
      await ui.press({ key: 'prepare' })
      for (const id of ['know', 'care', 'mods', 'work']) {
        await ui.press({ key: `fold-cmd:${id}` })
        const tiles = [...walk(await ui.find({ key: `group-${id}-cells` }))].filter((n) => n.type === 'Button').length
        expect(`${id}: ${tiles >= (id === 'mods' ? MOD_FORMS.length : 3)}`).toBe(`${id}: true`) // the program saw the group
        expect(await ui.find({ key: 'form' })).toBeDefined()
        expect(await ui.find({ key: 'confirm-card' })).toBeDefined()
        expect(await ui.find({ key: 'pane-heavy' })).toBeUndefined()
        within((await ui.drawn()) as RenderNode)
      }
      await ui.unmount()
    })
  }

  for (const columns of [31, 46, 60, 94]) test(`the scene of "Komendy" stays, whichever group or form is open: the tab never jumps by its height (${columns} columns)`, async ($, on) => {
    world(on, PLAN, { commands: ALL.filter((c) => c !== 'relai-agents') })
    {
      const ui = await open($, columns)
      await ui.press({ key: 'tab-commands' })
      if (isInWords(await ui.drawn())) return
      for (const id of ['know', 'care', 'mods', 'work']) {
        await ui.press({ key: `fold-cmd:${id}` })
        expect(`${columns} ${id}: ${drawings(await ui.find({ key: 'scene' })).length}`).toBe(`${columns} ${id}: 1`)
      }
      for (const command of ['relai-agents', 'relai-cache-keeper', 'relai-stage']) { // a mod missing, the longest form, a card to come
        await pressCommand(ui, command)
        expect(`${columns} ${command}: ${drawings(await ui.find({ key: 'scene' })).length}`).toBe(`${columns} ${command}: 1`)
      }
      await ui.unmount()
    }
  })

  test('a tile\'s words are never cut on "Komendy", at any of the widths the pane is given', async ($, on) => {
    world(on)
    for (const columns of [31, 38, 46, 60, 75, 94]) {
      const ui = await open($, columns)
      await ui.press({ key: 'tab-commands' })
      for (const id of ['know', 'care', 'mods', 'work']) {
        await ui.press({ key: `fold-cmd:${id}` })
        const cut = wordsOf(await ui.find({ key: `group-${id}-cells` })).split('…').length - 1
        expect(`${columns} ${id}: ${cut}`).toBe(`${columns} ${id}: 0`)
      }
      // The headings too, a mod's open form with its long command among them
      await pressCommand(ui, 'relai-cache-keeper-keepwarm')
      const heads = wordsOf(await ui.find({ key: 'body' })).split('…').length - 1
      expect(`${columns} nagłówki: ${heads}`).toBe(`${columns} nagłówki: 0`)
      await ui.press({ key: 'close' })
      await ui.unmount()
    }
  })
})

describe('what 0.26.1 left in the session', () => {
  const CARD = { id: 'karta-z-0-26-1', title: 'Start etapu E2', facts: [], question: 'Zaczynamy?', second: null,
    actions: [{ kind: 'submit', text: 'start' }], state: 'open', fetch: null }

  test('its tab, its open form and its waiting card draw without a fault, in the new places', async ($, on) => {
    world(on, PLAN, { old: { view: 'commands', selected: 'relai-backup', unfolded: { 'commands:mods': true, 'commands:form-on-top': true }, confirm: CARD } })
    const ui = await open($)
    expect(await ui.find({ key: 'pane-error' })).toBeUndefined()
    expect(await ui.find({ key: 'group-featured' })).toBeDefined() // still on "Komendy"
    expect(wordsOf(await ui.find({ key: 'form-top' }))).toContain('/relai-backup')
    expect(wordsOf(await ui.find({ key: 'confirm-card' }))).toContain('Start etapu E2')
    expect(await ui.find({ key: 'group-work-cells' })).toBeDefined()
    await ui.unmount()
  })
})

describe('where nothing is drawn', () => {
  for (const surface of ['terminal', 'vscode'] as const) test(`${surface}: the same tab in words, every tile's way a button`, async ($, on) => {
    world(on)
    const ui = await open($, 60, surface)
    expect(drawings(await ui.find({ key: 'now' }))).toEqual([])
    const words = wordsOf(await ui.drawn())
    for (const w of ['PANEL_X · E2', 'Koszt tej sesji', 'zostało 38 %', 'Zmienione dokumenty', 'Postęp planu', 'Nikt teraz nie pracuje']) expect(words).toContain(w)
    await ui.press({ key: 't-docs' })
    expect(await ui.find({ key: 'docs-turn' })).toBeDefined()
    await ui.unmount()
  })
})
