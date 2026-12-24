import { describe, expect, test } from 'claude-code/testing'
import { BAND, RESUME_FILE, SETTINGS, five, heardIn, press, run, send, start, turn, week, world, type Answer, type Engine, type World } from './english-fixture'

// What the cards of relai-cache-keeper do in an English project (USPRAWNIENIA_PANELU E7). The guard (english.test.ts)
// reads the words; here a card is answered with the English words it showed, as the app gives them back, and the effect
// is checked: a file written, a prompt sent, the bar's next row. A label compared with its Polish source answers nothing.
// The prompts are compared whole, because programs and skills read some of their lines letter by letter.

const MIN = 60_000
const ROOT = 'C:/proj'
const SESSION_FILE = `${ROOT}/.claude/relai/limit/s1.json`
const PROJECT_FILE = `${ROOT}/docs/SETTINGS.md`
const GLOBAL_FILE = '/.claude/relai/SETTINGS.md' // under the home folder, which the test's world does not name
const REL = '.claude/relai/wznowienie/proj.md'

const KEEP_WORKING = 'Keep working'
const SAVE_NOW = 'Save my work now'
const DO_NOT_ASK = 'Don’t ask in this session'

// Read by core/process/session-title.js and by relai-core's limit-checkpoint.md: Polish in every project
const RESUME_PROMPT = `kontynuujemy pracę — plik wznowienia: ${REL}\nZgoda na skasowanie pliku wznowienia po wznowieniu: tak (karta „Wznów pracę”).`
const SAVE_PROMPT = [
  'save my work',
  '',
  'Saving the work before the plan limit runs out (relai-cache-keeper).',
  'Run the procedure in limit-checkpoint.md of the relai-core skill, step by step, with no questions except about the commit.',
  'Zgoda na commit lokalny: tak (karta limitu „Zapisz pracę teraz”).',
  `Plik wznowienia: ${REL}`,
  'At the end of your answer write on a line of its own exactly: ZAPIS GOTOWY',
].join('\n')

function english(...args: Parameters<typeof world>): World {
  const w = world(...args)
  w.run = 1
  w.disk = { ...SETTINGS.en }
  return w
}

const cards = (w: World) => w.said.filter((s) => s.where === 'card').map((s) => s.text)
const toasts = (w: World) => w.said.filter((s) => s.where === 'toast').map((s) => s.text)
const limitCards = (w: World) => cards(w).filter((c) => c.startsWith('Plan limit over'))
/** The words of the bar, its buttons among them. */
async function bar($: Engine): Promise<string> {
  const ui = await $.ui.mount(BAND('desktop', 140))
  const words = heardIn(await ui.drawn()).map((h) => h.text).join('\n')
  await ui.unmount()
  return words
}

/** A session past its limit with work going on; its first card (the threshold) is dismissed unless `answers` says more. */
async function overLimit($: Engine, w: World, answers: Answer[], limits = [five(91)]) {
  w.limits = limits
  w.git = ' M a.ts\n'
  w.answers = answers
  await start($)
  await turn($, w)
  await w.clock.advance(500)
}
async function savedAndReset($: Engine, w: World) {
  await overLimit($, w, [null, SAVE_NOW])
  w.disk[RESUME_FILE] = '# Resume'
  await turn($, w, 'done\n\nZAPIS GOTOWY')
  await w.clock.advance(61 * MIN)
}
async function cold($: Engine, w: World) {
  w.limits = [five(40), week(20)]
  await start($)
  await turn($, w)
  await w.clock.advance(70 * MIN)
}

