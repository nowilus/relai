import { describe, expect, test } from 'claude-code/testing'
import { fileName, serializeRecords, stepRecord } from './core/measure.mjs'
import { pressCommand } from './commands-fixture'
import { tileSays, wordsOf } from './drawn-fixture'
import { CWD, NOW, MIN, P, PLAN, STATUS_X, drawings, focusFile, has, isDrawingEngine, open, sceneSays, stagesOf, start, statusOf, step, within, world } from './tabs-fixture'

// Written by the tester of USPRAWNIENIA_PANELU E5: each of these failed on a defect planted in the code of "Teraz" or
// "Komendy" that no other test had seen.

describe('what the author\'s tests let through', () => {
  test('a finished plan says so and offers the next one', async ($, on) => {
    world(on, { ...PLAN, [STATUS_X]: statusOf('PANEL_X', stagesOf(3, (i) => `Etap ${i}`, () => 'ZREALIZOWANY 2026-12-20')) })
    const ui = await open($)
    const card = wordsOf(await ui.find({ key: 'now-card' }))
    expect(card).toContain('Plan jest skończony')
    expect(await has(ui, 'plan-go')).toBe(true)
    expect(await has(ui, 'now-start')).toBe(false)
    await ui.unmount()
  })

  test('a plan that cannot be read is an error with its reason, never "Nie ma planu"', async ($, on) => {
    const { [STATUS_X]: _gone, ...rest } = PLAN
    world(on, rest)
    const ui = await open($)
    const card = wordsOf(await ui.find({ key: 'now-card' }))
    expect(card).toContain('Planu nie da się odczytać')
    expect(await has(ui, 'plan-go')).toBe(false)
    expect(await has(ui, 'now-start')).toBe(false)
    await ui.unmount()
  })

  test('the session\'s own plan cannot be read while the active one can: an error, never "poza planem"', async ($, on) => {
    world(on, { ...PLAN, ...focusFile({ kind: 'plan', plan: 'INNY', stage: 'E2' }) }) // INNY has no STATUS.md
    const ui = await open($)
    const card = wordsOf(await ui.find({ key: 'now-card' }))
    expect(card).toContain('Planu nie da się odczytać')
    expect(card).toContain('INNY')
    expect(await has(ui, 'plan-go')).toBe(false)
    await ui.unmount()
  })

  test('a session outside the plan names the active plan and offers no new one', async ($, on) => {
    world(on, { ...PLAN, ...focusFile({ kind: 'outside' }) })
    const ui = await open($)
    expect(wordsOf(await ui.find({ key: 'now-card' }))).toContain('Ta sesja pracuje poza planem')
    expect(await has(ui, 'plan-go')).toBe(false)
    expect(await has(ui, 'now-start')).toBe(false)
    await ui.unmount()
  })

  test('a session on another plan has no start button of the active one, and says why', async ($, on) => {
    world(on, { ...PLAN, [`${CWD}/docs/plany/INNY/STATUS.md`]: statusOf('INNY', stagesOf(3)), ...focusFile({ kind: 'plan', plan: 'INNY', stage: 'E2' }) })
    const ui = await open($)
    expect(wordsOf(await ui.find({ key: 'now-card' }))).toContain('INNY')
    expect(await has(ui, 'now-start')).toBe(false)
    expect(await has(ui, 'now-why')).toBe(true)
    await ui.unmount()
  })

  test('a cost the engine did not give is unknown, never $0; a cost of 0 is $0', async ($, on) => {
    const host = world(on, PLAN, { cost: null })
    const ui = await open($)
    expect(await tileSays(ui, 't-cost')).toStartWith('Koszt tej sesji: jeszcze nieznany')
    await ui.unmount()
    host.cost = { usd: 0 }
    const zero = await open($)
    expect(await tileSays(zero, 't-cost')).toStartWith('Koszt tej sesji: $0')
    await zero.unmount()
  })

  // One file a test: the collector keeps the session's ledger in memory once it has read it
  const usage = (n: number) => ({ input_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0, output_tokens: n, model: 'claude-opus-5-5' })
  const measured = (spent: readonly (readonly [string, number])[]) => ({ ...PLAN, [`${CWD}/.claude/relai/pomiary/${fileName(new Date(NOW), 'session-1')}`]: serializeRecords(spent.map(([stage, n], i) =>
    stepRecord({ session: 'session-1', turn: `t${i}`, index: 0, agent: null, model: 'claude-opus-5-5', at: NOW - MIN, usage: usage(n), stage, task: null }))) })
  const STAGE_COST = /z tego na ten etap: (\$[\d.]+)/
  const own = [] as string[]
  for (const [what, spent] of [['alone in the file', [['PANEL_X/E2', 10_000]]], ['beside other stages', [['PANEL_X/E1', 900_000], ['AAA/E1', 700_000], ['PANEL_X/E2', 10_000], ['ZZZ/E9', 50_000]]]] as const) {
    test(`the cost of the stage is of this session's stage alone: ${what}`, async ($, on) => {
      world(on, measured(spent))
      const ui = await open($)
      own.push(STAGE_COST.exec(await tileSays(ui, 't-cost'))?.[1] ?? 'brak')
      expect(own.at(-1)).toStartWith('$') // the program saw the measurement
      expect(own.at(-1)).toBe(own[0]!)
      await ui.unmount()
    })
  }

  test('a deleted document is not counted: git is asked to leave it out', async ($, on) => {
    world(on, PLAN, { numstat: (argv) => `3\t1\tdocs/STATE.md\n${argv.includes('--diff-filter=d') ? '' : '0\t40\tdocs/SKASOWANY.md\n'}` })
    const ui = await open($)
    expect(await tileSays(ui, 't-docs')).toStartWith('Zmienione dokumenty: 1.')
    await ui.unmount()
  })

  test('the figures are read again after a turn', async ($, on) => {
    const host = world(on)
    const ui = await open($)
    expect(await tileSays(ui, 't-docs')).toStartWith('Zmienione dokumenty: 0')
    host.numstat = () => '3\t1\tdocs/STATE.md\n'
    await step($, 't1')
    await $.turn.complete({ turnId: 't1', reason: 'answer', answer: '' } as never)
    expect(await tileSays(ui, 't-docs')).toStartWith('Zmienione dokumenty: 1')
    await ui.unmount()
  })

  test('nobody works after /clear, nor at the start of a session, whatever the last one left', async ($, on) => {
    world(on)
    const ui = await open($)
    await step($, 't1')
    await $.agent.spawn({ prompt: 'a', subagentType: 'relai:relai-tester', description: 'x' } as never)
    expect(await sceneSays(ui)).toContain('Claude pracuje, a z nim 1 agent')
    await $.session.end({ reason: 'clear' } as never)
    expect(await sceneSays(ui)).toContain('Nikt teraz nie pracuje')
    await step($, 't2')
    expect(await sceneSays(ui)).toContain('Claude pracuje')
    await start($)
    expect(await sceneSays(ui)).toContain('Nikt teraz nie pracuje')
    await ui.unmount()
  })

  test('an agent stopped from outside leaves the scene itself, not the reckoning alone', async ($, on) => {
    const host = world(on)
    const ui = await open($)
    await $.agent.spawn({ prompt: 'a', subagentType: 'relai:relai-tester', description: 'x' } as never)
    expect(await sceneSays(ui)).toContain('1 agent')
    await host.clock.advance(21 * MIN)
    await ui.press({ key: 'tab-commands' })
    await ui.press({ key: 'tab-now' })
    expect(await sceneSays(ui)).toContain('Nikt teraz nie pracuje')
    await ui.unmount()
  })

  test('a limit past its whole leaves 0, never less', async ($, on) => {
    const host = world(on, PLAN, { limits: [{ kind: 'five_hour', percentUsed: 100 }] })
    const ui = await open($)
    expect(await tileSays(ui, 't-limit')).toStartWith('Limit 5 godzin: zostało 0 %')
    await ui.unmount()
    host.limits = [{ kind: 'five_hour', percentUsed: 137, resetsAt: 'kiedyś' }]
    const over = await open($)
    expect(await tileSays(over, 't-limit')).toStartWith('Limit 5 godzin: zostało 0 %')
    expect(await tileSays(over, 't-limit')).not.toMatch(/NaN|Invalid|undefined/)
    await over.unmount()
  })

  test('a tab with too much in it is never drawn past the limit: the scene goes first, then a way back that closes the form', async ($, on) => {
    const groups = (n: number) => JSON.stringify({ grupy: Array.from({ length: n }, (_, i) => ({ id: `work:E${i}`, nazwa: `etap zamknięty E${i} planu`, bajty: 1048576, pytanie: 'q', pozycje: [{}] })), chronione: [] })
    const host = world(on)
    let isTold = false
    for (const n of [8, 400]) {
      host.clean = groups(n)
      const ui = await open($, 94)
      await pressCommand(ui, 'relai-clean')
      await ui.press({ key: (await has(ui, 'clean-load')) ? 'clean-load' : 'clean-reload' })
      const tree = await ui.drawn()
      within(tree)
      if (await has(ui, 'pane-heavy')) {
        isTold = true
        await ui.press({ key: 'fold-all' })
        expect(await has(ui, 'pane-heavy')).toBe(false)
        expect(await has(ui, 'form')).toBe(false)
      } else await ui.press({ key: 'close' })
      await ui.unmount()
    }
    expect(isTold).toBe(true) // the program saw the long list
  })

  test('the scene of a full tab gets smaller before it leaves', async ($, on) => {
    const LONG = 'Ujednolicenie bardzo długiej nazwy etapu przez całą szerokość panelu i jeszcze dalej'
    const plans = Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`${CWD}/docs/plany/PLAN_NUMER_${i}/STATUS.md`, statusOf(`PLAN_NUMER_${i}`, stagesOf(20, () => LONG))]))
    world(on, { ...PLAN, ...plans, [STATUS_X]: statusOf('PANEL_X', stagesOf(40, () => LONG)) })
    if (!(await isDrawingEngine($))) return
    const ui = await open($, 94)
    const sceneSize = async () => String(P(drawings(await ui.find({ key: 'scene' }))[0]).source ?? '').length
    const whole = await sceneSize()
    await ui.press({ key: 'now-focus-change' })
    const squeezed = await sceneSize()
    expect(squeezed).toBeGreaterThan(0)
    expect(squeezed).toBeLessThan(whole)
    within(await ui.drawn())
    await ui.unmount()
  })
})
