import { describe, expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'
import { whoOf } from './cost-calls'
import { answer } from './core/decisions.mjs'
import { edited, kb } from './core/documents.mjs'
import { setLanguage } from './core/lang.mjs'
import { compactRecord, fileName, gapsInWords, serializeRecords, stepRecord } from './core/measure.mjs'
import type { MeasureRecord } from './core/measure.mjs'
import { MUTED_FILE, PRICE_FILE, PRICING, parsePriceFile, pricingCard, pricingSecond, sourceSaid, staleWarning } from './core/pricing.mjs'
import { EN as CONTEXT } from './core/words-context.mjs'
import { EN as COSTS } from './core/words-costs.mjs'
import { EN as DOCS_WORDS } from './core/words-docs.mjs'
import { EN as DOCUMENTS } from './core/words-documents.mjs'
import { EN as LIMITS } from './core/words-limits.mjs'
import { EN as MEASURE } from './core/words-measure.mjs'
import { EN as PRICING_WORDS } from './core/words-pricing.mjs'
import { EN as SAVINGS } from './core/words-savings.mjs'
import { HOME, MEASURES, breakdownOf, costsWorld, ledger, measured, openPart, routed, saved } from './costs-fixture'
import type { CostsGiven } from './costs-fixture'
import { docsWorld } from './documents-fixture'
import { ENGLISH, POLISH, SETTINGS_EN, heardIn, polishOf } from './english-fixture'
import type { Screen } from './english-fixture'
import { setFmtLanguage } from './fmt'
import { keeperNow } from './keeper-now'
import { usedWords } from './limit-ruler'
import { exact } from './pane-savings'
import { CWD, NOW, P, isDrawingEngine, open, step, walk } from './tabs-fixture'
import type { Any, Engine, Host, Ui } from './tabs-fixture'

// The states of "Koszty" and "Dokumenty" that part B (english-b-fixture.ts) does not reach (USPRAWNIENIA_PANELU E7, the tester of part
// B): rare records, thresholds of every level, a home that is not known, a document gone, a session after one in the other
// language. The guard finds Polish words only; whether the English ones say the right thing is asserted here in full.

const PAIRS: readonly Readonly<Record<string, string>>[] = [CONTEXT, COSTS, DOCS_WORDS, DOCUMENTS, LIMITS, MEASURE, PRICING_WORDS, SAVINGS]
/** A tool's name and a unit, the same in both languages (as in english-b-fixture.ts). */
const isName = (found: string) => /^(bash|kb) ← /.test(found)
const DAY = 86_400_000
const usage = { input_tokens: 5, cache_read_input_tokens: 40_000, cache_creation_input_tokens: 2_000, output_tokens: 300 }
const recordOf = (i: number, more: Partial<Parameters<typeof stepRecord>[0]> = {}) =>
  stepRecord({ session: 'session-1', turn: `t${i}`, index: 0, agent: null, model: 'claude-opus-5-6', at: NOW - (20 - i) * 30_000, usage, stage: 'PANEL_X/E1', task: null, ...more })
const recordFile = (...records: MeasureRecord[]) => ({ [`${MEASURES}/${fileName(new Date(NOW), 'session-1')}`]: serializeRecords(records) })

/** Runs with the words of an English project, and leaves them Polish as the next test expects. */
function inEnglish<T>(run: () => T): T {
  setLanguage('en')
  setFmtLanguage('en')
  try { return run() } finally { setLanguage(null); setFmtLanguage(null) }
}

type Way = (ui: Ui, host: Host, $: Engine) => Promise<unknown>
const costsScreen = (reach: Way, files: Record<string, string> = {}, english: Record<string, string> = {}): Screen =>
  ({ name: '', tab: 'costs', reach, english: { ...ENGLISH, ...files, ...english }, polish: { ...POLISH, ...files } })
/** An engine before 2.1.353 tells the context with no ids, so the tab has no such part (costs-tab.test.ts). */
const isAbsent = async (ui: Ui, id: string) => id === 'context' && !(await ui.find({ key: 'fold-costs:context' }))
const part = (id: string, ...then: string[]): Way => async (ui) => { if (await isAbsent(ui, id)) return; await openPart(ui, id); for (const key of then) await ui.press({ key }) }
const wordsOn = (tree: Any) => heardIn(tree).map((h) => h.text).join('\n')

/** The Polish words of a state of "Koszty", and what the English project says on it. */
async function costsHeard($: Engine, on: On, s: Screen, given: CostsGiven = {}) {
  const host = costsWorld(on, {}, given)
  const found = (await polishOf($, host, s, 'desktop', PAIRS)).filter((f) => !isName(f))
  host.disk = { ...s.english! }
  const ui = await open($, 100, 'terminal')
  await ui.press({ key: 'tab-costs' })
  await s.reach?.(ui, host, $)
  const said = wordsOn(await ui.drawn())
  await ui.unmount()
  return { found, said }
}

describe('Costs: records the usual world does not hold', () => {
  const NAMELESS = recordFile(recordOf(1), recordOf(2, { model: null }))
  const list: [string, Way][] = [
    ['above the parts', part('spent')], ['split by models', part('spent', 'cost-split-models')], ['the price list', part('pricing')],
  ]
  for (const [name, reach] of list) test(`a request whose model nobody named, ${name}`, async ($, on) => {
    const { found, said } = await costsHeard($, on, costsScreen(reach, NAMELESS))
    expect(found).toEqual([])
    expect(said).toContain('an unknown model')
  })

  test('a request whose model nobody named among three without a price', async ($, on) => {
    const files = recordFile(recordOf(1), recordOf(2, { model: null }), recordOf(3, { model: 'claude-x-1-0' }), recordOf(4, { model: 'claude-y-1-0' }))
    expect((await costsHeard($, on, costsScreen(part('spent'), files))).found).toEqual([])
  })

  test('a compaction is the dearest request, one answer came without usage, one subagent', async ($, on) => {
    const heavy = compactRecord({ session: 'session-1', agent: null, model: 'claude-opus-5-6', at: NOW - 1000, usage: { ...usage, output_tokens: 90_000 }, stage: null, task: null })
    const files = recordFile(recordOf(1), recordOf(2, { usage: null }), recordOf(3, { agent: 'abcdef0123' }), heavy)
    const { found, said } = await costsHeard($, on, costsScreen(part('spent', 'cost-split-turns'), files))
    expect(found).toEqual([])
    expect(said).toContain('(compacting)')
    expect(said).toContain('1 call not measured: the total is partial')
  })

  test('the panel measured more than Claude Code says', async ($, on) => {
    const { found, said } = await costsHeard($, on, costsScreen(part('spent'), measured({ agents: 1, stages: 1, calls: 40, models: 1 })), { cost: { usd: 0.02 } })
    expect(found).toEqual([])
    expect(said).toMatch(/The panel measured \$\d+\.\d\d more\./)
  })

  test('more groups than the list shows, some without a price', async ($, on) => {
    const files = recordFile(...Array.from({ length: 15 }, (_, i) => recordOf(i, { stage: `PANEL_X/E${i + 1}`, ...(i > 12 ? { model: 'claude-x-1-0' } : {}) })))
    const { found, said } = await costsHeard($, on, costsScreen(part('spent', 'cost-split-stages'), files))
    expect(found).toEqual([])
    expect(said).toMatch(/… 3 more, \$\d+\.\d\d in total \(partial\)\. The list shows the 12 most expensive\./)
  })

  test('one session since a day: the singular and the date as an English project writes it', async ($, on) => {
    const { said } = await costsHeard($, on, costsScreen(part('spent'), recordFile(recordOf(1))))
    expect(said).toContain('1 session measured since 2026-12-24')
    expect(said).toContain('1 call, 1 turn')
  })

  test('what the text sent came to stands before what it would have cost without the cache', async ($, on) => {
    const { said } = await costsHeard($, on, costsScreen(part('spent'), measured({ agents: 1, stages: 1, calls: 40, models: 1 })))
    const [, paid, whole] = /came to \$([\d.]+); without the cache it would be \$(\d+\.\d+)/.exec(said) ?? []
    expect(Number(paid)).toBeGreaterThan(0)
    expect(Number(whole)).toBeGreaterThan(Number(paid))
  })

  test('measurements that cannot be written', async ($, on) => {
    // The engine takes one hook an event: the write of the fixture stays out, this one refuses
    const rest = ((event: string, ...given: unknown[]) => (event === 'fs.write' ? undefined : (on as (...a: unknown[]) => unknown)(event, ...given))) as unknown as On
    on('fs.write', () => ({ deny: 'EACCES' }))
    const host = costsWorld(rest)
    host.disk = { ...ENGLISH }
    const ui = await open($, 100, 'terminal')
    await step($, 't1')
    await ui.press({ key: 'tab-costs' })
    const said = wordsOn(await ui.drawn())
    expect(said).toContain('Measurements were not saved to')
    expect(said).not.toContain('Nie zapisano')
    await ui.unmount()
  })
})

describe('Costs: the other parts', () => {
  const settings = (row: string) => `${SETTINGS_EN}\n${row}\n`
  const levels: [string, Record<string, string>, string][] = [
    ['the session', { [`${CWD}/.claude/relai/limit/session-1.json`]: '{"prog":85}' }, 'Warning at 85% (set for this session); the limit'],
    ['the project', { [`${CWD}/docs/SETTINGS.md`]: settings('| 2026-12-20 | Weekly limit threshold | 80 |') }, 'Warning at 80% (set for this project).'],
    ['every project', { [`${HOME}/.claude/relai/SETTINGS.md`]: '| 2026-12-20 | Weekly limit threshold | 75 |\n' }, 'Warning at 75% (set for all projects).'],
  ]
  for (const [name, files, sentence] of levels) test(`a threshold set for ${name}`, async ($, on) => {
    const { found, said } = await costsHeard($, on, costsScreen(part('limits'), {}, files))
    expect(found).toEqual([])
    expect(said).toContain(sentence)
  })

  test('a value pressed without relai-cache-keeper in the session', async ($, on) => {
    const host = costsWorld(on, {}, { commands: ['relai:relai-stage'] })
    host.disk = { ...ENGLISH }
    const ui = await open($, 100, 'terminal')
    await ui.press({ key: 'tab-costs' })
    await openPart(ui, 'limits')
    await ui.press({ key: 'limit-set-five-85' })
    const said = wordsOn(await ui.drawn())
    expect(said).toContain('The relai-cache-keeper plugin sets the limit threshold')
    expect(said).not.toContain('Próg limitu')
    await ui.unmount()
  })

  for (const [name, more, sentence] of [
    ['off', { isAutoCompactEnabled: false }, 'Automatic compacting is off.'],
    ['due', { autoCompactThreshold: 150_000 }, 'Claude will compact the conversation at the next opportunity.'],
  ] as const) test(`the context with compacting ${name}`, async ($, on) => {
    const { found, said } = await costsHeard($, on, costsScreen(part('context')), { breakdown: { ...breakdownOf(), ...more } })
    expect(found).toEqual([])
    if (await isDrawingEngine($)) expect(said).toContain(sentence)
  })

  test('a router record from before the cache split, one too big to believe, a damaged line', async ($, on) => {
    const old = JSON.stringify({ ...JSON.parse(routed('r1')), subagent: { model: 'claude-haiku-5-5', in: 140_000, out: 1000 } })
    const { found, said } = await costsHeard($, on, costsScreen(part('saved'), ledger(old, saved('big', 900_000, 1), saved('ok', 64_900, 0), '{"zla')))
    expect(found).toEqual([])
    expect(said).toContain('No cache split (older format): 1 record.')
    expect(said).toContain('Left out as implausible: 1 record, 899,999 tokens. Not in the total.')
    expect(said).toContain('2 records: 64,900 tokens less to read (estimate) in this session.')
    expect(said).toContain('Damaged ledger lines skipped: 1.')
  })

  test('a home folder nobody knows', async ($, on) => {
    const rest = ((event: string, ...given: unknown[]) => (event === 'env.get' ? undefined : (on as (...a: unknown[]) => unknown)(event, ...given))) as unknown as On
    on('env.get', () => ({ value: undefined }))
    const host = costsWorld(rest)
    const s = costsScreen(part('saved'))
    expect((await polishOf($, host, s, 'desktop', PAIRS)).filter((f) => !isName(f))).toEqual([])
  })

  test('models without a price, muted by "No"', async ($, on) => {
    const files = { ...recordFile(recordOf(1, { model: 'claude-x-1-0' })), [`${CWD}/${MUTED_FILE}`]: JSON.stringify({ v: 1, models: { 'claude-x-1-0': PRICING.date } }) }
    const { found, said } = await costsHeard($, on, costsScreen(part('pricing'), files))
    expect(found).toEqual([])
    expect(said).toContain('1 model with no price, muted until the price list’s date changes')
  })
})

describe('Documents: states the usual world does not hold', () => {
  const NAMES = Array.from({ length: 8 }, (_, i) => `docs/notes/note-${i}.md`)
  const SHELF = Object.fromEntries([...NAMES, 'docs/STATE.md'].map((path) => [`${CWD}/${path}`, '# Note\n']))
  const english = { ...ENGLISH, ...SHELF }
  const numstat = () => NAMES.map((path) => `3\t1\t${path}`).join('\n')

  test('more changed documents than the scene names, one written in this turn', async ($, on) => {
    const h = docsWorld(on, english, { numstat, uses: { 't1:main': [{ name: 'Edit', input: { file_path: `${CWD}/docs/STATE.md` } }] } })
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await open($, 100, surface)
      await step($, 't1')
      await ui.press({ key: 'tab-docs' })
      const said = wordsOn(await ui.drawn())
      expect(said).toContain('this turn')
      expect(said).toContain('and others')
      // The rows of a group too: the changed ones stand first, as tiles
      await ui.press({ key: 'docs-f-all' })
      const all = async () => wordsOn(await ui.drawn())
      if (!(await all()).includes('(docs/STATE.md)') && surface === 'desktop') await ui.press({ key: 'fold-docs:all:core' })
      const listed = await all()
      expect(listed).toContain('STATE.md')
      expect(listed).toContain(surface === 'desktop' && await isDrawingEngine($) ? 'this turn ·' : 'this turn')
      expect(said + listed).not.toMatch(/w tej turze|i inne|z tej tury/)
      await ui.press({ key: 'docs-f-changed' })
      await ui.unmount()
    }
    expect(h.git.length).toBeGreaterThan(0)
  })

  test('a document gone before its preview was read', async ($, on) => {
    const h = docsWorld(on, english, { numstat })
    const ui = await open($, 100, 'terminal')
    await ui.press({ key: 'tab-docs' })
    await ui.press({ key: `doc-${NAMES[0]}` })
    delete h.disk[`${CWD}/${NAMES[0]}`]
    await ui.press({ key: 'dw-preview-btn' })
    expect(wordsOn(await ui.drawn())).toContain(`⚠ Cannot read ${NAMES[0]}`)
    await ui.unmount()
  })

  test('the pages of a long list are counted from the first to the last', async ($, on) => {
    const many = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`${CWD}/docs/notes/n-${i}.md`, '# N\n']))
    docsWorld(on, { ...ENGLISH, ...many }, { numstat: () => Object.keys(many).map((path) => `1\t0\t${path.slice(CWD.length + 1)}`).join('\n') })
    const ui = await open($, 100, 'terminal')
    await ui.press({ key: 'tab-docs' })
    expect(wordsOn(await ui.drawn())).toMatch(/(^|\n)1–8 of 26(\n|$)/) // the tiles above hold the first four
    await ui.unmount()
  })

  test('every group of the list under its own title', async ($, on) => {
    docsWorld(on, { ...english, ...Object.fromEntries(['docs/JOURNAL.md', 'docs/zasoby/a.pdf', 'docs/archive/plany/OLD/STATUS.md', 'docs/plany/OTHER/STATUS.md'].map((path) => [`${CWD}/${path}`, '# D'])) }, { numstat })
    const ui = await open($, 100, 'terminal')
    await ui.press({ key: 'tab-docs' })
    await ui.press({ key: 'docs-f-all' })
    const said = wordsOn(await ui.drawn())
    const at = ['Core (', 'Project knowledge (', 'Active plan (', 'Other (', 'Other plans (', 'Resources (', 'Archive ('].map((title) => said.indexOf(`\n${title}`))
    expect(at).not.toContain(-1)
    expect([...at].sort((a, b) => a - b)).toEqual(at)
    await ui.unmount()
  })

  test('the journal goes by its English name too', async ($, on) => {
    const text = Array.from({ length: 1500 }, (_, i) => `### entry ${i}\n\nText of the entry.\n`).join('\n')
    docsWorld(on, { ...ENGLISH, [`${CWD}/docs/JOURNAL.md`]: text }, { numstat: () => '1\t0\tdocs/JOURNAL.md' })
    const ui = await open($, 100, 'terminal')
    await ui.press({ key: 'tab-docs' })
    await ui.press({ key: 'doc-docs/JOURNAL.md' })
    await ui.press({ key: 'dw-preview-btn' })
    const tree = (await ui.drawn()) as Any
    expect(wordsOn(tree)).toContain('newest entries first')
    expect([...walk(tree)].filter((n) => n.type === 'Markdown').map((n) => String(P(n).text)).join('')).toContain('### entry 1499')
    await ui.unmount()
  })
})