describe('the limit card', () => {
  test('"Keep working" raises the threshold of each window past it for this session, and says so', async ($, on) => {
    const w = english(on)
    await overLimit($, w, [null, KEEP_WORKING], [five(91), week(99)])
    expect(cards(w)).toContain(KEEP_WORKING)
    expect(JSON.parse(w.disk[SESSION_FILE] ?? '{}')).toMatchObject({ prog: 95, progTydzien: 99 })
    expect(toasts(w).at(-1)).toBe('Work continues. The next card comes above 5 h 95% · week 99%.')
    expect(w.sent).toEqual([])
    // The raised threshold holds at 95 % and asks again past it
    w.limits = [five(95)]
    await turn($, w)
    expect(limitCards(w)).toHaveLength(1)
    w.limits = [five(96)]
    await turn($, w)
    expect(limitCards(w)).toHaveLength(2)
  })

  test('"Save my work now" sends the whole request, and its marker brings the waiting row, then the resume', async ($, on) => {
    const w = english(on)
    await overLimit($, w, [null, SAVE_NOW])
    expect(cards(w)).toContain(SAVE_NOW)
    expect(w.sent).toEqual([SAVE_PROMPT])
    expect(await bar($)).toContain('saving your work')
    w.disk[RESUME_FILE] = '# Resume'
    await turn($, w, 'done\n\nZAPIS GOTOWY')
    expect(await bar($)).toContain('saved · resets ')
    await w.clock.advance(61 * MIN)
    expect(await bar($)).toContain('limit renewed · the work waits to be resumed')
  })

  test('"Don’t ask in this session" brings no further card, whatever is used up', async ($, on) => {
    const w = english(on)
    await overLimit($, w, [null, DO_NOT_ASK])
    expect(cards(w)).toContain(DO_NOT_ASK)
    w.disk[SESSION_FILE] = '{"prog":92}' // another threshold is a card's reason to ask again
    w.limits = [five(98)]
    await turn($, w)
    expect(limitCards(w)).toHaveLength(1)
    expect(w.sent).toEqual([])
  })

  test('a dismissed card, the control of the one above: another threshold asks again', async ($, on) => {
    const w = english(on)
    await overLimit($, w, [null, null])
    w.disk[SESSION_FILE] = '{"prog":92}'
    w.limits = [five(98)]
    await turn($, w)
    expect(limitCards(w)).toHaveLength(2)
  })
})

describe('the threshold cards', () => {
  const VALUES = [['limit-warn', 'Limit threshold', ['85%', '90%', '95%']], ['limit-warn-week', 'Weekly limit threshold', ['95%', '98%', '99%']]] as const
  for (const [key, row, choices] of VALUES) for (const choice of choices) test(`${key}: ${choice} for this project is written into SETTINGS.md`, async ($, on) => {
    const w = english(on)
    await start($)
    w.answers = [choice, 'This project']
    await run($, w, 'relai-cache-keeper', key)
    expect(cards(w).filter((c) => /^\d+%$/.test(c))).toEqual([...choices])
    expect(w.disk[PROJECT_FILE]).toContain(`| 2026-10-11 | ${row} | ${parseInt(choice, 10)} |`)
    expect(toasts(w).at(-1)).toBe(`Threshold for ${key === 'limit-warn' ? 'the 5-hour limit' : 'the weekly limit'}: ${choice} (this project).`)
  })

  test('a number typed by hand, kept for this session', async ($, on) => {
    const w = english(on)
    await start($)
    w.answers = ['88', 'This session']
    await run($, w, 'relai-cache-keeper', 'limit-warn')
    expect(JSON.parse(w.disk[SESSION_FILE] ?? '{}')).toMatchObject({ prog: 88 })
    expect(w.disk[PROJECT_FILE]).toBe(SETTINGS.en[PROJECT_FILE])
  })

  test('"All projects" writes the global SETTINGS.md with English headings', async ($, on) => {
    const w = english(on)
    await start($)
    w.answers = ['All projects']
    await run($, w, 'relai-cache-keeper', 'limit-warn 80')
    expect(Object.entries(w.disk).find(([path]) => path.endsWith(GLOBAL_FILE))?.[1]).toBe('# SETTINGS — global preferences\n\n| Date | Concerns | Decision |\n|---|---|---|\n| 2026-10-11 | Limit threshold | 80 |\n')
  })

  test('"Do not save" writes nothing', async ($, on) => {
    const w = english(on)
    await start($)
    const before = { ...w.disk }
    w.answers = ['Do not save']
    await run($, w, 'relai-cache-keeper', 'limit-warn 80')
    expect(cards(w)).toContain('Do not save')
    expect(w.disk).toEqual(before)
  })
})

describe('the saved work', () => {
  test('"Resume" sends the line programs read, in Polish letter by letter; "Not now" sends nothing', async ($, on) => {
    const w = english(on)
    await savedAndReset($, w)
    const before = w.sent.length
    w.answers = ['Not now']
    await press($, w, 'resume')
    expect(w.sent).toHaveLength(before)
    w.answers = ['Resume']
    await press($, w, 'resume')
    expect(w.sent.slice(before)).toEqual([RESUME_PROMPT])
    expect(await bar($)).toContain('resuming the work')
  })

  test('"Discard" asks only to delete the file and lets the row go; "Keep" changes nothing', async ($, on) => {
    const w = english(on)
    await savedAndReset($, w)
    const before = w.sent.length
    w.answers = ['Keep']
    await press($, w, 'discard')
    expect(w.sent).toHaveLength(before)
    expect(await bar($)).toContain('limit renewed')
    w.answers = ['Discard']
    await press($, w, 'discard')
    expect(w.sent.slice(before)).toEqual([
      `Delete the resume file ${REL} (relai-cache-keeper, the “Discard” card).\nDo not resume the work, do not read the file and change nothing else; confirm in one sentence.`,
    ])
    expect(await bar($)).not.toContain('limit renewed')
  })
})

