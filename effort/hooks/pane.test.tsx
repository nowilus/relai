import { describe, expect, test } from 'claude-code/testing'
import type { View } from '../types'
import { drawnButton } from './core/drawnbutton.mjs'
import { drawPane } from './pane'
import type { Action } from './pane'
import { mountPane, start, world } from './test-world'
import { PX_PER_COLUMN } from './trail-draw'
import { benchOf, budgetOf, buttonsOf, holdsHere, isDrawn, isLively, needsPx, readOf, walk } from './trail-fixture'
import type { Surface } from './trail-fixture'
import { DRAW_LIMIT, TREE_CHARS } from './trail-how'

// The pane of relai-effort in the trail look (NOWY_WYGLAD E4): the buttons and the data of the pane of before, on every
// surface; what a press does is checked through the whole mod, below and in card.test.ts.

const PLUGIN = 'relai-effort'
const SURFACES: readonly Surface[] = ['desktop', 'vscode', 'terminal']
const view = (o: Partial<View> = {}): View => ({ session: 's', lang: 'pl', on: true, auto: false, muted: false, level: null, base: 'high', threshold: 600, timeoutMin: 3, status: 'Nic jeszcze nie sprawdzono', ...o })
// The keys of the pane of before; `back` stands only with a level for the session
const KEYS = ['ask', 'mode-auto', 'mode-card', 'mute', 'off', 'on', 'threshold-1000', 'threshold-300', 'threshold-600', 'timeout-0', 'timeout-1', 'timeout-3', 'timeout-5']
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
const STATES: readonly View[] = [
  view(), view({ on: false, auto: true, muted: true, threshold: 1000, timeoutMin: 0 }),
  view({ level: 'medium', base: 'medium', status: 'Oceniono wiadomość z C:/Users/Ktoś/Bardzo długa ścieżka/projektu/bez końca/PROMPT_ETAP_12.md: medium wystarczy do zmiany w jednym pliku (日本)' }),
  view({ lang: 'en', base: 'unknown' }), view({ lang: 'en', level: 'medium', base: 'medium' }),
]

