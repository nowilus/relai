import { EN as BAR } from './core/words-bar.mjs'
import { EN as COMMAND_WORDS } from './core/words-commands.mjs'
import { EN as CRAFT } from './core/words-craft.mjs'
import { EN as FLOW_WORDS } from './core/words-flow.mjs'
import { EN as HELP } from './core/words-help.mjs'
import { EN as MAP } from './core/words-map.mjs'
import { EN as SCENE_MAP } from './core/words-scene-map.mjs'
import { EN as SIGNPOST } from './core/words-signpost.mjs'
import { EN as THEME_WORDS } from './core/words-theme.mjs'
import { ENGLISH, ENGLISH_PLANLESS, POLISH, POLISH_PLANLESS, englishWith } from './english-fixture'
import type { Screen } from './english-fixture'
import { CWD, P, focusFile, open, walk } from './tabs-fixture'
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
export const ENGLISH_MAP = {
  ...ENGLISH,
  [`${CWD}/docs/plany/SECOND_ROAD/STATUS.md`]: '# STATUS\n\nPlan: [PLAN.html](PLAN.html) · **ON HOLD 2026-12-10** · Execution model for stages: Opus, in Claude Code\n\n| Stage | Name | Status |\n|---|---|---|\n| E1 | Gravel | PENDING |\n\n## Branches\n\n| Branch | What it is about | Source stage | Status |\n|---|---|---|---|\n| LOOSE_END | A thread from nowhere | E9 | CLOSED 2026-12-02 |\n| OTHER_END | A thread the command wrote | E9 | **OTWARTA** |\n',
  [`${CWD}/docs/archive/plans/OLD_PLAN/STATUS.md`]: archived('OLD_PLAN', 'COMPLETED', 'Stage | Name | Status |\n|---|---|---|\n| E1 | Ancient stone | COMPLETED 2026-09-24'),
  [`${RUN_DIR}/zadania.json`]: tasks(['Core work', 'Core checks', 'Panel work']),
  [`${RUN_DIR}/manifest.json`]: manifest,
  [`${BROKEN}/zadania.json`]: 'not json',
  [`${CWD}/.claude/relai/panel/scalenia.json`]: 'not json either',
  [`${CWD}/.claude/relai/pomiary/2026-12-01-old.jsonl`]: SPEND,
}
export const POLISH_MAP = {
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

export const CODEX = 'Execution model for stages: gpt-6.1-sol, in Codex'
const DONE = ['COMPLETED 2026-12-20', 'COMPLETED 2026-12-21', 'COMPLETED 2026-12-22']
export const READY = ['COMPLETED 2026-12-20', 'READY TO START', 'PENDING']
export const PL_READY = { ...POLISH, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: POLISH[`${CWD}/docs/plany/PANEL_X/STATUS.md`]!.replace('**W TOKU**', 'GOTOWY DO STARTU').replace('W TOKU', 'GOTOWY DO STARTU') }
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
export const openCrew = async (ui: Ui) => { if (!(await ui.find({ key: `pick-${RUN}/t1` }))) await ui.press({ key: 'fold-map:crew' }) }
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

export const SCREENS: Screen[] = priced([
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

export const NOT_YET: string[] = []
// The roles of a crew are the values /relai-crew takes: the same in both languages
const VALUES = { 'coder tester reviewer': 'coder tester reviewer' }
export const PAIRS: Readonly<Record<string, string>>[] = [BAR, CRAFT, COMMAND_WORDS, FLOW_WORDS, HELP, MAP, SCENE_MAP, SIGNPOST, THEME_WORDS, VALUES]
