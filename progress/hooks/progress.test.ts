import { describe, expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On, RenderNode, TurnStepResult } from 'claude-code'
import { agentCost } from './core/agents.mjs'
import { LETTERS } from './core/letters.mjs'
import { parseRecords } from './core/measure.mjs'
import { PRICING, parsePriceFile, priceAt, priceLists } from './core/pricing.mjs'
import { usd } from './fmt'

type Engine = Parameters<TestBody>[0]

const CWD = 'C:/proj'
const NOW = Date.parse('2026-10-09T12:00:00Z')
const SETTINGS = '# USTAWIENIA\n\nWersja RelAI: 2.7.1\n'
const CLAUDE = '# CLAUDE\n\nAktywny plan: [PANEL_CLAUDE](docs/plany/PANEL_CLAUDE/STATUS.md) — panel\n'
const STATUS = [
  '[PLAN.html](PLAN.html) · **ZAAKCEPTOWANY 2026-10-08**',
  '',
  '| Etap | Nazwa | Status | Prompt | Uwagi |',
  '|---|---|---|---|---|',
  '| E3 | Kolektor | ZREALIZOWANY 2026-10-08 | [PROMPT_ETAP_3.md](PROMPT_ETAP_3.md) | |',
  '| E9 | Postęp pracy i agenci na żywo | W TOKU | [PROMPT_ETAP_9.md](PROMPT_ETAP_9.md) | |',
].join('\r\n')
const PROMPT = '## Weryfikacja\n\n- [x] jeden\n- [x] dwa\n- [ ] trzy\n- [ ] cztery\n'
const AGENT = 'a2cdd79804dae736c'
const AGENT2 = 'b7e01f22c9d4a8e13'
const SESSION = 'session-1'
const MEASURE = `${CWD}/.claude/relai/pomiary/2026-10-09-${SESSION}.jsonl`

const rec = (agent: string | null, index: number, input: number, output: number) => JSON.stringify({
  v: 1, tool: 'claude-code', session: SESSION, turn: agent ? 'ta' : 'tm', index, agent, kind: 'step', model: 'claude-opus-5-5', at: NOW,
  input, cacheRead: 10_000, cacheWrite: 2_000, output, missing: null,
})

const FILES: Record<string, string> = {
  [`${CWD}/docs/USTAWIENIA.md`]: SETTINGS,
  [`${CWD}/CLAUDE.md`]: CLAUDE,
  [`${CWD}/docs/plany/PANEL_CLAUDE/STATUS.md`]: STATUS,
  [`${CWD}/docs/plany/PANEL_CLAUDE/PROMPT_ETAP_9.md`]: PROMPT,
}

const BAND = (bodyColumns = 140) => ({
  component: 'AbovePrompt' as const,
  props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns, scroll: { offset: 0, bodyRows: 9 }, view: {} },
})
const PANE = (bodyColumns = 100) => ({
  component: 'Pane' as const, requestId: 'relai-agents',
  props: { title: 'Agenci RelAI', isFocused: true, bodyColumns, placement: 'dock' as const, scroll: { offset: 0, bodyRows: 40 }, view: {} },
})

