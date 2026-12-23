import { mockCacheConfig } from './config-fixture'
import { describe, expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On, RenderNode, TurnStepResult } from 'claude-code'
import { drawnWords, wordsOf } from './drawn-fixture'
import { alarmClock, slurp, stopwatch } from './relai/slurps.mjs'
import { BAND, BAR } from './relai/theme.mjs'
import { cacheMeasure, compactThreshold, limitMeasure } from './rings'
import { slurpBar } from './slurp-bar'
import type { ThresholdSource } from './limit'

type Engine = Parameters<TestBody>[0]
type Mounted = Awaited<ReturnType<Engine['ui']['mount']>>

// The cache bar (USPRAWNIENIA_PANELU E8, Aneks C): in calm one row of six drawn objects — a stopwatch for the cache, a
// flask for the 5-hour limit, an alarm clock for its reset, two jars for the week and the context, a coin for the
// session — each a label and a value, the full words in its tooltip; zero buttons; a second row only while its reason
// lasts, one at a time.
//
// Opus 5.5 on the built-in list, TTL 60 min assumed: a cache write is $8/M, so 200k → $1.60.

const NOW = Date.UTC(2026, 9, 10, 12)
const MIN = 60_000
const SAGE = BAR.segment.done
const MUSTARD = BAND.panel.color
const CLAY = BAND.cache.color
// The drawing speaks of a state by a tone; the tests keep naming it by its color of the motif
const COLOR_OF_TONE: Record<string, string | null> = { ok: SAGE, mid: MUSTARD, bad: CLAY, none: null }

const BAND_AT = (bodyColumns = 140) => ({
  component: 'AbovePrompt' as const,
  props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns, scroll: { offset: 0, bodyRows: 9 }, view: {} },
})

type Limit = { kind: string, percentUsed: number, resetsAt?: string }
// compact: the engine's auto-compact threshold in tokens; null = auto-compact off; absent = no breakdown
type World = { ctx: number, window: number | undefined, limits: Limit[], cost: number | undefined, compact?: number | null, asked: string[] }

function world(on: On, options: { store?: Record<string, unknown>, ctx?: number, window?: number, limits?: Limit[], cost?: number, compact?: number | null, env?: Record<string, string> } = {}) {
  const w: World = { ctx: options.ctx ?? 200_000, window: options.window, limits: options.limits ?? [], cost: options.cost, compact: options.compact, asked: [] }
  mockCacheConfig(on)
  const clock = mock.clock(on, { now: NOW })
  const kept = new Map<string, unknown>(Object.entries(options.store ?? {}))
  on('store.get', ($, e) => ({ value: kept.get(e.key) as never }))
  on('store.set', ($, e) => { kept.set(e.key, e.value); return { value: undefined } })
  on('store.delete', ($, e) => { kept.delete(e.key); return { value: undefined } })
  mock.env(on, options.env ?? {})
  on('fs.exists', () => ({ value: false }))
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: 'C:/proj' }))
  on('session.id', () => ({ value: 's1' }))
  on('session.model', () => ({ value: 'claude-opus-5-5' }))
  on('session.turns', () => ({ value: 5 }))
  on('session.usage', ($, e) => {
    const detail = (e as { breakdown?: string } | undefined)?.breakdown
    if (detail) w.asked.push(detail)
    const breakdown = detail && w.compact !== undefined
      ? { breakdown: { categories: [], totalTokens: w.ctx, isAutoCompactEnabled: w.compact !== null, ...(w.compact ? { autoCompactThreshold: w.compact } : {}) } }
      : {}
    return { value: {
      startedAt: NOW,
      context: (w.window ? { tokens: w.ctx, window: w.window, ...breakdown } : { tokens: w.ctx }) as never,
      rateLimits: w.limits as never,
      ...(w.cost === undefined ? {} : { cost: { usd: w.cost } }),
    } }
  })
  on('turn.complete', ($, e) => ({ text: e.answer }))
  on('ui.toast', () => ({ value: undefined }) as never)
  on('ui.render', { component: 'AbovePrompt' }, ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    return Box({ key: 'engine', children: [Text({ children: ['engine'] })] })
  })
  on('turn.step', async function* ($, e) {
    const result: TurnStepResult = {
      turnId: e.turnId, index: e.index, answer: '', toolUses: [], stopReason: 'end_turn',
      usage: { input_tokens: 10, output_tokens: 500, cache_read_input_tokens: w.ctx - 10, cache_creation_input_tokens: 0, model: 'claude-opus-5-5' },
    }
    return result
  })
  return { w, clock }
}

let turnNo = 0
async function turn($: Engine) {
  const id = 'r' + ++turnNo
  const s = $.turn.step({ turnId: id, index: 0, model: 'claude-opus-5-5', messageCount: 1 })
  for await (const _chunk of s) { /* the chunks are the engine's */ }
  await s.result
  await $.turn.complete({ answer: 'ok', durationMs: 5000, isAborted: false, turnId: id, reason: 'answer' } as never)
}

