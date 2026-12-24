// "Koszty" with "Zaoszczędzone" and "Kontekst" in the trail look (USPRAWNIENIA_PANELU E6, part A). The figures of 0.26.1's two
// tabs were read from that version on this very project (HEAD 2e6f2b7, terminal, 2026-12-24) and must all still be there.

import { describe, expect, test, type TestBody } from 'claude-code/testing'
import { MOD_FORMS } from './core/commands.mjs'
import { breakdownOf, buttonsOf, costsWorld, describedImage, endOf, heard, keysOf, leftBehind, ledger, measured, openPart, openParts, readAll, routed, saved } from './costs-fixture'
import { P, drawings, has, isDrawingEngine, kids, mount, open, sceneSays, start, walk, within } from './tabs-fixture'
import type { Any } from './tabs-fixture'
import { CARDS } from './cost-rows'

type Engine = Parameters<TestBody>[0]
type Ui = Awaited<ReturnType<typeof open>>

const FILES = {
  ...measured({ agents: 4, stages: 3, calls: 40, models: 3 }),
  ...ledger(saved('a1', 64900, 267), saved('a2', 18440, 692, { mod: 'relai-input-router', action: 'notes' }), describedImage, routed('r1'), saved('a4', 600000, 300), '{"zla'),
}
const OLD_COSTS = ['$0.59', '40', '235', '<$0.01', '1.6M', '$0.17', '80.0k', '$0.24', '18.0k', '$0.18', '$3.40', '$2.81', '95', '$0.41', '$3.52', '$3.10', '24.12', '90', '62', '28', '85', '98', '58', '99',
  '$0.39', '67', '14', '$0.19', '31', '13', '$0.01', '$0.03', '11:52', '10', '56', '402k', '$0.05', '20.0k', '$0.09', '4.4k', '$0.14', '23', '59', '$0.04', '4.5k', '$0.12', '21', '$0.15', '25', '$0.06', '4.6k',
  '84', '563k', '$0.11', '28.0k', '$0.16', '5.8k', '76', '523k', '26.0k', '$0.07', '5.9k', '75', '6.4k', '2026']
const OLD_SAVINGS = ['<$0.01', '2 400', '395', '~$0.34', '83 925', '~$0.51', '~$0.84', '64 633', '17 748', '1 544', '599 700']
// Every button of the two old tabs → where it is now
const OLD_BUTTONS: Readonly<Record<string, string>> = {
  ...Object.fromEntries(['limit-set-five-85', 'limit-set-five-90', 'limit-set-five-95', 'limit-change-five', 'limit-set-week-95', 'limit-set-week-98', 'limit-set-week-99', 'limit-change-week',
    'fold-costs:pricing', 'pr-update', 'sv-f-chat', 'sv-f-today', 'sv-f-all'].map((k) => [k, k])),
  'tab-savings': 'fold-costs:saved', 'fold-costs:stages': 'cost-split-stages', 'fold-costs:turns': 'cost-split-turns', 'fold-costs:agents': 'cost-split-agents', 'fold-costs:models': 'cost-split-models',
}

const missing = (words: string, figures: readonly string[]) => figures.filter((f) => !new RegExp(`(^|[^0-9.])${f.replace(/[$.~<]/g, (c) => `[${c}]`)}(?![0-9])`).test(words))