function world(on: On, files: Record<string, string>, here = CWD) {
  const disk: Record<string, string> = { ...files }
  const key = (path: string) => path.replace(/\\/g, '/')
  const n = { read: 0, opens: [] as string[] } // the files read; the panes opened
  const clock = mock.clock(on, { now: NOW })
  mock.store(on, {})
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: here }))
  on('session.id', () => ({ value: SESSION }))
  on('fs.exists', ($, e) => ({ value: key(e.path) in disk || Object.keys(disk).some((p) => p.startsWith(key(e.path) + '/')) }))
  on('fs.read', ($, e) => { n.read += 1; return key(e.path) in disk ? { value: disk[key(e.path)] ?? '' } : { deny: 'ENOENT ' + e.path } })
  // A file's time moves with its text: the same text, the same stamp
  const stampOf = (text: string) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
  on('fs.stat', ($, e) => {
    const k = key(e.path)
    if (k in disk) return { value: { kind: 'file' as const, size: (disk[k] ?? '').length, mtimeMs: stampOf(disk[k] ?? ''), isLink: false } }
    const below = Object.keys(disk).filter((p) => p.startsWith(k + '/'))
    if (below.length) return { value: { kind: 'dir' as const, size: 0, mtimeMs: stampOf(below.join('|')), isLink: false } }
    return { deny: 'ENOENT ' + e.path }
  })
  on('fs.list', ($, e) => {
    const dir = key(e.path ?? '') + '/'
    const below = Object.keys(disk).filter((p) => p.startsWith(dir)).map((p) => p.slice(dir.length))
    const names = [...new Set(below.map((r) => r.split('/')[0] ?? ''))]
    return { value: names.map((n) => ({ name: n, kind: below.includes(n) ? 'file' as const : 'dir' as const, size: 1, mtimeMs: 0, isLink: false })) }
  })
  on('ui.open', ($, e) => { n.opens.push(String((e as { id?: string }).id ?? '')); return { value: { isPlaced: true as const } } })
  on('ui.panes', () => ({ value: [] }))
  let spawns = 0
  const many = { on: false } // more than the two agents most tests start
  on('agent.spawn', () => ({ model: 'claude-opus-5-5', agentId: many.on ? `agent-${spawns++}` : spawns++ === 0 ? AGENT : AGENT2 }))
  on('turn.step', async function* ($, e) {
    const result: TurnStepResult = {
      turnId: e.turnId, index: e.index, answer: '', toolUses: [], stopReason: 'end_turn',
      usage: { input_tokens: 100, output_tokens: 50, cache_read_input_tokens: 20_000, cache_creation_input_tokens: 1_000, model: 'claude-opus-5-5' },
    }
    return result
  })
  on('turn.complete', ($, e) => ({ text: e.answer }))
  on('ui.render', { component: 'AbovePrompt' }, ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    return Box({ key: 'engine', children: [Text({ children: ['engine'] })] })
  })
  return { disk, clock, n, many }
}

async function start($: Engine) {
  await $.session.start({ cwd: CWD, surface: 'terminal', isInteractive: true })
}

const textOf = (node: RenderNode | undefined): string => node === undefined ? '' : typeof node === 'string' ? node
  : ((node as { children?: RenderNode[] }).children ?? []).map(textOf).join('')

// What a card says on the desktop: its words are drawn (Pixel Art card, AGENTS_KRABY 2026-10-23),
// so the alt of every drawing counts with the text
const seenOf = (node: RenderNode | undefined): string => node === undefined ? '' : [textOf(node),
  ...[...walkNodes(node)].filter((x) => typeof x !== 'string' && x.type === 'Svg').map((x) => String(((x as { props?: { alt?: string } }).props ?? {}).alt ?? ''))].join(' ')

