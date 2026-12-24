import { describe, expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'
import type { BrowserShrink } from '../types'
import { drawPane } from './pane'
import type { BrowserPane } from './pane'
import { PX_PER_COLUMN } from './trail-draw'
import { benchOf, budgetOf, buttonsOf, holdsHere, isDrawn, isLively, needsPx, readOf } from './trail-fixture'
import type { Surface } from './trail-fixture'
import { DRAW_LIMIT, TREE_CHARS } from './trail-how'

// The pane of relai-browser in the trail look (NOWY_WYGLAD E4): the data the pane of before showed, on every surface.

const PLUGIN = 'relai-browser'
const SURFACES: readonly Surface[] = ['desktop', 'vscode', 'terminal']
const shot = (o: Partial<BrowserShrink> = {}): BrowserShrink => ({ tool: 'mcp__Claude_Browser__computer', w: 1568, h: 900, nw: 784, nh: 450, before: 1882, after: 471, outcome: 'shrunk', ...o })
const passed = (outcome: string): BrowserShrink => shot({ outcome, w: 640, h: 400, nw: 640, nh: 400, before: 342, after: 342 })
const view = (list: BrowserShrink[], o: Partial<BrowserPane> = {}): BrowserPane => ({ list, why: '', room: 35, ...o })
const ALL = view([shot(), ...['same', 'full', 'webp', 'failed'].map(passed), shot({ w: 3840, h: 2160, nw: 1920, nh: 1080, before: 1845, after: 1845 })], { why: 'the BenAI browser mod is on: this one sleeps' })

describe('the pane of pictures', () => {
  test('the same data on every surface; it never had a button and has none', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    for (const surface of SURFACES) {
      const ui = await mount(surface, 60, (el, how) => drawPane(el, how, ALL))
      const tree = await ui.drawn()
      const said = readOf(tree)
      const to = isDrawn(tree) ? 'to' : '→'
      const wanted = ['RelAI Browser', '6', '~1411', 'estimate', 'sleeps', `1568x900 ${to} 784x450`, `1882 ${to} 471 tok`, '640x400', 'shrunk', 'same', 'full', 'webp', 'failed', `3840x2160 ${to} 1920x1080`]
      expect([surface, wanted.filter((w) => !said.includes(w))]).toEqual([surface, []])
      expect(buttonsOf(tree)).toEqual([])
      await ui.unmount()
    }
  })

  test('no pictures: one sentence; the newest ones when the pane is short', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const none = await mount('desktop', 60, (el, how) => drawPane(el, how, view([])))
    expect(readOf(await none.drawn())).toContain('No pictures yet.')
    await none.unmount()
    const two = await mount('desktop', 60, (el, how) => drawPane(el, how, view([shot({ w: 111 }), shot({ w: 222 }), shot({ w: 333 })], { room: 2 })))
    const said = readOf(await two.drawn())
    expect([said.includes('111x'), said.includes('222x'), said.includes('333x')]).toEqual([false, true, true])
    // Out of sight, not out of the sums: three pictures, three savings
    expect(['Pictures 3', '~4233'].filter((x) => !said.includes(x))).toEqual([])
    await two.unmount()
  })

  test('drawn where the engine takes it; nothing leaves the pane at 31, 46, 60 and 94 columns; no light before 2.1.353', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const isHeld = await holdsHere($, on, PLUGIN)
    for (const columns of [31, 46, 60, 94]) {
      const ui = await mount('desktop', columns, (el, how) => drawPane(el, how, ALL))
      const tree = await ui.drawn()
      expect([columns, isDrawn(tree)]).toEqual([columns, isHeld])
      expect([columns, needsPx(tree) <= columns * PX_PER_COLUMN, needsPx(tree)]).toEqual([columns, true, needsPx(tree)])
      if (isHeld) expect([columns, readOf(tree).includes('1568x900 to 784x450'), readOf(tree).includes('1882 to 471 tok')]).toEqual([columns, true, true])
      await ui.unmount()
    }
    const older = await mount('desktop', 60, (el, how) => drawPane(el, how, ALL), '2.1.340')
    expect(isLively(await older.drawn())).toBe(false)
    await older.unmount()
  })

  test('odd results and widths: said as they are, never markup; a saving of nothing draws', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const isHeld = await holdsHere($, on, PLUGIN)
    const odd = view([shot({ outcome: 'failed: <b>&"x" 🙂', before: 10, after: 10 }), shot({ before: 0, after: 0 }), shot({ before: 100, after: 400 })])
    // No width said (0): 60 columns are assumed
    for (const columns of [0, 16, 31, 94]) {
      const ui = await mount('desktop', columns, (el, how) => drawPane(el, how, odd))
      const tree = await ui.drawn()
      expect([columns, isDrawn(tree), readOf(tree).includes('failed: <b>&"x" 🙂'), JSON.stringify(tree).includes('NaN')]).toEqual([columns, isHeld, true, false])
      if (columns !== 16) expect([columns, needsPx(tree) <= (columns || 60) * PX_PER_COLUMN]).toEqual([columns, true])
      await ui.unmount()
    }
  })

  test('fifty pictures, the most the mod keeps: drawn and inside the three budgets', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const isHeld = await holdsHere($, on, PLUGIN)
    const ui = await mount('desktop', 94, (el, how) => drawPane(el, how, view(Array.from({ length: 50 }, (_, i) => shot({ w: 1500 + i })), { room: 50 })))
    const tree = await ui.drawn()
    const b = budgetOf(tree)
    expect(isDrawn(tree)).toBe(isHeld)
    expect([readOf(tree).includes('1500x900'), readOf(tree).includes('1549x900')]).toEqual([true, true])
    expect([b.svg < 131_072, b.chars <= TREE_CHARS, b.weight <= DRAW_LIMIT, b]).toEqual([true, true, true, b])
    await ui.unmount()
  })
})

describe('the mod draws that pane itself', () => {
  test('mounted by its own id', async ($: Parameters<TestBody>[0], on) => {
    const isHeld = await holdsHere($, on, PLUGIN)
    const props = { title: 'RelAI Browser', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} }
    const ui = await $.ui.mount({ plugin: PLUGIN, component: 'Pane', requestId: PLUGIN, surface: 'desktop', props } as never)
    const tree = await ui.drawn()
    expect([isDrawn(tree), readOf(tree).includes('No pictures yet.')]).toEqual([isHeld, true])
    await ui.unmount()
  })
})
