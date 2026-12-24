import { describe, expect, test } from 'claude-code/testing'
import type { RouteChoice } from '../types'
import { drawnButton } from './core/drawnbutton.mjs'
import { CREW_MAX_TASKS, crewPaneRows } from './crew'
import type { CrewRow } from './crew'
import { listsOf } from './pane'
import { drawChoices, drawCrew } from './pane-trail'
import type { ChoicesPane, CrewPane } from './pane-trail'
import { PX_PER_COLUMN } from './trail-draw'
import { benchOf, budgetOf, buttonsOf, holdsHere, isDrawn, isLively, needsPx, readOf, walk, zeroInColumn } from './trail-fixture'
import type { Surface } from './trail-fixture'
import { DRAW_LIMIT, TREE_CHARS } from './trail-how'

// Both panes of relai-model-router in the trail look (NOWY_WYGLAD E4): the buttons and the data of the panes of before, on
// every surface. What a press does is checked through the whole mod in register.test.ts.

const PLUGIN = 'relai-model-router'
const SURFACES: readonly Surface[] = ['desktop', 'vscode', 'terminal']
const none = (): void => undefined
/** The buttons shown as the chosen ones: drawn, the bright sign with a tick; in words, the dot (pick, trail-how.ts). */
const chosenOf = (tree: unknown): string[] => walk(tree).filter((n) => n.type === 'Button').filter((n) => (
  readOf(n).startsWith('● ') || walk(n.children ?? []).some((d) => d.type === 'Svg' && d.props?.source === drawnButton({ label: String(n.props?.label), icon: 'yes', role: 'main' }).svg)
)).map((n) => String((n as { key?: unknown }).key ?? n.props?.key ?? '')).sort()
/** Presses a button of a tree as drawPane made it: `ui.press` reaches only the panes the mod itself mounts. */
function pressIn(tree: unknown, key: string): void {
  const b = walk(tree).find((n) => n.type === 'Button' && String((n as { key?: unknown }).key ?? n.props?.key ?? '') === key)
  const run = (b as { onPress?: unknown } | undefined)?.onPress
  if (typeof run !== 'function') throw new Error(`no press on ${key}`)
  run()
}
const choice = (i: number, o: Partial<RouteChoice> = {}): RouteChoice => ({
  at: new Date(Date.UTC(2026, 11, 24, 12, 0, i)).toISOString(), description: `Zadanie numer ${i}`, from: 'opus', to: 'haiku', outcome: 'changed',
  why: 'the judge: a simple count, tier fast, confidence 0.9', isExplicit: false, judgeIn: 400, judgeOut: 45, ms: 812, ...o,
})
const LIST: readonly RouteChoice[] = [
  choice(1), choice(2, { outcome: 'kept', to: 'opus', isExplicit: true, description: 'Policz <b>pliki</b> „設計”' }),
  choice(3, { outcome: 'secret', to: 'opus', judgeIn: 0, judgeOut: 0 }), choice(4, { outcome: 'failed', to: 'opus', description: '' }),
]
const view = (o: Partial<ChoicesPane> = {}): ChoicesPane => ({
  list: LIST, prices: listsOf(null), room: 10, why: '', tiers: 'Tiers: fast haiku · balanced sonnet · deep opus', isOn: true, pref: 'ask',
  prefAbout: 'A model someone chose (named in the call), this session:', onOn: none, onPref: none, ...o,
})
const CHOICE_KEYS = ['pref-ask', 'pref-mine', 'pref-ses', 'pref-sug', 'sw-on']
const CHOICES: readonly (readonly [string, ChoicesPane])[] = [
  ['with choices', view()], ['asleep, off, nothing yet', view({ list: [], isOn: false, pref: 'session', why: 'the BenAI model router is on: this one sleeps' })],
]

const row = (id: string, o: Partial<CrewRow> = {}): CrewRow => ({ id, title: `Zadanie ${id}`, mine: 'opus', given: 'opus', isExplicit: true, suggestion: 'haiku', rule: 'the judge: tier fast, confidence 0.9', outcome: 'judged', pick: 'opus', ...o })
const CREW: readonly CrewRow[] = [
  row('a'), row('b', { pick: 'haiku' }), row('c', { suggestion: 'opus' }), row('d', { isExplicit: false, given: null, pick: 'haiku' }),
  row('e', { outcome: 'secret', suggestion: null, title: 'Zadanie o nazwie „設計”' }),
]
const crew = (o: Partial<CrewPane> = {}): CrewPane => ({ rows: crewPaneRows(CREW), about: 'The judge suggests another model for 2 of 5 tasks.', isOpen: true, onToggle: none, ...o })
const crewKeys = (p: CrewPane): string[] => (p.isOpen ? p.rows.filter((r) => r.button !== null).map((r) => `${r.key}~p`) : [])
const CREWS: readonly (readonly [string, CrewPane])[] = [['open', crew()], ['decided', crew({ isOpen: false, about: 'Decided: the crew runs on these models.' })], ['nothing yet', crew({ rows: [], about: 'No crew card in this chat yet' })]]