// The narrowest the tree can be drawn, in columns (panel/hooks/theme.test.ts, the same instrument)
function minWidth(node: RenderNode): number {
  if (typeof node === 'string') return Math.max(0, ...node.split(/\s+/).map((w) => w.length))
  const p = (node.props ?? {}) as Record<string, unknown>
  if (node.type === 'Button') return String(p.label ?? '').length + (p.plain ? 0 : 4) // a plain one has no air of its own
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

function* walkNodes(node: RenderNode): Generator<RenderNode> {
  if (typeof node === 'string') return
  yield node
  for (const k of (node as { children?: RenderNode[] }).children ?? []) yield* walkNodes(k)
}
async function spawn($: Engine) {
  await $.agent.spawn({ subagentType: 'Explore', description: 'Sonda agenta', prompt: 'x' } as never).catch(() => undefined)
}

async function spawn2($: Engine) {
  await $.agent.spawn({ subagentType: 'Explore', description: 'Druga sonda', prompt: 'y' } as never).catch(() => undefined)
}

async function agentStep($: Engine, index: number) {
  const s = $.turn.step({ turnId: 'ta', index, model: 'claude-opus-5-5', messageCount: 1, agentId: AGENT })
  for await (const _chunk of s) { /* the chunks are the engine's */ }
  await s.result
}

describe('the agents pane', () => {
  test('an agent spawned shows as running, then finished, with its cost from the measurements', async ($, on) => {
    world(on, { ...FILES, [MEASURE]: [rec(null, 0, 500, 300), rec(AGENT, 0, 100, 50), rec(AGENT, 1, 200, 80)].join('\n') + '\n' })
    await start($)
    await spawn($)
    await agentStep($, 0)
    await spawn2($)
    const live = await $.ui.mount({ plugin: 'relai-progress', surface: 'vscode', ...PANE() })
    const card = seenOf(await live.find({ key: `agent-${AGENT}` }))
    expect(card).toContain('● działa')
    expect(card).toContain('Sonda agenta')
    expect(card).toContain('Opus 5.5')
    // opus 5.5 at $4 / $20 per million, read x0.05, a subagent's write x1.25:
    // (100 + 200) * 4 + 2 * 10000 * 0.2 + 2 * 2000 * 5 + (50 + 80) * 20 = 1200 + 4000 + 20000 + 2600 = 27800 per million
    expect(card).toContain('$0.03')
    await live.unmount()

    await $.turn.complete({ answer: 'raport', durationMs: 5000, isAborted: false, turnId: 'ta', agentId: AGENT, reason: 'answer' } as never)
    const after = await $.ui.mount({ plugin: 'relai-progress', surface: 'terminal', ...PANE() })
    const done = ((await after.find({ key: `agent-${AGENT}` }))?.text ?? "")
    expect(done).toContain('✓ zakończony')
    expect(done).toContain('$0.03')
    expect(textOf(await after.drawn())).toContain('1 zakończonych')
    await after.unmount()
    await $.turn.complete({ answer: 'raport', durationMs: 5000, isAborted: false, turnId: 'tb', agentId: AGENT2, reason: 'answer' } as never)
  })

  test('no measurement file is "brak pomiaru", never $0', async ($, on) => {
    world(on, FILES)
    await start($)
    await spawn($)
    const ui = await $.ui.mount({ plugin: 'relai-progress', surface: 'terminal', ...PANE() })
    const text = textOf(await ui.drawn())
    expect(text).toContain('brak pomiaru')
    expect(text).toContain('relai-panel jej nie mierzy')
    expect(text).not.toContain('$0')
    await ui.unmount()
  })

  test('a drawing that throws says so in the pane, never an empty pane (audit F3)', async ($, on) => {
    let isBroken = false
    const isFoldedGroups = (e: unknown) => (e as { plugin?: string }).plugin === 'relai-progress' && (e as { key?: string }).key === 'foldedGroups'
    on('state.get', ($, e, next) => (isBroken && isFoldedGroups(e) ? { deny: 'stan niedostępny' } as never : next(e)))
    world(on, FILES)
    await start($)
    await spawn($)
    const healthy = await $.ui.mount({ plugin: 'relai-progress', surface: 'desktop', ...PANE() })
    expect(await healthy.find({ key: `agent-${AGENT}` })).toBeTruthy()
    await healthy.unmount()
    isBroken = true
    for (const surface of ['desktop', 'terminal'] as const) {
      const ui = await $.ui.mount({ plugin: 'relai-progress', surface, ...PANE() })
      const text = textOf(await ui.drawn())
      expect(text).toContain('⚠ Panel agentów nie narysował się')
      expect(text).toContain('stan niedostępny')
      expect(text).toContain('/relai-agents')
      await ui.unmount()
    }
  })

  test('an agent on a model outside the price list is "brak ceny", not "brak pomiaru" (live 2026-10-09)', async ($, on) => {
    const unknown = (index: number) => rec(AGENT, index, 100, 50).replace('claude-opus-5-5', 'claude-sonnet-6')
    world(on, { ...FILES, [MEASURE]: [unknown(0), unknown(1)].join('\n') + '\n' })
    await start($)
    await spawn($)
    const ui = await $.ui.mount({ plugin: 'relai-progress', surface: 'terminal', ...PANE() })
    const card = (await ui.find({ key: `agent-${AGENT}` }))?.text ?? ''
    expect(card).toContain('brak ceny')
    expect(card).not.toContain('brak pomiaru')
    expect(card).not.toContain('$0')
    await ui.unmount()
  })

  // AUDYT_MODOW Z5 (CODE-01, CODE-11): the agents pane prices with the project's saved price list,
  // the same way the Costs tab of relai-panel does (priceAt over priceLists of cennik.json)
  test('an agent on a model only cennik.json prices costs what the Costs tab counts for it, with the list\'s date in the caption', async ($, on) => {
    // Rates per million tokens; the file's own cache rates, so no multiplier is involved
    // Saved twice: in force at NOW, and later than the built-in list, so the caption names the file's
    const models = { 'claude-sonnet-6': { input: 3, output: 15, read: 0.3, write5m: 3.75, write1h: 6 } }
    const PRICES = JSON.stringify({ v: 1, versions: [
      { date: '2026-10-09', source: 'test', from: NOW - 60_000, models },
      { date: '2027-01-02', source: 'test', from: PRICING.from + 1, models },
    ] })
    const sonnet = (index: number) => rec(AGENT, index, 200_000, 20_000).replace('claude-opus-5-5', 'claude-sonnet-6')
    const measured = [sonnet(0), sonnet(1)].join('\n') + '\n'
    const { n } = world(on, { ...FILES, [MEASURE]: measured, [`${CWD}/.claude/relai/panel/cennik.json`]: PRICES })
    await start($)
    await spawn($)
    // What the Costs tab computes for the same records (panel/hooks/register.tsx, priceWith)
    const lists = priceLists(parsePriceFile(PRICES).versions)
    const expected = agentCost(parseRecords(measured).records, AGENT, (r) => priceAt(r, lists))
    // By hand, a subagent's write lives 5 minutes: input 400 000 x $3 + read 20 000 x $0.3
    // + write 4 000 x $3.75 + output 40 000 x $15 = 1 200 000 + 6 000 + 15 000 + 600 000
    // = 1 821 000 per million = $1.821 → "$1.82"
    expect(Math.abs((expected?.usd ?? 0) - 1.821)).toBeLessThan(1e-9)
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await $.ui.mount({ plugin: 'relai-progress', surface, ...PANE() })
      const card = seenOf(await ui.find({ key: `agent-${AGENT}` }))
      expect(card).toContain(usd(expected?.usd ?? null))
      expect(card).toContain('$1.82')
      expect(card).not.toContain('brak ceny')
      expect(textOf(await ui.drawn())).toContain('cennik z 2027-01-02')
      await ui.unmount()
    }
    // A redraw does not read the price file again: its stamp has not moved
    const reads = n.read
    const again = await $.ui.mount({ plugin: 'relai-progress', surface: 'terminal', ...PANE() })
    expect(((await again.find({ key: `agent-${AGENT}` }))?.text ?? '')).toContain('$1.82')
    expect(n.read).toBe(reads)
    await again.unmount()
  })

  test('with cennik.json saved, a model in neither list stays "brak ceny dla …"', async ($, on) => {
    const PRICES = JSON.stringify({ v: 1, versions: [{
      date: '2026-10-09', source: 'test', from: NOW - 60_000,
      models: { 'claude-sonnet-5-5': { input: 3, output: 15 } },
    }] })
    const unknown = (index: number) => rec(AGENT, index, 100, 50).replace('claude-opus-5-5', 'claude-nowy-9-9')
    world(on, { ...FILES, [MEASURE]: [unknown(0), unknown(1)].join('\n') + '\n', [`${CWD}/.claude/relai/panel/cennik.json`]: PRICES })
    await start($)
    await spawn($)
    const ui = await $.ui.mount({ plugin: 'relai-progress', surface: 'terminal', ...PANE() })
    const card = (await ui.find({ key: `agent-${AGENT}` }))?.text ?? ''
    expect(card).toContain('brak ceny dla')
    expect(card).not.toContain('$')
    await ui.unmount()
  })

  test('an unreadable cennik.json prices with the built-in list and says the error in words', async ($, on) => {
    world(on, { ...FILES, [MEASURE]: rec(AGENT, 0, 100, 50) + '\n', [`${CWD}/.claude/relai/panel/cennik.json`]: '{ to nie json' })
    await start($)
    await spawn($)
    const ui = await $.ui.mount({ plugin: 'relai-progress', surface: 'terminal', ...PANE() })
    const text = textOf(await ui.drawn())
    expect(text).toContain('.claude/relai/panel/cennik.json nie jest JSON-em')
    expect(text).toContain(`cennik z ${PRICING.date}`)
    // opus 5.5 is in the built-in list: 100 x 4 + 10 000 x 0.2 + 2 000 x 5 + 50 x 20 = 13 400 per million
    expect(((await ui.find({ key: `agent-${AGENT}` }))?.text ?? '')).toContain('$0.01')
    await ui.unmount()
  })

  // AGENTS_KRABY P4: the pane is RelAI Agents — agents only; the stage's progress stands in relai-panel's plan bar
  test('the pane speaks the RelAI motif: one heading, the agent as its role, no section of the stage', async ($, on) => {
    world(on, { ...FILES, [MEASURE]: rec(AGENT, 0, 100, 50) + '\n' })
    await start($)
    await spawn($)
    const term = await $.ui.mount({ plugin: 'relai-progress', surface: 'terminal', ...PANE() })
    const text = textOf(await term.drawn())
    expect(text).toContain('Agenci sesji')
    expect(text).toContain('Lis Leon · Analityk') // Explore is the analyst, the first name of its pool
    // Negative proof: the stage in progress (PANEL_CLAUDE E9) is nowhere in the pane
    expect(text).not.toContain('Postęp etapu')
    expect(text).not.toContain('punktów')
    expect(await term.find({ key: 'tasks-card' })).toBeUndefined()
    await term.unmount()
    const gui = await $.ui.mount({ plugin: 'relai-progress', surface: 'vscode', ...PANE() })
    const card = await gui.find({ key: `agent-${AGENT}` })
    expect(card?.props.backgroundColor).toBeUndefined() // no fill of its own since E4: the pane's ground shows through
    // Calibration 2026-10-23: the frame drawn under the card first, a Box frame on the switch
    expect(card?.props.borderStyle).toBeUndefined()
    expect(card?.props.position).toBe('relative')
    expect(await gui.find({ key: 'frame' })).toBeDefined()
    await gui.press({ key: 'frame-switch' })
    expect((await gui.find({ key: `agent-${AGENT}` }))?.props.borderStyle).toBe('round')
    expect(await gui.find({ key: 'frame' })).toBeUndefined()
    // Negative proof: the hidden copy that sizes a drawn frame is gone with it
    expect(await gui.find({ key: 'body~u' })).toBeUndefined()
    await gui.unmount()
  })

  test('the card draws the agent\'s character and name, what it does now, its figures and every step on a press', async ($, on) => {
    world(on, { ...FILES, [MEASURE]: rec(AGENT, 0, 100, 50) + '\n' })
    on('tool.call', { tool: ['Read', 'Grep'] }, () => ({ result: 'ok' }) as never)
    await start($)
    await spawn($)
    for (const [i, f] of ['a.md', 'b.md', 'c.md', 'd.md', 'e.md'].entries()) {
      await $.tool.call({ tool: i === 4 ? 'Grep' : 'Read', ...(i === 4 ? { pattern: 'roleOf' } : { file_path: `${CWD}/docs/${f}` }), agentId: AGENT } as never)
    }
    await new Promise((r) => setTimeout(r, 0))
    const gui = await $.ui.mount({ plugin: 'relai-progress', surface: 'vscode', ...PANE() })
    const svgs = [...walkNodes(await gui.drawn())].filter((x) => typeof x !== 'string' && x.type === 'Svg')
    const alts = svgs.map((x) => String(((x as { props?: { alt?: string } }).props ?? {}).alt ?? ''))
    expect(alts.every((a) => a.length > 0)).toBe(true) // every drawing has its alt (P-042)
    expect(alts).toContain('Lis Leon, lis — Analityk, kolor gliniany')
    const pet = svgs.find((x) => String(((x as { props?: { source?: string } }).props ?? {}).source ?? '').includes('class="af-breathe"'))
    expect(pet).toBeDefined() // a running agent's figure moves
    // The name in drawn letters: its first one is an L
    expect(svgs.some((x) => String(((x as { props?: { source?: string } }).props ?? {}).source ?? '').includes(`d="${LETTERS.L?.[0]}"`))).toBe(true)
    const card = seenOf(await gui.find({ key: `agent-${AGENT}` }))
    expect(card).toContain('▶ Szuka „roleOf”') // what it does now, under its task
    expect(card).toContain('Analityk')
    for (const cell of ['ModelOpus 5.5', 'Kroki5', 'Koszt$0.01', 'Czas']) expect(card).toContain(cell) // the figures' grid
    // The steps one short press away, also while the agent runs (live 2026-10-23)
    const label = async (key: string) => String((await gui.find({ key }))?.props.label ?? '')
    expect(await label(`steps-${AGENT}`)).toBe('▾')
    expect((await gui.find({ key: `steps-${AGENT}` }))?.props.plain).toBe(true) // a chevron, not a big button
    expect(card).not.toContain('a.md')
    await gui.press({ key: `steps-${AGENT}` })
    expect(await label(`steps-${AGENT}`)).toBe('▴')
    const open = seenOf(await gui.find({ key: `agent-${AGENT}` }))
    expect(open).toContain('a.md')
    expect(open).toContain('odczyt')
    await gui.press({ key: `steps-${AGENT}` })
    expect(await label(`steps-${AGENT}`)).toBe('▾')
    await gui.unmount()
    const term = await $.ui.mount({ plugin: 'relai-progress', surface: 'terminal', ...PANE() })
    await term.press({ key: `steps-${AGENT}` })
    const all = textOf(await term.find({ key: `agent-${AGENT}` }))
    expect(all).toContain('a.md') // every step, its kind and its folder
    expect(all).toContain('odczyt')
    expect(all).toContain('docs')
    await term.unmount()
  })

  test('agents stand in groups, each folds on a press; a finished one stands still', async ($, on) => {
    world(on, { ...FILES, [MEASURE]: rec(AGENT, 0, 100, 50) + '\n' })
    await start($)
    await spawn($)
    await $.turn.complete({ answer: 'raport', durationMs: 5000, isAborted: false, turnId: 'ta', agentId: AGENT, reason: 'answer' } as never)
    await spawn2($)
    const gui = await $.ui.mount({ plugin: 'relai-progress', surface: 'vscode', ...PANE() })
    const label = async (key: string) => String((await gui.find({ key }))?.props.label ?? '')
    const drawn = textOf(await gui.drawn())
    expect(await label('fold-running')).toBe('▾ Działają · 1')
    expect(await label('fold-done')).toBe('▾ Zakończeni · 1')
    expect(drawn).toContain('Koszt agentów')
    expect(drawn).toContain('Czas pracy')
    const done = await gui.find({ key: `agent-${AGENT}` })
    const still = [...walkNodes(done as RenderNode)].find((x) => typeof x !== 'string' && x.type === 'Svg' && String((x.props as { source?: string }).source ?? '').includes('id="af-art"'))
    expect(still).toBeDefined()
    expect(String((still as { props?: { source?: string } })?.props?.source ?? '')).not.toContain('class="af-')
    await gui.press({ key: 'fold-done' })
    expect(await gui.find({ key: `agent-${AGENT}` })).toBeUndefined()
    expect(await label('fold-done')).toBe('▸ Zakończeni · 1')
    await gui.press({ key: 'fold-done' })
    expect(await gui.find({ key: `agent-${AGENT}` })).toBeDefined()
    await gui.unmount()
  })

  test('the pane with a running and a finished agent fits a narrow split pane (40 columns) and a full one', async ($, on) => {
    world(on, FILES)
    await start($)
    await spawn($)
    await $.turn.complete({ answer: 'raport', durationMs: 5000, isAborted: false, turnId: 'ta', agentId: AGENT, reason: 'answer' } as never)
    await spawn2($)
    for (const surface of ['terminal', 'desktop'] as const) for (const cols of [40, 100]) {
      const ui = await $.ui.mount({ plugin: 'relai-progress', surface, ...PANE(cols) })
      expect(minWidth(await ui.drawn())).toBeLessThanOrEqual(cols)
      await ui.unmount()
    }
  })

  test('the pane follows the app\'s look: texts and frames in theme keys, no fill of its own (E4, live 2026-10-15)', async ($, on) => {
    // Live 2026-10-15 (WYGLAD_PANELU E4): in the light app the list of points stood on a dark card
    // with light words, the words under it light on white (DESIGN.md 2: tło w Box — brak albo klucz)
    world(on, { ...FILES, [MEASURE]: rec(AGENT, 0, 100, 50) + '\n' })
    await start($)
    await spawn($)
    const raw: string[] = []
    const walk = (n: unknown): void => {
      if (Array.isArray(n)) { n.forEach(walk); return }
      if (!n || typeof n !== 'object' || !('type' in n)) return
      const x = n as { type: string, props?: Record<string, unknown>, children?: unknown }
      const p = x.props ?? {}
      for (const k of ['color', 'backgroundColor', 'borderColor']) if (typeof p[k] === 'string' && String(p[k]).startsWith('#')) raw.push(`${x.type}.${k}=${String(p[k])}`)
      walk(x.children)
    }
    // The trail look on the desktop, the cards of before on the other two
    for (const surface of ['desktop', 'vscode', 'terminal'] as const) {
      const gui = await $.ui.mount({ plugin: 'relai-progress', surface, ...PANE() })
      walk(await gui.drawn())
      expect([surface, raw]).toEqual([surface, []])
      await gui.unmount()
    }
  })
})

