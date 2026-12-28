import { describe, expect, test } from 'claude-code/testing'
import { setLanguage } from './core/lang.mjs'
import { EN as BAR } from './core/words-bar.mjs'
import { EN as COMMAND_WORDS } from './core/words-commands.mjs'
import { EN as CRAFT } from './core/words-craft.mjs'
import { EN as FLOW_WORDS } from './core/words-flow.mjs'
import { EN as HELP } from './core/words-help.mjs'
import { EN as MAP } from './core/words-map.mjs'
import { EN as SCENE_MAP } from './core/words-scene-map.mjs'
import { EN as SIGNPOST } from './core/words-signpost.mjs'
import { EN as THEME_WORDS } from './core/words-theme.mjs'
import { band, hintOf } from './band'
import { ENGLISH, ENGLISH_PLANLESS, POLISH, POLISH_PLANLESS, englishWith, guard, heardIn, polishOf } from './english-fixture'
import type { Screen } from './english-fixture'
import { ASKING, nextStep } from './next-step'
import type { NextInput, Ready } from './next-step'
import { commitLabel, commitPrompt, repoWords } from './repo-state'
import { CWD, P, endOf, focusFile, isDrawingEngine, open, walk, world } from './tabs-fixture'
import type { Ui } from './tabs-fixture'

// Part C of step 2 (USPRAWNIENIA_PANELU E7): Map, Help and the plan bar above the prompt.
// A screen the panel gains here is added to SCREENS; one that speaks English leaves NOT_YET, which ends empty.
// The pairs of the part's own files go into PAIRS: the guard learns from their Polish sides what is a Polish word.

const RUN = '2026-12-20_120000'
const RUN_DIR = `${CWD}/.claude/relai/work/CREW/${RUN}`
const BROKEN = `${CWD}/.claude/relai/work/CREW/2026-12-21_120000`

const rec = (stage: string | null | undefined, at: number) => JSON.stringify({ v: 1, tool: 'claude-code', session: 'old', turn: `t${at}`, index: 0, agent: null, kind: 'step', model: 'claude-opus-5-6', at, input: 2, cacheRead: 100000, cacheWrite: 2000, output: 900, missing: null, ...(stage === undefined ? {} : { stage }) })
const SPEND = [rec(undefined, Date.UTC(2026, 11, 1)), rec(null, Date.UTC(2026, 11, 20)), rec('PANEL_X/E1', Date.UTC(2026, 11, 21)), rec('PANEL_X/E2', Date.UTC(2026, 11, 22))].join('\n') + '\n'

