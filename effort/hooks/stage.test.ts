import { describe, expect, test } from 'claude-code/testing'
import { findStagePrompt, isStageCommand, parseStageArgs } from './stage'
import { CWD, LONG, run, say, start, step, world } from './test-world'

const PLAN = `${CWD}/docs/plany/PLAN_A`
const PROMPT = `# PROMPT_ETAP_2\n\n> modelu nie ma na liście → decyzja należy do użytkownika. Zalecany\n> poziom \`/effort\`: \`high\` (najpierw pomiar).\n\n${'Zakres etapu. '.repeat(700)}KONIEC`
const status = (...rows: string[]) => ['Plan: [PLAN.html](PLAN.html) · Status planu: **ZAAKCEPTOWANY 2026-12-18**', '', '| Etap | Nazwa | Status | Prompt |', '|---|---|---|---|', ...rows, ''].join('\n')
const DONE = '| E1 | Pierwszy | ZREALIZOWANY 2026-12-18 | x |'
const READY = '| E2 | Drugi | GOTOWY DO STARTU | x |'
const ACTIVE = 'Aktywny plan: [PLAN_A](docs/plany/PLAN_A/STATUS.md) — opis\n'

function files(disk: Record<string, string>, statusMd = status(DONE, READY), claudeMd = ACTIVE) {
  disk[`${CWD}/CLAUDE.md`] = claudeMd
  disk[`${PLAN}/STATUS.md`] = statusMd
  disk[`${PLAN}/PROMPT_ETAP_2.md`] = PROMPT
}

describe('which stage', () => {
  test('arguments: topic, stage, both, none, consent mark', () => {
    expect(parseStageArgs('')).toEqual({ topic: null, stage: null, hasConsent: false })
    expect(parseStageArgs('PLAN_A e2')).toEqual({ topic: 'PLAN_A', stage: 'E2', hasConsent: false })
    expect(parseStageArgs('E2 --zgoda-panelu k-1')).toEqual({ topic: null, stage: 'E2', hasConsent: true })
    expect(parseStageArgs('PLAN_A E2 --zgoda-panelu')).toEqual({ topic: 'PLAN_A', stage: 'E2', hasConsent: false })
    expect(parseStageArgs('zrób etap drugi')).toBe(null)
    expect(parseStageArgs('../../x')).toBe(null)
  })
  test('the command with and without the plugin name', () => {
    expect(['relai-stage', 'relai:relai-stage', 'relai-status', 'x:relai-stage'].map(isStageCommand)).toEqual([true, true, false, false])
  })
  test('the active plan and its only open stage give the prompt with its recommended level', async () => {
    const disk: Record<string, string> = {}
    files(disk)
    const found = await findStagePrompt({ topic: null, stage: null, hasConsent: false }, CWD, async (p) => disk[p] ?? null)
    expect([found?.topic, found?.stage, found?.recommended]).toEqual(['PLAN_A', 'E2', 'high'])
  })
})

