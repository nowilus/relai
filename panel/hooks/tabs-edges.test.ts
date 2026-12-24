import { describe, expect, test } from 'claude-code/testing'
import { pressCommand } from './commands-fixture'
import { tileSays, wordsOf } from './drawn-fixture'
import { ALL, CWD, NOW, MIN, P, PLAN, PLANLESS, RELAI, STATUS_X, drawings, focusFile, has, isDrawingEngine, open, sceneSays, stagesOf, start, statusOf, within, world } from './tabs-fixture'

// Written by the tester of USPRAWNIENIA_PANELU E5: the edges of the data, the hands, the widths and the session.

const WEIRD = '設計 🚀 <script>alert("x")</script> & „cudzysłów” $(rm) `kod` \\| kreska'

describe('data the pane did not expect', () => {
  test('a plan without stages: a sentence, no tile of progress, no fault', async ($, on) => {
    world(on, { ...PLAN, [STATUS_X]: statusOf('PANEL_X', []) })
    for (const surface of ['desktop', 'terminal'] as const) {
      const ui = await open($, 60, surface)
      expect(await has(ui, 'pane-error')).toBe(false)
      expect(wordsOf(await ui.find({ key: 'now-card' }))).toContain('Żaden etap nie czeka na start')
      expect(await has(ui, 't-plan')).toBe(false)
      expect(JSON.stringify(await ui.drawn())).not.toMatch(/NaN|undefined|Infinity/)
      await ui.unmount()
    }
  })

  for (const surface of ['desktop', 'terminal', 'vscode'] as const) test(`letters outside the face in the stage, the project and the branch (${surface})`, async ($, on) => {
    const cwd = 'C:/設計🚀'
    const files = Object.fromEntries(Object.entries({ ...PLAN, [STATUS_X]: statusOf('PANEL_X', stagesOf(3, () => WEIRD)) }).map(([k, v]) => [k.replace(CWD, cwd), v]))
    world(on, files, { cwd, branch: 'gałąź/設計-🚀' })
    for (const columns of [31, 60, 94]) {
      const ui = await open($, columns, surface)
      expect(await has(ui, 'pane-error')).toBe(false)
      const words = wordsOf(await ui.find({ key: 'now-card' }))
      expect(words).toContain('設計 🚀')
      expect(words).not.toContain('?')
      expect(await has(ui, 'now-start')).toBe(true) // the button did not go with the drawing
      expect(await sceneSays(ui)).toContain('設計🚀')
      for (const d of drawings(await ui.drawn())) expect(String(P(d).source)).not.toContain('<script')
      await ui.press({ key: 'now-focus-change' })
      expect(await has(ui, 'now-focus-list')).toBe(true)
      await ui.press({ key: 'now-focus-change' })
      await ui.press({ key: 'now-start' })
      expect(await has(ui, 'confirm-card')).toBe(true)
      await ui.press({ key: 'confirm-no' })
      await ui.unmount()
    }
  })

  test('a very long project name and branch: the scene stays within the pane, the words are whole for a reader', async ($, on) => {
    const cwd = `C:/${'bardzo-dluga-nazwa-projektu-'.repeat(8)}koniec`
    world(on, Object.fromEntries(Object.entries(PLAN).map(([k, v]) => [k.replace(CWD, cwd), v])), { cwd })
    if (!(await isDrawingEngine($))) return
    for (const columns of [31, 60, 94, 200]) {
      const ui = await open($, columns)
      const scene = drawings(await ui.find({ key: 'scene' }))
      expect(scene.length).toBe(1)
      expect(Number(P(scene[0]).width)).toBeLessThanOrEqual(Math.floor(columns * 7.5))
      expect(await sceneSays(ui)).toContain('koniec')
      within(await ui.drawn())
      await ui.unmount()
    }
  })

  test('a limit whose hour has passed is not today\'s figure any more', async ($, on) => {
    world(on, PLAN, { limits: [{ kind: 'five_hour', percentUsed: 98, resetsAt: new Date(NOW - 60 * MIN).toISOString() }, { kind: 'seven_day', percentUsed: 40, resetsAt: new Date(NOW + 9_000 * MIN).toISOString() }] })
    const ui = await open($)
    const said = await tileSays(ui, 't-limit')
    await ui.unmount()
    expect(said).not.toContain('zostało 2 %')
  })

  for (const [count, words] of [[0, 'Nikt teraz nie pracuje'], [1, 'Pracuje 1 agent.'], [3, 'Pracują 3 agenci.'], [5, 'Pracuje 5 agentów.'], [30, 'Pracuje 30 agentów.']] as const) test(`${count} agents without the main turn: "${words}"`, async ($, on) => {
    world(on)
    const ui = await open($, 60)
    for (let i = 0; i < count; i++) await $.agent.spawn({ prompt: String(i), subagentType: 'relai:relai-tester', description: 'x' } as never)
    expect(await has(ui, 'pane-error')).toBe(false)
    const said = await sceneSays(ui)
    await ui.unmount()
    expect(said).toContain(words)
  })
})