// USPRAWNIENIA_PANELU E8, Aneks C: the agents have a bar of their own, only in a session that has them; the stage's
// progress stands in relai-panel's plan bar
describe('the agents bar', () => {
  const sources = (node: RenderNode) => [...walkNodes(node)].filter((x) => typeof x !== 'string' && x.type === 'Svg').map((x) => String((x as { props?: { source?: string } }).props?.source ?? ''))

  test('no agents, no bar; the first one brings it, above what the engine draws, and no tick reads a file', async ($, on) => {
    const { clock, n } = world(on, FILES)
    await start($)
    const before = await $.ui.mount({ plugin: 'relai-progress', surface: 'desktop', ...BAND() })
    expect(textOf(await before.drawn())).toBe('engine')
    await before.unmount()
    await spawn($)
    const reads = n.read
    await clock.advance(60_000)
    expect(n.read).toBe(reads)
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await $.ui.mount({ plugin: 'relai-progress', surface, ...BAND() })
      expect(await ui.find({ key: 'engine' })).toBeDefined()
      expect(await ui.find({ key: 'relai-agents-bar' })).toBeDefined()
      expect(await ui.find({ key: `agent-${AGENT}` })).toBeDefined()
      expect(await ui.find({ key: 'sections' })).toBeUndefined()
      await ui.unmount()
    }
  })

  test('open: the agents in their sections and one card; a press on another changes the card and nothing else', async ($, on) => {
    world(on, { ...FILES, [MEASURE]: rec(AGENT, 0, 100, 50) + '\n' })
    await start($)
    await spawn($)
    await $.turn.complete({ answer: 'raport', durationMs: 5000, isAborted: false, turnId: 'ta', agentId: AGENT, reason: 'answer' } as never)
    await spawn2($)
    const ui = await $.ui.mount({ plugin: 'relai-progress', surface: 'desktop', ...BAND() })
    await ui.press({ key: 'agents-toggle' })
    expect(await ui.find({ key: 'section-running' })).toBeDefined()
    expect(await ui.find({ key: 'section-done' })).toBeDefined()
    expect(await ui.find({ key: 'section-broken' })).toBeUndefined()
    expect(await ui.find({ key: `card-${AGENT2}` })).toBeDefined() // the one at work first
    const width = (await ui.find({ key: 'section-running' }))?.props.width
    await ui.press({ key: `tile-${AGENT}` })
    expect(await ui.find({ key: `card-${AGENT2}` })).toBeUndefined()
    const card = seenOf(await ui.find({ key: `card-${AGENT}` }))
    for (const word of ['Lis Leon', 'Analityk', 'skończył', 'koszt $0.01', 'model Opus 5.5']) expect(card).toContain(word)
    // The model is an object of the row, the robot, not a quiet word by the name (Łukasz, 2026-12-23)
    const drawn = [...walkNodes((await ui.find({ key: `card-${AGENT}` })) as RenderNode)].flatMap((x) => (typeof x !== 'string' && x.type === 'Svg' ? [String((x as { props?: { source?: string } }).props?.source ?? '')] : []))
    const isInWords = textOf((await ui.find({ key: `card-${AGENT}` })) as RenderNode).includes('model Opus 5.5') // the bar of words of an older app
    expect(isInWords || drawn.some((svg) => svg.includes('<title>Model: Opus 5.5</title>'))).toBe(true)
    expect((await ui.find({ key: 'section-running' }))?.props.width).toBe(width)
    await ui.press({ key: 'agents-toggle' })
    expect(await ui.find({ key: 'sections' })).toBeUndefined()
    await ui.unmount()
  })

  test('agents broken off have a section of their own, and past the room a tile counts the rest and opens the pane', async ($, on) => {
    const { n, many } = world(on, FILES)
    await start($)
    many.on = true
    for (let i = 0; i < 14; i += 1) await spawn($)
    for (const [id, reason] of [['agent-0', 'aborted'], ['agent-1', 'error']]) await $.turn.complete({ answer: '', durationMs: 5000, isAborted: reason === 'aborted', turnId: 'ta', agentId: id, reason } as never)
    const ui = await $.ui.mount({ plugin: 'relai-progress', surface: 'desktop', ...BAND() })
    await ui.press({ key: 'agents-toggle' })
    expect(await ui.find({ key: 'section-done' })).toBeUndefined()
    const broken = await ui.find({ key: 'section-broken' })
    expect([...walkNodes(broken as RenderNode)].filter((x) => typeof x !== 'string' && x.type === 'Button').length).toBe(2)
    await ui.press({ key: 'more-running' })
    expect(n.opens).toEqual(['relai-agents'])
    await ui.unmount()
  })

  test('the bars of RelAI stand plan, agents, cache; the rows of other plugins keep their places', async ($, on) => {
    world(on, FILES)
    const seen: string[] = [] // in one part or in several, with a path between them (band.test.ts of the panel)
    on('ui.render', { component: 'AbovePromptList' }, ($, e) => {
      seen.push(...((e.props as { rows?: { plugin: string }[] }).rows ?? []).map((r) => r.plugin))
      return $.ui.resolve(e).Box({ children: [] })
    })
    await start($)
    const rows = ['relai-cache-keeper', 'other', 'relai-progress', 'relai-panel'].map((plugin) => ({ plugin, key: plugin }))
    const ui = await $.ui.mount({ plugin: 'relai-progress', surface: 'desktop', component: 'AbovePromptList', props: { rows, hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 140, scroll: { offset: 0, bodyRows: 9 }, view: {} } } as never)
    await ui.drawn()
    expect(seen).toEqual(['relai-panel', 'other', 'relai-progress', 'relai-cache-keeper'])
    await ui.unmount()
  })

  test('the bar of words, closed and open, fits 40, 70 and 140 columns', async ($, on) => {
    world(on, FILES)
    await start($)
    await spawn($)
    await spawn2($)
    for (const isOpen of [false, true]) for (const columns of [40, 70, 140]) {
      const ui = await $.ui.mount({ plugin: 'relai-progress', surface: 'terminal', ...BAND(columns) })
      if (isOpen && !(await ui.find({ key: 'sections' }))) await ui.press({ key: 'agents-toggle' })
      expect(Boolean(await ui.find({ key: 'sections' }))).toBe(isOpen)
      expect(minWidth(await ui.drawn())).toBeLessThanOrEqual(columns)
      await ui.unmount()
    }
  })

  test('a press on a figure of the closed bar opens it on that agent; "Panel" opens the pane', async ($, on) => {
    const { n } = world(on, FILES)
    await start($)
    await spawn($)
    await spawn2($)
    const ui = await $.ui.mount({ plugin: 'relai-progress', surface: 'desktop', ...BAND() })
    await ui.press({ key: `agent-${AGENT}` })
    expect(await ui.find({ key: `card-${AGENT}` })).toBeDefined()
    await ui.press({ key: 'agents-pane' })
    expect(n.opens).toEqual(['relai-agents'])
    await ui.unmount()
  })

  test('closed, no figures in money: the costs are read only once the bar is open', async ($, on) => {
    const { n } = world(on, { ...FILES, [MEASURE]: rec(AGENT, 0, 100, 50) + '\n' })
    await start($)
    await spawn($)
    const reads = n.read
    const ui = await $.ui.mount({ plugin: 'relai-progress', surface: 'desktop', ...BAND() })
    expect(n.read).toBe(reads)
    await ui.press({ key: 'agents-toggle' })
    expect(n.read).toBeGreaterThan(reads)
    await ui.unmount()
  })

  test('texts and frames in theme keys, every drawing for both looks, at each width', async ($, on) => {
    world(on, FILES)
    await start($)
    await spawn($)
    await spawn2($)
    const ui = await $.ui.mount({ plugin: 'relai-progress', surface: 'desktop', ...BAND() })
    await ui.press({ key: 'agents-toggle' })
    await ui.unmount()
    for (const columns of [40, 70, 140]) {
      const at = await $.ui.mount({ plugin: 'relai-progress', surface: 'desktop', ...BAND(columns) })
      const tree = await at.drawn()
      for (const x of walkNodes(tree)) {
        const props = (typeof x === 'string' ? {} : x.props ?? {}) as Record<string, unknown>
        for (const k of ['color', 'backgroundColor', 'borderColor']) expect(String(props[k] ?? '')).not.toContain('#')
      }
      const drawn = sources(tree)
      if (!drawn.length) expect(await at.find({ key: 'section-running' })).toBeDefined() // an older app: the bar of words
      else expect(drawn.length).toBeGreaterThan(4)
      expect(Math.max(0, ...drawn.map((d) => d.length))).toBeLessThan(131_072)
      await at.unmount()
    }
  })
})