describe('the pane of settings', () => {
  test('the same buttons on every surface, the button back only with a session level', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    for (const v of STATES) for (const surface of SURFACES) {
      const ui = await mount(surface, 60, (el, how) => drawPane(el, how, v, none))
      expect([surface, buttonsOf(await ui.drawn())]).toEqual([surface, [...KEYS, ...(v.level ? ['back'] : [])].sort()])
      await ui.unmount()
    }
  })

  test('the same data on every surface; the chosen value has a dot in words and stands in the heading when drawn', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const isHeld = await holdsHere($, on, PLUGIN)
    for (const surface of SURFACES) {
      const ui = await mount(surface, 60, (el, how) => drawPane(el, how, STATES[2]!, none))
      const said = readOf(await ui.drawn())
      const wanted = ['RelAI Effort', 'Effort: medium do końca sesji (ustawiony medium)', 'PROMPT_ETAP_12.md: medium wystarczy do zmiany w jednym pliku (日本)', 'Wróć do ustawionego', 'Oceniaj wiadomości od', 'Pytaj kartą', 'Automatycznie']
      expect([surface, wanted.filter((w) => !said.includes(w))]).toEqual([surface, []])
      // Chosen: said twice when drawn (its heading, its button), with the dot in words
      const isTrail = surface === 'desktop' && isHeld
      expect([surface, said.split('600 znaków').length - 1, said.includes('● 600 znaków')]).toEqual([surface, isTrail ? 2 : 1, !isTrail])
      await ui.unmount()
    }
  })

  test('the chosen value of every group is the marked one, and only it', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const marks: readonly (readonly [View, string[]])[] = [
      [STATES[0]!, ['ask', 'mode-card', 'on', 'threshold-600', 'timeout-3']], [STATES[1]!, ['mode-auto', 'mute', 'off', 'threshold-1000', 'timeout-0']],
    ]
    for (const [v, keys] of marks) for (const surface of SURFACES) {
      const ui = await mount(surface, 60, (el, how) => drawPane(el, how, v, none))
      expect([surface, chosenOf(await ui.drawn())]).toEqual([surface, keys])
      await ui.unmount()
    }
  })

  test('every button asks for its own thing, on every surface', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const wanted: Record<string, Action> = {
      ask: { kind: 'mute', value: false }, back: { kind: 'back' }, 'mode-auto': { kind: 'auto', value: true }, 'mode-card': { kind: 'auto', value: false },
      mute: { kind: 'mute', value: true }, off: { kind: 'on', value: false }, on: { kind: 'on', value: true },
      'threshold-1000': { kind: 'threshold', value: 1000 }, 'threshold-300': { kind: 'threshold', value: 300 }, 'threshold-600': { kind: 'threshold', value: 600 },
      'timeout-0': { kind: 'timeout', value: 0 }, 'timeout-1': { kind: 'timeout', value: 1 }, 'timeout-3': { kind: 'timeout', value: 3 }, 'timeout-5': { kind: 'timeout', value: 5 },
    }
    for (const surface of SURFACES) {
      const did: Action[] = []
      let made: unknown
      const ui = await mount(surface, 60, (el, how) => (made = drawPane(el, how, STATES[2]!, (a) => { did.push(a) })))
      const keys = buttonsOf(await ui.drawn())
      for (const key of keys) pressIn(made, key)
      expect([surface, Object.fromEntries(keys.map((key, i) => [key, did[i]]))]).toEqual([surface, wanted])
      await ui.unmount()
    }
  })

  test('nothing leaves the pane at 31, 46, 60 and 94 columns, the level is read whole; budgets; no light before 2.1.353', async ($, on) => {
    const mount = benchOf($, on, PLUGIN)
    const isHeld = await holdsHere($, on, PLUGIN)
    for (const v of STATES) for (const columns of [31, 46, 60, 94]) {
      const ui = await mount('desktop', columns, (el, how) => drawPane(el, how, v, none))
      const tree = await ui.drawn()
      const b = budgetOf(tree)
      expect([columns, isDrawn(tree), needsPx(tree) <= columns * PX_PER_COLUMN, needsPx(tree)]).toEqual([columns, isHeld, true, needsPx(tree)])
      expect([b.svg < 131_072, b.chars <= TREE_CHARS, b.weight <= DRAW_LIMIT, b]).toEqual([true, true, true, b])
      if (v.level) expect([columns, readOf(tree).includes(v.lang === 'pl' ? '(ustawiony medium)' : '(set to medium)')]).toEqual([columns, true])
      await ui.unmount()
    }
    const older = await mount('desktop', 60, (el, how) => drawPane(el, how, view(), none), '2.1.340')
    expect(isLively(await older.drawn())).toBe(false)
    await older.unmount()
  })
})

test('the mod draws that pane itself; every button does its one thing on every surface', async ($, on) => {
  const w = world(on)
  const isHeld = await holdsHere($, on, PLUGIN)
  await start($)
  for (const surface of SURFACES) {
    const ui: any = await mountPane($, 60, surface)
    const isTrail = surface === 'desktop' && isHeld
    expect([surface, isDrawn(await ui.drawn())]).toEqual([surface, isTrail])
    // Which value of a group is chosen, as the person reads it
    const chosen = async (label: string): Promise<boolean> => {
      const said = readOf(await ui.drawn())
      return isTrail ? said.split(label).length > 2 : said.includes(`● ${label}`)
    }
    for (const [key, label] of [['threshold-300', '300 characters'], ['threshold-1000', '1000 characters'], ['timeout-5', '5 min'], ['timeout-1', '1 min'], ['mode-auto', 'Automatic'], ['mode-card', 'Ask with a card']] as const) {
      expect([surface, key, await chosen(label)]).toEqual([surface, key, false])
      await ui.press({ key })
      expect([surface, key, await chosen(label)]).toEqual([surface, key, true])
    }
    expect(w.store.settings).toEqual({ on: true, threshold: 1000, timeoutMin: 1 })
    await ui.press({ key: 'off' })
    expect(w.store.settings).toEqual({ on: false, threshold: 1000, timeoutMin: 1 })
    for (const key of ['on', 'mute', 'ask', 'threshold-600', 'timeout-3']) await ui.press({ key })
    expect(w.store.settings).toEqual({ on: true, threshold: 600, timeoutMin: 3 })
    await ui.unmount()
  }
})