describe('nothing of the two old tabs is lost', () => {
  for (const surface of ['desktop', 'terminal', 'vscode'] as const) test(`every figure and every button is still reached (${surface})`, async ($, on) => {
    costsWorld(on, FILES, { breakdown: breakdownOf() })
    const { words, buttons } = await readAll(await open($, 100, surface))
    expect(missing(words, OLD_COSTS)).toEqual([])
    expect(missing(words, OLD_SAVINGS)).toEqual([])
    expect(Object.entries(OLD_BUTTONS).filter(([, now]) => !buttons.has(now))).toEqual([])
    // The control: a figure that is not there, and one that only begins another, are told missing
    expect(missing(words, ['$9.87', '$0.5', '83 92'])).toEqual(['$9.87', '$0.5', '83 92'])
  })

  test('the same buttons on the desktop, the terminal and in VS Code', async ($, on) => {
    costsWorld(on, FILES)
    const all: string[][] = []
    await start($)
    await $.command.run({ command: 'relai-panel' } as never)
    for (const surface of ['desktop', 'terminal', 'vscode'] as const) {
      const ui = await mount($, 100, surface)
      const { buttons } = await readAll(ui)
      all.push([...buttons].sort())
      for (const row of [0, 1, 2]) await ui.press({ key: 'fold-costs:spent' }).then(() => row) // an odd number: the part stands open for the next surface
      await ui.press({ key: 'cost-split-models' })
      for (const k of buttonsOf(await ui.drawn()).filter((x) => x.startsWith('cost-models-'))) await ui.press({ key: k })
      await ui.press({ key: 'cost-split-agents' })
      for (const k of buttonsOf(await ui.drawn()).filter((x) => x.startsWith('cost-agents-'))) await ui.press({ key: k })
      await ui.unmount()
    }
    expect(all[0]!.length).toBeGreaterThan(20)
    expect(all[1]).toEqual(all[0]!)
    expect(all[2]).toEqual(all[0]!)
  })

  test('the two measures stay apart: no figure joins them, and the saved one is called an estimate', async ($, on) => {
    costsWorld(on, FILES)
    const ui = await open($, 100, 'terminal')
    await ui.press({ key: 'tab-costs' })
    expect(heard(await ui.find({ key: 'costs-spent' }))).not.toContain('acunek')
    await openPart(ui, 'saved')
    const part = heard(await ui.find({ key: 'costs-saved' }))
    expect(part).toContain('Szacunek')
    expect(part).toContain('zmierzone, 2 wywołania')
    expect(part).toContain('To inna miara niż „Wydane”')
    // 3.40 spent and 0.34 or 0.84 saved: neither a sum nor a difference of the two is anywhere
    const { words } = await readAll(ui)
    for (const joined of ['$3.06', '$2.56', '$3.74', '$4.24']) expect(words).not.toContain(joined)
  })
})