describe('start of a stage', () => {
  test('"Zaczynamy" checks the whole stage prompt once, the next short message nothing', async ($, on) => {
    const w = world(on)
    files(w.disk)
    w.answer = { isAnswered: true, text: '{"level":"medium","why":"one file"}' }
    await start($)
    await run($, 'relai:relai-stage')
    await step($, { turnId: 'card' })
    expect(w.calls).toBe(0)
    await say($, 'Zaczynamy')
    await step($)
    expect(w.calls).toBe(1)
    expect(w.requests[0].prompt.includes('KONIEC')).toBe(true)
    expect(w.requests[0].prompt.includes('Recommended effort: high')).toBe(true)
    expect(w.questions[0].question.startsWith('Stage E2 (its prompt recommends high): switch effort from high to medium?')).toBe(true)
    await say($, 'Dalej')
    expect(w.calls).toBe(1)
    expect(w.steps).toEqual(['high', 'medium'])
    const rec = w.records()[0]
    expect([rec.source, rec.stage, rec.length]).toEqual(['stage', 'PLAN_A E2', PROMPT.length])
  })
  test('inside the stage a long message is checked as usual', async ($, on) => {
    const w = world(on)
    files(w.disk)
    await start($)
    await run($, 'relai:relai-stage', 'PLAN_A E2')
    await say($, 'Zaczynamy')
    await say($, LONG)
    expect(w.calls).toBe(2)
    expect(w.requests[1].prompt.includes('<user_prompt>')).toBe(true)
  })
  test('a silenced session gives no card at the start of a stage either', async ($, on) => {
    const w = world(on)
    files(w.disk)
    await start($)
    await run($, 'relai-effort', 'mute')
    await run($, 'relai:relai-stage')
    await say($, 'Zaczynamy')
    expect(w.calls).toBe(0); expect(w.cards).toBe(0)
  })
  test('a start agreed on the panel card is checked at the command', async ($, on) => {
    const w = world(on)
    files(w.disk)
    w.answer = { isAnswered: true, text: '{"level":"medium","why":"one file"}' }
    await start($)
    await step($, { turnId: 'before' })
    await run($, 'relai:relai-stage', 'PLAN_A E2 --zgoda-panelu k-7')
    expect(w.calls).toBe(1)
    // The engine raises the command as a prompt of its own, too (probe E15, 2.1.354)
    await say($, '/relai:relai-stage PLAN_A E2 --zgoda-panelu k-7', { command: { name: 'relai:relai-stage', args: 'PLAN_A E2 --zgoda-panelu k-7' } })
    await step($)
    expect(w.steps).toEqual(['high', 'medium'])
    await say($, 'Dalej')
    expect(w.calls).toBe(1)
  })
  for (const [name, change] of [
    ['no prompt of the stage', (disk: Record<string, string>) => { delete disk[`${PLAN}/PROMPT_ETAP_2.md`] }],
    ['no active plan line', (disk: Record<string, string>) => { disk[`${CWD}/CLAUDE.md`] = '# x\n' }],
    ['two open stages', (disk: Record<string, string>) => { disk[`${PLAN}/STATUS.md`] = status(READY, '| E3 | Trzeci | W TOKU | x |') }],
    ['a plan that waits for acceptance', (disk: Record<string, string>) => { disk[`${PLAN}/STATUS.md`] = status(DONE, READY).replace('ZAAKCEPTOWANY 2026-12-18', 'DO AKCEPTACJI') }],
  ] as const) {
    test(`${name}: "Zaczynamy" gives no check, a long message still does`, async ($, on) => {
      const w = world(on)
      files(w.disk)
      change(w.disk)
      await start($)
      await run($, 'relai:relai-stage')
      await say($, 'Zaczynamy')
      expect(w.calls).toBe(0); expect(w.cards).toBe(0)
      await say($, LONG)
      expect(w.calls).toBe(1)
    })
  }
  test('two plans in the folder: the argument decides, without it the active plan line', async ($, on) => {
    const w = world(on)
    files(w.disk, status(DONE, READY), '# bez linii planu\n')
    w.disk[`${CWD}/docs/plany/PLAN_B/STATUS.md`] = status(READY)
    w.disk[`${CWD}/docs/plany/PLAN_B/PROMPT_ETAP_2.md`] = PROMPT
    await start($)
    await run($, 'relai:relai-stage')
    await say($, 'Zaczynamy')
    expect(w.calls).toBe(0)
    await run($, 'relai:relai-stage', 'PLAN_B')
    await say($, 'Zaczynamy')
    expect(w.records()[0].stage).toBe('PLAN_B E2')
  })
  test('the command run by a program is not a start by the person', async ($, on) => {
    const w = world(on)
    files(w.disk)
    await start($)
    await run($, 'relai:relai-stage', 'PLAN_A E2 --zgoda-panelu k', { kind: 'sdk' })
    await say($, 'Zaczynamy')
    expect(w.calls).toBe(0)
  })
})
