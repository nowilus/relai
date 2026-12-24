import { describe, expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On, RenderElement, RenderNode, TurnStepResult } from 'claude-code'
import { serializeRecords, stepRecord } from './core/measure.mjs'
import type { MeasureRecord } from './core/measure.mjs'
import { priceRecord } from './core/pricing.mjs'
import { THEME } from './core/theme.mjs'
import { drawnCells, wordsOf } from './drawn-fixture'
import { closedFolds, pressRow, rowSays, taskSays } from './map-fixture'
import { DRAW_CHARS, DRAW_LIMIT, isDrawable, treeWeight } from './pane-parts'
import { usd } from './fmt'

// The map tab of the RelAI panel (plan PANEL_CLAUDE, E4): plans, stages, branches, crew runs with
// their waves; the cost of each stage from the collector's tag; merging crew tasks as a view, in
// the panel's own file; the collector tagging the stage in progress and the crew task.

type Engine = Parameters<TestBody>[0]

const CWD = 'C:/proj'
const NOW = new Date(2026, 9, 9, 12, 0).getTime()
const DIR = `${CWD}/.claude/relai/pomiary`
const FILE = `${DIR}/2026-10-09-session-1.jsonl`
const RUN = '2026-10-09_120000'
const RUN_DIR = `${CWD}/.claude/relai/work/CREW/${RUN}`
const MERGES = `${CWD}/.claude/relai/panel/scalenia.json`

const ACTIVE = [
  '# STATUS — plan PANEL_X', '',
  '[PLAN.html](PLAN.html) · utworzony 2026-10-08 · **ZAAKCEPTOWANY 2026-10-08** · model: Opus', '',
  '| Etap | Nazwa | Status | Prompt | Uwagi |', '|---|---|---|---|---|',
  '| E1 | Szkielet | ZREALIZOWANY 2026-10-08 | — | |',
  '| E2 | Mapa przepływu | W TOKU | — | |',
  '| E3 | Wydanie | OCZEKUJE | — | |', '',
  '## Odnogi', '',
  '- **BOCZNY_WATEK** — rzecz spoza zakresu · źródło: E2 · [karta](odnogi/BOCZNY_WATEK/ODNOGA.md) · **OTWARTA**', '',
  '## Dziennik wdrożenia', '',
].join('\n')

// The archived plan of the criterion, its stage rows as the repo holds them (seven, all closed)
const E2E = [
  '# STATUS — plan PROWADZENIE_END_TO_END', '',
  'Plan: [PLAN.html](PLAN.html) · Status: **ZREALIZOWANY 2026-09-24** (7/7 etapów)', '',
  '| Etap | Nazwa | Status | Prompt | Uwagi |', '|---|---|---|---|---|',
  ...['Szybkie poprawki i wydanie 2.3.1', 'Lżejszy start sesji', 'Skille w progresywnym ujawnianiu', 'Zasady skrojone pod model', 'Pierwsze 30 minut', 'Krańce drogi', 'Jakość pracy solo i załogi']
    .map((name, i) => `| E${i + 1} | ${name} | ZREALIZOWANY 2026-09-24 | [PROMPT_ETAP_${i + 1}.md](PROMPT_ETAP_${i + 1}.md) | |`),
].join('\n')

const TASKS = JSON.stringify([
  { id: 't1', title: 'Rdzeń mapy', files: ['core/panel/flow.mjs'], dependsOn: [] },
  { id: 't2', title: 'Testy rdzenia', files: ['core/panel/tests/flow.test.js'], dependsOn: [] },
  { id: 't3', title: 'Panel', files: ['panel/hooks/register.tsx'], dependsOn: ['t1'] },
])
const MANIFEST = JSON.stringify({ runId: RUN, tasks: [{ id: 't1', status: 'done' }, { id: 't2', status: 'running' }] })

// A record of a session before E4: neither stage nor task
const OLD = JSON.stringify({ v: 1, tool: 'claude-code', session: 'old', turn: 'o1', index: 0, agent: null, kind: 'step', model: 'claude-opus-5-5', at: NOW - 86_400_000, input: 2, cacheRead: 100000, cacheWrite: 2000, output: 900, missing: null }) + '\n'

