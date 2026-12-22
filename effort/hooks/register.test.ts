import { describe, expect, test } from 'claude-code/testing'
import { STAGE_LINES } from './stage-fixtures'
import { CWD, HOME, HUMAN, LONG, finish, mountPane, run, say, settingsOf, start, step, task, world } from './test-world'

const KEY = ['s', 'k-ant-api03-', 'AbCdEfGhIjKlMnOpQrStUvWxYz0123456789'].join('')

function expectFailure(w: ReturnType<typeof world>, reason: string) {
  const errorPath = `${HOME}/.claude/relai/oszczednosci/effort/ostatni-blad.txt`
  const ledgerPath = `${HOME}/.claude/relai/oszczednosci/rejestr/${new Date().toISOString().slice(0, 10)}-test.relai-effort.jsonl`
  const text = w.disk[errorPath] ?? ''
  const at = text.split(' ')[0] ?? ''
  expect(text).toBe(`${new Date(at).toISOString()} ${reason}\n`)
  expect([...new Set(w.writes)].sort()).toEqual([errorPath, ledgerPath].sort())
  expect(w.disk[`${CWD}/docs/USTAWIENIA.md`]).toBe(settingsOf())
  expect(w.disk[`${HOME}/.claude/settings.json`]).toBe(JSON.stringify({ enabledPlugins: { 'effort-optimizer@token-saving-mods': false } }))
}

describe('when a message is checked', () => {
  test('600 characters are checked once, 599 not at all (Aneks H)', async ($, on) => {
    const w = world(on)
    await start($)
    for (const text of ['Zaczynamy', 'Commit', task(599)]) await say($, text)
    expect(w.calls).toBe(0); expect(w.cards).toBe(0)
    expect(task(599).length).toBe(599); expect(LONG.length).toBe(600)
    await say($, LONG)
    expect(w.calls).toBe(1); expect(w.cards).toBe(1)
  })
  test('spaces around the text do not count towards the threshold', async ($, on) => {
    const w = world(on)
    await start($)
    await say($, `   ${task(599)}\n\n`)
    expect(w.calls).toBe(0)
  })
  test('a message sent into a running turn gives no card and leaves its level alone', async ($, on) => {
    const w = world(on)
    await start($)
    await say($, LONG)
    await step($)
    await say($, LONG, { turnId: 't' })
    await step($)
    expect(w.calls).toBe(1); expect(w.cards).toBe(1)
    expect(w.steps).toEqual(['low', 'low'])
  })
  test('a short message reads no file', async ($, on) => {
    const w = world(on)
    await start($)
    const before = w.reads.length
    await say($, 'Commit')
    expect(w.reads.length).toBe(before)
  })
  test('the threshold from the store decides, a value outside the list is the default', async ($, on) => {
    const w = world(on, { store: { settings: { on: true, threshold: 300, timeoutMin: 7 } } })
    await start($)
    await say($, task(300))
    expect(w.calls).toBe(1)
    expect(w.questions[0].question.includes('in 3 min')).toBe(true)
  })
  test('slash, notification, sdk, subagent and secret never reach the judge', async ($, on) => {
    const w = world(on)
    await start($)
    for (const item of [{ text: `/x ${LONG}` }, { text: LONG, origin: { kind: 'sdk' } }, { text: LONG, origin: { kind: 'task-notification' }, isMeta: true }, { text: LONG, isMeta: true }, { text: LONG, agentId: 'agent' }, { text: `${LONG} ${KEY}` }]) await $.prompt.submit({ origin: HUMAN, ...item } as never)
    await step($)
    expect(w.calls).toBe(0); expect(w.cards).toBe(0); expect(w.steps).toEqual(['high'])
  })
})

