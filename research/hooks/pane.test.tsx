import { describe, expect, mock, test } from 'claude-code/testing'
import { drawPane } from './pane'
import type { ResearchPane } from './pane'
import { PX_PER_COLUMN } from './trail-draw'
import { benchOf, budgetOf, buttonsOf, holdsHere, isDrawn, isLively, needsPx, readOf, walk } from './trail-fixture'
import type { Surface } from './trail-fixture'
import { DRAW_LIMIT, TREE_CHARS } from './trail-how'

// The pane of relai-research in the trail look (NOWY_WYGLAD E4): the buttons and the data of the pane of before, on every
// surface. That both switches change what the mod does is checked in register.test.ts.

const PLUGIN = 'relai-research'
const SURFACES: readonly Surface[] = ['desktop', 'vscode', 'terminal']
const none = (): void => undefined
const LONG = `Deep research done: 5 readers, 41 pages, $1.24. Whole result: C:/Users/Ktoś/.claude/relai/oszczednosci/research/pelne/${'bardzo-dlugi-katalog/'.repeat(6)}2026-12-24 „設計”.md`
const view = (o: Partial<ResearchPane> = {}): ResearchPane => ({ isOn: true, isAuto: true, status: 'No research yet', onOn: none, onAuto: none, ...o })
/** Presses a button of a tree as drawPane made it: `ui.press` reaches only the panes the mod itself mounts. */
function pressIn(tree: unknown, key: string): void {
  const b = walk(tree).find((n) => n.type === 'Button' && String((n as { key?: unknown }).key ?? n.props?.key ?? '') === key)
  const run = (b as { onPress?: unknown } | undefined)?.onPress
  if (typeof run !== 'function') throw new Error(`no press on ${key}`)
  run()
}
const STATES: readonly (readonly [ResearchPane, readonly string[]])[] = [
  [view(), ['Auto WebSearch notes', 'The mod is on', 'Turn off', 'Use manual', 'No research yet']],
  [view({ isOn: false, isAuto: false, status: LONG }), ['Manual research only', 'The mod is off', 'Turn on', 'Enable auto', LONG]],
]

describe('the pane of research', () => {
  test('the same buttons and data on every surface and at every width; nothing leaves the pane; the budgets hold', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const isHeld = await holdsHere($, on, PLUGIN)
    for (const [v, own] of STATES) for (const surface of SURFACES) for (const columns of [31, 46, 60, 94]) {
      const ui = await mount(surface, columns, (el, how) => drawPane(el, how, v))
      const tree = await ui.drawn()
      const at = `${surface} ${columns}`
      const b = budgetOf(tree)
      expect([at, buttonsOf(tree)]).toEqual([at, ['auto', 'on']])
      expect([at, ['RelAI Research', '/relai-research [deep] question | model id | stats', ...own].filter((w) => !readOf(tree).includes(w))]).toEqual([at, []])
      expect([at, isDrawn(tree), needsPx(tree) <= columns * PX_PER_COLUMN]).toEqual([at, surface === 'desktop' && isHeld, true])
      expect([at, b.svg < 131_072, b.chars <= TREE_CHARS, b.weight <= DRAW_LIMIT]).toEqual([at, true, true, true])
      await ui.unmount()
    }
  })

  test('each button does its own thing on every surface; a pane of no width and an empty status draw', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    for (const surface of SURFACES) for (const columns of [0, 16, 60]) {
      const did: string[] = []
      let made: unknown
      const ui = await mount(surface, columns, (el, how) => (made = drawPane(el, how, view({ status: '', onOn: () => { did.push('on') }, onAuto: () => { did.push('auto') } }))))
      for (const key of ['on', 'auto']) pressIn(made, key)
      expect([surface, columns, did]).toEqual([surface, columns, ['on', 'auto']])
      await ui.unmount()
    }
  })

  test('no light under the pointer before 2.1.353', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const ui = await mount('desktop', 60, (el, how) => drawPane(el, how, view()), '2.1.340')
    expect(isLively(await ui.drawn())).toBe(false)
    await ui.unmount()
  })
})

test('the mod draws that pane itself, and a press goes through it', async ($, on) => {
  mock.store(on, {})
  const isHeld = await holdsHere($, on, PLUGIN)
  const props = { title: 'RelAI Research', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} }
  const ui = await $.ui.mount({ plugin: PLUGIN, component: 'Pane', requestId: PLUGIN, surface: 'desktop', props } as never)
  expect([isDrawn(await ui.drawn()), readOf(await ui.drawn()).includes('Turn off')]).toEqual([isHeld, true])
  await ui.press({ key: 'on' })
  await ui.press({ key: 'auto' })
  const said = readOf(await ui.drawn())
  expect(['Turn on', 'Enable auto', 'Manual research only'].filter((x) => !said.includes(x))).toEqual([])
  await ui.unmount()
})