describe('two figures in a sentence stand in their own places', () => {
  const said = async ($: Engine, on: On, reach: Way, files: Record<string, string>, given: CostsGiven = {}) => {
    const host = costsWorld(on, {}, given)
    host.disk = { ...ENGLISH, ...files }
    const ui = await open($, 100, 'terminal')
    await ui.press({ key: 'tab-costs' })
    await reach(ui, host, $)
    return wordsOn(await ui.drawn())
  }
  const calls = measured({ agents: 1, stages: 1, calls: 40, models: 1 })

  test('the limits in the scene and the axis of the chart', async ($, on) => {
    const words = await said($, on, part('spent', 'cost-split-turns'), calls)
    expect(words).toContain('5-hour limit: 38% left, resets at ')
    const [, first = '', last = ''] = /(\d\d:\d\d) → (\d\d:\d\d) · tallest bar \$/.exec(words) ?? []
    expect(first < last).toBe(true)
  })

  test('measuring that began in the middle of the session', async ($, on) => {
    // The engine takes one hook an event: this one tells of a session half an hour older than the panel's first look
    const rest = ((event: string, ...given: unknown[]) => (event === 'session.usage' ? undefined : (on as (...a: unknown[]) => unknown)(event, ...given))) as unknown as On
    on('session.usage', () => ({ value: { startedAt: NOW - 30 * 60_000, context: { tokens: 1000, window: 1_000_000 }, rateLimits: [], cost: { usd: 8.08 } } }) as never)
    const host = costsWorld(rest)
    host.disk = { ...ENGLISH, ...recordFile(recordOf(1)) }
    const ui = await open($, 100, 'terminal')
    await ui.press({ key: 'tab-costs' })
    await openPart(ui, 'spent')
    expect(wordsOn(await ui.drawn())).toMatch(/The panel has measured since \d\d:\d\d, so \$\d\.\d\d from earlier turns has no breakdown\./)
    await ui.unmount()
  })

  test('the price list: its day, then where it comes from', async ($, on) => {
    expect(await said($, on, part('pricing'), calls)).toContain(`Price list from ${PRICING.date} · Anthropic API price list, read ${PRICING.date}`)
  })

  test('what the helpers read and wrote, and the mods beyond the list', async ($, on) => {
    const mods = Array.from({ length: 14 }, (_, i) => saved(`m${i}`, 9000 + i, 0, { mod: `relai-mod-${i}` }))
    const helper = saved('h', 1844, 300, { action: 'describe', measured: true, helper: { model: 'claude-haiku-5-5', in: 2000, out: 350 } })
    const words = await said($, on, part('saved'), { ...calls, ...ledger(...mods, helper) })
    expect(words).toContain('Measured: helper models read 2,000 tokens and wrote 350 tokens.')
    expect(words).toContain('… 3 more, 19,545 tokens in total. The list shows the 12 largest.')
  })

  test('how much of the context is used', async ($, on) => {
    const words = await said($, on, part('context'), calls, { breakdown: breakdownOf() })
    if (await isDrawingEngine($)) expect(words).toContain('About 200k of 1.0M tokens used.')
  })

  test('the next page of a long diff', async ($, on) => {
    const diff = ['@@ -1,90 +1,90 @@', ...Array.from({ length: 90 }, (_, i) => `+line ${i}`)].join('\n')
    docsWorld(on, { ...ENGLISH, [`${CWD}/docs/STATE.md`]: '# STATE\n' }, { numstat: () => '90\t0\tdocs/STATE.md\n', diff })
    const ui = await open($, 100, 'terminal')
    await ui.press({ key: 'tab-docs' })
    await ui.press({ key: 'doc-docs/STATE.md' })
    const words = wordsOn(await ui.drawn())
    expect(words).toContain('Showing lines 1–40. Full diff: git diff HEAD -- docs/STATE.md')
    expect(words).toContain('Show more (40 of 51 left)')
    await ui.unmount()
  })
})