const start = ($: Engine) => $.session.start({ cwd: 'C:/proj', surface: 'desktop', isInteractive: true })
const mount = ($: Engine, surface: 'terminal' | 'desktop' | 'vscode' | 'mobile' = 'desktop', columns = 140) => $.ui.mount({ plugin: 'relai-cache-keeper', surface, ...BAND_AT(columns) })

const textOf = (node: RenderNode | undefined): string => node === undefined ? '' : typeof node === 'string' ? node
  : ((node as { children?: RenderNode[] }).children ?? []).map(textOf).join('')

function* walk(node: RenderNode): Generator<RenderNode> {
  if (typeof node === 'string') return
  yield node
  for (const k of (node as { children?: RenderNode[] }).children ?? []) yield* walk(k)
}

const propsOf = (node: RenderNode) => ((node as { props?: Record<string, unknown> }).props ?? {})

// The bar's Svg: the interactive one; the rule above the card (variant 3b) is an image
async function svgs(ui: Mounted) {
  return [...walk(await ui.drawn())].filter((x) => typeof x !== 'string' && x.type === 'Svg' && Boolean(propsOf(x).isInteractive)).map(propsOf)
}

// What the person sees without pointing: every Text's words and the words drawn as letters — never an alt or a <title>
async function visible(ui: Mounted): Promise<string> {
  const all = [...walk(await ui.drawn())]
  const texts = all.filter((x) => typeof x !== 'string' && x.type === 'Text').map(textOf)
  const drawn = all.filter((x) => typeof x !== 'string' && x.type === 'Svg').flatMap((x) => drawnWords(String(propsOf(x).source ?? '')))
  return [...texts, ...drawn.map((d) => d.words)].join('\n')
}

type ObjectView = { name: string, x: number, label: string, value: string, note: string | null, color: string | null, a: string, b: string, source: string }

// The objects as drawn on the desktop, in order: each a nested <svg class="c o-<name>"> with the full words in its
// <title> (line a, a newline, line b — the app's own tooltip), its drawing, then its words
function objectsIn(source: string): ObjectView[] {
  return [...source.matchAll(/<svg class="c o-(\w+)" x="([\d.]+)%"[^>]*><title>([^<]*)<\/title>(.*?)<\/svg>/g)].map((m) => {
    const [a = '', b = ''] = (m[3] ?? '').split('\n')
    const [label, value, note] = drawnWords(m[4] ?? '')
    const tone = /v-(\w+)/.exec(value?.attrs ?? '')?.[1] ?? ''
    return { name: m[1] ?? '', x: Number(m[2]), label: label?.words ?? '', value: value?.words ?? '', note: note?.words ?? null, color: COLOR_OF_TONE[tone] ?? null, a, b, source: m[4] ?? '' }
  })
}
const objectsOf = async (ui: Mounted): Promise<ObjectView[]> => (await svgs(ui)).flatMap((p) => objectsIn(String(p.source ?? '')))
const byName = (list: ObjectView[]) => Object.fromEntries(list.map((x) => [x.name, x]))
/** Whether the object is drawn at this very level: the drawing itself, from the same function. */
const isDrawnAs = (o: ObjectView | undefined, drawing: string) => Boolean(o?.source.includes(drawing))

const two = (n: number) => String(n).padStart(2, '0')
const hhmm = (ts: number) => `${two(new Date(ts).getHours())}:${two(new Date(ts).getMinutes())}`

const SECOND_ROWS = ['cache-ready', 'cache-running', 'cache-cooling', 'cache-event', 'cache-kept'] as const
async function secondRows(ui: Mounted): Promise<string[]> {
  const found: string[] = []
  for (const key of SECOND_ROWS) if (await ui.find({ key })) found.push(key)
  return found
}

const snap = (phase: string, lastActivity = NOW - MIN) => ({
  'snap:s1': {
    id: 's1', lastActivity, savedAt: NOW - MIN, ctx: 200_000, rateLimits: [], costUsd: 1.5,
    handoff: { phase, notTurn: '', relai: false, body: '# Przekazanie sesji\nstan', path: 'C:/x.md' },
  },
})

const iso = (ts: number) => new Date(ts).toISOString()
const FIVE_LEFT = 66 * MIN // 1 h 06 min to the 5-hour reset
const DAY = 24 * 60 * MIN

