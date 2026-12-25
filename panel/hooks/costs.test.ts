import { drawnCells, trailWords, wordsOf } from './drawn-fixture'
import { describe, expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On, RenderElement, RenderNode, TurnStepResult } from 'claude-code'
import { RECORD_FIELDS } from './core/measure.mjs'
import { BAND, THEME } from './core/theme.mjs'
import { barRule } from './bar-card'
import { heard, readAll, splitBy } from './costs-fixture'
import type { Any } from './tabs-fixture'

// The collector and the cost report of the RelAI panel (plan PANEL_CLAUDE, E3): every request of
// the main loop and of subagents and each compaction to a file per session; sums without
// counting twice; a gap in words; the band framed apart from the other mods above the prompt.

type Engine = Parameters<TestBody>[0]

const CWD = 'C:/proj'
const NOW = new Date(2026, 9, 8, 21, 0).getTime()
const DIR = `${CWD}/.claude/relai/pomiary`
const FILE = `${DIR}/2026-10-08-session-1.jsonl`
const ANSWER_TEXT = 'TREŚĆ-ODPOWIEDZI-MODELU'
const BASE: Record<string, string> = {
  [`${CWD}/docs/USTAWIENIA.md`]: '# USTAWIENIA\n\nWersja RelAI: 2.7.1\n',
  [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: brak\n',
}

type Usage = { input_tokens: number, cache_read_input_tokens: number, cache_creation_input_tokens: number, output_tokens: number }
const U = (input: number, read: number, write: number, output: number): Usage =>
  ({ input_tokens: input, cache_read_input_tokens: read, cache_creation_input_tokens: write, output_tokens: output })

// The answers beneath the plugin, by "turn:index:agent"; null usage = a response without one
type Answers = Record<string, Usage | null>

function world(on: On, files: Record<string, string>, answers: Answers = {}, ledgerUsd = 0, startedAt = NOW, beneath = 'engine') {
  const disk: Record<string, string> = { ...files }
  const key = (path: string) => path.replace(/\\/g, '/')
  mock.clock(on, { now: NOW })
  mock.store(on, {})
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: CWD }))
  on('session.id', () => ({ value: 'session-1' }))
  on('fs.exists', ($, e) => ({ value: key(e.path) in disk || Object.keys(disk).some((p) => p.startsWith(key(e.path) + '/')) }))
  on('fs.read', ($, e) => (key(e.path) in disk ? { value: disk[key(e.path)] ?? '' } : { deny: 'ENOENT ' + e.path }))
  on('fs.write', ($, e) => { disk[key(e.path)] = e.text; return { value: undefined } })
  on('fs.list', ($, e) => {
    const dir = key(e.path ?? '') + '/'
    const names = Object.keys(disk).filter((p) => p.startsWith(dir) && !p.slice(dir.length).includes('/'))
    return { value: names.map((p) => ({ name: p.slice(dir.length), kind: 'file' as const, size: 1, mtimeMs: 0, isLink: false })) }
  })
  on('command.list', () => ({ value: [] }))
  on('session.usage', () => ({ value: { startedAt, context: { tokens: 1000 } as never, rateLimits: [], cost: { usd: ledgerUsd } } }))
  on('ui.open', () => ({ value: { isPlaced: true as const } }))
  on('turn.step', async function* ($, e) {
    const usage = answers[`${e.turnId}:${e.index}:${e.agentId ?? 'main'}`]
    const result: TurnStepResult = {
      turnId: e.turnId, index: e.index, answer: ANSWER_TEXT, toolUses: [], stopReason: 'end_turn',
      usage: usage ? { ...usage, model: 'claude-opus-5-5' } : null,
    }
    return result
  })
  on('session.compact', () => ({ messages: [{ role: 'user' as const, text: 'streszczenie', toolUses: [] }], usage: U(2677, 73700, 103, 1208) }))
  on('ui.render', { component: 'AbovePrompt' }, ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    return Box({ key: beneath, children: [Text({ children: [beneath] })] })
  })
  return disk
}

