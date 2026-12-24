import { describe, expect, test } from 'claude-code/testing'
import { CWD, LONG, POLISH, finish, mountPane, run, say, settingsOf, start, step, world } from './test-world'

const MINUTE = 60_000
/** A promise the test settles itself. */
function gate() {
  let open!: () => void
  const wait = new Promise<void>((resolve) => { open = resolve })
  return { wait, open }
}

describe('the four answers', () => {
  test('the card offers four answers and says what happens without one', async ($, on) => {
    const w = world(on)
    await start($)
    await step($)
    await say($, LONG)
    expect(w.questions[0].question).toBe('Switch effort from high to low? Reason: simple (without an answer in 3 min nothing changes)')
    expect(w.questions[0].options.map((o: any) => o.label ?? o)).toEqual(['Switch for this answer', 'Switch for the whole session', 'Keep as it is', "Don't ask in this session"])
  })
  test('this answer: one turn, then the base level', async ($, on) => {
    const w = world(on)
    await start($)
    await say($, LONG)
    await step($); await finish($)
    await say($, 'Commit')
    await step($, { turnId: 't2' })
    expect(w.steps).toEqual(['low', 'high'])
    expect(w.records()[0].answer).toBe('answer')
  })
  test('whole session: lasts through short messages, commands and a compaction, ends with /effort', async ($, on) => {
    const w = world(on)
    w.reply = 'Switch for the whole session'
    await start($)
    await step($)
    await say($, LONG)
    await step($); await finish($)
    await say($, 'Commit')
    await step($, { turnId: 't2' }); await finish($, 't2')
    await run($, 'compact')
    await start($)
    await step($, { turnId: 't3' }); await finish($, 't3')
    expect(w.steps).toEqual(['high', 'low', 'low', 'low'])
    await step($, { turnId: 't4', effort: 'medium' }); await finish($, 't4')
    await step($, { turnId: 't5', effort: 'medium' })
    expect(w.steps.slice(4)).toEqual(['medium', 'medium'])
    expect(w.statuses).toEqual([undefined, 'effort low for this session (mod; base high)', undefined])
  })
  test('whole session ends with /effort typed at the same value', async ($, on) => {
    const w = world(on)
    w.reply = 'Switch for the whole session'
    await start($)
    await step($)
    await say($, LONG)
    await step($)
    await run($, 'effort', 'high')
    await step($)
    expect(w.steps).toEqual(['high', 'low', 'high'])
  })
  test('another session does not inherit the level or the silence', async ($, on) => {
    const w = world(on)
    w.reply = 'Switch for the whole session'
    await start($)
    await step($)
    await say($, LONG)
    await run($, 'relai-effort', 'mute')
    w.session = 'another'
    await start($)
    await step($)
    await say($, LONG)
    expect(w.steps).toEqual(['high', 'high'])
    expect(w.cards).toBe(2)
  })
  test('/clear is another session, though no session.start says so (P-022)', async ($, on) => {
    const w = world(on)
    w.reply = 'Switch for the whole session'
    await start($)
    await step($)
    await say($, LONG)
    await step($); await finish($)
    await run($, 'relai-effort', 'mute')
    w.session = 'after-clear'
    await say($, 'Commit')
    await step($, { turnId: 't2' })
    await say($, LONG)
    expect(w.steps).toEqual(['high', 'low', 'high'])
    expect(w.cards).toBe(2)
    expect(w.requests[1].prompt.includes('Done')).toBe(false)
    expect(w.records().map((r) => r.session)).toEqual(['test', 'after-clear'])
  })
  test('one answer inside a session level goes back to the session level', async ($, on) => {
    const w = world(on)
    w.reply = 'Switch for the whole session'
    await start($)
    await step($)
    await say($, LONG)
    await step($); await finish($)
    w.reply = 'Switch for this answer'
    w.answer = { isAnswered: true, text: '{"level":"xhigh","why":"hard"}' }
    await say($, LONG)
    expect(w.requests[1].prompt.includes('Current effort: low')).toBe(true)
    await step($, { turnId: 't2' }); await finish($, 't2')
    await say($, 'Commit')
    await step($, { turnId: 't3' })
    expect(w.steps).toEqual(['high', 'low', 'xhigh', 'low'])
  })
  test('keep: nothing changes and the next long message asks again', async ($, on) => {
    const w = world(on)
    w.reply = 'Keep as it is'
    await start($)
    await say($, LONG); await step($)
    await say($, LONG); await step($)
    expect(w.steps).toEqual(['high', 'high']); expect(w.cards).toBe(2)
    expect(w.records().map((r) => r.answer)).toEqual(['keep', 'keep'])
  })
  test("don't ask: no judge until the session ends or the pane takes it back", async ($, on) => {
    const w = world(on)
    w.reply = "Don't ask in this session"
    await start($)
    await say($, LONG); await step($)
    await say($, LONG)
    expect(w.calls).toBe(1); expect(w.steps).toEqual(['high'])
    const ui: any = await mountPane($)
    await ui.press({ key: 'ask' })
    await ui.unmount()
    await say($, LONG)
    expect(w.calls).toBe(2)
  })
  test('closing the card keeps the level', async ($, on) => {
    const w = world(on)
    w.reply = null
    await start($)
    await say($, LONG); await step($)
    expect(w.steps).toEqual(['high'])
    expect(w.records()[0].answer).toBe('dismissed')
    expect(w.records()[0].card).toBe(true)
  })
})