describe('the calm cache bar: six drawn objects in one row (USPRAWNIENIA_PANELU E8, Aneks C)', () => {
  test('cache, limit 5 h, reset za, limit tygodnia, kontekst, sesja: label and value on the bar, the full words in each tooltip; one fluid Svg', async ($, on) => {
    const fiveReset = NOW + FIVE_LEFT
    const weekReset = NOW + DAY
    world(on, {
      ctx: 323_000, window: 1_000_000, cost: 14.93,
      limits: [{ kind: 'five_hour', percentUsed: 64, resetsAt: iso(fiveReset) }, { kind: 'seven_day', percentUsed: 41, resetsAt: iso(weekReset) }],
    })
    await start($)
    await turn($)
    const ui = await mount($, 'desktop', 200)
    const list = await svgs(ui)
    expect(list.length).toBe(1)
    const svg = list[0] ?? {}
    expect(svg.height).toBe(40)
    const source = String(svg.source)
    // width="100%": a fixed width is centred in the interactive frame (P-024 pkt 1)
    expect(source).toMatch(/^<svg [^>]*width="100%" height="40">/)
    expect(source).not.toContain('viewBox')
    expect(source.length).toBeLessThan(131_072) // the app refuses a longer one
    const all = await objectsOf(ui)
    expect(all.map((x) => [x.name, x.label, x.value])).toEqual([
      ['cache', 'cache', '~60 min'], ['five', 'limit 5 h', '64 %'], ['reset', 'reset za', '1 h 06 min'],
      ['week', 'limit tygodnia', '41 %'], ['ctx', 'kontekst', '323k · 32 %'], ['cost', 'sesja', '$14.93'],
    ])
    expect(all.slice(0, 5).map((x) => [x.a, x.b])).toEqual([
      ['Ciepły · ~60 min', 'TTL 60 min założony'],
      ['64 % · 5 h', `zużyte 64 % · zostało 36 % · reset ${hhmm(fiveReset)} · próg 90 %`],
      ['Reset limitu 5 h za 1 h 06 min', `reset ${hhmm(fiveReset)}`],
      ['41 % · tydzień', `zużyte 41 % · zostało 59 % · reset jutro ${hhmm(weekReset)} · próg 98 %`],
      ['323k · kontekst', 'zużyte 323k z 1M · wolne 68 %'],
    ])
    expect(all[5]?.a).toBe('Koszt sesji: $14.93')
    expect(source).toContain('@media (prefers-color-scheme:light)') // both palettes (P-042)
    await ui.unmount()
  })

  test('at rest only label and value: no TTL, window, reset hour, used or left; the cache time and the session cost once each', async ($, on) => {
    world(on, {
      ctx: 323_000, window: 1_000_000, cost: 14.93,
      limits: [{ kind: 'five_hour', percentUsed: 64, resetsAt: iso(NOW + FIVE_LEFT) }, { kind: 'seven_day', percentUsed: 41, resetsAt: iso(NOW + DAY) }],
    })
    await start($)
    await turn($)
    for (const surface of ['desktop', 'terminal'] as const) {
      const ui = await mount($, surface)
      const words = await visible(ui)
      expect(words).toContain('limit 5 h') // the reader sees the words it is asked about
      if (surface === 'desktop') {
        for (const detail of ['TTL', 'z 1M', 'zużyte', 'zostało', 'Ciepły', 'Reset limitu']) expect(words).not.toContain(detail)
        expect(words).not.toMatch(/reset (jutro|\d)/)
      }
      expect(words.split('~60').length - 1).toBe(1)
      expect(words.split('$14.93').length - 1).toBe(1)
      expect(await ui.findAll({ type: 'Button' })).toEqual([])
      expect(await secondRows(ui)).toEqual([])
      await ui.unmount()
    }
  })

  for (const [used, tone, color] of [[1, 'ok', SAGE], [64, 'ok', SAGE], [71, 'mid', MUSTARD], [90, 'bad', CLAY], [99, 'bad', CLAY]] as const) {
    test(`the limits at ${used} % used: the value "${used} %", the vessel ${100 - used} % full, its state in the liquid and the value`, async ($, on) => {
      world(on, { window: 1_000_000, limits: [{ kind: 'five_hour', percentUsed: used }, { kind: 'seven_day', percentUsed: used }] })
      await start($)
      await turn($)
      const ui = await mount($)
      const b = byName(await objectsOf(ui))
      for (const name of ['five', 'week'] as const) {
        expect(b[name]?.value).toBe(`${used} %`)
        expect(b[name]?.color).toBe(color)
        expect(isDrawnAs(b[name], slurp(name, (100 - used) / 100, tone))).toBe(true)
        expect(isDrawnAs(b[name], slurp(name, used === 50 ? 0.4 : used / 100, tone))).toBe(false) // left, not used
      }
      await ui.unmount()
    })
  }

  for (const [ctx, used, tone, color] of [[323_000, 32, 'ok', SAGE], [720_000, 72, 'mid', MUSTARD], [950_000, 95, 'bad', CLAY]] as const) {
    test(`the context at ${ctx / 1000}k of 1M: "${ctx / 1000}k · ${used} %", the jar ${100 - used} % full`, async ($, on) => {
      world(on, { ctx, window: 1_000_000 })
      await start($)
      await turn($)
      const ui = await mount($)
      const c = byName(await objectsOf(ui)).ctx
      expect(c?.value).toBe(`${ctx / 1000}k · ${used} %`)
      expect(c?.color).toBe(color)
      expect(isDrawnAs(c, slurp('ctx', (100 - used) / 100, tone))).toBe(true)
      await ui.unmount()
    })
  }

  test('the window comes from the session: 150k of 200k and 150k of 1M draw two different jars', async ($, on) => {
    const { w } = world(on, { ctx: 150_000, window: 200_000 })
    await start($)
    await turn($)
    const at = async () => { const ui = await mount($); const c = byName(await objectsOf(ui)).ctx; await ui.unmount(); return c }
    expect((await at())?.value).toBe('150k · 75 %')
    w.window = 1_000_000
    await turn($)
    expect((await at())?.value).toBe('150k · 15 %')
  })

  // The jar holds the way to auto-compact, empty means it runs now (Łukasz 2026-12-23: „teraz zupełnie nie wiadomo, na
  // jakim etapie jest ustawiony auto compact”; an arrow at a jar of the whole window said it in 4 px)
  for (const [ctx, value, left, tone, color] of [[323_000, '327k · 50 %', 0.5, 'ok', SAGE], [500_000, '150k · 23 %', 0.23, 'mid', MUSTARD], [600_000, '50.0k · 8 %', 0.08, 'bad', CLAY], [650_000, 'zaraz', 0, 'bad', CLAY], [700_000, 'zaraz', 0, 'bad', CLAY]] as const) {
    test(`auto-compact at 650k of 1M, the context at ${ctx / 1000}k: "${value}" to it, the jar as full, the threshold in words beside it`, async ($, on) => {
      const { w } = world(on, { ctx, window: 1_000_000, compact: 650_000 })
      await start($)
      await turn($)
      const ui = await mount($, 'desktop', 160)
      const c = byName(await objectsOf(ui)).ctx
      expect(c?.color).toBe(color)
      expect(c?.b).toContain('auto-compact przy 650k · 65 %')
      expect([c?.label, c?.value]).toEqual(['do compactu', value])
      expect(c?.note).toBe(`zajęte ${ctx / 1000}k z 650k`)
      expect(isDrawnAs(c, slurp('ctx', left, tone))).toBe(true)
      expect(w.asked.length).toBeGreaterThan(0)
      expect(w.asked.every((x) => x === 'summary')).toBe(true) // the cheap breakdown (Aneks H)
      await ui.unmount()
    })
  }

  test('a step before auto-compact the bar still says 1 %, never "0 %" beside tokens that are left', async ($, on) => {
    world(on, { ctx: 647_000, window: 1_000_000, compact: 650_000 })
    await start($)
    await turn($)
    const ui = await mount($, 'desktop', 160)
    expect(byName(await objectsOf(ui)).ctx?.value).toBe('3.0k · 1 %')
    await ui.unmount()
  })

  test('after a compaction the jar fills at once, before the next message; a precomputed, a vetoed or an agent\'s one changes nothing', async ($, on) => {
    world(on, { ctx: 700_000, window: 1_000_000, compact: 650_000 })
    const SUMMARY = [{ role: 'user', text: 'podsumowanie', toolUses: [] }]
    let answer: Record<string, unknown> = {}
    on('session.compact', () => answer as never)
    await start($)
    await turn($)
    const value = async () => { const ui = await mount($, 'desktop', 160); const c = byName(await objectsOf(ui)).ctx; await ui.unmount(); return c?.value }
    const compact = (input: Record<string, unknown>) => ($.session.compact as (e: unknown) => Promise<unknown>)(input)
    answer = { skip: 'vetoed' }
    await compact({ trigger: 'manual', messages: SUMMARY })
    answer = { messages: SUMMARY, tokensAfter: 65_000 }
    await compact({ trigger: 'precompute', messages: SUMMARY })
    await compact({ trigger: 'auto', messages: SUMMARY, agentId: 'a1' })
    expect(await value()).toBe('zaraz')
    await compact({ trigger: 'manual', messages: SUMMARY })
    expect(await value()).toBe('585k · 90 %')
  })

  test('another model\'s window drops the old threshold until the turn reports the new one', async ($, on) => {
    world(on, { ctx: 150_000, window: 200_000, compact: 160_000 })
    on('session.measure', ($, e) => ({ changed: e.changed }))
    await start($)
    await turn($)
    const look = async () => { const ui = await mount($, 'desktop', 160); const c = byName(await objectsOf(ui)).ctx; await ui.unmount(); return [c?.label, c?.value] }
    expect(await look()).toEqual(['do compactu', '10.0k · 6 %'])
    const measure = (tokens: number, window: number) => $.session.measure({ context: { tokens, window } as never, rateLimits: [], changed: ['context'] } as never)
    await measure(170_000, 200_000)
    expect(await look()).toEqual(['do compactu', 'zaraz'])
    await measure(170_000, 1_000_000)
    expect(await look()).toEqual(['kontekst', '170k · 17 %'])
  })

  test('auto-compact off or no threshold: the jar and the state by the window, no words of it', async ($, on) => {
    const { w } = world(on, { ctx: 720_000, window: 1_000_000, compact: null })
    await start($)
    for (const compact of [null, undefined]) {
      w.compact = compact
      await turn($)
      const ui = await mount($)
      const c = byName(await objectsOf(ui)).ctx
      expect(c?.color).toBe(MUSTARD)
      expect([c?.label, c?.value]).toEqual(['kontekst', '720k · 72 %'])
      expect(c?.b).not.toContain('auto-compact')
      expect(isDrawnAs(c, slurp('ctx', 0.28, 'mid'))).toBe(true)
      await ui.unmount()
    }
  })

  // Live 2026-10-15: the threshold stood at 967k though Łukasz sets CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=65
  // („mam w systemie ustawione na 65%, wiec przy 650k powinno mi to sie compactowac”). In 2.1.295
  // the breakdown's threshold is the effective window less 13k and leaves the override out, while
  // compaction takes min(floor(window × pct), window − 13k); the bar takes what compaction takes.
  test('the env override moves the threshold where compaction runs: 967k from the engine and 65 % make 637k', async ($, on) => {
    world(on, { ctx: 500_000, window: 1_000_000, compact: 967_000, env: { CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: '65' } })
    await start($)
    await turn($)
    const ui = await mount($, 'desktop', 160)
    const c = byName(await objectsOf(ui)).ctx
    expect(c?.b).toContain('auto-compact przy 637k · 64 %')
    expect(c?.color).toBe(MUSTARD)
    expect(c?.value).toBe('137k · 22 %') // of 637k, not of the window
    await ui.unmount()
  })

  test('the override as compaction reads it: a number in (0, 100], never above the engine\'s own threshold', () => {
    expect(compactThreshold(967_000, '65')).toBe(637_000)
    expect(compactThreshold(967_000, undefined)).toBe(967_000)
    expect(compactThreshold(967_000, '100')).toBe(967_000)
    expect(compactThreshold(967_000, 'abc')).toBe(967_000)
    expect(compactThreshold(967_000, '0')).toBe(967_000)
    expect(compactThreshold(967_000, '150')).toBe(967_000)
    expect(compactThreshold(0, '65')).toBe(0) // auto-compact off: no threshold at all
    expect(compactThreshold(187_000, '50')).toBe(100_000) // a 200k model: 200k − 13k out, 50 % of the effective 200k
  })

  test('no window reported: an empty jar with the tokens beside it', async ($, on) => {
    world(on, { ctx: 150_000 })
    await start($)
    await turn($)
    const ui = await mount($)
    const c = byName(await objectsOf(ui)).ctx
    expect([c?.value, c?.color]).toEqual(['150k', null])
    expect(isDrawnAs(c, slurp('ctx', null, 'none'))).toBe(true)
    await ui.unmount()
  })

  // Łukasz 2026-10-15: „siatka na całą szerokość”; wrapped rows were „zupełnie rozjechane”
  for (const columns of [200, 130, 100, 70, 44]) {
    test(`at ${columns} columns: one row while it fits, else rows whose objects stand in the columns of the first`, async ($, on) => {
      world(on, {
        ctx: 323_000, window: 1_000_000, cost: 14.93,
        limits: [{ kind: 'five_hour', percentUsed: 64, resetsAt: iso(NOW + FIVE_LEFT) }, { kind: 'seven_day', percentUsed: 41, resetsAt: iso(NOW + DAY) }],
      })
      await start($)
      await turn($)
      const ui = await mount($, 'desktop', columns)
      const xs = (await objectsOf(ui)).map((o) => o.x)
      expect(xs.length).toBe(6)
      const cols = new Set(xs).size
      if (columns >= 100) expect(cols).toBe(6)
      else expect(cols).toBeLessThan(6)
      xs.forEach((x, i) => expect(x).toBe(xs[i % cols] ?? NaN))
      await ui.unmount()
    })
  }

  test('the tooltip holds line a and line b whole, whatever the width; the drawing is the same height with the same words', () => {
    const week = limitMeasure('week', 'limit tygodnia', 'tydzień', { kind: 'seven_day', percentUsed: 41, resetsAt: new Date(NOW + DAY).toISOString() }, NOW, 98)
    const cache = cacheMeasure({ kind: 'warm', left: 50 * MIN, ttlMin: 60, isAssumed: true, rewrite: '$1.00', keptUntil: 0 })
    for (const px of [1200, 280]) {
      const row = slurpBar([cache, week], px)
      expect(row.height).toBe(40)
      expect(row.svg).toContain(`<title>${week.a}\n${week.b}</title>`)
      expect(row.svg).not.toContain('…')
    }
  })

  test('reset za drains over the 5-hour window and stays calm at 5 % left, the limit beside it clay', async ($, on) => {
    world(on, { window: 1_000_000, limits: [{ kind: 'five_hour', percentUsed: 95, resetsAt: iso(NOW + 15 * MIN) }] })
    await start($)
    await turn($)
    const ui = await mount($)
    const b = byName(await objectsOf(ui))
    expect(b.reset?.value).toBe('15 min')
    expect(isDrawnAs(b.reset, alarmClock(15))).toBe(true) // the hands read the time left
    expect(b.reset?.color).toBe(SAGE)
    expect(b.reset?.a).toBe('Reset limitu 5 h za 15 min')
    expect(b.five?.color).toBe(CLAY)
    await ui.unmount()
  })

  // TTL 60 min: 19 min left is 31.7 % (sage), 18 min 30 % (mustard), 7 min 11.7 % (mustard), 6 min 10 % (clay)
  test('the stopwatch runs down with the TTL: mustard at 30 % left or less, clay at 10 % or less; cold stands at zero', async ($, on) => {
    const { clock } = world(on, { window: 1_000_000 })
    await start($)
    await turn($)
    const at = async (minutes: number) => {
      await clock.advance(minutes * MIN)
      const ui = await mount($)
      const c = byName(await objectsOf(ui)).cache
      await ui.unmount()
      return c
    }
    const nineteen = await at(41)
    expect([nineteen?.value, nineteen?.color]).toEqual(['~19 min', SAGE])
    expect(isDrawnAs(nineteen, stopwatch(19 / 60, 'ok'))).toBe(true)
    expect((await at(1))?.color).toBe(MUSTARD)
    const seven = await at(11)
    expect([seven?.value, seven?.color, seven?.a]).toEqual(['stygnie ~7 min', MUSTARD, 'Stygnie · ~7 min'])
    expect((await at(1))?.color).toBe(CLAY)
    const cold = await at(18) // 12 min past the TTL: the rewrite in the tooltip
    expect([cold?.value, cold?.a, cold?.b]).toEqual(['zimny', 'Zimny · od 12 min', 'zapis ≈ $1.60'])
    expect(isDrawnAs(cold, stopwatch(0, 'bad'))).toBe(true)
  })

  test('a missing number: an empty object, "brak danych" and a tooltip that says so, never a seeming zero', async ($, on) => {
    world(on) // no limits reported, no window known, no cost
    await start($)
    await turn($)
    for (const surface of ['desktop', 'terminal'] as const) {
      const ui = await mount($, surface)
      if (surface === 'desktop') {
        const b = byName(await objectsOf(ui))
        for (const name of ['five', 'reset', 'week']) {
          expect(b[name]?.color).toBeNull()
          expect(b[name]?.value).toBe('brak danych')
          expect(b[name]?.b).toBe('brak danych')
        }
        expect(isDrawnAs(b.five, slurp('five', null, 'none'))).toBe(true)
        expect(isDrawnAs(b.reset, alarmClock(null))).toBe(true)
        expect([b.five?.a, b.reset?.a, b.week?.a]).toEqual(['limit 5 h', 'Reset limitu 5 h', 'limit tygodnia'])
        expect([b.ctx?.value, b.ctx?.a, b.ctx?.b]).toEqual(['200k', '200k · kontekst', 'brak danych'])
        expect([b.cost?.value, b.cost?.b]).toEqual(['brak', 'aplikacja nie podała kosztu'])
      } else {
        for (const key of ['m-five', 'm-reset', 'm-week']) {
          const text = (await ui.find({ key }))?.text ?? ''
          expect(text).toContain('○')
          expect(text.split('brak danych').length - 1).toBe(1) // line b says no more than the value
        }
      }
      expect(await visible(ui)).not.toMatch(/(^|[^\d])0 %/)
      await ui.unmount()
    }
  })

  // ZGLOSZENIA E3 (#2): line b left the terminal — the grid and its widths in terminal-grid.test.ts
  test('the terminal: per measure a glyph of what is left, label and value, no line b', async ($, on) => {
    world(on, { ctx: 500_000, window: 1_000_000, cost: 1.5, limits: [{ kind: 'five_hour', percentUsed: 11 }, { kind: 'seven_day', percentUsed: 80 }] })
    await start($)
    await turn($)
    const ui = await mount($, 'terminal')
    expect(await svgs(ui)).toEqual([])
    const line = async (key: string) => (await ui.find({ key }))?.text ?? ''
    expect(await line('m-cache')).toMatch(/^●\s*cache\s*~60 min$/)
    expect(await line('m-five')).toMatch(/^●\s*limit 5 h\s*11 %$/)
    expect(await line('m-reset')).toMatch(/^○\s*reset za\s*brak danych$/)
    expect(await line('m-week')).toMatch(/^◔\s*limit tygodnia\s*80 %$/)
    expect(await line('m-ctx')).toMatch(/^◑\s*kontekst\s*500k · 50 %$/)
    expect((await ui.find({ key: 'figure' }))?.text).toContain('$1.50')
    await ui.unmount()
  })
})

