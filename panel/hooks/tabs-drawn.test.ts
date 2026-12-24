import { describe, expect, test } from 'claude-code/testing'
import { FORMS, MOD_FORMS } from './core/commands.mjs'
import { pressCommand } from './commands-fixture'
import { wordsOf } from './drawn-fixture'
import { treeWeight } from './pane-parts'
import { CWD, P, PLAN, STATUS_X, drawings, has, isDrawingEngine, kids, open, stagesOf, start, statusOf, step, walk, within, world } from './tabs-fixture'
import type { Any } from './tabs-fixture'

// Written by the tester of USPRAWNIENIA_PANELU E5: with the drawing switched off every other test passed, for the words say
// the same. Here the look itself is asked for.

// The tests of the look step aside where a Button holds no drawing (2.1.295), so a fault that turns the drawing off would
// pass them all. Here the version is named: from 2.1.355 on the desktop the look has to be there.
describe('the look is really drawn on the desktop of 2.1.355', () => {
  const drawnButtons = (tree: Any) => [...walk(tree)].filter((n) => n.type === 'Button' && kids(n).some((k) => P(k).source !== undefined)).map((n) => String((n as { key?: string }).key ?? P(n).key ?? ''))

  test('the tabs, the card with its button, the tiles, the scene; the tiles of the commands', async ($, on) => {
    world(on)
    if (!(await isDrawingEngine($))) return
    const ui = await open($, 94)
    const now = drawnButtons(await ui.drawn())
    for (const key of ['tab-now', 'tab-help', 'now-start', 't-cost', 't-limit', 't-docs', 't-plan']) expect(now).toContain(key)
    expect(drawings(await ui.find({ key: 'scene' })).length).toBe(1)
    expect(drawings(await ui.find({ key: 'now-card' })).length).toBeGreaterThan(0)
    await ui.press({ key: 'tab-commands' })
    const commands = drawnButtons(await ui.drawn())
    for (const key of ['cmd-relai-stage', 'fold-cmd:mods']) expect(commands).toContain(key)
    expect(drawings(await ui.find({ key: 'scene' })).length).toBe(1)
    await ui.unmount()
  })

  test('from 2.1.353 a tile is lit under the pointer and the tab weighs more for it; an unknown version draws no light', async ($, on) => {
    const host = world(on)
    if (!(await isDrawingEngine($))) return
    const weight = async () => { const ui = await open($, 94); const w = treeWeight(await ui.find({ key: 'now-tiles' })); await ui.unmount(); return w }
    const lit = await weight()
    host.version = '2.1.352'
    expect(await weight()).toBeLessThan(lit)
  })

  for (const columns of [31, 94, 200]) test(`the heaviest "Teraz" and "Komendy" with the lights on stay under the limit (${columns} columns)`, async ($, on) => {
    const LONG = 'Ujednolicenie bardzo długiej nazwy etapu przez całą szerokość panelu i jeszcze dalej'
    const plans = Object.fromEntries(Array.from({ length: 14 }, (_, i) => [`${CWD}/docs/plany/PLAN_NUMER_${i}/STATUS.md`, statusOf(`PLAN_NUMER_${i}`, stagesOf(20, () => LONG))]))
    world(on, { ...PLAN, ...plans, [STATUS_X]: statusOf('PANEL_X', stagesOf(40, () => LONG)) })
    if (!(await isDrawingEngine($))) return
    const ui = await open($, columns)
    for (let i = 0; i < 30; i++) await $.agent.spawn({ prompt: String(i), subagentType: 'relai:relai-tester', description: 'x' } as never)
    await ui.press({ key: 'now-focus-change' })
    expect(await has(ui, 'pane-heavy')).toBe(false)
    expect(drawnButtons(await ui.drawn())).toContain('t-cost') // drawn, not said in words
    within(await ui.drawn())
    await ui.press({ key: 'now-focus-change' })
    await pressCommand(ui, 'relai-stage')
    await ui.press({ key: 'prepare' })
    for (const id of ['know', 'care', 'mods', 'work']) {
      await ui.press({ key: `fold-cmd:${id}` })
      expect(await has(ui, 'pane-heavy')).toBe(false)
      within(await ui.drawn())
    }
    await ui.unmount()
  })
})

test('every tile opens its own form, not just a form', async ($, on) => {
  world(on)
  const ui = await open($)
  const wrong: string[] = []
  for (const { command } of [...FORMS, ...MOD_FORMS]) {
    await pressCommand(ui, command)
    const said = wordsOf(await ui.find({ key: 'preview' }))
    if (!new RegExp(`/(relai:)?${command}(?![\\w-])`).test(said)) wrong.push(`${command}: ${said}`)
    await ui.press({ key: 'close' })
  }
  expect(wrong).toEqual([])
  await ui.unmount()
})