describe('a session on a thread', () => {
  const CARD = (body: string) => ({ ...PLAN, [`${CWD}/docs/fixy/OPIS_REPO/ODNOGA.md`]: `# ODNOGA\n\nStatus: **OTWARTA** 2026-12-20\n\n**Z1 · Zdjęcia**\n**Z2 · Opisy**\n\n## Weryfikacja\n\n${body}\n`, ...focusFile({ kind: 'branch', card: 'OPIS_REPO' }) })

  test('its packets are the progress, the start of the active plan\'s stage is away', async ($, on) => {
    world(on, CARD('- [x] Z1: gotowe\n- [ ] Z2: opisy'))
    const ui = await open($)
    expect(wordsOf(await ui.find({ key: 'now-card' }))).toContain('OPIS_REPO')
    expect(await tileSays(ui, 't-plan')).toStartWith('Postęp odnogi: 1 z 2')
    expect(await has(ui, 'now-start')).toBe(false)
    await ui.unmount()
  })

  test('a thread without packets and one with every packet closed say something true', async ($, on) => {
    const host = world(on, CARD('- [ ] coś bez numeru'))
    const ui = await open($)
    expect(await has(ui, 'pane-error')).toBe(false)
    const none = wordsOf(await ui.find({ key: 'now-card' }))
    await ui.unmount()
    host.disk = CARD('- [x] Z1: a\n- [x] Z2: b')
    const done = await open($)
    const all = wordsOf(await done.find({ key: 'now-card' }))
    const hasForm = await has(done, 'plan-go')
    await done.unmount()
    // A thread is neither a plan nor made of stages
    expect(`${none} | ${all} | nowy plan: ${hasForm}`).not.toMatch(/Każdy etap planu|Plan jest skończony|Żaden etap/)
  })
})

describe('what a hurried hand does', () => {
  test('"Przygotuj plan…" and "Tak" pressed twice at once: one card, one sentence in the chat', async ($, on) => {
    const host = world(on, PLANLESS)
    const ui = await open($)
    await Promise.all([ui.press({ key: 'plan-go' }), ui.press({ key: 'plan-go' }).catch(() => undefined)])
    expect(await has(ui, 'confirm-card')).toBe(true)
    await Promise.all([ui.press({ key: 'confirm-yes' }), ui.press({ key: 'confirm-yes' }).catch(() => undefined)])
    expect(host.prompts).toEqual(['Przygotuj plan'])
    expect(await has(ui, 'confirm-card')).toBe(false)
    await ui.unmount()
  })

  test('5000 letters: the whole text goes out as one line, the tab stands and "Tak" can be reached', async ($, on) => {
    const host = world(on, PLANLESS)
    const text = 'Eksport raportu do PDF. '.repeat(210).slice(0, 5000)
    for (const columns of [31, 94]) {
      host.prompts = []
      const ui = await open($, columns)
      await ui.input({ key: 'plan-about', text, kind: 'change' })
      await ui.press({ key: 'plan-go' })
      expect(await has(ui, 'pane-heavy')).toBe(false)
      within(await ui.drawn())
      await ui.press({ key: 'confirm-yes' })
      expect(host.prompts).toEqual([`Przygotuj plan: ${text.trim()}`])
      await ui.unmount()
    }
  })

  test('a description that is a command stays words: nothing is run, the chat gets a sentence', async ($, on) => {
    const host = world(on, PLANLESS)
    const ui = await open($)
    for (const about of ['/clear', '  \n /relai-clean \n', '\n\n']) {
      host.prompts = []
      await ui.input({ key: 'plan-about', text: about, kind: 'change' })
      await ui.press({ key: 'plan-go' })
      await ui.press({ key: 'confirm-yes' })
      expect(host.prompts).toHaveLength(1)
      expect(host.prompts[0]).toStartWith('Przygotuj plan')
      expect(host.prompts[0]).not.toContain('\n')
    }
    expect(host.ran.filter((c) => c !== 'relai-panel')).toEqual([])
    await ui.unmount()
  })

  test('the words written for one plan do not wait in the field for the next one', async ($, on) => {
    world(on, PLANLESS)
    const ui = await open($)
    await ui.input({ key: 'plan-about', text: 'eksport', kind: 'change' })
    await ui.press({ key: 'plan-go' })
    await ui.press({ key: 'confirm-yes' })
    const kept = String(P(await ui.find({ key: 'plan-about' })).value)
    await ui.unmount()
    expect(kept).toBe('')
  })

  test('a waiting card stays on every tab and is answered from any of them', async ($, on) => {
    const host = world(on, PLANLESS)
    const ui = await open($)
    await ui.press({ key: 'plan-go' })
    for (const tab of ['commands', 'costs', 'savings', 'docs', 'map', 'help']) {
      await ui.press({ key: `tab-${tab}` })
      expect(`${tab}: ${await has(ui, 'confirm-yes')}`).toBe(`${tab}: true`)
    }
    await ui.press({ key: 'confirm-yes' })
    expect(host.prompts).toEqual(['Przygotuj plan'])
    await ui.unmount()
  })
})