describe('the parts', () => {
  test('"Wydane" opens first, one part at a time; every milestone keeps its number; a second press closes', async ($, on) => {
    costsWorld(on, FILES, { breakdown: breakdownOf() })
    const ui = await open($, 94)
    await ui.press({ key: 'tab-costs' })
    expect(await openParts(ui)).toEqual(['spent'])
    const hasContext = await has(ui, 'costs-context')
    expect(hasContext).toBe(await isDrawingEngine($)) // both are newer than 2.1.295
    for (const id of (['saved', 'limits', 'context', 'pricing', 'spent'] as const).filter((x) => x !== 'context' || hasContext)) {
      await ui.press({ key: `fold-costs:${id}` })
      expect(await openParts(ui)).toEqual([id])
      const words = heard(await ui.drawn())
      for (const said of ['Wydane', '$3.40', 'Zaoszczędzone', '~$0.34', 'Limity planu', 'zostało 38 %', ...(hasContext ? ['Kontekst', 'zajęte 20 %'] : []), 'Cennik']) expect(words).toContain(said)
    }
    await ui.press({ key: 'fold-costs:spent' })
    expect(await openParts(ui)).toEqual([])
    await ui.unmount()
  })

  test('six tabs, keys 1 to 6, "Oszczędności" gone', async ($, on) => {
    costsWorld(on)
    const ui = await open($, 94, 'terminal')
    const tabs = [...walk(await ui.drawn())].filter((n) => n.type === 'Button' && String((n as { key?: string }).key ?? P(n).key).startsWith('tab-'))
    expect(tabs.map((n) => [String((n as { key?: string }).key ?? P(n).key), P(n).hotkey])).toEqual([['tab-now', '1'], ['tab-commands', '2'], ['tab-costs', '3'], ['tab-docs', '4'], ['tab-map', '5'], ['tab-help', '6']])
    expect(heard(await ui.drawn())).not.toContain('Oszczędności')
  })

  test('the state of 0.26.1: "Oszczędności" kept open with its filter and folds opens "Zaoszczędzone" in that filter; a press moves on', async ($, on) => {
    const held = leftBehind(on, { view: 'savings', savingsFilter: 'all', unfolded: { 'costs:models': true, 'costs:stages': false, 'costs:turns': true, 'docs:all:archive': true } })
    costsWorld(on, FILES, { breakdown: breakdownOf() })
    let ui = await open($, 94, 'terminal')
    // A write the test answers itself draws nothing anew: the next opening does
    const again = async () => { await ui.unmount(); ui = await mount($, 94, 'terminal') }
    expect(await has(ui, 'pane-error')).toBe(false)
    expect(await openParts(ui)).toEqual(['saved'])
    const words = heard(await ui.drawn())
    expect(words).toContain('w całym rejestrze (14 dni)')
    expect(words).toContain('● Wszystko')
    // Pressed again it closes and does not come back by itself; another part opens as ever
    await ui.press({ key: 'fold-costs:saved' })
    await again()
    expect(await openParts(ui)).toEqual([])
    expect(held.view).toBe('costs')
    await ui.press({ key: 'fold-costs:spent' })
    await again()
    expect(await openParts(ui)).toEqual(['spent'])
    // The folds kept then say how "Wydane" is split: the first one that stood open
    expect(await has(ui, 'cost-models')).toBe(true)
    expect((held.unfolded as Record<string, boolean>)['docs:all:archive']).toBe(true)
  })

  test('the card of the price list waits above every part, and "Nie" leaves the tab where it was', async ($, on) => {
    costsWorld(on, FILES)
    const ui = await open($, 94)
    await ui.press({ key: 'tab-costs' })
    await openPart(ui, 'pricing')
    await ui.press({ key: 'pr-update' })
    expect(heard(await ui.find({ key: 'confirm-card' }))).toContain('Zaktualizować cennik?')
    await ui.press({ key: 'confirm-no' })
    expect(await has(ui, 'confirm-card')).toBe(false)
    expect(await openParts(ui)).toEqual(['pricing'])
  })
})

