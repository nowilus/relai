import { describe, expect, test } from 'claude-code/testing'
import { ENGLISH, ENGLISH_PLANLESS, heardIn } from './english-fixture'
import { open, world } from './tabs-fixture'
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
})