async function start($: Engine) {
  await $.session.start({ cwd: CWD, surface: 'terminal', isInteractive: true })
}

async function step($: Engine, turnId: string, index: number, agentId?: string) {
  const s = $.turn.step({ turnId, index, model: 'claude-opus-5-5', messageCount: 1, ...(agentId ? { agentId } : {}) })
  for await (const _chunk of s) { /* the chunks are the engine's */ }
  await s.result
}

// The report waits for the collector's queued writes: drawing it is the way to let them settle
async function settle($: Engine) {
  await $.command.run({ command: 'relai-panel' } as never)
  const ui = await $.ui.mount({ plugin: 'relai-panel', surface: 'terminal', ...pane(100) })
  await ui.press({ key: 'tab-costs' }).catch(() => undefined)
  await ui.unmount()
}

const lines = (text: string | undefined) => String(text ?? '').split('\n').filter(Boolean).map((l) => JSON.parse(l) as Record<string, unknown>)

function pane(columns: number) {
  return {
    component: 'Pane' as const, requestId: 'relai-panel',
    props: { title: 'RelAI', isFocused: true, bodyColumns: columns, placement: 'dock' as const, scroll: { offset: 0, bodyRows: 40 }, view: {} },
  }
}

function* walk(node: RenderNode | undefined): Generator<RenderElement> {
  if (!node || typeof node === 'string') return
  yield node
  for (const k of (node as { children?: RenderNode[] }).children ?? []) yield* walk(k)
}
const textOf = (node: RenderNode | undefined): string => node === undefined ? '' : typeof node === 'string' ? node
  : ((node as { children?: RenderNode[] }).children ?? []).map(textOf).join('')

// The width instrument of theme.test.ts (E8), the same rules: a Button keeps its label, a Text
// its longest word unless it truncates, a row sums its children, padding and border add.
function minWidth(node: RenderNode): number {
  if (typeof node === 'string') return Math.max(0, ...node.split(/\s+/).map((w) => w.length))
  const p = (node.props ?? {}) as Record<string, unknown>
  if (node.type === 'Button') return drawnCells(node) ?? String(p.label ?? '').length + 4
  if (node.type === 'Text') return p.wrap && String(p.wrap).startsWith('truncate') ? 1 : minWidth(textOf(node))
  if (node.type !== 'Box') return 0
  const kids = ((node as { children?: RenderNode[] }).children ?? []).filter((k) => typeof k !== 'string' || k.trim())
  const widths = kids.map(minWidth)
  const isRow = p.flexDirection === 'row' && p.flexWrap !== 'wrap'
  const gap = Number(p.columnGap ?? p.gap ?? 0)
  const inner = isRow ? widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, kids.length - 1) : Math.max(0, ...widths)
  const padX = Number(p.paddingLeft ?? p.paddingX ?? p.padding ?? 0) + Number(p.paddingRight ?? p.paddingX ?? p.padding ?? 0)
  return inner + padX + (p.borderStyle ? 2 : 0)
}