describe('"Kontekst"', () => {
  const contextOf = async (ui: Ui) => { await ui.press({ key: 'tab-costs' }); await openPart(ui, 'context'); return heard(await ui.find({ key: 'costs-context' })) }

  test('the use, the point of compaction with the person’s percent, the rows in Polish with their share, the three heaviest', async ($, on) => {
    costsWorld(on, {}, { breakdown: breakdownOf(), env: { CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: '65' } })
    const ui = await open($, 94)
    await ui.press({ key: 'tab-costs' })
    if (!(await has(ui, 'costs-context'))) return expect(await isDrawingEngine($)).toBe(false) // an engine before 2.1.353
    const words = await contextOf(ui)
    expect(words).toContain('Zajęte około 200k z 1.0M tokenów. Claude sam skróci rozmowę przy około 637k (64 %).')
    for (const said of ['Rozmowa', '14 %', 'Opisy narzędzi', 'Pliki z zasadami', 'Najcięższe pozycje w środku', 'Read', 'Bash', 'Odpowiedzi Claude']) expect(words).toContain(said)
    for (const english of ['Messages', 'System tools', 'Memory files', 'Free space', 'prompt_snapshot', 'create_issue']) expect(words).not.toContain(english)
  })

  test('read only while the tab is open, once a turn, and never counted by the API', async ($, on) => {
    const host = costsWorld(on, FILES, { breakdown: breakdownOf() })
    on('session.compact', () => ({ messages: [{ role: 'user' as const, text: 'streszczenie', toolUses: [] }] }))
    const ui = await open($, 94)
    if (!(await isDrawingEngine($))) return
    for (const tab of ['docs', 'help', 'now']) await ui.press({ key: `tab-${tab}` })
    expect(host.asked).toEqual([])
    await ui.press({ key: 'tab-costs' })
    for (const id of ['saved', 'context', 'limits']) await openPart(ui, id)
    await ui.press({ key: 'tab-help' })
    await ui.press({ key: 'tab-costs' })
    expect(host.asked).toEqual(['summary'])
    host.given.breakdown = { ...breakdownOf(), rawMaxTokens: 400_000 }
    await $.turn.complete({ answer: 'ok', durationMs: 1, isAborted: false, turnId: 't9', reason: 'answer' } as never)
    expect(await contextOf(ui)).toContain('z 400k tokenów')
    expect(host.asked).toEqual(['summary', 'summary'])
    // A /compact outside a turn, with no request made: the room taken is another all the same
    await $.session.compact({ trigger: 'manual', messages: [{ role: 'user', text: 'rozmowa', toolUses: [] }] })
    await ui.press({ key: 'tab-help' })
    await ui.press({ key: 'tab-costs' })
    expect(host.asked.length).toBe(3)
    await ui.press({ key: 'tab-help' })
    await $.turn.complete({ answer: 'ok', durationMs: 1, isAborted: false, turnId: 't10', reason: 'answer' } as never)
    expect(host.asked.length).toBe(3) // the tab is shut: a turn asks nothing
  })

  for (const [what, given] of [
    ['no breakdown in the answer', {}], ['rows without id', { breakdown: breakdownOf(false) }], ['an engine that refuses', { breakdown: new Error('no session') }],
    ['an older version', { breakdown: breakdownOf(), version: '2.1.352' }],
  ] as const) test(`${what}: no section, the rest of the tab stands`, async ($, on) => {
    const host = costsWorld(on, FILES, given as never)
    const ui = await open($, 94)
    await ui.press({ key: 'tab-costs' })
    expect(await has(ui, 'costs-context')).toBe(false)
    expect(await has(ui, 'pane-error')).toBe(false)
    expect(heard(await ui.drawn())).toContain('$3.40')
    if (what === 'an older version') expect(host.asked).toEqual([])
  })

  test('compaction turned off is said so', async ($, on) => {
    costsWorld(on, {}, { breakdown: { ...breakdownOf(), isAutoCompactEnabled: false } })
    const ui = await open($, 94, 'terminal')
    await ui.press({ key: 'tab-costs' })
    if (await has(ui, 'costs-context')) expect(await contextOf(ui)).toContain('Samo skracanie rozmowy jest wyłączone.')
  })
})

describe('the scene and the limits', () => {
  test('the coin, both limits and the cache, said in words; the limits with the hour they start anew', async ($, on) => {
    costsWorld(on, FILES)
    const ui = await open($, 94)
    await ui.press({ key: 'tab-costs' })
    const said = await sceneSays(ui)
    for (const x of ['Koszt tej sesji: $3.40', 'Limit 5 godzin: zostało 38 %, odnowi się o 15:00', 'Limit tygodnia: zostało 60 %', 'pamięci podręcznej (cache): 95 %']) expect(said).toContain(x)
  })

  test('a window whose hour has passed is not known: no jar, no stale use on the ruler', async ($, on) => {
    costsWorld(on, FILES, { limits: [{ kind: 'five_hour', percentUsed: 97, resetsAt: new Date(2026, 11, 24, 11, 0).toISOString() }, { kind: 'seven_day', percentUsed: 40 }] })
    const ui = await open($, 94)
    await ui.press({ key: 'tab-costs' })
    expect(await sceneSays(ui)).not.toContain('Limit 5 godzin')
    await openPart(ui, 'limits')
    const five = heard(await ui.find({ key: 'cost-limit-five' }))
    expect(five).toContain('brak danych o zużyciu')
    expect(five).not.toContain('97')
    expect(heard(await ui.find({ key: 'cost-limit-week' }))).toContain('zużyte 40 %')
  })

  test('words a person knows: none of the old jargon, no line about the environment', async ($, on) => {
    costsWorld(on, FILES, { breakdown: breakdownOf() })
    const { words } = await readAll(await open($, 100, 'terminal'))
    for (const jargon of ['Środowisko', 'start_session', 'deep link', 'kolektor', 'helper', 'usage', 'LEFT OUT', 'subagent', 'hipotetyczny', 'mnożnik', 'route-changed', 'pkt', 'kompakcj', 'przed E4']) expect(words).not.toContain(jargon)
  })
})