describe('the cache bar second row: one at a time, only while its reason lasts (brief v2 §1)', () => {
  test('cooling: the chip with the rewrite, Podtrzymaj (p) and Nowa sesja (h), both with a badge; kept: the pings and Zatrzymaj; cold: none', async ($, on) => {
    const { clock } = world(on, { window: 1_000_000 })
    await start($)
    await turn($)
    await clock.advance(51 * MIN) // 9 min left: cooling
    for (const surface of ['desktop', 'terminal'] as const) {
      const ui = await mount($, surface)
      expect(await secondRows(ui)).toEqual(['cache-cooling'])
      const row = await ui.find({ key: 'cache-cooling' })
      expect(wordsOf(row)).toContain('stygnie · ponowny zapis ≈ $1.60')
      const buttons = await ui.findAll({ type: 'Button' })
      expect(buttons.map((b) => b.props.label)).toEqual(['Podtrzymaj', 'Nowa sesja'])
      expect(buttons.map((b) => b.props.hotkey ?? null)).toEqual(['p', 'h'])
      // The native Button is taller than a line: the row keeps one cell off the rings (P-021 pkt 6)
      expect((row?.props as { marginTop?: number }).marginTop ?? 0).toBe(surface === 'desktop' ? 1 : 0)
      await ui.unmount()
    }
    const ui = await mount($)
    await ui.press({ key: 'keepwarm' })
    expect(await secondRows(ui)).toEqual(['cache-kept'])
    expect(wordsOf(await ui.find({ key: 'cache-kept' }))).toContain('0 pingów')
    expect((await ui.findAll({ type: 'Button' })).map((b) => b.props.label)).toEqual(['Zatrzymaj'])
    await ui.press({ key: 'stop' })
    expect(await secondRows(ui)).toEqual(['cache-cooling'])
    await clock.advance(10 * MIN) // past the TTL: cold, the reason gone
    expect(await secondRows(ui)).toEqual([])
    expect(await ui.findAll({ type: 'Button' })).toEqual([])
    await ui.unmount()
  })

  test('a ready handoff: the chip, Wyczyść i kontynuuj (primary, c) and Zostań; it outranks cooling; Zostań ends it', async ($, on) => {
    const { clock } = world(on, { store: snap('ready', NOW - 51 * MIN) }) // the cache cools as well
    await start($)
    await clock.advance(1000)
    const ui = await mount($)
    expect(await secondRows(ui)).toEqual(['cache-ready'])
    const row = await ui.find({ key: 'cache-ready' })
    expect(wordsOf(row)).toContain('przekazanie gotowe')
    const buttons = await ui.findAll({ type: 'Button' })
    expect(buttons.map((b) => [b.props.label, b.props.hotkey ?? null])).toEqual([
      ['Wyczyść i kontynuuj', 'c'], ['Zostań', 'z'],
    ])
    await ui.press({ key: 'stay-ready' })
    expect(await secondRows(ui)).toEqual(['cache-cooling'])
    await ui.unmount()
  })

  test('a handoff under way: a chip that says so, no buttons, until it ends', async ($, on) => {
    world(on, { store: snap('running') })
    await start($)
    const ui = await mount($)
    expect(await secondRows(ui)).toEqual(['cache-running'])
    expect(wordsOf(await ui.find({ key: 'cache-running' }))).toContain('przekazanie trwa')
    expect(await ui.findAll({ type: 'Button' })).toEqual([])
    await ui.unmount()
  })

  test('the words of the second row are drawn in the tone of their state, for both looks, with no surface', async ($, on) => {
    const { clock } = world(on, { window: 1_000_000 })
    await start($)
    await turn($)
    await clock.advance(51 * MIN)
    const ui = await mount($)
    const chip = await ui.find({ key: 'chip' })
    expect((chip?.props as { backgroundColor?: string }).backgroundColor).toBeUndefined()
    const source = [...walk(chip as RenderNode)].map((x) => String(propsOf(x).source ?? '')).join('')
    expect(drawnWords(source).map((d) => d.attrs)).toEqual(['fill="var(--run)"'])
    expect(source).toContain('@media (prefers-color-scheme:light)')
    await ui.unmount()
  })
})