describe('the measurement collector', () => {
  test('writes a record for the main loop, a subagent and a compaction to the session file, with no content', async ($, on) => {
    const disk = world(on, BASE, { 't1:0:main': U(2, 15010, 54925, 276), 'c6:0:agent-1': U(2, 0, 24131, 321) })
    await start($)
    await step($, 't1', 0)
    await step($, 'c6', 0, 'agent-1')
    await $.session.compact({ trigger: 'manual', messages: [{ role: 'user', text: 'rozmowa', toolUses: [] }] })
    await settle($)
    const recs = lines(disk[FILE])
    expect(recs.map((r) => [r.kind, r.agent, r.cacheWrite])).toEqual([['step', null, 54925], ['step', 'agent-1', 24131], ['compact', null, 103]])
    expect(Object.keys(recs[0] ?? {}).sort()).toEqual([...RECORD_FIELDS].sort())
    expect(disk[FILE]?.includes(ANSWER_TEXT)).toBe(false)
  })

  test('the same request seen twice is one record; a reload reads the file back before writing', async ($, on) => {
    const old = JSON.stringify({ v: 1, tool: 'claude-code', session: 'session-1', turn: 't0', index: 0, agent: null, kind: 'step', model: 'claude-opus-5-5', at: 1, input: 1, cacheRead: 1, cacheWrite: 1, output: 1, missing: null })
    const disk = world(on, { ...BASE, [`${DIR}/2026-10-07-session-1.jsonl`]: old + '\n' }, { 't1:0:main': U(1, 2, 3, 4) })
    await start($)
    await step($, 't1', 0)
    await step($, 't1', 0)
    await step($, 't0', 0) // the request already in the file
    await settle($)
    const recs = lines(disk[`${DIR}/2026-10-07-session-1.jsonl`])
    expect(recs.map((r) => r.turn)).toEqual(['t0', 't1'])
    expect(disk[FILE]).toBeUndefined() // the session keeps its first file, whatever the date
  })

  test('writes nothing outside a RelAI project', async ($, on) => {
    const disk = world(on, { [`${CWD}/docs/USTAWIENIA.md`]: '# inny projekt\n' }, { 't1:0:main': U(1, 2, 3, 4) })
    await start($)
    await step($, 't1', 0)
    await settle($)
    expect(Object.keys(disk).filter((p) => p.startsWith(DIR))).toEqual([])
  })
})