describe('what is not known is said, never a zero', () => {
  /** The measured files with each record changed. */
  const changed = (files: Record<string, string>, change: (r: Record<string, unknown>) => Record<string, unknown>) => Object.fromEntries(Object.entries(files)
    .map(([path, text]) => [path, text.split('\n').filter(Boolean).map((l) => JSON.stringify(change(JSON.parse(l) as Record<string, unknown>))).join('\n') + '\n']))

  for (const surface of ['desktop', 'terminal'] as const) test(`a session of a model the price list does not know (${surface})`, async ($, on) => {
    costsWorld(on, changed(measured({ agents: 2, stages: 2, calls: 20, models: 1 }), (r) => ({ ...r, model: 'claude-nieznany-1' })))
    const ui = await open($, 94, surface)
    const { trees } = await readAll(ui)
    const spent = trees.slice(0, 5).map(heard).join('\n').replaceAll(String.fromCharCode(0xa0), ' ')
    expect(spent).toContain('20 wywołań') // the program saw them
    expect(spent).toContain('Żadne wywołanie nie ma ceny w cenniku.')
    expect(spent).not.toContain('Brak wywołań')
    expect(spent).toContain('Zmierzone przez panel: brak ceny')
    expect(spent).toContain('Cennik wymaga uwagi: 1 model bez ceny')
    expect(spent.replace(/Zaoszczędzone[^\n]*/g, '').match(/[^\n]*[$]0(?![.0-9])[^\n]*/g) ?? []).toEqual([])
    expect(spent).not.toContain('0 % sesji')
    expect(spent).not.toContain('Z pamięci podręcznej:')
  })

  test('nothing began today: "nic", not a missing price; what the figure counts is said', async ($, on) => {
    const past = changed(measured({ agents: 1, stages: 1, calls: 5, models: 1 }), (r) => ({ ...r, session: 'dawna', at: Number(r.at) - 86_400_000 }))
    costsWorld(on, Object.fromEntries(Object.entries(past).map(([path, text]) => [path.replace(/[^/]+$/, '2026-12-23-dawna.jsonl'), text])))
    const ui = await open($, 94, 'terminal')
    await ui.press({ key: 'tab-costs' })
    const words = heard(await ui.drawn())
    expect(words).toContain('1 sesja z pomiarem od 23.12') // the program saw it
    expect(words).toContain('Dzisiaj: nic. sesje zaczęte dziś')
  })

  test('the panel measured more than the engine tells: said, never "zgadza się"', async ($, on) => {
    costsWorld(on, FILES, { cost: { usd: 0.1 } })
    const ui = await open($, 94, 'terminal')
    await ui.press({ key: 'tab-costs' })
    const words = heard(await ui.drawn())
    expect(words).toContain('Panel zmierzył o $0.49 więcej.')
    expect(words).not.toContain('zgadza się')
  })

  test('the figure of "Zaoszczędzone" says its range when it is not this session', async ($, on) => {
    costsWorld(on, FILES)
    const ui = await open($, 94, 'terminal')
    await ui.press({ key: 'tab-costs' })
    expect(heard(await ui.drawn())).toContain('Zaoszczędzone (~$0.34)')
    await ui.press({ key: 'fold-costs:saved' })
    await ui.press({ key: 'sv-f-all' })
    // The figure stands beside the session's cost, so another range is said with it
    expect(heard(await ui.drawn())).toMatch(/Zaoszczędzone [(]~[$]0[.]34 · 14 dni[)]/)
  })

  test('many models without a price: one line with their names; the dearest first in every list', async ($, on) => {
    costsWorld(on, measured({ agents: 3, stages: 3, calls: 60, models: 8 }))
    const ui = await open($, 94, 'terminal')
    await ui.press({ key: 'tab-costs' })
    const lines = heard(await ui.drawn()).split('⚠').filter((x) => x.includes('brak ceny dla'))
    expect(lines.length).toBe(1)
    expect((lines[0]!.match(/claude-nieznany-/g) ?? []).length).toBeGreaterThan(2)
    for (const split of ['stages', 'models', 'agents']) {
      await ui.press({ key: `cost-split-${split}` })
      const list = heard(await ui.find({ key: `cost-${split}` }))
      const figures = [...list.matchAll(/ · [$]([0-9.]+)/g)].map((m) => Number(m[1]))
      expect(figures.length).toBeGreaterThan(1)
      expect(figures).toEqual([...figures].sort((a, b) => b - a))
    }
  })

  test('a net below zero is said in words', async ($, on) => {
    costsWorld(on, ledger(saved('m1', 400, 300, { action: 'describe', measured: true, helper: { model: 'claude-opus-5-6', in: 900_000, out: 90_000 } })))
    const ui = await open($, 94, 'terminal')
    await ui.press({ key: 'tab-costs' })
    await openPart(ui, 'saved')
    expect(heard(await ui.drawn())).toMatch(/Bilans jest ujemny: ~−[$][0-9.]+[.]/)
  })
})