describe('effort safety gates', () => {
  test('auto protects verbatim stage lines and still switches on another long task', async ($, on) => {
    const w = world(on)
    await start($)
    await run($, 'relai-effort', 'auto')
    w.disk[`${CWD}/docs/plany/PLAN_A/STATUS.md`] = '| Etap | Nazwa | Status |\n|---|---|---|\n| E1 | A | GOTOWY DO STARTU |\n'
    for (const text of STAGE_LINES) {
      w.disk[`${CWD}/docs/plany/PLAN_A/PROMPT_ETAP_1.md`] = text
      await run($, 'relai:relai-stage', 'PLAN_A E1')
      await say($, 'Zaczynamy')
      await say($, LONG)
      await step($)
    }
    expect(w.steps).toEqual(['high', 'high', 'high'])
    expect(w.calls).toBe(0)
    // Positive control: a stage without a recommended effort does not hold auto back
    w.disk[`${CWD}/docs/plany/PLAN_A/PROMPT_ETAP_1.md`] = 'A stage that names no level'
    await run($, 'relai:relai-stage', 'PLAN_A E1')
    await say($, 'Zaczynamy')
    await step($)
    expect(w.calls).toBe(1); expect(w.cards).toBe(0)
    expect(w.steps[3]).toBe('low')
  })
  test('every answered judge call records helper usage, including invalid verdicts', async ($, on) => {
    const w = world(on)
    w.disk[`${CWD}/.claude/relai/MODELE-claude-code.md`] = 'balanced: Sonnet | alias: sonnet | id: claude-sonnet-5-6'
    await start($)
    for (const text of ['{"level":"low","why":"simple"}', 'bad json', '{"level":"ultra","why":"bad"}']) {
      w.answer = { isAnswered: true, text, usage: { input_tokens: 100, cache_read_input_tokens: 20, cache_creation_input_tokens: 5, output_tokens: 9 } }
      await say($, LONG)
    }
    const lines = w.records()
    expect(lines.length).toBe(3)
    for (const rec of lines) {
      expect(rec.helper).toEqual({ model: 'claude-sonnet-5-6', in: 125, out: 9 })
      expect(rec.measured).toBe(true)
      expect(rec.before).toBe(undefined); expect(rec.after).toBe(undefined)
    }
    expect(new Set(lines.map((rec) => rec.tool_use_id)).size).toBe(3)
  })
  for (const opts of [{ home: '' }, { home: HOME, exitCode: 1 }, { home: '%USERPROFILE%' }, { home: 'relative' }, { homeThrows: true }]) {
    test(`unknown home fails closed: ${JSON.stringify(opts)}`, async ($, on) => {
      const w = world(on, opts)
      await start($)
      await say($, LONG)
      await step($)
      expect(w.calls).toBe(0); expect(w.cards).toBe(0); expect(w.steps).toEqual(['high'])
      expect(w.writes).toEqual([])
      expect((await run($, 'relai-effort', 'stats')).text.includes('user home unavailable')).toBe(true)
      expect(w.reads.some((p) => p.startsWith('/.claude'))).toBe(false)
    })
  }
  test('twin sleeps with current panel status and one notice per session', async ($, on) => {
    const w = world(on)
    await start($)
    await say($, LONG)
    w.disk[`${HOME}/.claude/settings.json`] = JSON.stringify({ enabledPlugins: { 'effort-optimizer@token-saving-mods': true } })
    for (let i = 0; i < 2; i++) await say($, LONG)
    expect(w.calls).toBe(1)
    expect(w.toasts.filter((x) => x.includes('effort-optimizer@token-saving-mods')).length).toBe(1)
    expect((await run($, 'relai-effort', 'stats')).text.includes('sleeps: BenAI effort-optimizer@token-saving-mods is on')).toBe(true)
  })
  test('refusal stops all activation-only reads, on load and on submit', async ($, on) => {
    const w = world(on, { consent: false })
    await start($)
    await say($, LONG)
    await step($)
    expect(w.reads).toEqual([`${CWD}/docs/USTAWIENIA.md`, `${CWD}/docs/USTAWIENIA.md`])
    expect(w.writes).toEqual([])
    expect(w.calls).toBe(0); expect(w.cards).toBe(0); expect(w.steps).toEqual(['high'])
  })
  test('off while the judge is pending invalidates its result', async ($, on) => {
    const w = world(on)
    await start($)
    w.duringJudge = async () => { await run($, 'relai-effort', 'off') }
    await say($, LONG)
    await step($)
    expect(w.steps).toEqual(['high'])
    expect(w.cards).toBe(0)
  })
  test('pane off while the card is pending invalidates acceptance', async ($, on) => {
    const w = world(on)
    await start($)
    const ui: any = await mountPane($)
    w.duringCard = async () => { await ui.press({ key: 'off' }) }
    await say($, LONG)
    await step($)
    expect(w.cards).toBe(1)
    expect(w.steps).toEqual(['high'])
    await ui.unmount()
  })
  test('completion clears the level of one answer before the next turn', async ($, on) => {
    const w = world(on)
    await start($)
    await say($, LONG)
    await step($)
    await finish($)
    await step($, { turnId: 'command-turn' })
    expect(w.steps).toEqual(['low', 'high'])
  })
  test('a human command clears a pending level of one answer', async ($, on) => {
    const w = world(on)
    await start($)
    await say($, LONG)
    await run($, 'compact')
    await step($)
    expect(w.steps).toEqual(['high'])
  })
  test('one decision cannot bind to two turn IDs', async ($, on) => {
    const w = world(on)
    await start($)
    await say($, LONG)
    await step($)
    await step($)
    await step($, { turnId: 'another-turn' })
    expect(w.steps).toEqual(['low', 'low', 'high'])
  })
  test('human prompt is judged and applied only to main chat', async ($, on) => {
    const w = world(on)
    await start($)
    await say($, LONG)
    await step($, { agentId: 'agent' })
    await step($)
    expect(w.calls).toBe(1); expect(w.cards).toBe(1)
    expect(w.steps).toEqual(['high', 'low'])
  })
  test('bad judge answer leaves effort untouched and writes the reason', async ($, on) => {
    const w = world(on)
    w.answer = { isAnswered: true, text: '{"level":"ultra","why":"bad"}' }
    await start($)
    await say($, LONG)
    await step($)
    expect(w.calls).toBe(1); expect(w.cards).toBe(0); expect(w.steps).toEqual(['high'])
    expectFailure(w, 'judge level outside the list')
  })
  test('no JSON and a timed-out judge leave the main effort untouched', async ($, on) => {
    const w = world(on)
    await start($)
    w.answer = { isAnswered: true, text: 'no json' }
    await say($, LONG)
    await step($)
    expectFailure(w, 'judge reply has no valid JSON object')
    w.answer = { isAnswered: false, text: '', reason: 'timeout' }
    await say($, LONG)
    await step($)
    expect(w.steps).toEqual(['high', 'high'])
    expect(w.cards).toBe(0)
    expectFailure(w, 'Judge failed: timeout')
  })
})