const tasks = (names: readonly string[]) => JSON.stringify([
  { id: 't1', title: names[0], files: ['a.js'], dependsOn: [] }, { id: 't2', title: names[1], files: ['a.js'] }, { id: 't3', title: names[2], files: ['b.js'], dependsOn: ['t1'] },
])
const manifest = JSON.stringify({ runId: RUN, tasks: [{ id: 't1', status: 'done' }, { id: 't2', status: 'running' }, { id: 't3', status: 'failed' }] })
// One plan closed long ago in the archive of each language, a branch on a stage and one on none of it
const archived = (title: string, status: string, stage: string) => `# STATUS — plan ${title}\n\nPlan: [PLAN.html](PLAN.html) · **${status} 2026-09-24**\n\n| ${stage} |\n`
const ENGLISH_MAP = {
  ...ENGLISH,
  [`${CWD}/docs/plany/SECOND_ROAD/STATUS.md`]: '# STATUS\n\nPlan: [PLAN.html](PLAN.html) · **ON HOLD 2026-12-10** · Execution model for stages: Opus, in Claude Code\n\n| Stage | Name | Status |\n|---|---|---|\n| E1 | Gravel | PENDING |\n\n## Branches\n\n| Branch | What it is about | Source stage | Status |\n|---|---|---|---|\n| LOOSE_END | A thread from nowhere | E9 | CLOSED 2026-12-02 |\n| OTHER_END | A thread the command wrote | E9 | **OTWARTA** |\n',
  [`${CWD}/docs/archive/plans/OLD_PLAN/STATUS.md`]: archived('OLD_PLAN', 'COMPLETED', 'Stage | Name | Status |\n|---|---|---|\n| E1 | Ancient stone | COMPLETED 2026-09-24'),
  [`${RUN_DIR}/zadania.json`]: tasks(['Core work', 'Core checks', 'Panel work']),
  [`${RUN_DIR}/manifest.json`]: manifest,
  [`${BROKEN}/zadania.json`]: 'not json',
  [`${CWD}/.claude/relai/panel/scalenia.json`]: 'not json either',
  [`${CWD}/.claude/relai/pomiary/2026-12-01-old.jsonl`]: SPEND,
}
const POLISH_MAP = {
  ...POLISH,
  [`${CWD}/docs/plany/DRUGA_DROGA/STATUS.md`]: '# STATUS\n\nPlan: [PLAN.html](PLAN.html) · **WSTRZYMANY 2026-12-10** · model wykonawczy: Opus, w Claude Code\n\n| Etap | Nazwa | Status |\n|---|---|---|\n| E1 | Szuter | OCZEKUJE |\n\n## Odnogi\n\n- **LUZNY_WATEK** — wątek znikąd · źródło: E9 · **ZAMKNIĘTA 2026-12-02**\n',
  [`${CWD}/docs/archiwum/plany/STARY_PLAN/STATUS.md`]: archived('STARY_PLAN', 'ZREALIZOWANY', 'Etap | Nazwa | Status |\n|---|---|---|\n| E1 | Stary kamień | ZREALIZOWANY 2026-09-24'),
  [`${RUN_DIR}/zadania.json`]: tasks(['Praca nad rdzeniem', 'Sprawdzenie rdzenia', 'Praca nad panelem']),
  [`${RUN_DIR}/manifest.json`]: manifest,
}
// The price list's source is pricing.mjs's sentence (part B). A list of the project's own, newer than the built-in ones,
// takes its place in the foot of the map, so the map can be held to English without that word
const PRICES = { [`${CWD}/.claude/relai/panel/cennik.json`]: JSON.stringify({ v: 1, versions: [{ date: '2026-12-23', source: 'API price list', from: Date.UTC(2026, 11, 23), models: { 'claude-opus-5-6': { input: 5, output: 25 } } }] }) }
const priced = (screens: Screen[]): Screen[] => screens.map((s) => (s.tab === 'map' ? { ...s, english: { ...(s.english ?? ENGLISH), ...PRICES }, polish: { ...(s.polish ?? POLISH), ...PRICES } } : s))

// A sheet of the project's own commands: theme.mjs names the art of RelAI's commands in Polish (part A)
const sheetOf = <T extends Record<string, string>>(files: T, path: string, head: readonly string[], rows: readonly string[]) => ({ ...files, [`${CWD}/${path}`]: [...head, ...rows].join('\n') })
const OWN_EN = sheetOf(ENGLISH, 'docs/COMMANDS.md', ['# COMMANDS', '', '## Commands', '', '| Command | What it does | When |', '|---|---|---|'], ['| `/relai-release` | checks whether a release may go out | before a release |', '', '## Phrases that work', '', '| You say | What happens |', '|---|---|', '| “status check” | a short report |', '| “make a plan for …” | a plan appears in docs/plany |'])
const OWN_PL = sheetOf(POLISH, 'docs/KOMENDY.md', ['# KOMENDY', '', '## Komendy', '', '| Komenda | Co robi | Kiedy |', '|---|---|---|'], ['| `/relai-release` | sprawdza, czy można wydać | przed wydaniem |', '', '## Frazy, które działają', '', '| Powiesz | Co się stanie |', '|---|---|', '| „sprawdź status” | krótki raport |', '| „przygotuj plan …” | plan w docs/plany |'])

// The session works on a branch whose card carries a Polish status, with packets and without
const carded = (packets: string) => ({ ...ENGLISH, ...focusFile({ kind: 'branch', card: 'SIDE_ROAD' }), [`${CWD}/docs/fixy/SIDE_ROAD/ODNOGA.md`]: `# BRANCH SIDE_ROAD\n\nStatus: **OTWARTA**\n\n${packets}` })