describe('widths and surfaces', () => {
  for (const surface of ['desktop', 'terminal', 'vscode'] as const) test(`20 and 200 columns (${surface}): both tabs draw, every tile is there`, async ($, on) => {
    world(on)
    for (const columns of [20, 200]) {
      const ui = await open($, columns, surface)
      await ui.press({ key: 'tab-now' })
      for (const key of ['t-cost', 't-limit', 't-docs', 't-plan', 'now-start']) expect(`${columns} ${key}: ${await has(ui, key)}`).toBe(`${columns} ${key}: true`)
      within(await ui.drawn())
      await ui.press({ key: 'tab-commands' })
      expect(await has(ui, 'group-featured')).toBe(true)
      expect(await has(ui, 'pane-error')).toBe(false)
      within(await ui.drawn())
      await ui.unmount()
    }
  })
})

describe('the session changes under an open form', () => {
  test('a mod gone from the session: its open form turns into the way to get it back, and sends nothing', async ($, on) => {
    const host = world(on)
    const ui = await open($)
    await pressCommand(ui, 'relai-effort')
    expect(await has(ui, 'send')).toBe(true)
    await ui.unmount()
    host.commands = RELAI
    const again = await open($)
    expect(await has(again, 'send')).toBe(false)
    expect(await has(again, 'copy-install')).toBe(true)
    await again.unmount()
  })

  test('a command of RelAI gone from the session: the form says so and has no send', async ($, on) => {
    const host = world(on)
    const ui = await open($)
    await pressCommand(ui, 'relai-tour')
    await ui.unmount()
    host.commands = ALL.filter((c) => c !== 'relai:relai-tour')
    const again = await open($)
    expect(await has(again, 'send')).toBe(false)
    expect(await has(again, 'no-send')).toBe(true)
    await again.unmount()
  })

  test('/relai-clean with 60 groups: the list can be used on the desktop as it could in 0.26.1', async ($, on) => {
    world(on, PLAN, { clean: JSON.stringify({ grupy: Array.from({ length: 60 }, (_, i) => ({ id: `work:E${i}`, nazwa: `etap zamknięty E${i} planu`, bajty: 1048576, pytanie: 'q', pozycje: [{}] })), chronione: [] }) })
    const ui = await open($, 60)
    await pressCommand(ui, 'relai-clean')
    await ui.press({ key: 'clean-load' })
    const isHeavy = await has(ui, 'pane-heavy')
    const isThere = await has(ui, 'clean-pick-work:E0')
    await ui.unmount()
    expect(`za ciężka: ${isHeavy}, wybór: ${isThere}`).toBe('za ciężka: false, wybór: true')
  })
})