describe('time limit', () => {
  test('after 3 minutes the work starts on the old level and a late press changes nothing', async ($, on) => {
    const w = world(on)
    const person = gate()
    w.duringCard = () => person.wait
    await start($)
    await step($)
    let isDone = false
    const sent = say($, LONG).then(() => { isDone = true })
    await w.clock.settle()
    await w.clock.advance(3 * MINUTE - 1)
    expect(isDone).toBe(false); expect(w.cards).toBe(1)
    await w.clock.advance(1)
    await sent
    expect(isDone).toBe(true)
    person.open()
    await w.clock.settle()
    await step($)
    expect(w.steps).toEqual(['high', 'high'])
    const rec = w.records()[0]
    expect([rec.card, rec.answer, rec.from, rec.to, rec.proposed]).toEqual([true, 'timeout', 'high', 'high', 'low'])
    expect((await run($, 'relai-effort')).text.includes('waited 3 min without an answer')).toBe(true)
  })
  test('an answer before the limit counts', async ($, on) => {
    const w = world(on)
    const person = gate()
    w.duringCard = () => person.wait
    await start($)
    const sent = say($, LONG)
    await w.clock.settle()
    await w.clock.advance(2 * MINUTE)
    person.open()
    await sent
    await step($)
    expect(w.steps).toEqual(['low'])
  })
  test('without a limit the card waits, and says nothing about time', async ($, on) => {
    const w = world(on, { store: { settings: { on: true, threshold: 600, timeoutMin: 0 } } })
    const person = gate()
    w.duringCard = () => person.wait
    await start($)
    let isDone = false
    const sent = say($, LONG).then(() => { isDone = true })
    await w.clock.settle()
    await w.clock.advance(60 * MINUTE)
    expect(isDone).toBe(false)
    expect(w.questions[0].question.includes('min')).toBe(false)
    person.open()
    await sent
    await step($)
    expect(w.steps).toEqual(['low'])
  })
  test("a question Claude asks is not the mod's card and has no limit", async ($, on) => {
    const w = world(on)
    const person = gate()
    w.duringCard = () => person.wait
    w.reply = 'A'
    await start($)
    let isDone = false
    const asked = ($ as any).tool.call({ tool: 'AskUserQuestion', questions: [{ question: 'Which one?', header: 'X', multiSelect: false, options: [{ label: 'A', description: '' }, { label: 'B', description: '' }] }] }).then(() => { isDone = true })
    await w.clock.settle()
    await w.clock.advance(10 * MINUTE)
    expect(isDone).toBe(false)
    person.open()
    await asked
    expect(isDone).toBe(true)
  })
  test("the limit of an open card does not answer another question", async ($, on) => {
    const w = world(on)
    const person = gate()
    w.duringCard = () => person.wait
    await start($)
    const sent = say($, LONG)
    await w.clock.settle()
    let isDone = false
    const asked = ($ as any).tool.call({ tool: 'AskUserQuestion', questions: [{ question: 'Which one?', header: 'X', multiSelect: false, options: [{ label: 'A', description: '' }, { label: 'B', description: '' }] }] }).then(() => { isDone = true })
    await w.clock.settle()
    await w.clock.advance(3 * MINUTE)
    await sent
    expect(w.cards).toBe(2)
    expect(isDone).toBe(false)
    person.open()
    await asked
    expect(isDone).toBe(true)
  })
})