// A run not yet started: its crew can be edited
const unstarted = <T extends Record<string, string>>(files: T) => Object.fromEntries(Object.entries(files).filter(([k]) => !k.endsWith('manifest.json'))) as T

const CODEX = 'Execution model for stages: gpt-6.1-sol, in Codex'
const DONE = ['COMPLETED 2026-12-20', 'COMPLETED 2026-12-21', 'COMPLETED 2026-12-22']
const READY = ['COMPLETED 2026-12-20', 'READY TO START', 'PENDING']
const PL_READY = { ...POLISH, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: POLISH[`${CWD}/docs/plany/PANEL_X/STATUS.md`]!.replace('**W TOKU**', 'GOTOWY DO STARTU').replace('W TOKU', 'GOTOWY DO STARTU') }
const PL_DONE = { ...POLISH, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: POLISH[`${CWD}/docs/plany/PANEL_X/STATUS.md`]!.replace(/W TOKU|OCZEKUJE|GOTOWY DO STARTU/g, 'ZREALIZOWANY 2026-12-22') }
const unread = <T extends Record<string, string>>(files: T) => ({ ...files, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: '# STATUS\n\nnothing to read\n' })

const press = (...keys: string[]) => async (ui: Ui) => { for (const key of keys) await ui.press({ key }) }
/** Opens every fold, one after another, the rows inside them too; `but` stays closed. */
const unfoldAll = (but: readonly string[] = []) => async (ui: Ui) => {
  const pressed = new Set<string>(but)
  for (let i = 0; i < 60; i++) {
    const next = [...walk(await ui.drawn())].filter((n) => n.type === 'Button')
      .map((n) => String(P(n).key ?? (n as { key?: string }).key ?? '')).find((k) => k.startsWith('fold-') && !pressed.has(k))
    if (next === undefined) return
    pressed.add(next)
    await ui.press({ key: next })
  }
}
// A fold stays as it was left, and the Polish read follows the English one in the same session: opened only when closed
const openCrew = async (ui: Ui) => { if (!(await ui.find({ key: `pick-${RUN}/t1` }))) await ui.press({ key: 'fold-map:crew' }) }
const pickTasks = async (ui: Ui) => {
  await openCrew(ui)
  for (const id of ['t1', 't2']) await ui.press({ key: `pick-${RUN}/${id}` })
}
const editCrew = async (ui: Ui) => {
  await openCrew(ui)
  if (await ui.find({ key: `crew-open-${RUN}` })) await ui.press({ key: `crew-open-${RUN}` })
  if (!(await ui.find({ key: `crew-ok-${RUN}` }))) throw new Error('the crew is not being edited')
}
const fillPhrase = async (ui: Ui) => {
  const input = [...walk(await ui.drawn())].find((n) => n.type === 'Input' && String(P(n).key ?? (n as { key?: string }).key ?? '').startsWith('fill-'))
  if (!input) throw new Error('no phrase to fill in')
  await ui.input({ key: String(P(input).key ?? (input as { key?: string }).key), text: '42' })
}
const search = (text: string) => async (ui: Ui) => { await ui.input({ key: 'search', text }) }