describe('both panes', () => {
  test('the same buttons in every state on every surface', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    expect(crewKeys(crew())).toEqual(['crew-a~p', 'crew-b~p'])
    for (const surface of SURFACES) {
      for (const [name, v] of CHOICES) {
        const ui = await mount(surface, 60, (el, how) => drawChoices(el, how, v))
        expect([name, surface, buttonsOf(await ui.drawn())]).toEqual([name, surface, CHOICE_KEYS])
        await ui.unmount()
      }
      for (const [name, p] of CREWS) {
        const ui = await mount(surface, 60, (el, how) => drawCrew(el, how, p))
        expect([name, surface, buttonsOf(await ui.drawn())]).toEqual([name, surface, crewKeys(p)])
        await ui.unmount()
      }
    }
  })

  test('the same data on every surface', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    for (const surface of SURFACES) {
      const missing = async (draw: Parameters<typeof mount>[2], wanted: readonly string[]): Promise<string[]> => {
        const ui = await mount(surface, 60, draw)
        const tree = await ui.drawn()
        await ui.unmount()
        const said = readOf(tree)
        return wanted.map((w) => (isDrawn(tree) ? w.replace(' → ', ' to ') : w)).filter((w) => !said.includes(w))
      }
      expect([surface, await missing((el, how) => drawChoices(el, how, view()), [
        'RelAI Model Router', 'Tiers: fast haiku · balanced sonnet · deep opus', 'A model someone chose (named in the call), this session:', 'Router on', 'Ask me', 'Always mine', 'Always suggestion', 'Always session model',
        'Zadanie numer 1', 'opus → haiku', 'Policz <b>pliki</b> „設計”', '(no description)', '✓', 'model changed', 'model kept', 'held back by the secret scanner — model kept', 'judge failed — model kept',
        'the judge: a simple count, tier fast, confidence 0.9', 'judge 400 in / 45 out · $', '812 ms', '$0.00',
      ])]).toEqual([surface, []])
      const kept = view({ list: [choice(2, { to: 'opus', isExplicit: true })] })
      expect([surface, await missing((el, how) => drawChoices(el, how, kept), ['opus → opus (named by the caller)'])]).toEqual([surface, []])
      expect([surface, await missing((el, how) => drawChoices(el, how, CHOICES[1]![1]), ['this one sleeps', 'Router off', 'No subagents judged yet'])]).toEqual([surface, []])
      expect([surface, await missing((el, how) => drawCrew(el, how, crew()), [
        'RelAI crew models', 'The judge suggests another model for 2 of 5 tasks.', 'a · Zadanie a', 'yours opus (suggestion haiku)', 'suggestion haiku (yours opus)', 'judge agrees', 'nobody chose a model',
        'e · Zadanie o nazwie „設計”', 'the judge: tier fast, confidence 0.9', 'Use haiku', 'Back to opus',
      ])]).toEqual([surface, []])
    }
  })

  test('the preference in force and a router that is on are marked, nothing else', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    for (const surface of SURFACES) for (const [v, keys] of [[view(), ['pref-ask', 'sw-on']], [CHOICES[1]![1], ['pref-ses']], [view({ pref: 'mine' }), ['pref-mine', 'sw-on']]] as const) {
      const ui = await mount(surface, 60, (el, how) => drawChoices(el, how, v))
      expect([surface, chosenOf(await ui.drawn())]).toEqual([surface, keys])
      await ui.unmount()
    }
  })

  test('every button does its own thing, on every surface', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    for (const surface of SURFACES) {
      const did: string[] = []
      const push = (word: string): void => { did.push(word) }
      let made: unknown
      const choices = await mount(surface, 60, (el, how) => (made = drawChoices(el, how, view({ onOn: () => push('on'), onPref: push }))))
      for (const key of CHOICE_KEYS) pressIn(made, key)
      await choices.unmount()
      const tasks = await mount(surface, 60, (el, how) => (made = drawCrew(el, how, crew({ onToggle: push }))))
      for (const key of crewKeys(crew())) pressIn(made, key)
      await tasks.unmount()
      expect([surface, did]).toEqual([surface, ['ask', 'mine', 'session', 'suggestion', 'on', 'a', 'b']])
    }
  })

  test('odd names and widths: the whole name read, every button there, nothing leaves the pane', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const isHeld = await holdsHere($, on, PLUGIN)
    const names = ['Napraw 🙂 <b>&"x" „teraz”', '設計'.repeat(60)]
    const list = names.map((description, i) => choice(i, { description }))
    const rows = crewPaneRows(names.map((title, i) => row(`t${i}`, { title })))
    // No width said (0): 60 columns are assumed
    for (const columns of [0, 16, 31, 94]) for (const [draw, count] of [
      [(el, how) => drawChoices(el, how, view({ list })), CHOICE_KEYS.length], [(el, how) => drawCrew(el, how, crew({ rows })), names.length],
    ] as [Parameters<typeof mount>[2], number][]) {
      const ui = await mount('desktop', columns, draw)
      const tree = await ui.drawn()
      expect([columns, isDrawn(tree), buttonsOf(tree).length, names.filter((x) => !readOf(tree).includes(x))]).toEqual([columns, isHeld, count, []])
      if (columns !== 16) expect([columns, needsPx(tree) <= (columns || 60) * PX_PER_COLUMN, needsPx(tree)]).toEqual([columns, true, needsPx(tree)])
      await ui.unmount()
    }
  })

  test('nothing leaves the panes at 31, 46, 60 and 94 columns, in any state; a crew row is read whole; no light before 2.1.353', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const isHeld = await holdsHere($, on, PLUGIN)
    for (const columns of [31, 46, 60, 94]) for (const [name, draw] of [
      ...CHOICES.map(([n, v]) => [n, (el, how) => drawChoices(el, how, v)] as [string, Parameters<typeof mount>[2]]),
      ...CREWS.map(([n, p]) => [n, (el, how) => drawCrew(el, how, p)] as [string, Parameters<typeof mount>[2]]),
    ]) {
      const ui = await mount('desktop', columns, draw)
      const tree = await ui.drawn()
      expect([name, columns, isDrawn(tree), needsPx(tree) <= columns * PX_PER_COLUMN, needsPx(tree), zeroInColumn(tree)]).toEqual([name, columns, isHeld, true, needsPx(tree), []])
      if (name === 'open') expect([columns, readOf(tree).includes('(suggestion haiku)'), readOf(tree).includes('(nobody chose a model)')]).toEqual([columns, true, true])
      await ui.unmount()
    }
    const older = await mount('desktop', 60, (el, how) => drawChoices(el, how, view()), '2.1.340')
    expect(isLively(await older.drawn())).toBe(false)
    await older.unmount()
  })

  test('a window of 120 rows full of choices, and a full crew: seen, drawn and inside the three budgets; all fifty: the older in words, all there', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const isHeld = await holdsHere($, on, PLUGIN)
    const list = Array.from({ length: 50 }, (_, i) => choice(i, { description: `Zadanie o dłuższej nazwie, numer ${i} w tej sesji` }))
    const rows = crewPaneRows(Array.from({ length: CREW_MAX_TASKS }, (_, i) => row(`t${i}`)))
    for (const [draw, count] of [[(el, how, most) => drawChoices(el, how, view({ list, room: 28 }), most), CHOICE_KEYS.length], [(el, how) => drawCrew(el, how, crew({ rows })), CREW_MAX_TASKS]] as [Parameters<typeof mount>[2], number][]) {
      const ui = await mount('desktop', 94, draw)
      const tree = await ui.drawn()
      const b = budgetOf(tree)
      expect([buttonsOf(tree).length, isDrawn(tree)]).toEqual([count, isHeld])
      expect([b.svg < 131_072, b.chars <= TREE_CHARS, b.weight <= DRAW_LIMIT, b]).toEqual([true, true, true, b])
      await ui.unmount()
    }
    const all = await mount('desktop', 94, (el, how, most) => drawChoices(el, how, view({ list, room: 50 }), most))
    const said = readOf(await all.drawn())
    expect([said.includes('numer 0 w'), said.includes('numer 49 w'), budgetOf(await all.drawn()).weight <= DRAW_LIMIT]).toEqual([true, true, true])
    await all.unmount()
  })
})
