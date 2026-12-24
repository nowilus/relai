import { describe, expect, test } from 'claude-code/testing'
import type { RouterHandoff } from '../types'
import { drawnButton } from './core/drawnbutton.mjs'
import { listsOf } from './pane'
import { drawPane } from './pane-trail'
import type { RouterPane } from './pane-trail'
import { PX_PER_COLUMN } from './trail-draw'
import { benchOf, budgetOf, buttonsOf, holdsHere, isDrawn, isLively, needsPx, readOf, walk, zeroInColumn } from './trail-fixture'
import type { Surface } from './trail-fixture'
import { DRAW_LIMIT, TREE_CHARS } from './trail-how'

// The pane of relai-input-router in the trail look (NOWY_WYGLAD E4): the buttons and the data of the pane of before, on
// every surface. What a press does is checked through the whole mod in register.test.ts.

const PLUGIN = 'relai-input-router'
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
const DRIVE = 'mcp__codex_apps__google_drive_duplicate_sheet_in_new_spreadsheet'
const at = (i: number): string => new Date(Date.UTC(2026, 11, 24, 12, 0, i)).toISOString()
const handoff = (i: number, o: Partial<RouterHandoff> = {}): RouterHandoff => ({
  tool: 'Read', path: `C:/Users/Ktoś/Projekty/${'katalog/'.repeat(8)}plik-${i}.log`, before: 12_000, after: 800, outcome: 'notes', model: 'claude-haiku-5-5', at: at(i),
  copy: `C:/kopie/${i}.txt`, notes: `C:/notatki/${i}.json`, helperIn: 9_000, helperOut: 300, ...o,
})
const LIST: readonly RouterHandoff[] = [
  handoff(1),
  handoff(2, { tool: 'Bash', path: 'Bash: cat logs/„設計” <b>.log', outcome: 'memory' }),
  handoff(3, { tool: DRIVE, path: DRIVE, outcome: 'trim', model: '', helperIn: 0, helperOut: 0, notes: '' }),
  handoff(4, { outcome: 'failed', after: 12_000, notes: '', copy: '' }),
  handoff(5, { outcome: 'secret', after: 12_000, notes: '', copy: '' }),
  handoff(6, { outcome: 'no-poppler', path: 'C:/proj/umowa.pdf', after: 12_000, notes: '', copy: '' }),
]
const view = (o: Partial<RouterPane> = {}): RouterPane => ({
  list: LIST, prices: listsOf(null), room: 10, why: '', open: { at: '', what: '' }, openText: '', isFullNext: false,
  on: { file: true, connector: true, instructions: true }, onFull: none, onSwitch: none, onShow: none, onCopy: none, ...o,
})
const SWITCHES = ['sw-conn', 'sw-file', 'sw-full', 'sw-instr']
const ROWS = [`${at(1)}~f`, `${at(1)}~n`, `${at(2)}~f`, `${at(2)}~n`, `${at(3)}~f`]
// Each state with the buttons the pane of before had in it
const STATES: readonly (readonly [string, RouterPane, string[]])[] = [
  ['at rest', view(), [...ROWS, ...SWITCHES]],
  ['notes open', view({ open: { at: at(1), what: 'notes' }, openText: 'L1-L400: a log of lorem lines' }), [...ROWS, ...SWITCHES]],
  ['the full result open', view({ open: { at: at(3), what: 'full' }, openText: 'whole '.repeat(400) }), [...ROWS, `${at(3)}~c`, ...SWITCHES]],
  ['asleep, all off, nothing yet', view({ list: [], why: 'the BenAI input router is on: this one sleeps', isFullNext: true, on: { file: false, connector: false, instructions: false } }), SWITCHES],
]