describe('the cost report', () => {
  async function costs($: Engine, surface: 'terminal' | 'desktop', columns = 100) {
    await $.command.run({ command: 'relai-panel' } as never)
    const ui = await $.ui.mount({ plugin: 'relai-panel', surface, ...pane(columns) })
    await ui.press({ key: 'tab-costs' })
    return ui
  }

  test('sums the session, per agent and per model, in the motif on a desktop and as text on the terminal', async ($, on) => {
    world(on, BASE, { 't1:0:main': U(2, 15010, 52957, 663), 'c6:0:agent-1': U(2, 0, 24131, 321) })
    await start($)
    await step($, 't1', 0)
    await step($, 'c6', 0, 'agent-1')
    for (const surface of ['desktop', 'terminal'] as const) {
      const ui = await costs($, surface)
      const { words, trees } = await readAll(ui)
      // 0.439926 + 0.127083: the subagent's write at x1.25; a desktop draws it
      expect(words).toMatch(/Zmierzone przez panel: \$0\.57\. 2 wywołania, 2 tury/)
      expect(words).toContain('77.1k tokenów')
      expect(words).toContain('Agent agent-1')
      expect(words).toContain('Główna rozmowa')
      expect(words).toContain('claude-opus-5-5')
      const svgs = trees.flatMap((t) => [...walk(t as RenderNode)].filter((n) => n.type === 'Svg'))
      if (surface === 'terminal') expect(svgs).toEqual([])
      await ui.unmount()
    }
  })

  test('a request without usage is said in words and the sum is called partial', async ($, on) => {
    world(on, BASE, { 't1:0:main': U(2, 15010, 52957, 663), 't1:1:main': null })
    await start($)
    await step($, 't1', 0)
    await step($, 't1', 1)
    const ui = await costs($, 'terminal')
    expect(heard((await ui.find({ key: 'cost-tiles' })) as Any)).toContain('suma częściowa')
    expect(textOf(await ui.find({ key: 'gap-0' }))).toContain('1 wywołanie bez pomiaru')
    await ui.unmount()
  })

  test('no measurement yet is "brak pomiarów", not $0, while the engine ledger is named', async ($, on) => {
    world(on, BASE, {}, 8.08)
    await start($)
    const ui = await costs($, 'desktop')
    expect(textOf(await ui.find({ key: 'gap-0' }))).toContain('brak pomiarów')
    const all = heard((await ui.drawn()) as Any)
    expect(all).not.toContain('Zmierzone przez panel')
    expect(all).not.toContain('$0')
    expect(all).toContain('$8.08')
    expect(all).toContain('Panel jeszcze nic nie zmierzył')
    expect(all).toContain('brak pomiarów w tym projekcie')
    await ui.unmount()
  })

  test('the engine ledger beside the collector: the unmeasured rest in words; the cache and the turns', async ($, on) => {
    world(on, BASE, { 't1:0:main': U(2, 15010, 52957, 663), 'c6:0:agent-1': U(2, 0, 24131, 321), 't2:0:main': U(2, 70000, 500, 100) }, 8.08)
    await start($)
    await step($, 't1', 0)
    await step($, 'c6', 0, 'agent-1')
    await step($, 't2', 0)
    for (const surface of ['desktop', 'terminal'] as const) {
      const ui = await costs($, surface)
      const said = heard((await ui.drawn()) as Any)
      // the collector began with the session: the rest is outside the conversation, not "earlier"
      expect(said).toMatch(/Kwota z Claude Code\. \$7\.\d\d to wywołania poza rozmową \(tytuł sesji, inne dodatki\), bez rozbicia/)
      expect(said).not.toContain('z wcześniejszych tur')
      expect(said).toMatch(/wyszło \$\d\.\d\d zamiast \$\d\.\d\d bez pamięci podręcznej/)
      // Whole percents since brief v2 §7 ("96 %"); a share short of the whole never reads 100 %
      // (calibration 2026-10-08, held by fmt.pct and its test in pane-v2.test.ts)
      expect(said).toMatch(/Z pamięci podręcznej: (\d{1,3}|<1) %\. oszczędność \$/)
      await splitBy(ui, 'agents')
      expect(heard((await ui.find({ key: 'cost-agents' })) as Any)).toMatch(/(\d{1,3}|<1) %/)
      await splitBy(ui, 'turns')
      const turns = textOf(await ui.find({ key: 'cost-turns' }))
      expect(turns).toContain('Najwyższe $')
      expect(turns).toContain('3 wywołania w 3 turach')
      if (surface === 'desktop') {
        expect(turns).toContain('najedź na słupek')
        const svg = [...walk(await ui.find({ key: 'cost-turns-chart' }))].find((n) => n.type === 'Svg')?.props as { source?: string, isInteractive?: boolean } | undefined
        expect(svg?.isInteractive).toBe(true)
        const titles = [...(svg?.source ?? '').matchAll(/<title>([^<]*)<\/title>/g)].map((m) => m[1]!)
        expect(titles.length).toBe(3) // the system's tooltip on each call
        expect(titles.filter((t) => /^\d\d:\d\d · główna rozmowa\n\$/.test(t)).length).toBe(2)
        for (const kind of ['nowy tekst', 'z pamięci', 'zapis pamięci', 'odpowiedzi']) for (const t of titles) expect(t).toContain(`\n${kind}: `)
      }
      const chart = (await ui.find({ key: 'cost-turns-chart' })) as { children?: RenderNode[] } | undefined
      const drawn = (chart?.children ?? [])[0] as RenderElement | undefined
      expect(drawn?.type).toBe(surface === 'desktop' ? 'Svg' : 'Text')
      if (surface === 'terminal') {
        expect(textOf(drawn)).toMatch(/^[▁▂▃▄▅▆▇█]{3}$/)
        expect(textOf(chart as RenderNode)).toMatch(/\d\d:\d\d → \d\d:\d\d · najwyższy słupek \$/)
      } else {
        const svg = (drawn?.props as { source?: string } | undefined)?.source ?? ''
        // the figures of the scale are the only words drawn: there is no X axis
        const words = trailWords(svg)
        expect(words[0]).toBe('$0')
        expect(words.length).toBeGreaterThan(1)
        for (const w of words.slice(1)) expect(w).toMatch(/^\$0\.\d+$/)
      }
      await ui.unmount()
    }
  })

  test('a collector loaded in the middle of a session says the rest is from before it began', async ($, on) => {
    world(on, BASE, { 't1:0:main': U(2, 15010, 52957, 663) }, 8.08, NOW - 30 * 60_000)
    await start($)
    await step($, 't1', 0)
    const ui = await costs($, 'terminal')
    const engine = heard((await ui.drawn()) as Any)
    expect(engine).toMatch(/Panel mierzy od 21:00, więc \$7\.\d\d z wcześniejszych tur jest bez rozbicia/)
    expect(engine).not.toContain('poza rozmową')
    await ui.unmount()
  })

  test('a ledger within a cent or a percent of the measurement reads as agreeing', async ($, on) => {
    world(on, BASE, { 't1:0:main': U(2, 15010, 52957, 663) }, 0.4400)
    await start($)
    await step($, 't1', 0)
    const ui = await costs($, 'terminal')
    expect(heard((await ui.drawn()) as Any)).toContain('zgadza się z pomiarem panelu')
    await ui.unmount()
  })

  // Live on the desktop (2026-10-08) every chart drawn without a width in its markup was empty,
  // while the mount saw an Svg element all the same: the drawing is held to its markup here.
  test('every drawing on a desktop has a width in its markup and says what it shows', async ($, on) => {
    world(on, BASE, { 't1:0:main': U(2, 15010, 52957, 663), 'c6:0:agent-1': U(2, 0, 24131, 321) }, 8.08)
    await start($)
    await step($, 't1', 0)
    await step($, 'c6', 0, 'agent-1')
    const ui = await costs($, 'desktop')
    // The tab's own drawings: the drawn buttons above say their words once and keep the rest empty (trail-draw.test.tsx)
    const { trees } = await readAll(ui)
    const inButtons = new Set(trees.flatMap((t) => [...walk(t as RenderNode)].filter((n) => n.type === 'Button').flatMap((n) => [...walk(n)])))
    const svgs = trees.flatMap((t) => [...walk(t as RenderNode)]).filter((n) => n.type === 'Svg' && !inButtons.has(n)).map((n) => n.props as { source?: string, alt?: string, width?: number })
    expect(svgs.length).toBeGreaterThanOrEqual(10) // the scenes, the tiles, the lists, the chart and the rulers
    const unsized = svgs.filter((s) => s.width === undefined && !/^<svg[^>]* width="(\d+|100%)"/.test(s.source ?? ''))
    expect(unsized.map((s) => s.alt)).toEqual([])
    // Every drawing carries its words; an empty text marks the copies under the pointer and the still of a moving one
    expect(svgs.filter((s) => s.alt === undefined).length).toBe(0)
    // where the engine draws in buttons (tabs-drawn.test.ts holds that this one does), each list, scene, set of tiles, chart and ruler says something: no part of the tab is a picture without words
    if ([...inButtons].some((n) => n.type === 'Svg')) for (const [i, t] of trees.entries()) {
      const silent = [...walk(t as RenderNode)].filter((n) => /^(scene|cost-tiles|cost-(stages|models|agents|parts|turns)|sv-tiles|cost-limit-(five|week)-gauge|pr-m)$/.test(String((n as { key?: string }).key ?? (n.props as { key?: string }).key)))
        .filter((n) => ![...walk(n)].some((x) => x.type === 'Svg' && String((x.props as { alt?: string }).alt ?? '').trim()))
      expect([i, silent.length]).toEqual([i, 0])
    }
    await ui.unmount()
  })

  test('the markup check catches a drawing without a width (planted defect)', () => {
    const planted = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 8" preserveAspectRatio="none" height="8"></svg>'
    expect(/^<svg[^>]* width="\d+"/.test(planted)).toBe(false)
  })

  test('the project sums every session file of the folder, this one included', async ($, on) => {
    const other = [1, 2].map((i) => JSON.stringify({ v: 1, tool: 'claude-code', session: 'old', turn: 'o' + i, index: 0, agent: null, kind: 'step', model: 'claude-opus-5-5', at: NOW - 86_400_000, input: 0, cacheRead: 0, cacheWrite: 0, output: 50_000, missing: null })).join('\n') + '\n'
    world(on, { ...BASE, [`${DIR}/2026-10-07-old.jsonl`]: other }, { 't1:0:main': U(0, 0, 0, 50_000) })
    await start($)
    await step($, 't1', 0)
    const ui = await costs($, 'terminal')
    const project = heard((await ui.find({ key: 'cost-tiles' })) as Any)
    expect(project).toContain('Cały projekt: $3.00. 2 sesje z pomiarem od 07.10') // three answers of 50k output tokens at $20 per million
    expect(project).toContain('Dzisiaj: $1.00')
    await ui.unmount()
  })

  test('nothing on the costs tab is wider than a 40-column pane', async ($, on) => {
    world(on, BASE, { 't1:0:main': U(2, 15010, 52957, 663), 'c6:0:agent-1': U(2, 0, 24131, 321), 't1:1:main': null })
    await start($)
    await step($, 't1', 0)
    await step($, 'c6', 0, 'agent-1')
    await step($, 't1', 1)
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await costs($, surface, 40)
      const { trees } = await readAll(ui)
      expect(trees.length).toBeGreaterThan(5)
      for (const t of trees) expect(minWidth(t as RenderNode)).toBeLessThanOrEqual(40)
      await ui.unmount()
    }
  })
})