describe('the language is the project’s, not the first one the panel spoke', () => {
  for (const id of ['spent', 'saved', 'limits', 'context', 'pricing']) test(`Costs, ${id}: Polish, then English, then Polish again`, async ($, on) => {
    const files = { ...measured({ agents: 2, stages: 2, calls: 12, models: 2 }), ...ledger(saved('a1', 64_900, 267)) }
    const host = costsWorld(on, {}, { breakdown: breakdownOf() })
    const s = costsScreen(part(id), files)
    const polish = async () => {
      host.disk = { ...s.polish! }
      const ui = await open($, 100, 'desktop')
      await ui.press({ key: 'tab-costs' })
      if (!(await isAbsent(ui, id))) await openPart(ui, id)
      const said = wordsOn(await ui.drawn())
      await ui.unmount()
      return said
    }
    const before = await polish()
    expect((await polishOf($, host, s, 'desktop', PAIRS)).filter((f) => !isName(f))).toEqual([])
    expect(await polish()).toBe(before)
  })
})

describe('the words themselves', () => {
  test('dates and sizes of documents', () => {
    const at = (days: number) => new Date(2026, 11, 24 - days, 9, 5).getTime()
    const said = () => [edited(at(0), NOW), edited(at(1), NOW), edited(at(30), NOW), kb(12_700)]
    expect(inEnglish(said)).toEqual(['today 09:05', 'yesterday 09:05', '2026-11-24', '12.4 KB'])
    expect(said()).toEqual(['dziś 09:05', 'wczoraj 09:05', '24.11', '12,4 KB'])
  })

  test('how much of a limit is used, and how much is left before the warning', () => {
    const said = () => [usedWords(23, 90), usedWords(95, 90), usedWords(null, 90)]
    expect(inEnglish(said)).toEqual(['23% used · 67% until the warning', '95% used · past the warning', 'usage unknown'])
    expect(said()).toEqual(['zużyte 23 % · ostrzeżenie za 67 %', 'zużyte 95 % · po ostrzeżeniu', 'brak danych o zużyciu'])
  })

  test('what the cache keeper is set to', () => {
    const rows = { five: { value: 90, source: 'domyślny' }, week: { value: 97, source: 'sesja' } } as const
    const options = { guard: true, alerts: false, ttlMin: 0, bigTokens: 150_000, warnMin: '10,5' }
    const said = () => ['straznik', 'alerty', 'ttl', 'prog', 'progi', 'limit-warn', 'limit-warn-week'].map((s) => keeperNow(s, options, rows))
    expect(inEnglish(said)).toEqual(['on', 'off', 'measured by the mod', '150k tokens', '10 and 5 min', '90% (default)', '97% (this session)'])
    expect(said()).toEqual(['włączone', 'wyłączone', 'mod mierzy sam', '150k tokenów', '10 i 5 min', '90 % (domyślny)', '97 % (ta sesja)'])
  })

  test('who made a request, thousands, a gap in the sum', () => {
    const rep = { records: 3, unmeasured: 2, unpriced: ['claude-x-1-0'] } as unknown as Parameters<typeof gapsInWords>[0]
    const said = () => [whoOf({ agent: null }), whoOf({ agent: null, kind: 'compact' }), exact(1_234_567), ...gapsInWords(rep)]
    expect(inEnglish(said)).toEqual(['main conversation', 'compacting', '1,234,567', '2 calls not measured: the total is partial', 'no price for claude-x-1-0: tokens counted, cost left out'])
    expect(said()).toEqual(['główna rozmowa', 'skracanie rozmowy', '1 234 567', '2 wywołania bez pomiaru — suma częściowa', 'brak ceny dla claude-x-1-0 — tokeny policzone, koszt pominięty'])
  })

  test('where a price list comes from, and its age', () => {
    const mine = 'strona cennika Anthropic (platform.claude.com), odczyt 2026-12-23'
    const said = () => [sourceSaid(mine), sourceSaid('by hand'), staleWarning('2026-12-22', '2026-12-24', 1)]
    expect(inEnglish(said)).toEqual(['the Anthropic pricing page (platform.claude.com), read 2026-12-23', 'by hand',
      'the price list from 2026-12-22 is 2 days old (threshold 1): amounts may not match today’s prices'])
    expect(said()[0]).toBe(mine)
  })
})