describe('the command', () => {
  const RUN = { command: 'relai-agents', args: '' }

  test('the command opens the pane, also from a session whose shell stands in a subfolder (E9, P-021)', async ($, on) => {
    const { n } = world(on, FILES, `${CWD}/.claude/relai/work/PANEL_CLAUDE/E9`)
    await start($)
    const said = await $.command.run(RUN as never)
    expect(JSON.stringify(said)).toContain('Panel agentów otwarty.')
    expect(n.opens).toEqual(['relai-agents'])
  })

  test('outside a RelAI project the command says so and opens nothing', async ($, on) => {
    const { n } = world(on, { [`${CWD}/docs/USTAWIENIA.md`]: '# inny projekt\n' })
    await start($)
    const said = await $.command.run(RUN as never)
    expect(JSON.stringify(said)).toContain('nie jest projektem RelAI')
    expect(n.opens).toEqual([])
  })
})

test('an English project: its settings make it a RelAI one and the pane takes its language', async ($, on) => {
  const { [`${CWD}/docs/USTAWIENIA.md`]: _polish, ...rest } = FILES
  world(on, { ...rest, [`${CWD}/docs/SETTINGS.md`]: '# SETTINGS\n\n**RelAI version:** 3.13.1\n' })
  await start($)
  await spawn($)
  const ui = await $.ui.mount({ plugin: 'relai-progress', surface: 'terminal', ...PANE() })
  const said = JSON.stringify(await ui.drawn())
  expect(said).toContain('Agents of the session')
  expect(said).not.toContain('Agenci sesji')
  await ui.unmount()
})