describe('the band among the other mods above the prompt', () => {
  // WYGLAD_PANELU E1 (variant 3b, accepted 2026-10-14; was a soft background of its own): no
  // surface and no frame, every color a theme key; on the desktop a drawn path between two
  // RelAI bars, none above the engine's own row (Łukasz, 2026-10-14)
  test('before 2.1.323 a bar sees the bar beneath it: a path under this one where drawings go, none under the last or in words', () => {
    const el = { Box: 'Box', Svg: 'Svg' } as never
    const node = (key: string) => ({ type: 'Box', props: { key } }) as never
    const drawn: number[] = []
    const draw = (px: number, seed: number) => { drawn.push(px, seed); return { width: px, height: 28, alt: 'x', svg: '<svg/>' } }
    expect(barRule(el, true, 140, draw, node('relai-cache-card'), 1)).not.toBeNull()
    expect(drawn).toEqual([138 * 7.5, 1])
    expect(barRule(el, true, 140, draw, node('engine'), 1)).toBeNull()
    expect(barRule(el, false, 140, draw, node('relai-cache-card'), 1)).toBeNull()
  })

  test('only the engine beneath: no rule under the bar, no surface or frame', async ($, on) => {
    world(on, BASE)
    await start($)
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await $.ui.mount({ plugin: 'relai-panel', surface, component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 140, scroll: { offset: 0, bodyRows: 9 }, view: {} } })
      const frame = await ui.find({ key: 'relai-band-frame' })
      const props = frame?.props as { borderStyle?: string, borderColor?: string, backgroundColor?: string } | undefined
      expect(props?.backgroundColor).toBeUndefined()
      expect(props?.borderStyle).toBeUndefined()
      expect(await ui.find({ key: 'rule' })).toBeUndefined()
      expect(wordsOf(frame)).toMatch(surface === 'desktop' ? /^(plan )?brak aktywnego planu/ : /^plan/) // drawn, the bar needs no label
      expect(wordsOf(frame)).not.toContain('engine') // the mods beneath stay outside the frame
      expect(await ui.find({ key: 'engine' })).toBeDefined()
      await ui.unmount()
    }
  })

  test('is never wider than 40 columns, on terminal and desktop', async ($, on) => {
    world(on, BASE)
    await start($)
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await $.ui.mount({ plugin: 'relai-panel', surface, component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 40, scroll: { offset: 0, bodyRows: 9 }, view: {} } })
      const frame = await ui.find({ key: 'relai-band-frame' })
      expect(frame).toBeDefined()
      expect(minWidth(await ui.drawn())).toBeLessThanOrEqual(40)
      await ui.unmount()
    }
  })
})