describe('the price list card in English', () => {
  const cell = (usd: number) => `<td><div>$${usd}<!-- --> <span>/ MTok</span></div></td>`
  const row = (name: string, ...p: number[]) => `<tr><td rowSpan="1"><div><a href="/docs/x">${name}</a></div></td>${p.map(cell).join('')}</tr>`
  const page = (rows: string) => '<html><table><thead><tr><th>Model</th><th>Base tokens</th><th>Prompt caching</th></tr>'
    + `<tr><th>Name</th><th>Input</th><th>Output</th><th>5m writes</th><th>1h writes</th><th>Hits and refreshes</th></tr></thead><tbody>${rows}</tbody></table></html>`
  const unpriced = [{ model: 'claude-fable-9-1', records: 4 }, { model: 'claude-x-1-0', records: 1 }]
  const POLISH_WORD = /[ąćęłńóśźż„]|\b(nowy|zmiana|odczyt|zapis|cennik|modele|modeli|brak|bez|dopiero|Tak)\b/i
  const asked = { versions: [], unpriced, measured: [], now: NOW, today: '2026-12-24' }
  const answered = (response: Parameters<typeof pricingSecond>[1], x = asked) => inEnglish(() => {
    const first = pricingCard('karta-cennik-1', { unpriced, date: PRICING.date, warning: 'old' })
    if (first.kind !== 'card') throw new Error('no card')
    return { first: first.card, second: pricingSecond(answer(first.card, 'tak'), response, x) }
  })

  test('both steps, a changed page and the file it writes', () => {
    const { first, second } = answered({ ok: true, status: 200, text: page(row('Claude Fable 9.1', 10, 50, 12.5, 20, 0.25) + row('Claude Opus 5.6', 99, 199, 5, 8, 0.2)) })
    if (second.kind !== 'card') throw new Error(second.reason)
    const { actions, ...shown } = second.card
    const said = [first, shown].flatMap((card) => [card.title, card.question, card.second?.question, ...[...card.facts, ...(card.second?.facts ?? [])].flatMap((f) => [f.label, f.value])]).join('\n')
    expect(said.replaceAll(PRICE_FILE, '').match(POLISH_WORD)?.[0] ?? '').toBe('') // the file keeps its name in both languages
    expect(said).toContain('claude-fable-9-1: 4 records with no price')
    expect(said).toContain('2 models, 0 price tiers, 0 rows rejected')
    expect(said).toContain('claude-x-1-0: not on the page')
    expect(said).toContain('Save the price list from 2026-12-24 (2 models changed)?')
    expect(JSON.stringify(actions)).not.toMatch(/odczyt|strona cennika/)
  })

  test('a model nobody named, after the read: beside a change, and when nothing changed', () => {
    const nameless = { ...asked, unpriced: [{ model: 'nieznany model', records: 2 }] }
    const read = { ok: true, status: 200, text: page(row('Claude Opus 5.6', 99, 199, 5, 8, 0.2)) }
    const { second } = answered(read, nameless)
    if (second.kind !== 'card') throw new Error(second.reason)
    expect(second.card.second?.facts.map((f) => f.value)).toContain('an unknown model: not on the page')
    const [write] = second.card.actions
    const versions = parsePriceFile(write?.kind === 'write' ? write.text : null).versions
    const date = asked.today
    expect(answered(read, { ...nameless, versions } as unknown as typeof asked).second).toEqual({ kind: 'blocked',
      reason: `the pricing page matches the list from ${date}; still no price for an unknown model (not on the page): nothing to save` })
  })

  const rows = row('Claude Opus 5.6', 1, 2, 3, 4, 5)
  const refusals: [string, Parameters<typeof pricingSecond>[1], string][] = [
    ['no network', { error: 'offline' }, 'the pricing page could not be read (offline); the price list is unchanged'],
    ['an error of the server', { ok: false, status: 503, text: '' }, 'the pricing page returned 503; the price list is unchanged'],
    ['no table', { ok: true, status: 200, text: '<html></html>' }, 'the page has no model price table; the price list is unchanged'],
    ['a row of another shape', { ok: true, status: 200, text: page(`${rows}<tr><td>x</td></tr>`) }, 'the page changed (1 row not recognized); the price list is unchanged'],
    ['no model', { ok: true, status: 200, text: page('<tr><th>Model</th></tr><td></td>') }, 'the model price table lists no models; the price list is unchanged'],
  ]
  for (const [name, response, reason] of refusals) test(`a read that ends the card: ${name}`, () => {
    expect(answered(response).second).toEqual({ kind: 'blocked', reason })
  })
})

test('an older document in the list carries its ISO date, not the Polish one', () => {
  expect(inEnglish(() => edited(NOW - 400 * DAY, NOW))).toMatch(/^2025-\d\d-\d\d$/)
})