const BASE: Record<string, string> = {
  [`${CWD}/docs/USTAWIENIA.md`]: '# USTAWIENIA\n\nWersja RelAI: 2.7.1\n',
  [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: [PANEL_X](docs/plany/PANEL_X/STATUS.md) — w toku.\n',
  [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: ACTIVE,
  [`${CWD}/docs/archiwum/plany/PROWADZENIE_END_TO_END/STATUS.md`]: E2E,
  [`${RUN_DIR}/zadania.json`]: TASKS,
  [`${RUN_DIR}/manifest.json`]: MANIFEST,
  [`${DIR}/2026-10-08-old.jsonl`]: OLD,
}

type Usage = { input_tokens: number, cache_read_input_tokens: number, cache_creation_input_tokens: number, output_tokens: number }
const U = (read: number, write: number, output: number): Usage => ({ input_tokens: 2, cache_read_input_tokens: read, cache_creation_input_tokens: write, output_tokens: output })

function world(on: On, files: Record<string, string>, answers: Record<string, Usage> = {}) {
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
  // Folders too: the map lists the plans and the crew runs
  on('fs.list', ($, e) => {
    const dir = key(e.path ?? '') + '/'
    const names = new Map<string, 'file' | 'dir'>()
    for (const p of Object.keys(disk).filter((x) => x.startsWith(dir))) {
      const rest = p.slice(dir.length)
      const cut = rest.indexOf('/')
      names.set(cut < 0 ? rest : rest.slice(0, cut), cut < 0 ? 'file' : 'dir')
    }
    return { value: [...names].map(([name, kind]) => ({ name, kind, size: 1, mtimeMs: 0, isLink: false })) }
  })
  on('command.list', () => ({ value: [] }))
  on('session.usage', () => ({ value: { startedAt: NOW, context: { tokens: 1000 } as never, rateLimits: [], cost: { usd: 0 } } }))
  on('ui.open', () => ({ value: { isPlaced: true as const } }))
  on('agent.spawn', () => ({ model: 'claude-opus-5-5', agentId: 'agent-7' }))
  on('turn.step', async function* ($, e) {
    const usage = answers[`${e.turnId}:${e.agentId ?? 'main'}`] ?? U(100000, 2000, 900)
    const result: TurnStepResult = { turnId: e.turnId, index: e.index, answer: 'x', toolUses: [], stopReason: 'end_turn', usage: { ...usage, model: 'claude-opus-5-5' } }
    return result
  })
  return disk
}

async function start($: Engine) {
  await $.session.start({ cwd: CWD, surface: 'terminal', isInteractive: true })
}

async function step($: Engine, turnId: string, agentId?: string) {
  const s = $.turn.step({ turnId, index: 0, model: 'claude-opus-5-5', messageCount: 1, ...(agentId ? { agentId } : {}) })
  for await (const _chunk of s) { /* the engine's */ }
  await s.result
}

function pane(columns: number) {
  return {
    component: 'Pane' as const, requestId: 'relai-panel',
    props: { title: 'RelAI', isFocused: true, bodyColumns: columns, placement: 'dock' as const, scroll: { offset: 0, bodyRows: 40 }, view: {} },
  }
}

// A drawing's full ground in another color than the sheet's is a box on it (Łukasz, light
// 2026-10-15: "te dziwne podświetlenia"); the sheet's own color, or none, is no box
const GROUND = 'width="100%" height="100%" fill="'
const groundsOf = (tree: RenderNode | undefined) => [...walk(tree)].filter((n) => n.type === 'Svg').flatMap((n) => {
  const src = String((n.props as { source?: string }).source)
  const out: string[] = []
  for (let at = src.indexOf(GROUND); at >= 0; at = src.indexOf(GROUND, at + 1)) out.push(src.slice(at + GROUND.length, at + GROUND.length + 7))
  return out.filter((c) => c !== THEME.card && !c.startsWith('none')).map((c) => `${String((n.props as { alt?: string }).alt)}: ${c}`)
})

function* walk(node: RenderNode | undefined): Generator<RenderElement> {
  if (!node || typeof node === 'string') return
  yield node
  for (const k of (node as { children?: RenderNode[] }).children ?? []) yield* walk(k)
}
const textOf = (node: RenderNode | undefined): string => node === undefined ? '' : typeof node === 'string' ? node
  : ((node as { children?: RenderNode[] }).children ?? []).map(textOf).join('')

// The width instrument of costs.test.ts (E3), the same rules
function minWidth(node: RenderNode): number {
  if (typeof node === 'string') return Math.max(0, ...node.split(/\s+/).map((w) => w.length))
  const p = (node.props ?? {}) as Record<string, unknown>
  if (node.type === 'Button') return drawnCells(node) ?? String(p.label ?? textOf(node)).length + 4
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

async function openMap($: Engine, surface: 'terminal' | 'desktop', columns = 100) {
  await $.command.run({ command: 'relai-panel' } as never)
  const ui = await $.ui.mount({ plugin: 'relai-panel', surface, ...pane(columns) })
  await ui.press({ key: 'tab-map' })
  return ui
}

// Z14: every section but "Ta sesja" is folded by default; a test that reads cards unfolds theirs
async function unfold(ui: Awaited<ReturnType<typeof openMap>>, ...ids: string[]) {
  for (const id of ids) await ui.press({ key: `fold-map:${id}` })
}

// Every fold there is, as a person going down the tab would press them; how many were pressed
async function unfoldEvery(ui: Awaited<ReturnType<typeof openMap>>): Promise<number> {
  let pressed = 0
  for (let next = await closedFolds(ui); next.length && pressed < 60; next = await closedFolds(ui)) {
    await ui.press({ key: next[0]! })
    pressed++
  }
  return pressed
}

const lines = (text: string | undefined) => String(text ?? '').split('\n').filter(Boolean).map((l) => JSON.parse(l) as Record<string, unknown>)

describe('the collector tags each record with where the work belonged (E4)', () => {
  test('the stage in progress of the active plan, and a subagent\'s crew task from its prompt', async ($, on) => {
    const disk = world(on, BASE)
    await start($)
    await step($, 'main-1')
    const spawned = await $.agent.spawn({ prompt: `Zrób rdzeń\nWorking directory: ${CWD}\nRelAI crew run: ${RUN}, task: t2\n`, description: 'zadanie t2' } as never)
    expect(spawned.agentId).toBe('agent-7')
    await step($, 'sub-1', 'agent-7')
    await openMap($, 'terminal')
    const recs = lines(disk[FILE])
    expect(recs.map((r) => [r.agent, r.stage, r.task])).toEqual([[null, 'PANEL_X/E2', null], ['agent-7', 'PANEL_X/E2', `${RUN}/t2`]])
  })

  test('no stage in progress: the record says null, never a guess', async ($, on) => {
    const disk = world(on, { ...BASE, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: ACTIVE.replace('| W TOKU |', '| GOTOWY DO STARTU |') })
    await start($)
    await step($, 'main-1')
    await openMap($, 'terminal')
    expect(lines(disk[FILE]).map((r) => r.stage)).toEqual([null])
  })
})

describe('the map tab', () => {
  for (const surface of ['terminal', 'desktop'] as const) {
    test(`the plan's card, stages with their word and cost, the archived plan's seven stages (${surface})`, async ($, on) => {
      world(on, BASE)
      await start($)
      await step($, 'main-1')
      const ui = await openMap($, surface)
      const plan = wordsOf(await ui.find({ key: 'map-plan' }))
      for (const words of ['PANEL_X', 'zaakceptowany', '1 z 3 zamkniętych', 'E2 w toku', '1 odnoga, 1 otwarta']) expect(plan).toContain(words)
      expect(plan).toMatch(/\$\d+\.\d\d/)
      await unfold(ui, 'active', 'archive')
      expect(wordsOf(await ui.find({ key: 'map-active' }))).toContain('Plan zaakceptowany 2026-10-08.')
      const now = await rowSays(ui, 'stage', 'PANEL_X/E2')
      expect(now).toContain('E2 · Mapa przepływu')
      expect(now).toContain('w toku')
      expect(now).toMatch(/\$\d+\.\d\d/)
      expect(await rowSays(ui, 'stage', 'PANEL_X/E3')).toContain('bez pomiaru')
      // Closed before the tag, with measurements of before E4 in the project: measured, untagged
      const e1 = await rowSays(ui, 'stage', 'PANEL_X/E1')
      expect(e1).toContain('sprzed znacznika')
      expect(e1).not.toContain('bez pomiaru')
      // The criterion of the plan, on the panel: seven stages, each closed, after unfolding
      const old = await rowSays(ui, 'plan', 'PROWADZENIE_END_TO_END')
      expect(old).toContain('7 z 7 zamkniętych')
      expect(old).toContain('2026-09-24')
      await pressRow(ui, 'plan', 'PROWADZENIE_END_TO_END')
      for (let i = 1; i <= 7; i++) {
        const row = await rowSays(ui, 'stage', `PROWADZENIE_END_TO_END/E${i}`)
        expect(row).toContain('zamknięty')
        // Closed 2026-09-24, before the first measurement (2026-10-08): never measured, not untagged
        expect(row).toContain('bez pomiaru')
        expect(row).not.toContain('sprzed znacznika')
      }
      if (surface === 'terminal') expect([...walk(await ui.drawn())].filter((n) => n.type === 'Svg')).toEqual([])
    })
  }

  test('every fold of the map unfolded: no drawing lays a ground of its own (light 2026-10-15)', async ($, on) => {
    world(on, BASE)
    await start($)
    const ui = await openMap($, 'desktop')
    expect(await unfoldEvery(ui)).toBeGreaterThan(8) // sections, plans, stages
    const tree = await ui.drawn()
    if (!(await ui.find({ key: 'stage:PANEL_X/E1-row' }))) expect([...walk(tree)].some((n) => n.type === 'Svg' && String((n.props as { alt?: string }).alt).includes('E1'))).toBe(true)
    expect(groundsOf(tree)).toEqual([])
    await ui.unmount()
  })

  test('a branch hangs on the stage it came from, and opens with it', async ($, on) => {
    world(on, BASE)
    await start($)
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await openMap($, surface)
      await unfold(ui, 'active')
      expect(await rowSays(ui, 'stage', 'PANEL_X/E2')).toContain('1 odnoga, 1 otwarta')
      await pressRow(ui, 'stage', 'PANEL_X/E2')
      const more = textOf(await ui.find({ key: 'st-more-PANEL_X/E2' }))
      expect(more).toContain('Odnogi z tego etapu')
      expect(more).toContain('↳ BOCZNY_WATEK · OTWARTA')
      expect(more).toContain('rzecz spoza zakresu')
      await pressRow(ui, 'stage', 'PANEL_X/E2')
      expect(await ui.find({ key: 'st-more-PANEL_X/E2' })).toBeUndefined()
      await unfold(ui, 'active') // folded again for the next surface
      await ui.unmount()
    }
  })

  test('a crew run: waves, the parallel one said so, dependencies and states', async ($, on) => {
    world(on, BASE)
    await start($)
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await openMap($, surface)
      if (!await ui.find({ key: `run-${RUN}` })) await unfold(ui, 'crew')
      const run = wordsOf(await ui.find({ key: `run-${RUN}` }))
      expect(run).toContain('3 zadania · 2 fale')
      expect(run).toContain('Fala 1 · równolegle')
      expect(run).toContain('Fala 2 · pojedynczo')
      expect(await taskSays(ui, `${RUN}/t3`)).toContain('t3 · czeka · po: t1')
      expect(await taskSays(ui, `${RUN}/t1`)).toContain('gotowe')
      expect(await taskSays(ui, `${RUN}/t2`)).toContain('w toku')
      await ui.unmount()
    }
  })

  test('merging is a view: the panel writes its own file, the run files stay as they were', async ($, on) => {
    const disk = world(on, BASE)
    await start($)
    const ui = await openMap($, 'terminal')
    await unfold(ui, 'crew')
    await ui.press({ key: `pick-${RUN}/t1` })
    expect(await taskSays(ui, `${RUN}/t1`)).toContain('zaznaczone')
    await ui.press({ key: `pick-${RUN}/t2` })
    await ui.press({ key: `merge-${RUN}` })
    const saved = JSON.parse(disk[MERGES] ?? '{}') as { groups: { tasks: string[] }[] }
    expect(saved.groups.map((g) => g.tasks)).toEqual([['t1', 't2']])
    expect(disk[`${RUN_DIR}/zadania.json`]).toBe(TASKS)
    expect(disk[`${RUN_DIR}/manifest.json`]).toBe(MANIFEST)
    expect(await taskSays(ui, `${RUN}/g1`)).toContain('Rdzeń mapy + Testy rdzenia')
    const merged = textOf(await ui.find({ key: `task-${RUN}/g1` }))
    expect(merged).toContain('↳ t1 · Rdzeń mapy')
    expect(merged).toContain('↳ t2 · Testy rdzenia')
    // Given a stage on the map, the merged task says it; split, the tasks come back
    await ui.press({ key: `pick-${RUN}/g1` })
    await ui.select({ key: `assign-${RUN}`, value: 'PANEL_X/E2' })
    expect(await taskSays(ui, `${RUN}/g1`)).toContain('etap E2')
    await ui.press({ key: `split-${RUN}/g1` })
    expect(JSON.parse(disk[MERGES] ?? '{}').groups).toEqual([])
    expect(await taskSays(ui, `${RUN}/t1`)).toContain('Rdzeń mapy')
  })

  test('outside any stage in words; the costs tab adds the rows up to the session', async ($, on) => {
    world(on, BASE)
    await start($)
    await step($, 'main-1')
    const ui = await openMap($, 'terminal')
    await unfold(ui, 'outside')
    const out = textOf(await ui.find({ key: 'map-outside' }))
    expect(out).toContain('pomiary sprzed znacznika etapu')
    expect(out).toContain('1 wywołanie · wszystkie sesje projektu')
    await ui.press({ key: 'tab-costs' })
    await ui.press({ key: 'fold-costs:stages' }) // folded by default since brief v2 §7 (Z2)
    const check = textOf(await ui.find({ key: 'cost-stages' }))
    expect(check).toContain('PANEL_X · E2')
    expect(check).toContain('✓ Etapy i „poza etapem” razem $')
  })

  test('nothing overflows a pane of 40 columns', async ($, on) => {
    world(on, BASE)
    await start($)
    await step($, 'main-1')
    const ui = await openMap($, 'terminal', 40)
    await unfold(ui, 'active', 'crew', 'outside', 'archive')
    await pressRow(ui, 'stage', 'PANEL_X/E2')
    await ui.press({ key: `pick-${RUN}/t1` })
    const drawn = await ui.drawn()
    expect(drawn).toBeDefined()
    expect(minWidth(drawn as RenderNode)).toBeLessThanOrEqual(40)
  })
})

// AUDYT_MODOW Z14 (Aneks B): the map starts with the session's own work — a thread with its packets,
// a stage of a plan, outside any plan, or the choice still to make — and its cost; every other
// section is folded to one line with its number, as in the costs tab, and kept so in $.state.
const FOCUS = `${CWD}/.claude/relai/fokus/session-1.json`
const OTHER = `${DIR}/2026-10-09-other.jsonl`
const CARD_X = [
  '# ODNOGA — X', '', 'Plan: brak · Status: **OTWARTA** ·', '',
  '1. **Z1 · Pierwsza** — a', '2. **Z2 · Druga** — b', '3. **Z3 · Trzecia** — c', '4. **Z4 · Czwarta** — d', '',
  '## Weryfikacja', '', '- [x] Z1: a', '- [x] Z2: b', '- [ ] Z3: c', '- [ ] Z4: d',
].join('\n')
const PANEL_Y = ['# STATUS — plan PANEL_Y', '', '**ZAAKCEPTOWANY 2026-10-01**', '',
  '| Etap | Nazwa | Status | Prompt | Uwagi |', '|---|---|---|---|---|', '| E1 | Jeden | OCZEKUJE | — | |'].join('\n')
const USE = { input_tokens: 3, cache_read_input_tokens: 40_000, cache_creation_input_tokens: 2_000, output_tokens: 300, model: 'claude-opus-5-5' }

// Records of another session of the project, one per stage given; undefined writes no tag at all
function tagged(stages: (string | null | undefined)[]): MeasureRecord[] {
  return stages.map((stage, i) => {
    const r = stepRecord({ session: 'other', turn: `o${i}`, index: 0, agent: null, model: 'claude-opus-5-5', at: NOW - (i + 1) * 1_000,
      usage: { ...USE, output_tokens: 300 + i }, stage: stage ?? null, task: null })
    if (stage !== undefined) return r
    const { stage: _dropped, ...untagged } = r
    return untagged as MeasureRecord
  })
}
// The cost the card must show, summed here record by record (the map sums through stageCosts)
const sumOf = (records: MeasureRecord[]) => records.reduce((s, r) => s + (priceRecord(r).usd ?? 0), 0)
const focusOn = (f: Record<string, string>) => ({ [FOCUS]: JSON.stringify({ ...f, source: 'manual', at: 1 }) })
const labelOf = async (ui: Awaited<ReturnType<typeof openMap>>, key: string) => { const b = await ui.find({ key }); return String((b?.props as { label?: string } | undefined)?.label ?? '') || wordsOf(b) }

// Twelve closed plans of nine stages, as the heaviest archive of 2026-10-15
const ARCHIVE = Object.fromEntries(Array.from({ length: 12 }, (_, p) => {
  const name = `A${String(p + 1).padStart(2, '0')}`
  const rows = Array.from({ length: 9 }, (_, i) => `| E${i + 1} | Etap numer ${i + 1} planu ${name} | ZREALIZOWANY 2026-09-${String(p + 10)} | — | |`)
  return [`${CWD}/docs/archiwum/plany/${name}/STATUS.md`, [`# STATUS — plan ${name}`, '', `Plan: [PLAN.html](PLAN.html) · Status: **ZREALIZOWANY 2026-09-${p + 10}** (9/9 etapów)`, '',
    '| Etap | Nazwa | Status | Prompt | Uwagi |', '|---|---|---|---|---|', ...rows].join('\n')]
}))

describe('the map tab, focused (Z14)', () => {
  test('a focus on a thread: "Ta sesja" first, the thread with its packets and its own cost', async ($, on) => {
    const records = tagged(['X/Z1', 'X/Z3', 'X/Z3', 'XY/Z1', 'PANEL_X/E2', 'X'])
    const own = records.filter((r) => r.stage === 'X' || String(r.stage).startsWith('X/'))
    expect(own.length).toBe(4) // positive control: XY/Z1 and PANEL_X/E2 are not the thread's
    world(on, { ...BASE, ...focusOn({ kind: 'branch', card: 'X' }), [`${CWD}/docs/fixy/X/ODNOGA.md`]: CARD_X, [OTHER]: serializeRecords(records) })
    await start($)
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await openMap($, surface)
      const all = JSON.stringify(await ui.drawn())
      expect(all.indexOf('"map-session"')).toBeGreaterThan(0)
      expect(all.indexOf('"map-session"')).toBeLessThan(all.indexOf('"map-plan"'))
      const card = await ui.find({ key: 'map-session' })
      for (const words of ['X (odnoga)', 'otwarta', 'zamknięte 2 z 4 paczek', 'w toku Z3 · Trzecia', usd(sumOf(own))]) expect(wordsOf(card)).toContain(words)
      expect([...walk(card)].filter((n) => n.type === 'Button')).toEqual([]) // always unfolded
      if (!await ui.find({ key: 'packets' })) await unfold(ui, 'packets')
      const packets = wordsOf(await ui.find({ key: 'packets' }))
      for (const words of ['Z1 · Pierwsza', 'gotowe', 'Z3 · Trzecia', 'w toku', 'Z4 · Czwarta', 'czeka']) expect(packets).toContain(words)
      await ui.unmount()
    }
  })

  test('a focus on a stage of a plan: the stage and its own cost', async ($, on) => {
    const records = tagged(['PANEL_X/E2', 'PANEL_X/E2', 'PANEL_X/E1', 'X/Z1'])
    const own = records.filter((r) => r.stage === 'PANEL_X/E2')
    world(on, { ...BASE, ...focusOn({ kind: 'plan', plan: 'PANEL_X', stage: 'E2' }), [OTHER]: serializeRecords(records) })
    await start($)
    const ui = await openMap($, 'terminal')
    const card = wordsOf(await ui.find({ key: 'map-session' }))
    for (const words of ['PANEL_X · E2', 'w toku', 'Mapa przepływu', usd(sumOf(own))]) expect(card).toContain(words)
    expect(card).not.toContain('Szkielet') // the plan's stages stay in its own section, folded below
    expect(await ui.find({ key: 'fold-map:packets' })).toBeUndefined()
  })

  test('no focus while the active plan runs in Codex: the card asks, pointing at "Wybierz pracę…"', async ($, on) => {
    world(on, { ...BASE, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: ACTIVE.replace('model: Opus', 'model wykonawczy etapów: **gpt-6.1-sol w Codeksie**') })
    await start($)
    const ui = await openMap($, 'terminal')
    const card = wordsOf(await ui.find({ key: 'map-session' }))
    expect(card).toContain('Nie wybrano pracy tej sesji')
    expect(card).toContain('„Wybierz pracę…”')
    expect(card).not.toMatch(/\$\d/)
  })

  test('the five sections folded by default, a heading with a number each; an unfolded one kept in $.state', async ($, on) => {
    const archived = tagged(['PROWADZENIE_END_TO_END/E3', 'PROWADZENIE_END_TO_END/E5'])
    world(on, { ...BASE, [`${CWD}/docs/plany/PANEL_Y/STATUS.md`]: PANEL_Y, [OTHER]: serializeRecords(archived) })
    await start($)
    const ui = await openMap($, 'desktop')
    const inside: Record<string, string> = { active: 'stages-PANEL_X', open: 'open-plans', crew: `run-${RUN}`, outside: 'out-0', archive: 'archive-plans' }
    for (const [id, key] of Object.entries(inside)) {
      expect(await labelOf(ui, `fold-map:${id}`)).toContain('Rozwiń')
      expect(await ui.find({ key })).toBeUndefined()
    }
    const heading = async (id: string) => wordsOf(await ui.find({ key: `map-${id}` }))
    expect(await heading('active')).toContain('Etapy planu')
    expect(await heading('active')).toContain('3')
    expect(await heading('open')).toContain('1 · bez pomiaru')
    expect(await heading('crew')).toContain('Przebiegi załogi')
    expect(await heading('outside')).toContain('1 wywołanie')
    expect(await heading('archive')).toContain(`1 · ${usd(sumOf(archived))}`)
    await ui.press({ key: 'fold-map:archive' })
    expect(await labelOf(ui, 'fold-map:archive')).toContain('Zwiń')
    expect(await rowSays(ui, 'plan', 'PROWADZENIE_END_TO_END')).toContain(usd(sumOf(archived)))
    await ui.unmount()
    // Kept by the host: the pane mounted again shows it unfolded
    const again = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...pane(100) })
    expect(await again.find({ key: 'archive-plans' })).toBeDefined()
    expect(await again.find({ key: 'stages-PANEL_X' })).toBeUndefined()
    await again.unmount()
  })
})