describe('the heaviest data', () => {
  const PLAN_NAME = 'PLAN_O_BARDZO_DLUGIEJ_NAZWIE_ETAPU'
  const heavy = {
    ...measured({ agents: 24, stages: 30, calls: 900, models: 14, plan: PLAN_NAME }),
    ...ledger(...MOD_FORMS.flatMap((f, i) => ['shrink', 'describe', 'trim'].map((action, k) => saved(`h${i}-${k}`, 90_000 + i * 1000 + k, 9000, { mod: f.command, action, helper: { model: 'claude-haiku-5-5', in: 900, out: 90 } }))), routed('r1', 'claude-nieznany-9-9')),
  }
  for (const columns of [31, 48, 94, 200]) test(`every part and split keeps its scene and stays drawable at ${columns} columns`, async ($, on) => {
    costsWorld(on, heavy, { breakdown: breakdownOf() })
    const isDrawn = await isDrawingEngine($)
    const ui = await open($, columns)
    const { trees, words } = await readAll(ui)
    // The program saw them first (L-0406): 30 stages, 24 agents, 14 models, 900 calls, 30 lines of the ledger
    expect(words).toContain(`… jeszcze ${30 - CARDS} razem`)
    expect(words).toContain(`… jeszcze ${24 - CARDS} razem`)
    expect(words).toContain(`… jeszcze ${14 - CARDS} razem`)
    expect(words).toContain('900 wywołań')
    expect(words).toContain(PLAN_NAME)
    expect(words).toContain('31 zapisów, ')
    expect(words).toContain(`… jeszcze ${31 - CARDS} razem`) // of the ledger's rows, one of them a changed model
    for (const tree of trees) {
      expect(keysOf(tree).has('pane-heavy')).toBe(false)
      within(tree)
      for (const n of drawings(tree)) expect(String(P(n).source).length).toBeLessThan(131_072)
      if (isDrawn) expect(keysOf(tree).has('scene')).toBe(true)
    }
    await ui.unmount()
  })
})

describe('31 columns, with the scene (NW1)', () => {
  test('a question and "Tak" stand without scrolling, and so does the first press of the tab', async ($, on) => {
    costsWorld(on, FILES, { breakdown: breakdownOf() })
    const ui = await open($, 31)
    await ui.press({ key: 'tab-costs' })
    const isDrawn = drawings(await ui.find({ key: 'scene' })).length === 1
    const px = Math.floor(31 * 7.5)
    const first = endOf(await ui.drawn(), 'fold-costs:spent', px)
    await openPart(ui, 'pricing')
    await ui.press({ key: 'pr-update' })
    if (!isDrawn) return
    const yes = endOf(await ui.drawn(), 'confirm-yes', px)
    expect(first).toBeGreaterThan(150)
    expect(first).toBeLessThan(480)
    expect(yes).toBeGreaterThan(150)
    expect(yes).toBeLessThan(480)
    expect(kids(await ui.find({ key: 'scene' })).length).toBe(1)
  })
})