describe('footer', () => {
  test('names the override while it applies and clears without one', async ($, on) => {
    const w = world(on)
    await start($)
    await step($)
    expect(w.statuses).toEqual([undefined])
    await say($, LONG)
    await step($)
    await step($)
    expect(w.statuses).toEqual([undefined, 'effort low (mod; base high)'])
    await finish($)
    await run($, 'compact')
    await step($, { turnId: 'next-turn' })
    expect(w.steps).toEqual(['high', 'low', 'low', 'high'])
    expect(w.statuses).toEqual([undefined, 'effort low (mod; base high)', undefined])
  })
  test('no override and no footer when the chosen level equals the base effort (Aneks B)', async ($, on) => {
    const w = world(on)
    w.answer = { isAnswered: true, text: '{"level":"keep","why":"fine"}' }
    await start($)
    await step($)
    await say($, LONG)
    await step($)
    await finish($)
    w.answer = { isAnswered: true, text: '{"level":"high","why":"hard"}' }
    await say($, LONG)
    await step($, { turnId: 'next-turn' })
    expect(w.steps).toEqual(['high', 'high', 'high'])
    expect(w.cards).toBe(0)
    expect(w.statuses).toEqual([undefined])
  })
  test('clears when the mod is switched off', async ($, on) => {
    const w = world(on)
    await start($)
    await say($, LONG)
    await step($)
    await run($, 'relai-effort', 'off')
    expect(w.statuses).toEqual(['effort low (mod; base high)', undefined])
  })
})
