// The edges of "Koszty" (USPRAWNIENIA_PANELU E6, part A; written by the stage's tester): broken and extreme data, quick
// presses, a session changed under an open part, data coming in during a turn, narrow and wide panes, long and hostile
// names, the state of 0.26.1. What the tab does with ordinary data is told by costs-tab.test.ts.

import { describe, expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'
import { MEASURES, breakdownOf, buttonsOf, costsWorld, heard, keysOf, leftBehind, ledger, measured, openPart, openParts, readAll, routed, saved, splitBy } from './costs-fixture'
import type { CostsGiven } from './costs-fixture'
import { CARDS } from './cost-rows'
import { compactThreshold, contextUse } from './core/context-use.mjs'
import { fileName, serializeRecords, stepRecord } from './core/measure.mjs'
import type { ApiUsage, MeasureRecord } from './core/measure.mjs'
import { sceneCosts } from './core/scene-costs.mjs'
import { NOW, P, drawings, has, isDrawingEngine, mount, open, sceneSays, step, within } from './tabs-fixture'
import type { Engine, Ui } from './tabs-fixture'

const USAGE: ApiUsage = { input_tokens: 1000, cache_read_input_tokens: 100_000, cache_creation_input_tokens: 0, output_tokens: 1000 }
type Given = { model?: string, agent?: string | null, stage?: string, usage?: ApiUsage | null }
const request = (i: number, o: Given = {}): MeasureRecord => stepRecord({
  session: 'session-1', turn: `t${i}`, index: 0, agent: o.agent ?? null, model: o.model ?? 'claude-opus-5-6', at: NOW - (i + 1) * 60_000,
  usage: o.usage === undefined ? USAGE : o.usage, stage: o.stage ?? 'PANEL_X/E1', task: null })
const requests = (...all: MeasureRecord[]) => ({ [`${MEASURES}/${fileName(new Date(NOW), 'session-1')}`]: serializeRecords(all) })
const FILES = { ...measured({ agents: 4, stages: 3, calls: 40, models: 3 }), ...ledger(saved('a1', 64900, 267)) }

const NONSENSE = /NaN|undefined|Infinity|\bnull\b|\[object/
const partOf = async (ui: Ui, id: string) => heard(await ui.find({ key: `costs-${id}` })).replaceAll(String.fromCharCode(0xa0), ' ')
async function openCosts($: Engine, columns = 94, surface: 'desktop' | 'terminal' | 'vscode' = 'terminal'): Promise<Ui> {
  const ui = await open($, columns, surface)
  await ui.press({ key: 'tab-costs' })
  return ui
}
const endTurn = ($: Engine, turnId: string) => $.turn.complete({ answer: 'ok', durationMs: 1, isAborted: false, turnId, reason: 'answer' } as never)

describe('what the engine says of the context, broken in every way', () => {
  const used = (id: string | undefined, tokens: unknown, kind = 'used') => ({ id, kind, name: 'English', tokens })
  const about = (categories: unknown, more: Record<string, unknown> = {}) => contextUse({ rawMaxTokens: 1000, isAutoCompactEnabled: true, autoCompactThreshold: 900, categories, ...more })

  test('no answer, no window or no row it knows: nothing to show', () => {
    for (const nothing of [undefined, null, 'text', 7, {}, []]) expect(contextUse(nothing)).toBe(null)
    for (const rawMaxTokens of [0, -5, NaN, Infinity, '1000', undefined]) expect(about([used('messages', 5)], { rawMaxTokens })).toBe(null)
    for (const categories of [undefined, null, 'x', [], [null, 3], [used(undefined, 5)], [used('new_kind', 5)], [used('messages', 5, 'free')]]) expect(about(categories)).toBe(null)
  })

  test('a row without a size, below zero or not a number takes no room; an unknown one goes to "Pozostałe"', () => {
    const u = about([used('messages', 300), used('skills', -50), used('memory_files', undefined), used('mcp_tools', NaN), used('system_tools', '80'), used('new_kind', 20), used('constructor', 10), used('free_space', 9999, 'free'), used('later', 9999, 'deferred')])!
    expect(u.rows).toEqual([{ id: 'messages', name: 'Rozmowa', tokens: 300 }, { id: 'other', name: 'Pozostałe', tokens: 30 }])
    expect(u.used).toBe(330)
  })

  test('the heaviest things: broken lists are passed over, a tool that waits outside the window is left out', () => {
    const u = about([used('messages', 300)], {
      memoryFiles: [null, { tokens: 9 }, { path: 'C:\\x\\<b>&.md', tokens: 50 }, { path: 'a/b.md', tokens: -4 }], mcpTools: 'none', agents: [{ agentType: 'a', tokens: NaN }], skills: null,
      messageBreakdown: { toolCallsByType: [{ name: 'Read', callTokens: 5, resultTokens: null }], userMessageTokens: 60, attachmentsByType: [{ name: 'prompt_snapshot', tokens: 900 }] },
    })!
    expect(u.heaviest).toEqual([{ kind: 'person', name: 'Twoje wiadomości', tokens: 60 }, { kind: 'rules', name: '<b>&.md', tokens: 50 }, { kind: 'tool', name: 'Read', tokens: 5 }])
    expect(about([used('messages', 1)], { mcpTools: [{ name: 'mcp__s__t', tokens: 5, isLoaded: false }], messageBreakdown: 'x' })!.heaviest).toEqual([])
  })

  test('the percent of compaction: 0, 150 and "abc" are no setting; a real one only brings the point nearer', () => {
    for (const none of [undefined, '', '0', '-5', '150', 'abc', 'NaN']) expect(compactThreshold(967_000, none)).toBe(967_000)
    expect(compactThreshold(967_000, '50')).toBe(490_000)
    expect(compactThreshold(967_000, '100')).toBe(967_000)
    for (const unknown of [undefined, null, 0, -1, NaN, '967000']) expect(compactThreshold(unknown, '50')).toBe(null)
  })

  for (const [pct, said] of [['0', '967k'], ['150', '967k'], ['abc', '967k'], ['10', 'Claude skróci rozmowę przy najbliższej okazji.']] as const) test(`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE = ${pct} on the tab`, async ($, on) => {
    costsWorld(on, {}, { breakdown: breakdownOf(), env: { CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: pct } })
    const ui = await openCosts($)
    if (!(await has(ui, 'costs-context'))) return expect(await isDrawingEngine($)).toBe(false)
    await openPart(ui, 'context')
    expect(await partOf(ui, 'context')).toContain(said)
  })

  test('every share is of the window, not of what is taken; a thing beside its own size', async ($, on) => {
    costsWorld(on, {}, { breakdown: breakdownOf() })
    const ui = await openCosts($)
    if (!(await has(ui, 'costs-context'))) return
    await openPart(ui, 'context')
    const words = await partOf(ui, 'context')
    for (const row of ['Rozmowa · około 138k tokenów · 14 %', 'Opisy narzędzi · około 30.8k tokenów · 3 %', 'Read · narzędzie: wywołania i wyniki · około 72.0k · 7 %']) expect(words).toContain(row)
  })

  test('more than the window, no threshold, huge sizes: figures a person can read', async ($, on) => {
    const b = breakdownOf()
    costsWorld(on, {}, { breakdown: { ...b, rawMaxTokens: 100_000, autoCompactThreshold: undefined, categories: b.categories.map((c) => (c.id === 'messages' ? { ...c, tokens: 1e12 } : c)) } })
    const ui = await openCosts($, 94, 'desktop')
    if (!(await has(ui, 'costs-context'))) return
    await openPart(ui, 'context')
    const words = await partOf(ui, 'context')
    expect(words).not.toMatch(NONSENSE)
    expect(words).not.toContain('przy około')
    expect(await has(ui, 'pane-error')).toBe(false)
  })

  test('a section that goes away while it stands open leaves the other parts to open', async ($, on) => {
    const host = costsWorld(on, FILES, { breakdown: breakdownOf() })
    const ui = await openCosts($)
    if (!(await has(ui, 'costs-context'))) return
    await openPart(ui, 'context')
    host.given.breakdown = { ...breakdownOf(), rawMaxTokens: 0 }
    await endTurn($, 't1')
    expect(await has(ui, 'costs-context')).toBe(false)
    expect(await has(ui, 'pane-error')).toBe(false)
    await openPart(ui, 'spent')
    expect(await openParts(ui)).toEqual(['spent'])
  })
})

describe('figures that are missing, below zero or out of measure', () => {
  // [what, files, what the host says] — the whole tab is read on two surfaces
  const cases: readonly [string, Record<string, string>, CostsGiven][] = [
    ['an empty session', {}, { cost: null, limits: [] }],
    ['limits that are no numbers', FILES, { limits: [{ kind: 'five_hour', percentUsed: null }, { kind: 'seven_day', percentUsed: NaN }, { kind: 'other', percentUsed: 5 }] }],
    ['requests without usage', requests(request(0, { usage: null }), request(1, { usage: null })), { cost: null }],
    ['a file of broken lines', { [`${MEASURES}/${fileName(new Date(NOW), 'session-1')}`]: '{"v":1\nnull\n[]\n"x"\n' }, {}],
    ['huge counts', requests(request(0, { usage: { input_tokens: 1e15, output_tokens: 1e15 } })), { cost: { usd: 1e9 } }],
    ['a ledger of strange lines', ledger(saved('s1', 0, 0), saved('s2', 5e9, 1), JSON.stringify({ ts: 'never', session: 'session-1', tool_use_id: 's3', mod: 'x', action: 'y' }), 'null', '[]'), {}],
  ]
  for (const [what, files, given] of cases) for (const surface of ['desktop', 'terminal'] as const) test(`${what} (${surface}): every part opens and says no nonsense`, async ($, on) => {
    costsWorld(on, files, given)
    const { words, trees } = await readAll(await open($, 94, surface))
    expect(words).not.toMatch(NONSENSE)
    for (const tree of trees) expect(['pane-error', 'pane-heavy'].filter((k) => keysOf(tree).has(k))).toEqual([])
  })

  test('the counter of Claude Code that is not a number is no cost: the measured sum stands', async ($, on) => {
    costsWorld(on, FILES, { cost: { usd: NaN } })
    expect(heard(await (await openCosts($)).drawn())).not.toMatch(NONSENSE)
  })

  test('a counter lower than what the panel measured does not "agree" with it', async ($, on) => {
    // As when the counter starts anew and the session's file goes on: 0.10 beside a measured 0.59
    costsWorld(on, FILES, { cost: { usd: 0.1 } })
    const words = await partOf(await openCosts($), 'spent')
    expect(words).toContain('$0.59')
    expect(words).not.toContain('zgadza się')
  })

  test('a model without a price: its cost is not known, never a zero', async ($, on) => {
    costsWorld(on, requests(request(0, { model: 'claude-nieznany-9-9' })), { cost: null })
    const ui = await openCosts($)
    for (const split of ['stages', 'parts'] as const) {
      await splitBy(ui, split)
      expect((await partOf(ui, 'spent')).match(/\$0(?![.\d])/g) ?? []).toEqual([])
    }
  })

  test('a price missing for one of two models: the sum says it is partial, the row says it has no price', async ($, on) => {
    costsWorld(on, requests(request(0), request(1, { model: 'claude-nieznany-9-9' })), { cost: null })
    const ui = await openCosts($)
    await splitBy(ui, 'models')
    const words = await partOf(ui, 'spent')
    expect(words).toContain('suma częściowa')
    expect(words).toMatch(/claude-nieznany-9-9[^$]*brak ceny/)
    expect(heard(await ui.drawn())).toContain('1 model bez ceny')
  })

  test('mods that made the text longer: the milestone does not show a loss as a saving', async ($, on) => {
    costsWorld(on, ledger(saved('n1', 100, 900_000)))
    const ui = await openCosts($)
    // 899 900 tokens more at the price of the input: dollars lost, not "less than a cent" saved
    const milestone = (await partOf(ui, 'saved')).split('▸')[0]!
    expect(milestone).not.toContain('<$0.01')
    expect(milestone).toContain('−')
  })

  test('the same loss inside the part: the tile of the estimate has its sign', async ($, on) => {
    costsWorld(on, ledger(saved('n1', 100, 900_000)))
    const ui = await openCosts($)
    await openPart(ui, 'saved')
    const words = await partOf(ui, 'saved')
    expect(words).toMatch(/Bilans: ~−\$/)
    expect(words).not.toContain('szacunek: ~<$0.01')
  })

  test('a loss without any helper is not laid on the helpers', async ($, on) => {
    costsWorld(on, ledger(saved('n1', 100, 900_000)))
    const ui = await openCosts($)
    await openPart(ui, 'saved')
    const words = await partOf(ui, 'saved')
    expect(words).toContain('zmierzone, żaden nie pracował')
    expect(words).not.toContain('pomocnicy kosztowali więcej')
  })

  test('a limit used below zero or past the whole stays between 0 and 100 %', async ($, on) => {
    costsWorld(on, FILES, { limits: [{ kind: 'five_hour', percentUsed: -10 }, { kind: 'seven_day', percentUsed: 140, resetsAt: 'not a date' }] })
    const ui = await openCosts($, 94, 'desktop')
    const said = await sceneSays(ui)
    expect(said).toContain('Limit tygodnia: zostało 0 %')
    expect(said).not.toContain('110 %')
    expect(await partOf(ui, 'limits')).not.toContain('110 %')
  })

  test('every dollar on the tab comes from the data: a closed list', async ($, on) => {
    // One request of Opus 5.6 and one record of 200 000 tokens kept away, no counter: the prices of the list alone.
    // $0 the helpers, none worked; <$0.01 the new text; $0.02 the cached text, the answer; $0.04 the whole request;
    // $0.38 kept by the cache, $0.40 without it; $0.80 the estimate of the savings, and its balance
    costsWorld(on, { ...requests(request(0)), ...ledger(saved('a1', 200_000, 0)) }, { cost: null })
    const { words } = await readAll(await open($, 94, 'terminal'))
    const said = [...new Set(words.match(/[−<]?\$[\d.]*\d/g) ?? [])].sort()
    expect(said).toEqual(['$0', '$0.02', '$0.04', '$0.38', '$0.40', '$0.80', '<$0.01'])
    // Each beside its own words: two figures that changed places pass the list above
    for (const pair of ['Wydane ($0.04)', 'Zaoszczędzone (~$0.80)', 'Zmierzone przez panel: $0.04', 'oszczędność $0.38', 'wyszło $0.02 zamiast $0.40 bez pamięci podręcznej', 'szacunek: ~$0.80', 'Koszt pomocników: $0.', 'Bilans: ~$0.80']) expect(words).toContain(pair)
  })
})

describe('quick presses', () => {
  test('two milestones pressed one after another, neither waiting: one part stands open, the later one', async ($, on) => {
    costsWorld(on, FILES)
    const ui = await openCosts($)
    await Promise.all([ui.press({ key: 'fold-costs:saved' }), ui.press({ key: 'fold-costs:limits' })])
    expect(await openParts(ui)).toEqual(['limits'])
    await Promise.all([ui.press({ key: 'fold-costs:pricing' }), ui.press({ key: 'fold-costs:spent' }), ui.press({ key: 'fold-costs:saved' })])
    expect(await openParts(ui)).toEqual(['saved'])
  })

  test('two ways of splitting pressed at once: the later one, and one chosen button', async ($, on) => {
    costsWorld(on, FILES)
    const ui = await openCosts($)
    await Promise.all([ui.press({ key: 'cost-split-models' }), ui.press({ key: 'cost-split-turns' })])
    const keys = keysOf(await ui.drawn())
    expect(['cost-stages', 'cost-models', 'cost-agents', 'cost-parts', 'cost-turns'].filter((k) => keys.has(k))).toEqual(['cost-turns'])
    expect((await partOf(ui, 'spent')).match(/● (Etapy|Modele|Agenci|Rodzaj tekstu|W czasie)/g)?.every((x) => x === '● W czasie')).toBe(true)
  })

  test('a split pressed and at once another tab: the tab wins, the split waits for the way back', async ($, on) => {
    costsWorld(on, FILES)
    const ui = await openCosts($)
    await Promise.all([ui.press({ key: 'cost-split-models' }), ui.press({ key: 'tab-help' })])
    expect(await has(ui, 'costs-spent')).toBe(false)
    await ui.press({ key: 'tab-costs' })
    expect(await has(ui, 'cost-models')).toBe(true)
  })

  test('another tab chosen and a late press on the old drawing: the person is not pulled back to "Koszty"', async ($, on) => {
    costsWorld(on, FILES)
    const ui = await openCosts($)
    await Promise.all([ui.press({ key: 'tab-help' }), ui.press({ key: 'cost-split-models' })])
    expect(await has(ui, 'costs-spent')).toBe(false)
  })

  test('a filter, then the part closed and opened: the filter stays, the figures are the filter’s', async ($, on) => {
    costsWorld(on, { ...FILES, ...ledger(saved('a1', 64900, 267), saved('o1', 30_000, 0, { session: 'session-2' })) })
    const ui = await openCosts($)
    await openPart(ui, 'saved')
    await ui.press({ key: 'sv-f-all' })
    await ui.press({ key: 'fold-costs:saved' })
    expect(await openParts(ui)).toEqual([])
    expect(await partOf(ui, 'saved')).toContain('~$')
    await ui.press({ key: 'fold-costs:saved' })
    const words = await partOf(ui, 'saved')
    expect(words).toContain('● Wszystko')
    expect(words).toContain('94 633')
    await ui.press({ key: 'sv-f-chat' })
    expect(await partOf(ui, 'saved')).toContain('64 633')
  })

  test('a filter of the kept "Oszczędności" leaves the part open', async ($, on) => {
    const held = leftBehind(on, { view: 'savings', savingsFilter: 'chat', unfolded: {} })
    costsWorld(on, FILES)
    const ui = await open($, 94, 'terminal')
    await ui.press({ key: 'sv-f-today' })
    expect(held.savingsFilter).toBe('today')
    await ui.unmount()
    const again = await mount($, 94, 'terminal')
    expect(await openParts(again)).toEqual(['saved'])
    expect(heard(await again.drawn())).toContain('● Dziś')
  })
})

describe('the session and the turn move on', () => {
  /** The world with a session the test can change, as /clear does: no session.start follows. */
  function clearable(on: On, files: Record<string, string>, given: CostsGiven) {
    const who = { id: 'session-1' }
    const rest = ((event: string, ...more: unknown[]) => (event === 'session.id' ? undefined : (on as (...a: unknown[]) => unknown)(event, ...more))) as unknown as On
    const host = costsWorld(rest, files, given)
    on('session.id', () => ({ value: who.id }))
    return { host, who }
  }

  test('/clear with a part open: the part stays, its figures are the new session’s', async ($, on) => {
    const { who, host } = clearable(on, FILES, { breakdown: breakdownOf() })
    const ui = await openCosts($)
    await openPart(ui, 'saved')
    expect(await partOf(ui, 'saved')).toContain('64 633')
    who.id = 'session-2'
    await endTurn($, 't1')
    expect(await openParts(ui)).toEqual(['saved'])
    const words = await partOf(ui, 'saved')
    expect(words).toContain('jeszcze nic')
    expect(words).not.toContain('64 633')
    await openPart(ui, 'spent')
    expect(await partOf(ui, 'spent')).not.toContain('Na co poszło w tej sesji')
    if (host.asked.length) expect(host.asked).toEqual(['summary', 'summary']) // the new session's own context
  })

  test('/clear, no turn yet, a tab changed and back: the old session’s requests are not shown as the new one’s', async ($, on) => {
    const { who, host } = clearable(on, FILES, { breakdown: breakdownOf() })
    const ui = await openCosts($)
    expect(await partOf(ui, 'spent')).toContain('40 wywołań')
    who.id = 'session-2'
    host.given.breakdown = { ...breakdownOf(), rawMaxTokens: 400_000 }
    await ui.press({ key: 'tab-help' })
    await ui.press({ key: 'tab-costs' })
    expect(await partOf(ui, 'spent')).not.toContain('40 wywołań')
    if (!host.asked.length) return // an engine before 2.1.353 is never asked
    await openPart(ui, 'context')
    expect(await partOf(ui, 'context')).toContain('z 400k tokenów')
  })

  test('a mod that saved something during the turn: the figure moves when the turn ends', async ($, on) => {
    const host = costsWorld(on, FILES)
    const ui = await openCosts($)
    await openPart(ui, 'saved')
    host.disk = { ...host.disk, ...ledger(saved('a1', 64900, 267), saved('a2', 10_000, 0)) }
    await endTurn($, 't1')
    expect(await partOf(ui, 'saved')).toContain('74 633')
  })

  test('requests that come in during a turn: the tab stays whole meanwhile and counts them after it', async ($, on) => {
    const host = costsWorld(on, FILES, { breakdown: breakdownOf() })
    const ui = await openCosts($)
    await step($, 'turn-new')
    await splitBy(ui, 'models')
    await splitBy(ui, 'stages')
    expect(await partOf(ui, 'spent')).toContain('tyle samo co suma sesji')
    if (host.asked.length) expect(host.asked).toEqual(['summary']) // the context is a turn's, not a request's
    await endTurn($, 'turn-new')
    expect(await partOf(ui, 'spent')).toContain('41 wywołań')
    expect(await openParts(ui)).toEqual(['spent'])
  })

  test('a context that failed is asked again after the turn, not at every press', async ($, on) => {
    const host = costsWorld(on, FILES, { breakdown: new Error('busy') })
    const ui = await openCosts($)
    if (!host.asked.length) return // an engine before 2.1.353 is never asked
    for (const id of ['saved', 'limits', 'spent']) await openPart(ui, id)
    expect(host.asked.length).toBe(1)
    host.given.breakdown = breakdownOf()
    await endTurn($, 't1')
    expect(await has(ui, 'costs-context')).toBe(true)
  })
})

describe('narrow, wide, long and hostile', () => {
  const LONG = 'BARDZO_DLUGA_NAZWA_BEZ_ODSTEPOW_'.repeat(6)
  const long = { ...requests(request(0, { model: `claude-${LONG}`, agent: LONG, stage: `${LONG}/E1` }), request(1)), ...ledger(saved('l1', 5000, 0, { mod: LONG, action: LONG })) }
  for (const columns of [20, 31, 60, 200]) for (const surface of ['desktop', 'vscode'] as const) test(`long names at ${columns} columns (${surface}): no drawing wider than the pane, nothing lost`, async ($, on) => {
    costsWorld(on, long, { breakdown: breakdownOf() })
    const { trees, words, buttons } = await readAll(await open($, columns, surface))
    const room = Math.max(30, columns) * 7.5 // the panel draws for 30 columns at least
    for (const tree of trees) {
      within(tree)
      expect(drawings(tree).filter((d) => Number(P(d).width ?? 0) > room).length).toBe(0)
      expect(['pane-error', 'pane-heavy'].filter((k) => keysOf(tree).has(k))).toEqual([])
    }
    expect(words).toContain(`claude-${LONG}`) // whole where it is read aloud or written out
    for (const k of ['cost-split-turns', 'sv-f-all', 'limit-change-week', 'pr-update']) expect(buttons.has(k)).toBe(true)
  })

  const HOSTILE = '<img src=x onerror=1>&"\''
  test('names with < > & " reach the drawings as letters, never as a tag', async ($, on) => {
    const b = breakdownOf()
    costsWorld(on, {
      ...requests(request(0, { model: `m${HOSTILE}`, agent: '<b>&"x', stage: `S${HOSTILE}/E1` }), request(1)),
      ...ledger(saved('x1', 5000, 0, { mod: `mod${HOSTILE}`, action: `act${HOSTILE}` }), routed('r1', HOSTILE)),
    }, { breakdown: { ...b, memoryFiles: [{ path: `a/${HOSTILE.replace('/', '')}`, tokens: 999_999 }] } })
    const { trees, words } = await readAll(await open($, 94))
    const sources = trees.flatMap(drawings).map((d) => String(P(d).source))
    expect(sources.length).toBeGreaterThan(await isDrawingEngine($) ? 20 : 5) // before 2.1.323 no picture in a button: the scene, the chart and the rulers
    for (const source of sources) {
      expect(source).not.toMatch(/<(img|b)\b/)
      expect(source).not.toMatch(/&(?!amp;|lt;|gt;|quot;|#\d+;)/)
    }
    for (const said of [`m${HOSTILE}`, `S${HOSTILE}`, `mod${HOSTILE}`]) expect(words).toContain(said)
  })

  test('the words of the scene are letters too: a title and an object it cannot say', () => {
    const coin = { key: 'cost' as const, left: 1, tone: 'ok' as const, value: '$1.00', label: 'ta sesja', title: `Koszt ${HOSTILE}` }
    const drawn = sceneCosts({ px: 600, objects: [coin] })!.svg
    expect(drawn).toContain('&lt;img src=x onerror=1&gt;&amp;')
    expect(drawn).not.toContain('<img')
    expect(sceneCosts({ px: 600, objects: [] })).toBe(null)
    expect(sceneCosts({ px: 600, objects: [{ ...coin, label: '漢字' }] })).toBe(null)
  })

  test('the price list of a project with many models stays drawable, its button in place', async ($, on) => {
    costsWorld(on, requests(...Array.from({ length: 40 }, (_, i) => request(i, { model: `claude-nieznany-model-${i}` }))))
    const ui = await openCosts($, 94, 'desktop')
    await openPart(ui, 'pricing')
    const tree = await ui.drawn()
    expect(keysOf(tree).has('pane-heavy')).toBe(false)
    expect(buttonsOf(tree)).toContain('pr-update')
  })

  test('the list keeps its bound and says what it leaves out, with a sum', async ($, on) => {
    costsWorld(on, requests(...Array.from({ length: CARDS + 2 }, (_, i) => request(i, { stage: `PLAN/E${i + 1}` }))))
    const ui = await openCosts($)
    expect(await partOf(ui, 'spent')).toMatch(new RegExp(`… jeszcze 2 razem \\$\\d+\\.\\d\\d\\. Lista pokazuje ${CARDS} najdroższych`))
  })
})

describe('the state 0.26.1 left', () => {
  const ALL = ['stages', 'turns', 'agents', 'models'] as const
  for (const [what, old, parts, split] of [
    ['"Koszty" with nothing touched', { view: 'costs' }, ['spent'], 'cost-stages'],
    ['every section folded by hand', { view: 'costs', unfolded: Object.fromEntries(ALL.map((x) => [`costs:${x}`, false])) }, ['spent'], 'cost-stages'],
    ['every section unfolded', { view: 'costs', unfolded: { ...Object.fromEntries(ALL.map((x) => [`costs:${x}`, true])), 'costs:pricing': true } }, ['spent'], 'cost-stages'],
    ['only the agents unfolded', { view: 'costs', unfolded: { 'costs:agents': true } }, ['spent'], 'cost-agents'],
    ['only the turns, the savings filter of today', { view: 'costs', savingsFilter: 'today', unfolded: { 'costs:stages': false, 'costs:turns': true } }, ['spent'], 'cost-turns'],
    ['"Oszczędności" without a filter or folds', { view: 'savings' }, ['saved'], 'sv-tiles'],
    ['"Oszczędności" of today', { view: 'savings', savingsFilter: 'today', unfolded: { 'costs:models': true } }, ['saved'], 'sv-tiles'],
  ] as const) test(`${what}: ${parts[0]}, ${split}`, async ($, on) => {
    leftBehind(on, old)
    costsWorld(on, FILES)
    let ui = await open($, 94, 'terminal')
    expect(await has(ui, 'pane-error')).toBe(false)
    expect(await openParts(ui)).toEqual([...parts])
    expect(await has(ui, split)).toBe(true)
    if (!('savingsFilter' in old)) return
    await openPart(ui, 'saved')
    await ui.unmount() // a write the test answers itself draws nothing anew: the next opening does
    ui = await mount($, 94, 'terminal')
    expect(await partOf(ui, 'saved')).toContain('● Dziś')
  })

  test('a card left waiting beside the kept "Oszczędności": the question stands, "Nie" leaves the part open', async ($, on) => {
    const held = leftBehind(on, { view: 'costs', unfolded: {}, confirm: null })
    costsWorld(on, FILES)
    const first = await open($, 94, 'terminal')
    await openPart(first, 'pricing')
    await first.unmount()
    let ui = await mount($, 94, 'terminal')
    await ui.press({ key: 'pr-update' })
    expect(held.confirm).not.toBe(null)
    held.view = 'savings'
    await ui.unmount()
    ui = await mount($, 94, 'terminal')
    expect(await has(ui, 'confirm-card')).toBe(true)
    expect(await openParts(ui)).toEqual(['saved'])
    await ui.press({ key: 'confirm-no' })
    expect(held.confirm).toBe(null)
    expect(held.view).toBe('savings')
  })
})