// The heaviest map in parts, each under a second (USPRAWNIENIA_PANELU E6): one test of all of it took three of the engine's
// five seconds and fell on a busy computer. Every part first asks whether the program saw the data (L-0406).
describe('the weight of the heaviest map', () => {
  const RUNS = Object.fromEntries(['2026-10-01_100000', '2026-10-02_100000', '2026-10-03_100000'].flatMap((run) => [
    [`${CWD}/.claude/relai/work/CREW/${run}/zadania.json`, TASKS], [`${CWD}/.claude/relai/work/CREW/${run}/manifest.json`, MANIFEST]]))
  const calls = (stageAt: (i: number) => string | null | undefined) => serializeRecords(tagged(Array.from({ length: 400 }, (_, i) => stageAt(i))))
  const own = (i: number) => `A${String((i % 12) + 1).padStart(2, '0')}/E${(i % 9) + 1}`
  /** The folds a person left open last time, as the host keeps them: the pane draws them at once. A press after that needs a redraw. */
  function left(on: On, keys: string[]) {
    let [value, version] = [Object.fromEntries(keys.map((k) => [k, true])) as unknown, 1]
    const isMine = (e: unknown) => { const x = e as { plugin?: string, key?: string }; return x.plugin === 'relai-panel' && x.key === 'unfolded' }
    on('state.get', ($, e, next) => (isMine(e) ? { value: { value, version } } as never : next(e)))
    on('state.set', ($, e, next) => {
      if (!isMine(e)) return next(e)
      value = (e as { value?: unknown }).value
      version += 1
      return { value: { isSet: true, version } } as never
    })
  }
  const within = async (ui: Awaited<ReturnType<typeof openMap>>) => {
    const tree = await ui.drawn()
    expect(await ui.find({ key: 'pane-heavy' })).toBeUndefined()
    expect(JSON.stringify(tree).length).toBeLessThanOrEqual(DRAW_CHARS)
    expect(treeWeight(tree)).toBeLessThanOrEqual(DRAW_LIMIT)
    expect([...walk(tree)].filter((n) => n.type === 'Svg' && String((n.props as { source?: string }).source).length >= 131_072)).toEqual([])
  }
  const heavy = (on: On) => world(on, { ...BASE, ...ARCHIVE, ...RUNS, ...focusOn({ kind: 'branch', card: 'X' }), [`${CWD}/docs/fixy/X/ODNOGA.md`]: CARD_X,
    [OTHER]: calls((i) => [`X/Z${(i % 4) + 1}`, own(i), null, undefined][i % 4]) })

  test('folded: twelve archived plans, four crew runs, 400 calls', async ($, on) => {
    heavy(on)
    await start($)
    const ui = await openMap($, 'desktop')
    expect(wordsOf(await ui.find({ key: 'map-archive' }))).toContain('13 · $')
    expect(wordsOf(await ui.find({ key: 'map-crew' }))).toContain('4')
    await within(ui)
    await ui.unmount()
  })

  test('the archive open: the eight closed last, the older ones by a press, none lost', async ($, on) => {
    heavy(on)
    await start($)
    const ui = await openMap($, 'desktop')
    await unfold(ui, 'archive')
    expect(await rowSays(ui, 'plan', 'PROWADZENIE_END_TO_END')).not.toBe('') // closed last
    expect(await rowSays(ui, 'plan', 'A01')).toBe('')
    expect(await labelOf(ui, 'fold-map:archive-all')).toContain('Pokaż starsze: 5')
    await within(ui)
    await ui.press({ key: 'fold-map:archive-all' })
    for (const name of ['A01', 'A12', 'PROWADZENIE_END_TO_END']) expect(await rowSays(ui, 'plan', name)).toContain('zamkniętych')
    await within(ui)
    await ui.unmount()
  })

  for (const part of [['A12', 'A11', 'A10'], ['A09', 'A08', 'A07', 'A06']]) test(`plans of the archive open one after another (${part.join(', ')}): the rows go over to words, nothing is lost`, async ($, on) => {
    left(on, ['map:archive', ...part.slice(0, -1).map((name) => `plan:${name}`)]) // open from the last time, but the last one
    heavy(on)
    await start($)
    const ui = await openMap($, 'desktop')
    await pressRow(ui, 'plan', part.at(-1)!)
    await ui.redraw()
    for (const name of part) for (const i of [1, 9]) expect(await rowSays(ui, 'stage', `${name}/E${i}`)).toContain(`Etap numer ${i} planu ${name}`)
    expect(await ui.find({ key: `stage:${part[0]}/E1-row` })).toBeDefined() // in words: a drawn row has no box of its own
    await within(ui)
    await ui.unmount()
  })

  test('every section open at once', async ($, on) => {
    left(on, ['map:packets', 'map:active', 'map:crew', 'map:outside'])
    heavy(on)
    await start($)
    const ui = await openMap($, 'desktop')
    await unfold(ui, 'archive')
    await ui.redraw()
    for (const key of ['packets', 'stages-PANEL_X', `run-${RUN}`, 'out-0', 'archive-plans']) expect(`${key}: ${(await ui.find({ key })) !== undefined}`).toBe(`${key}: true`)
    await within(ui)
    await ui.unmount()
  })

  // Live 2026-10-15 (WYGLAD_PANELU E4): every "Rozwiń" pressed left the pane blank ("has not drawn"),
  // and the fold kept in $.state drew the same blank after every reload (P-023 pkt 7)
  test('every fold kept open from the last time, more than the desktop draws: the tabs and one way back, never a blank pane', async ($, on) => {
    const plans = [...Object.keys(ARCHIVE).map((path) => path.split('/').at(-2)!), 'PROWADZENIE_END_TO_END']
    left(on, ['map:active', 'map:crew', 'map:outside', 'map:archive', 'map:archive-all', ...plans.flatMap((n) => [`plan:${n}`, ...Array.from({ length: 9 }, (_, i) => `stage:${n}/E${i + 1}`)])])
    heavy(on)
    await start($)
    const ui = await openMap($, 'desktop')
    const tree = await ui.drawn()
    expect(await ui.find({ key: 'pane-heavy' })).toBeDefined() // the weight that blanked the pane was reached
    expect(await ui.find({ key: 'tab-map' })).toBeDefined()
    expect(await ui.find({ key: 'fold-all' })).toBeDefined()
    expect(isDrawable(tree)).toBe(true)
    await ui.press({ key: 'fold-all' })
    expect(await labelOf(ui, 'fold-map:archive')).toContain('Rozwiń')
    await within(ui)
    await ui.unmount()
  })
})

