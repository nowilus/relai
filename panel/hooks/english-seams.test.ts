import { describe, expect, test } from 'claude-code/testing'
import { measured } from './costs-fixture'
import { ENGLISH, ENGLISH_PLANLESS, heardIn } from './english-fixture'
import { PRICING } from './core/pricing.mjs'
import { isDrawingEngine, open, world } from './tabs-fixture'
import type { Any } from './tabs-fixture'

// Where the parts of E7 meet: words one module writes and another one says. Each of them passed in its own part.

const barProps = { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 160, scroll: { offset: 0, bodyRows: 9 }, view: {} }

describe('words of one part on a screen of another', () => {
  for (const surface of ['desktop', 'terminal'] as const) test(`the plan bar names a waiting card in English (${surface})`, async ($, on) => {
    world(on, ENGLISH_PLANLESS)
    const ui = await open($, 100, surface)
    await ui.press({ key: 'plan-go' })
    const bar = await $.ui.mount({ plugin: 'relai-panel', surface, component: 'AbovePrompt', props: barProps } as never)
    const said = heardIn(await bar.drawn() as Any).map((h) => h.text).join('\n')
    expect(said).toContain('A card is waiting: New plan')
    expect(said).not.toContain('Nowy plan')
    await Promise.all([bar.unmount(), ui.unmount()])
  })

  test('the search of Help finds a mod by the English words on the screen', async ($, on) => {
    world(on, ENGLISH)
    const ui = await open($)
    await ui.press({ key: 'tab-help' })
    const heard = async () => heardIn(await ui.drawn() as Any).map((h) => h.text).join('\n')
    await ui.input({ key: 'search', text: 'screenshots' })
    expect(await heard()).toContain('Browser')
    await ui.input({ key: 'search', text: 'zrzuty' })
    expect(await heard()).not.toContain('Browser')
    await ui.unmount()
  })

  // The guard of the Map gives its projects a price list of their own, so it never met the one built into the panel
  test('the foot of the Map names the built-in price list in English', async ($, on) => {
    world(on, { ...ENGLISH, ...measured({ agents: 1, stages: 1, calls: 4, models: 1 }) })
    const ui = await open($)
    await ui.press({ key: 'tab-map' })
    const said = heardIn(await ui.drawn() as Any).map((h) => h.text).join('\n')
    expect(said).toContain('Anthropic API price list, read ')
    expect(said).not.toContain('cennik')
    await ui.unmount()
  })

  test('at 31 columns the date of the price list stands whole', async ($, on) => {
    world(on, ENGLISH)
    const isDrawing = await isDrawingEngine($)
    const ui = await open($, 31)
    await ui.press({ key: 'tab-costs' })
    if (isDrawing) expect(heardIn(await ui.drawn() as Any).map((h) => h.text)).toContain(PRICING.date)
    await ui.unmount()
  })
})