const SCREENS: Screen[] = priced([
  { name: 'Map', tab: 'map' },
  { name: 'Map: everything open', tab: 'map', english: ENGLISH_MAP, polish: POLISH_MAP, reach: unfoldAll() },
  { name: 'Map: tasks picked', tab: 'map', english: ENGLISH_MAP, polish: POLISH_MAP, reach: pickTasks },
  { name: 'Map: the crew before its start', tab: 'map', english: unstarted(ENGLISH_MAP), polish: unstarted(POLISH_MAP), reach: editCrew },
  { name: 'Map: a stage that may start', tab: 'map', english: englishWith(READY), polish: PL_READY, reach: unfoldAll() },
  { name: 'Map: work outside the plan', tab: 'map', english: { ...ENGLISH_MAP, ...focusFile({ kind: 'outside' }) }, polish: { ...POLISH_MAP, ...focusFile({ kind: 'outside' }) } },
  { name: 'Map: the work not chosen', tab: 'map', english: englishWith(READY, CODEX), polish: PL_READY },
  { name: 'Map: every stage closed', tab: 'map', english: englishWith(DONE, '**COMPLETED 2026-12-22**'), polish: PL_DONE, reach: unfoldAll() },
  { name: 'Map: a plan that cannot be read', tab: 'map', english: unread(ENGLISH), polish: unread(POLISH) },
  { name: 'Map: no plan', tab: 'map', english: ENGLISH_PLANLESS, polish: POLISH_PLANLESS, reach: unfoldAll() },
  { name: 'Map: the narrowest pane', tab: 'map', columns: 31, english: ENGLISH_MAP, polish: POLISH_MAP, reach: unfoldAll() },
  { name: 'Map: the work on a branch', tab: 'map', english: carded('## Verification\n\n- [ ] P1 first\n') },
  { name: 'Map: the work on a branch without packets', tab: 'map', english: carded('') },
  { name: 'Plan bar: a branch', tab: 'bar', english: carded('## Verification\n\n- [ ] P1 first\n') },
  { name: 'Plan bar: a branch without packets', tab: 'bar', english: carded('') },
  { name: 'Help', tab: 'help' },
  { name: 'Help: every phrase in full', tab: 'help', reach: unfoldAll(['fold-help:mods', 'fold-help:sheet']) },
  { name: 'Help: the cheat sheet', tab: 'help', english: OWN_EN, polish: OWN_PL, reach: unfoldAll(['fold-help:mods']) },
  { name: 'Help: the cheat sheet of RelAI', tab: 'help', reach: press('fold-help:sheet') },
  { name: 'Help: a phrase filled in', tab: 'help', reach: fillPhrase },
  { name: 'Help: a search that finds nothing', tab: 'help', reach: search('zzzz') },
  { name: 'Help: no cheat sheet', tab: 'help', english: Object.fromEntries(Object.entries(ENGLISH).filter(([k]) => !k.endsWith('COMMANDS.md'))), polish: Object.fromEntries(Object.entries(POLISH).filter(([k]) => !k.endsWith('KOMENDY.md'))), reach: unfoldAll(['fold-help:mods']) },
  { name: 'Help: the narrowest pane', tab: 'help', columns: 31, english: OWN_EN, polish: OWN_PL, reach: unfoldAll(['fold-help:mods']) },
  { name: 'Help: the mods', tab: 'help', reach: press('fold-help:mods') },
  { name: 'Plan bar: a stage in progress', tab: 'bar' },
  { name: 'Plan bar: a stage that may start', tab: 'bar', english: englishWith(READY), polish: PL_READY },
  { name: 'Plan bar: the work not chosen', tab: 'bar', english: englishWith(READY, CODEX), polish: PL_READY },
  { name: 'Plan bar: every stage closed', tab: 'bar', english: englishWith(DONE, '**COMPLETED 2026-12-22**'), polish: PL_DONE },
  { name: 'Plan bar: a plan that cannot be read', tab: 'bar', english: unread(ENGLISH), polish: unread(POLISH) },
  { name: 'Plan bar: no plan', tab: 'bar', english: ENGLISH_PLANLESS, polish: POLISH_PLANLESS },
  { name: 'Plan bar: narrow', tab: 'bar', columns: 31 },
  { name: 'Plan bar: narrow, a stage that may start', tab: 'bar', columns: 31, english: englishWith(READY), polish: PL_READY },
])

const NOT_YET: string[] = []
// The roles of a crew are the values /relai-crew takes: the same in both languages
const VALUES = { 'coder tester reviewer': 'coder tester reviewer' }
const PAIRS: Readonly<Record<string, string>>[] = [BAR, CRAFT, COMMAND_WORDS, FLOW_WORDS, HELP, MAP, SCENE_MAP, SIGNPOST, THEME_WORDS, VALUES]

describe('Map, Help and the plan bar', () => guard(SCREENS, NOT_YET, PAIRS))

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