describe('own words on the card', () => {
  test('a bare level name is set without the helper model, also when it differs from the proposal', async ($, on) => {
    const w = world(on)
    w.answer = { isAnswered: true, text: '{"level":"medium","why":"plain"}' }
    w.reply = 'niski'
    await start($)
    await step($)
    await say($, LONG); await step($)
    expect(w.steps).toEqual(['high', 'low'])
    expect(w.intents).toBe(0); expect(w.cards).toBe(1)
    expect(w.toasts).toEqual(['Effort low for this answer.'])
    expect(w.records()[0].answer).toBe('text:set:low:answer')
  })
  test('other wording goes to the helper model: level and scope', async ($, on) => {
    const w = world(on)
    w.reply = 'ustaw wysoki do końca sesji'
    w.intent = { isAnswered: true, text: '{"action":"set","level":"xhigh","scope":"session"}', usage: { input_tokens: 40, output_tokens: 5 } }
    w.answer = { ...w.answer, usage: { input_tokens: 100, output_tokens: 9 } }
    await start($)
    await step($)
    await say($, LONG); await step($); await finish($)
    await step($, { turnId: 't2' })
    expect(w.steps).toEqual(['high', 'xhigh', 'xhigh'])
    expect(w.intents).toBe(1); expect(w.cards).toBe(1)
    expect(w.requests[1].prompt.includes('Proposed level: low')).toBe(true)
    expect(w.records()[0].helper).toEqual({ model: 'sonnet', in: 140, out: 14 })
    // The person's words stay out of the ledger
    expect(JSON.stringify(w.records()).includes('do końca sesji')).toBe(false)
  })
  test('"do not ask" in own words silences the session', async ($, on) => {
    const w = world(on)
    w.reply = 'daj mi z tym spokój'
    w.intent = { isAnswered: true, text: '{"action":"mute","level":"none","scope":"session"}' }
    await start($)
    await say($, LONG); await step($)
    await say($, LONG)
    expect(w.steps).toEqual(['high']); expect(w.calls).toBe(1)
  })
  for (const [name, intent, toast] of [
    ['unclear words', { isAnswered: true, text: '{"action":"unclear","level":"none","scope":"answer"}' }, 'I could not tell what the reply on the card means; effort stays as it is.'],
    ['a level outside the list', { isAnswered: true, text: '{"action":"set","level":"ultra","scope":"answer"}' }, 'I could not tell what the reply on the card means; effort stays as it is.'],
    ['a helper that fails', { isAnswered: false, text: '', reason: 'timeout' }, 'The reply on the card could not be read; effort stays as it is.'],
  ] as const) {
    test(`${name}: the level stays and the person is told`, async ($, on) => {
      const w = world(on)
      w.reply = 'jutro pada'
      w.intent = intent
      await start($)
      await say($, LONG); await step($)
      expect(w.steps).toEqual(['high'])
      expect(w.toasts).toEqual([toast])
    })
  }
})