describe('a message sent to a cold cache', () => {
  const FRESH = 'A fresh RelAI chat (/clear + “let\'s continue”)'
  const ANSWERS = [
    ['Send anyway', ['go on'], null],
    ['Compact first, then send', ['go on'], 'relai-cache-keeper: your message will be sent after compaction'],
    [FRESH, ["let's continue\n\nThen: go on"], 'relai-cache-keeper: a fresh RelAI chat instead of writing the cache again'],
    ['Cancel', [], 'relai-cache-keeper: canceled before writing a cold cache again'],
  ] as const
  for (const [answer, sent, drop] of ANSWERS) test(`"${answer}"`, async ($, on) => {
    const w = english(on)
    await cold($, w)
    w.answers = [answer]
    await send($, w, 'go on')
    expect(cards(w).slice(-4)).toEqual(ANSWERS.map(([a]) => a).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)))
    expect(w.sent).toEqual([...sent])
    expect(w.said.filter((s) => s.where === 'drop').map((s) => s.text)).toEqual(drop === null ? [] : [drop])
  })
  const ORDER: readonly string[] = ['Send anyway', 'Compact first, then send', FRESH, 'Cancel']
})

describe('the hand-off', () => {
  async function asked($: Engine, w: World) {
    w.limits = [five(40)]
    await start($)
    await turn($, w)
    await run($, w, 'relai-cache-keeper-handoff')
    expect(w.sent.at(-1)?.split('\n').at(-1)).toBe('At the end of your answer write on a line of its own exactly: HANDOFF READY')
  }

  test('the English marker alone ends it, and "Clear and continue" starts the fresh chat with the phrase', async ($, on) => {
    const w = english(on)
    await asked($, w)
    w.answers = ['Clear and continue']
    await turn($, w, 'Synced.\n\nHANDOFF READY')
    expect(w.sent.at(-1)).toBe("let's continue")
  })

  test('"Stay in this chat" sends nothing; the command\'s "continue" then does', async ($, on) => {
    const w = english(on)
    await asked($, w)
    w.answers = ['Stay in this chat']
    await turn($, w, 'Synced.\n\nHANDOFF READY')
    expect(w.sent).toHaveLength(1)
    expect(await bar($)).toContain('hand-off ready')
    await run($, w, 'relai-cache-keeper-handoff', 'continue')
    expect(w.sent.slice(1)).toEqual(["let's continue"])
  })
})

test('every setting the English /cache names is one the command takes, its values too', async ($, on) => {
  const w = english(on)
  w.limits = [five(40)]
  await start($)
  await turn($, w)
  await run($, w, 'relai-cache-keeper')
  const line = String(w.said.at(-1)?.text).split('\n').find((l) => l.startsWith('Settings: /relai-cache-keeper ')) ?? ''
  const named = line.replace('Settings: /relai-cache-keeper ', '').split(' · ').map((part) => part.split(' '))
  expect(named.map(([key]) => key)).toEqual(['ttl', 'straznik', 'prog', 'alerty', 'progi', 'godziny', 'limit', 'limit-warn', 'limit-warn-week', 'zwrot'])
  for (const [key, values = ''] of named) for (const value of values.split('|')) {
    await run($, w, 'relai-cache-keeper', `${key} ${value}`)
    const reply = w.said.filter((s) => s.where === `/relai-cache-keeper ${key} ${value}`).at(-1)?.text ?? ''
    expect([key, value, reply.split('\n')[0]?.replace(/^(relai-cache-keeper: context|Threshold for) .*/, '$1')]).toEqual([key, value, String(key).startsWith('limit-warn') ? 'Threshold for' : 'relai-cache-keeper: context'])
  }
})

test('the measures of the bar say what is used and what is left, and the day of a reset', async ($, on) => {
  const w = english(on)
  w.limits = [five(40), week(20, 24 * 60 * MIN)]
  await start($)
  await turn($, w)
  const words = await bar($)
  expect(words).toMatch(/40% used · 60% left · resets \d{2}:\d{2} · threshold 90%/)
  expect(words).toMatch(/20% used · 80% left · resets tomorrow \d{2}:\d{2} · threshold 98%/)
})