// LIMIT_CHECKPOINT E1: from the threshold up a limit battery is clay, whatever is left of it
describe('the limit battery from the threshold up', () => {
  const five = (percentUsed: number) => limitMeasure('five', 'limit 5 h', '5 h', { kind: 'five_hour', percentUsed }, NOW, 80)

  test('below the threshold the usual colour by what is left; at and above it clay', async () => {
    expect(five(50).color).toBe(SAGE)
    expect(five(75).color).toBe(MUSTARD) // 25 % left: the usual mustard, still below 80
    expect(five(79.4).color).toBe(MUSTARD) // rounds to 79
    expect(five(80).color).toBe(CLAY) // 20 % left would be mustard without the threshold
    expect(five(79.6).color).toBe(CLAY) // rounds to 80, the number the bar shows
    expect(five(85).color).toBe(CLAY)
  })

  test('a low threshold turns a nearly full battery clay; line b names the threshold', async () => {
    const m = limitMeasure('week', 'limit tygodnia', 'tydzień', { kind: 'seven_day', percentUsed: 3 }, NOW, 1)
    expect(m.color).toBe(CLAY)
    expect(m.fill).toBe(0.97)
    expect(m.b).toMatch(/· próg 1 %$/)
    expect(limitMeasure('week', 'limit tygodnia', 'tydzień', { kind: 'seven_day', percentUsed: 3 }, NOW).b).toMatch(/· próg 90 %$/)
  })

  test('no limit data: a bare battery, never the warning colour, whatever the threshold', async () => {
    // The same threshold with data warns at once: the threshold is live, the bare battery is not
    expect(limitMeasure('five', 'limit 5 h', '5 h', { kind: 'five_hour', percentUsed: 2 }, NOW, 1).color).toBe(CLAY)
    for (const limit of [undefined, { kind: 'five_hour', percentUsed: Number.NaN }]) {
      const m = limitMeasure('five', 'limit 5 h', '5 h', limit, NOW, 1)
      expect(m.color).not.toBe(CLAY)
      expect(m.fill).toBe(null)
      expect(m.value).toBe('brak danych')
    }
  })
})