describe('language', () => {
  test('a Polish project has a Polish card, footer and pane', async ($, on) => {
    const w = world(on, { settings: settingsOf(POLISH) })
    w.answer = { isAnswered: true, text: '{"level":"low","why":"drobna zmiana w jednym pliku"}' }
    w.reply = 'Przełącz na całą sesję'
    await start($)
    await step($)
    await say($, LONG)
    await step($)
    expect(w.questions[0].question).toBe('Przełączyć effort z high na low? Powód: drobna zmiana w jednym pliku (bez odpowiedzi w 3 min nic się nie zmieni)')
    expect(w.requests[0].system.includes('words in Polish')).toBe(true)
    expect(w.statuses[1]).toBe('effort low do końca sesji (mod; ustawiony high)')
    const ui: any = await mountPane($, 80, 'vscode')
    expect((await ui.find({ key: 'back' })).props.label).toBe('Wróć do ustawionego')
    expect((await ui.find({ key: 'threshold-600' })).props.label).toBe('● 600 znaków')
    await ui.unmount()
  })
  test('without a language row the card and the pane are English', async ($, on) => {
    const w = world(on)
    await start($)
    await say($, LONG)
    expect(w.requests[0].system.includes('words in English')).toBe(true)
    const ui: any = await mountPane($, 80, 'vscode')
    expect((await ui.find({ key: 'threshold-600' })).props.label).toBe('● 600 characters')
    await ui.unmount()
  })
  test('a reason over the limit is shortened and still gives a card', async ($, on) => {
    const w = world(on)
    w.answer = { isAnswered: true, text: '{"level":"low","why":"one two three four five six seven eight nine ten eleven twelve thirteen"}' }
    await start($)
    await say($, LONG)
    expect(w.cards).toBe(1)
    expect(w.questions[0].question.includes('ten eleven… (')).toBe(true)
  })
})

describe('pane and ledger', () => {
  test('threshold and time limit are kept in the store, the pressed value gets the dot', async ($, on) => {
    const w = world(on)
    await start($)
    const ui: any = await mountPane($, 80, 'vscode')
    await ui.press({ key: 'threshold-1000' })
    await ui.press({ key: 'timeout-0' })
    expect((await ui.find({ key: 'threshold-1000' })).props.label).toBe('● 1000 characters')
    expect((await ui.find({ key: 'threshold-600' })).props.label).toBe('600 characters')
    await ui.unmount()
    expect(w.store.settings).toEqual({ on: true, threshold: 1000, timeoutMin: 0 })
    await say($, LONG)
    expect(w.calls).toBe(0)
  })
  test('back to the set level ends the session level', async ($, on) => {
    const w = world(on)
    w.reply = 'Switch for the whole session'
    await start($)
    await step($)
    await say($, LONG); await step($); await finish($)
    const ui: any = await mountPane($)
    await ui.press({ key: 'back' })
    await step($, { turnId: 't2' })
    expect(w.steps).toEqual(['high', 'low', 'high'])
    await ui.unmount()
  })
  test('the pane is one column in narrow and wide windows, every row of buttons wraps', async ($, on) => {
    world(on, { settings: settingsOf(POLISH) })
    await start($)
    for (const columns of [31, 40, 48, 160]) {
      const ui: any = await mountPane($, columns)
      const layout = await ui.find({ key: 'layout' })
      expect(layout.props.flexDirection).toBe('column')
      expect(layout.props.width).toBe(undefined)
      for (const key of ['threshold', 'timeout', 'mode', 'asking', 'power']) expect((await ui.find({ key: `${key}~r` })).props.flexWrap).toBe('wrap')
      await ui.unmount()
    }
  })
  test('the record says where the check came from, its length, the card and the answer', async ($, on) => {
    const w = world(on)
    await start($)
    await step($)
    await say($, LONG)
    const rec = w.records()[0]
    expect([rec.source, rec.length, rec.card, rec.answer, rec.proposed, rec.from, rec.to]).toEqual(['prompt', 600, true, 'answer', 'low', 'high', 'low'])
    w.answer = { isAnswered: true, text: '{"level":"keep","why":"fine"}' }
    await say($, LONG)
    const kept = w.records()[1]
    expect([kept.card, kept.answer, kept.proposed, kept.from, kept.to]).toEqual([false, null, 'keep', 'high', 'high'])
  })
  test('consent is asked once, in the language of the project', async ($, on) => {
    const w = world(on, { settings: settingsOf(POLISH).replace('| 2026-11-11 | Mody oszczędzania | zgoda |\n', '') })
    w.reply = 'Nie'
    await start($)
    await say($, 'Commit')
    expect(w.cards).toBe(0)
    await say($, LONG)
    await say($, LONG)
    expect(w.cards).toBe(1); expect(w.calls).toBe(0)
    expect(w.disk[`${CWD}/docs/USTAWIENIA.md`]?.includes('| Mody oszczędzania | brak zgody')).toBe(true)
  })
})
