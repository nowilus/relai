import { describe, expect, test } from 'claude-code/testing'
import { setLanguage } from './core/lang.mjs'
import { band, hintOf } from './band'
import { ENGLISH, ENGLISH_PLANLESS, POLISH_PLANLESS, englishWith, heardIn, polishOf } from './english-fixture'
import { ASKING, nextStep } from './next-step'
import type { NextInput, Ready } from './next-step'
import { commitLabel, commitPrompt, repoWords } from './repo-state'
import { CWD, endOf, isDrawingEngine, open, world } from './tabs-fixture'
import { ENGLISH_MAP, POLISH_MAP, CODEX, READY, PL_READY, openCrew, PAIRS } from './english-c-fixture'

// What part C says beside its screens; the screens themselves are in english-c-screens*.test.ts.

// The same state in Polish with its plan run in Codex, so the session's work is not chosen
const PL_ASKING = { ...PL_READY, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: PL_READY[`${CWD}/docs/plany/PANEL_X/STATUS.md`]!.replace('model wykonawczy: Opus, w Claude Code', 'model wykonawczy: gpt-6.1-sol, w Codeksie') }

describe('the English words of the map fit at 31 columns (NW1)', () => {
  // What is pressed first: the start on the card, else the heading of the first section under it
  for (const [state, english, polish, key] of [
    ['a stage that may start', englishWith(READY), PL_READY, 'map-start'],
    ['the work not chosen', englishWith(READY, CODEX), PL_ASKING, 'fold-map:active'],
    ['no plan', ENGLISH_PLANLESS, POLISH_PLANLESS, 'fold-map:open'],
  ] as const) test(state, async ($, on) => {
    const host = world(on, english)
    const ends: number[] = []
    for (const files of [english, polish]) {
      host.disk = { ...files }
      const ui = await open($, 31)
      await ui.press({ key: 'tab-map' })
      if (!(await isDrawingEngine($))) return
      ends.push(endOf(await ui.drawn(), key, 31 * 7.5) ?? Infinity)
      await ui.unmount()
    }
    // Where the Polish screen keeps it in sight the English one does too; else no lower than the Polish one
    expect(ends[0]).toBeLessThanOrEqual(Math.max(480, ends[1]!))
  })
})