describe('the pane of hand-offs', () => {
  test('the same buttons in every state on every surface', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    for (const [name, v, keys] of STATES) for (const surface of SURFACES) {
      const ui = await mount(surface, 60, (el, how) => drawPane(el, how, v))
      expect([name, surface, buttonsOf(await ui.drawn())]).toEqual([name, surface, [...keys].sort()])
      await ui.unmount()
    }
  })

  test('the same data on every surface: sums, states, tools, whole paths, numbers, switches', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    for (const surface of SURFACES) {
      const read = async (v: RouterPane): Promise<string> => {
        const ui = await mount(surface, 60, (el, how) => drawPane(el, how, v))
        const said = readOf(await ui.drawn())
        await ui.unmount()
        return said
      }
      const missing = (said: string, wanted: string[]): string[] => wanted.filter((w) => !said.includes(w))
      expect([surface, missing(await read(STATES[0]![1]), [
        'RelAI Input Router', '~33 600', '$0.0', 'plik-1.log', 'katalog/plik-4.log', 'Bash: cat logs/„設計” <b>.log', DRIVE, 'umowa.pdf', '~12 000 → ~800 tokens · Haiku $',
        'notes', 'notes from memory', 'trimmed here', 'failed — Claude got the plain result', 'held back by the secret scanner — Claude got it whole', 'no Poppler — plain Read',
        'Files on', 'Connectors on', 'Instructions whole', 'Next read whole', 'Notes', 'Full result',
      ])]).toEqual([surface, []])
      expect([surface, missing(await read(STATES[1]![1]), ['L1-L400: a log of lorem lines'])]).toEqual([surface, []])
      expect([surface, missing(await read(STATES[2]![1]), ['whole whole', 'Copy path'])]).toEqual([surface, []])
      expect([surface, missing(await read(STATES[3]![1]), ['this one sleeps', 'No hand-offs yet', 'Files off', 'Connectors off', 'Instructions as notes'])]).toEqual([surface, []])
    }
  })

  test('every button does its own thing, on every surface', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    for (const surface of SURFACES) {
      const did: string[] = []
      const v = view({
        open: { at: at(3), what: 'full' }, openText: 'whole', onFull: () => { did.push('full') }, onSwitch: (name) => { did.push(`switch ${name}`) },
        onShow: (key, what) => { did.push(`show ${key} ${what}`) }, onCopy: (path) => { did.push(`copy ${path}`) },
      })
      let made: unknown
      const ui = await mount(surface, 60, (el, how) => (made = drawPane(el, how, v)))
      const keys = buttonsOf(await ui.drawn())
      for (const key of keys) pressIn(made, key)
      expect([surface, Object.fromEntries(keys.map((key, i) => [key, did[i]]))]).toEqual([surface, {
        [`${at(1)}~f`]: `show ${at(1)} full`, [`${at(1)}~n`]: `show ${at(1)} notes`, [`${at(2)}~f`]: `show ${at(2)} full`, [`${at(2)}~n`]: `show ${at(2)} notes`,
        [`${at(3)}~f`]: `show ${at(3)} full`, [`${at(3)}~c`]: 'copy C:/kopie/3.txt',
        'sw-conn': 'switch connector', 'sw-file': 'switch file', 'sw-full': 'full', 'sw-instr': 'switch instructions',
      }])
      await ui.unmount()
    }
  })

  test('a switch that is on is marked, one that is off is not; the button of what is open differs from the closed ones', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    for (const surface of SURFACES) {
      for (const [v, keys] of [[view(), ['sw-conn', 'sw-file', 'sw-instr']], [view({ isFullNext: true, on: { file: false, connector: true, instructions: false } }), ['sw-conn', 'sw-full']]] as const) {
        const ui = await mount(surface, 60, (el, how) => drawPane(el, how, v))
        expect([surface, chosenOf(await ui.drawn())]).toEqual([surface, keys])
        await ui.unmount()
      }
      const ui = await mount(surface, 60, (el, how) => drawPane(el, how, STATES[1]![1]))
      const tree = await ui.drawn()
      const isTrail = isDrawn(tree)
      const signOf = (key: string): string => {
        const b = walk(tree).find((n) => n.type === 'Button' && String((n as { key?: unknown }).key ?? n.props?.key ?? '') === key)
        return isTrail ? String(walk(b?.children ?? []).find((n) => n.type === 'Svg')?.props?.source) : readOf(b)
      }
      const opened = isTrail ? drawnButton({ label: 'Notes', icon: 'up', role: 'main' }).svg : '▾ Notes'
      expect([surface, signOf(`${at(1)}~n`) === opened, signOf(`${at(2)}~n`) === opened]).toEqual([surface, true, false])
      await ui.unmount()
    }
  })

  test('odd names and widths: every row and button there, the whole name read, nothing leaves the pane', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const isHeld = await holdsHere($, on, PLUGIN)
    const list = [handoff(1, { path: 'C:/proj/🙂 <b>&"„x”.log' }), handoff(2, { path: `C:/proj/${'bez-spacji-'.repeat(30)}.log` }), handoff(3, { tool: 'mcp__', path: 'mcp__' }), handoff(4, { path: '/' })]
    // No width said (0): 60 columns are assumed
    for (const columns of [0, 16, 31, 94]) {
      const ui = await mount('desktop', columns, (el, how) => drawPane(el, how, view({ list })))
      const tree = await ui.drawn()
      expect([columns, isDrawn(tree), buttonsOf(tree).length, ['🙂 <b>&"„x”.log', `${'bez-spacji-'.repeat(30)}.log`, 'mcp__'].filter((x) => !readOf(tree).includes(x))]).toEqual([columns, isHeld, list.length * 2 + SWITCHES.length, []])
      if (columns !== 16) expect([columns, needsPx(tree) <= (columns || 60) * PX_PER_COLUMN, needsPx(tree)]).toEqual([columns, true, needsPx(tree)])
      await ui.unmount()
    }
  })

  test('nothing leaves the pane at 31, 46, 60 and 94 columns, in any state; no light before 2.1.353', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const isHeld = await holdsHere($, on, PLUGIN)
    for (const [name, v] of STATES) for (const columns of [31, 46, 60, 94]) {
      const ui = await mount('desktop', columns, (el, how) => drawPane(el, how, v))
      const tree = await ui.drawn()
      expect([name, columns, isDrawn(tree), needsPx(tree) <= columns * PX_PER_COLUMN, needsPx(tree), zeroInColumn(tree)]).toEqual([name, columns, isHeld, true, needsPx(tree), []])
      await ui.unmount()
    }
    const older = await mount('desktop', 60, (el, how) => drawPane(el, how, view()), '2.1.340')
    expect(isLively(await older.drawn())).toBe(false)
    await older.unmount()
  })

  test('a window of 120 rows full of hand-offs, one open: seen, drawn and inside the three budgets; all fifty: the older in words, all there', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const isHeld = await holdsHere($, on, PLUGIN)
    const list = Array.from({ length: 50 }, (_, i) => handoff(i))
    const ui = await mount('desktop', 94, (el, how, most) => drawPane(el, how, view({ list, room: 28, open: { at: at(40), what: 'full' }, openText: 'whole '.repeat(2_000) }), most))
    const tree = await ui.drawn()
    const b = budgetOf(tree)
    expect(buttonsOf(tree)).toHaveLength(28 * 2 + 1 + SWITCHES.length)
    expect(isDrawn(tree)).toBe(isHeld)
    expect([b.svg < 131_072, b.chars <= TREE_CHARS, b.weight <= DRAW_LIMIT, b]).toEqual([true, true, true, b])
    await ui.unmount()
    const all = await mount('desktop', 94, (el, how, most) => drawPane(el, how, view({ list, room: 50 }), most))
    const said = readOf(await all.drawn())
    expect([buttonsOf(await all.drawn()).length, said.includes('plik-0.log'), said.includes('plik-49.log'), budgetOf(await all.drawn()).weight <= DRAW_LIMIT]).toEqual([50 * 2 + SWITCHES.length, true, true, true])
    await all.unmount()
  })

  test('a name goes into the drawing as text, never as markup', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const list = [handoff(1, { path: 'C:/proj/<script>alert(1)</script>&"x".log' }), handoff(2, { path: 'C:/proj/<b>&"x".log' })]
    const ui = await mount('desktop', 94, (el, how) => drawPane(el, how, view({ list })))
    const drawings = walk(await ui.drawn()).filter((n) => n.type === 'Svg').map((n) => String(n.props?.source ?? ''))
    expect(drawings.filter((s) => /<script|<b>/.test(s))).toEqual([])
    await ui.unmount()
  })
})