describe('what the desktop draws: weight and characters (E4, live 2026-10-15)', () => {
  const box = (key: string, children: unknown[] = []) => ({ type: 'Box', props: { key }, children })
  const svg = (key: string, chars: number) => ({ type: 'Svg', props: { key, alt: key, source: `<svg>${'x'.repeat(chars)}</svg>` }, children: [] })
  test('the map of 2026-10-15 in the frame alone: under the weight, over the characters — not drawable', () => {
    // As measured live: weight 1 045, 64 hover drawings with 250 k of markup, a blank pane
    const tree = box('pane', [...Array.from({ length: 64 }, (_, i) => svg(`s${i}`, 3_900)), ...Array.from({ length: 700 }, (_, i) => box(`b${i}`))])
    expect(treeWeight(tree)).toBeLessThanOrEqual(DRAW_LIMIT) // the weight alone let it through
    expect(isDrawable(tree)).toBe(false)
  })
  test('the probe that drew: 250 k characters in ~210 elements, and 1 260 light elements (P-023 pkt 7)', () => {
    expect(isDrawable(box('pane', Array.from({ length: 200 }, (_, i) => box(`b${i}`, ['y'.repeat(1_200)]))))).toBe(true)
    expect(isDrawable(box('pane', Array.from({ length: 1_150 }, (_, i) => box(`b${i}`, ['z'.repeat(100)]))))).toBe(true)
  })
})