describe('what part C says itself', () => {
  test('the guard of these screens sees a Polish word planted into one of them', async ($, on) => {
    const host = world(on)
    const planted = { name: 'planted', tab: 'bar' as const, english: { ...ENGLISH, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: ENGLISH[`${CWD}/docs/plany/PANEL_X/STATUS.md`]!.replace('Bridge probe', 'Próbny most') } }
    expect((await polishOf($, host, planted, 'desktop', PAIRS)).join('\n')).toContain('Próbny')
  })

  test('a row of the mods says the panel’s own words in English; the mods’ words are part A’s', async ($, on) => {
    world(on, { ...ENGLISH })
    const ui = await open($)
    await ui.press({ key: 'tab-help' })
    await ui.press({ key: 'fold-help:mods' })
    const said = heardIn(await ui.drawn()).map((h) => h.text)
    expect(said.some((t) => t.startsWith('What each mod is for'))).toBe(true) // 2.1.295 writes the count into the heading
    expect(said.some((t) => t.startsWith('When: '))).toBe(true)
    expect(said.some((t) => t.startsWith('Command'))).toBe(true)
  })

  test('the archive of an English project is on the map', async ($, on) => {
    world(on, ENGLISH_MAP)
    const ui = await open($)
    await ui.press({ key: 'tab-map' })
    await ui.press({ key: 'fold-map:archive' })
    expect(heardIn(await ui.drawn()).map((h) => h.text).join('\n')).toContain('OLD_PLAN')
  })

  test('a crew run in English means what it does in Polish: who waits for whom, what failed, what goes together', async ($, on) => {
    const host = world(on, ENGLISH_MAP)
    const said: Record<string, string> = {}
    for (const [lang, files] of [['en', ENGLISH_MAP], ['pl', POLISH_MAP]] as const) {
      host.disk = { ...files }
      const ui = await open($)
      await ui.press({ key: 'tab-map' })
      await openCrew(ui)
      said[lang] = heardIn(await ui.drawn()).map((h) => h.text).join('\n')
      await ui.unmount()
    }
    for (const [lang, words] of [
      ['pl', ['Wspólne pliki: t2 czeka na t1', 't1 · gotowe', 't2 · w toku · po: t1', 't3 · nieudane · po: t1', 'Fala 1 · pojedynczo', 'Fala 2 · równolegle']],
      ['en', ['Shared files: t2 waits for t1', 't1 · done', 't2 · in progress · after: t1', 't3 · failed · after: t1', 'Wave 1 · one at a time', 'Wave 2 · in parallel']],
    ] as const) for (const w of words) expect(said[lang]).toContain(w)
  })

  test('a card waiting on the bar is answered by "Yes" and "No" and said so', async () => {
    setLanguage('en')
    const card = { title: 'CARD', facts: [], state: 'first' } as never
    const table = { Box: (p: never) => p, Text: (p: never) => p, Button: (p: never) => p }
    const jsx = JSON.stringify(band(table as never, true, 100, { plan: { kind: 'none' }, mention: null } as never, () => undefined, { card, decide: () => undefined, see: () => undefined }))
    expect(jsx).toContain('A card is waiting: CARD')
    expect(jsx).toContain('"label":"Yes"')
    expect(jsx).toContain('"label":"No"')
    expect(hintOf(card)).toBe('nothing goes to the chat without “Yes”')
    setLanguage('pl')
  })

  const REPO = { files: 2, unsent: 1, hasRemote: true }
  const READY_STAGE: Ready = { topic: 'PANEL_X', stage: 'E3', name: 'Final coat', isOther: true, model: null, effort: null, warn: '', isBeside: true }
  const INPUT: NextInput = { isCard: false, isAsking: false, isWorking: false, said: null, consent: null, ready: null, opened: null, repo: null, waiting: null }
  const stepOf = (x: Partial<NextInput>) => nextStep({ ...INPUT, ...x })

  test('the next step and what goes to the chat are English in an English project', () => {
    setLanguage('en')
    expect(commitLabel(REPO)).toBe('Commit and push')
    expect(repoWords(REPO)).toBe('2 uncommitted files, 1 unpushed commit in the folder')
    expect(commitPrompt(REPO)).toContain('Commit and push. First check the scope: git status and git diff.')
    expect(commitPrompt({ ...REPO, hasRemote: false })).toContain('Make a commit. First check')
    expect(stepOf({ consent: { stage: 'E2' } })).toEqual({ kind: 'next', tone: 'info', words: 'E2 is waiting for your consent', actions: [{ key: 'start', label: 'Let’s start' }] })
    expect(stepOf({ ready: READY_STAGE })?.words).toBe('Next in PANEL_X: E3')
    expect(stepOf({ ready: READY_STAGE })?.actions.map((a) => a.label)).toEqual(['Open E3 beside'])
    expect(stepOf({ ready: { ...READY_STAGE, isBeside: false, isOther: false } })?.actions.map((a) => a.label)).toEqual(['Open E3 in a new session'])
    expect(stepOf({ opened: { stage: 'E3', session: 'x' } })?.words).toBe('E3 is already open')
    expect(stepOf({ waiting: { title: 'Bridge' } })?.words).toBe('Another session is waiting for you: “Bridge”')
    expect(stepOf({ isAsking: true })?.words).toBe('this session: no work chosen')
    expect(stepOf({ isAsking: true })?.actions.map((a) => a.label)).toEqual(['Choose work…'])
    setLanguage('pl')
    expect(commitLabel(REPO)).toBe('Commit i push')
    expect(stepOf({ isAsking: true })?.words).toBe(ASKING)
  })
})