// LIMIT_CHECKPOINT Aneks D: a limit battery that is not calm (mustard or clay) says under its label
// from which threshold and whose: "próg 90 % · ta sesja". Calm or without data it says nothing.
describe('Aneks D: the threshold and its source under a limit battery that is not calm', () => {
  const at = (percentUsed: number, threshold = 90, source?: ThresholdSource) =>
    limitMeasure('five', 'limit 5 h', '5 h', { kind: 'five_hour', percentUsed }, NOW, threshold, source)

  test('calm: no note; mustard and clay: the threshold and its source; no data: none', () => {
    expect(at(50).color).toBe(SAGE)
    expect(at(50).note).toBeUndefined()
    expect(at(78).color).toBe(MUSTARD)
    expect(at(78).note).toBe('próg 90 % · domyślny')
    expect(at(92, 90, 'sesja').color).toBe(CLAY)
    expect(at(92, 90, 'sesja').note).toBe('próg 90 % · ta sesja')
    expect(at(14, 1, 'sesja').note).toBe('próg 1 % · ta sesja')
    expect(at(92, 85, 'projekt').note).toBe('próg 85 % · ten projekt')
    expect(at(92, 95, 'globalnie').note).toBe('próg 95 % · wszystkie projekty')
    const week = limitMeasure('week', 'limit tygodnia', 'tydzień', { kind: 'seven_day', percentUsed: 93 }, NOW, 98)
    expect(week.color).toBe(CLAY) // 7 % left: clay before its threshold, and the note says which one
    expect(week.note).toBe('próg 98 % · domyślny')
    expect(limitMeasure('five', 'limit 5 h', '5 h', undefined, NOW, 1, 'sesja').note).toBeUndefined()
  })

  test('the note is a third line of the object, under its value, and the row keeps its height', () => {
    const noteOf = (m: ReturnType<typeof at>) => { const row = slurpBar([m], 1200); return { height: row.height, note: objectsIn(row.svg)[0]?.note } }
    expect(noteOf(at(50))).toEqual({ height: 40, note: null })
    expect(noteOf(at(92, 90, 'sesja'))).toEqual({ height: 40, note: 'próg 90 % · ta sesja' })
  })

  test('a note wider than its words widens its object: two that stood side by side go one under the other', () => {
    const columns = (...list: ReturnType<typeof at>[]) => new Set(objectsIn(slurpBar(list, 250).svg).map((o) => o.x)).size
    expect(columns(at(55), at(50))).toBe(2)
    expect(columns(at(92, 95, 'globalnie'), at(50))).toBe(1)
  })

  test('on the bar: at 95 % the liquid turns and the note comes; calm at 50 % neither', async ($, on) => {
    const { w } = world(on, { limits: [{ kind: 'five_hour', percentUsed: 95, resetsAt: iso(NOW + FIVE_LEFT) }] })
    await start($)
    await turn($)
    let ui = await mount($)
    expect(await visible(ui)).toContain('próg 90 % · domyślny')
    await ui.unmount()
    w.limits = [{ kind: 'five_hour', percentUsed: 50, resetsAt: iso(NOW + FIVE_LEFT) }]
    await turn($)
    ui = await mount($)
    expect(await visible(ui)).not.toContain('próg 90 % ·')
    await ui.unmount()
  })
})

describe('where the bar is drawn', () => {
  test('the desktop and VS Code get the six objects; the terminal and a phone the same measures in words', async ($, on) => {
    world(on, { limits: [{ kind: 'five_hour', percentUsed: 41, resetsAt: iso(NOW + 60 * MIN) }, { kind: 'seven_day', percentUsed: 12 }], window: 1_000_000, cost: 1.5 })
    await start($)
    await turn($)
    for (const surface of ['desktop', 'vscode'] as const) {
      const ui = await mount($, surface)
      expect((await objectsOf(ui)).length).toBe(6)
      await ui.unmount()
    }
    for (const surface of ['terminal', 'mobile'] as const) {
      const ui = await mount($, surface)
      expect(await svgs(ui)).toEqual([])
      const words = await visible(ui)
      for (const word of ['limit 5 h', '41', 'kontekst', '$1.50']) expect(words).toContain(word)
      await ui.unmount()
    }
  })
})
