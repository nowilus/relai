import { expect, test } from 'claude-code/testing'
import type { RenderNode } from 'claude-code'
import type { PanelView } from '../types'
import { lexicon, polishIn } from './core/polish.mjs'
import { EN as DATA } from './core/words-data.mjs'
import { EN as DRAW } from './core/words-draw.mjs'
import { EN as FOCUS } from './core/words-focus.mjs'
import { EN as FRAME } from './core/words-frame.mjs'
import { EN as HEADINGS } from './core/words-headings.mjs'
import { EN as NOW_WORDS } from './core/words-now.mjs'
import { EN as PHRASES } from './core/words-phrases.mjs'
import { EN as PLAN_WORDS } from './core/words-plan.mjs'
import { EN as PROGRESS } from './core/words-progress.mjs'
import { drawnWords, trailWords } from './drawn-fixture'
import { CWD, P, PLAN, kids, open, statusOf, walk, world } from './tabs-fixture'
import type { Any, Engine, Host, Ui } from './tabs-fixture'

// Test-only: the project of tabs-fixture.ts run in English, and the guard of its panel (USPRAWNIENIA_PANELU E7). The guard
// opens a screen in the English project, then the very same screen in the Polish one for the words only Polish says, and
// lists every Polish word of the first: in a text, on a button, in a field, in the letters of a drawing, in its alt and
// its tooltips. A part of step 2 calls guard() from a test file of its own, with its screens, pairs and what waits still.

const statusEn = (plan: string, stages: string[], metric = '**ACCEPTED 2026-12-20** · Execution model for stages: Opus, in Claude Code') => [
  `# STATUS — plan ${plan}`, '', `Plan: [PLAN.html](PLAN.html) · Created: 2026-12-19 · Plan status: ${metric}`, '',
  '## Stage table', '', '| Stage | Name | Status | Prompt | Notes |', '|---|---|---|---|---|', ...stages, '',
  '## Branches', '', '| Branch | What it is about | Source stage | Status |', '|---|---|---|---|', '| SIDE_ROAD | A slower way to the bridge | E1 | OPEN |',
].join('\n')
const STAGES_EN = [
  '| E1 | Foundations | COMPLETED 2026-12-20 | [PROMPT_ETAP_1.md](PROMPT_ETAP_1.md) | |', '| E2 | Bridge probe | **IN PROGRESS** | [PROMPT_ETAP_2.md](PROMPT_ETAP_2.md) | |',
  '| E3 | Final coat | PENDING | — | |',
]
const PROMPT_EN = ['# PROMPT_ETAP_2 — bridge probe', '', 'Plan: PANEL_X • Stage: **E2 of E3** • Executor: **Opus 5.6 in Claude Code**', '',
  '> **Working folder of this stage: `.claude/relai/work/PANEL_X/E2/`.**', '', '## Verification (every point has to pass)', '', '- [x] Core of the plan', '- [ ] Probe of the bridge', '- [ ] Unit checks'].join('\n')
export const SHEET_EN = ['# COMMANDS', '', '## Commands', '', '| Command | What it does | When |', '|---|---|---|',
  '| `/relai-stage` | runs the next stage of the active plan | when a stage is ready |', '| `/relai-backup` | packs the project into an archive | before a big change |', '',
  '## Phrases that work', '', '| You say | What happens |', '|---|---|', '| “let\'s continue” | RelAI reads the documents and says where we are |', '| “status check” | a short report |',
  '| “wrapping up” | the documents are closed and the journal gets its entry |', '| “make a plan for …” | a plan appears in docs/plany |'].join('\n')
export const SETTINGS_EN = ['# SETTINGS', '', '**RelAI version:** 4.0.0 · started: 2026-12-19', '', '| Date | Concerns | Decision |', '|---|---|---|', '| 2026-12-19 | Project language | English |',
  '| 2026-12-19 | Limit threshold | 85 |', ''].join('\n')

export const STATUS_EN = `${CWD}/docs/plany/PANEL_X/STATUS.md`
/** The English project: another plan than its documents in Polish would be, so no word of one is a word of the other. */
export const ENGLISH: Record<string, string> = {
  [`${CWD}/docs/SETTINGS.md`]: SETTINGS_EN,
  [`${CWD}/docs/COMMANDS.md`]: SHEET_EN,
  [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAt the start read the active plan and its status.\n\n**Active plan:** [PANEL_X](docs/plany/PANEL_X/STATUS.md) — under way.\n',
  [STATUS_EN]: statusEn('PANEL_X', STAGES_EN),
  [`${CWD}/docs/plany/PANEL_X/PROMPT_ETAP_2.md`]: PROMPT_EN,
}
export const ENGLISH_PLANLESS = { ...ENGLISH, [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\n**Active plan:** none\n' }
/** Its stages with other statuses: [E1, E2, E3] as the table says them. */
export const englishWith = (statuses: readonly string[], metric?: string) => ({ ...ENGLISH, [STATUS_EN]: statusEn('PANEL_X', STAGES_EN.map((row, i) => row.split('|').map((c, k) => (k === 3 ? ` ${statuses[i]} ` : c)).join('|')), metric) })

/** The same project in Polish, with the cheat sheet the tabs fixture leaves out. */
export const POLISH: Record<string, string> = {
  ...PLAN,
  [`${CWD}/docs/KOMENDY.md`]: ['# KOMENDY', '', '## Komendy', '', '| Komenda | Co robi | Kiedy |', '|---|---|---|', '| `/relai-stage` | uruchamia etap planu | gdy etap czeka |', '',
    '## Frazy, które działają', '', '| Powiesz | Co się stanie |', '|---|---|', '| „kontynuujemy pracę” | odtworzenie kontekstu |', '| „kończymy na dziś” | domyka dokumenty |', '| „przygotuj plan …” | powstaje plan |'].join('\n'),
}
export const POLISH_PLANLESS = { ...POLISH, [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: brak\n' }
export { statusOf }

// ---------- what a screen says ----------
export type Heard = { where: string, text: string }

const tooltips = (svg: string) => [...svg.matchAll(/<title>([^<]*)<\/title>/g)].map((m) => m[1] ?? '')
/** Every word the person can meet in a tree: read, heard from a reader of the screen, or shown under the pointer. */
export function heardIn(tree: Any): Heard[] {
  const out: Heard[] = []
  const add = (where: string, ...texts: unknown[]) => { for (const t of texts) if (typeof t === 'string' && t.trim()) out.push({ where, text: t }) }
  if (typeof tree === 'string') add('text', tree)
  for (const n of walk(tree)) {
    const p = P(n)
    const at = `${n.type} ${String((n as { key?: string }).key ?? '')}`.trim()
    add(at, p.label, p.placeholder, p.alt, p.title, p.description)
    for (const option of (Array.isArray(p.options) ? p.options : []) as unknown[]) add(at, typeof option === 'string' ? option : (option as { label?: unknown }).label)
    if (n.type === 'Svg') {
      const svg = String(p.source ?? '')
      add(`${at} (letters)`, ...drawnWords(svg).map((d) => d.words), ...trailWords(svg))
      add(`${at} (tooltip)`, ...tooltips(svg))
    }
    add(at, ...kids(n).filter((k): k is string & RenderNode => typeof k === 'string'))
  }
  return out
}

// ---------- the guard ----------
export type Surface = 'desktop' | 'terminal' | 'vscode'
export const SURFACES: readonly Surface[] = ['desktop', 'terminal', 'vscode']
type Files = Record<string, string>
/** One state of the panel to listen to. `reach` presses the way to it from the opened tab, the same in both languages. */
export type Screen = {
  name: string, tab: PanelView | 'bar', reach?: (ui: Ui, host: Host, $: Engine) => Promise<unknown>
  english?: Files, polish?: Files // the projects of this state, when not the usual two
  commands?: string[] // the commands of the session; as a rule every one of RelAI and its mods
  columns?: number, surfaces?: readonly Surface[]
}
type Pairs = Readonly<Record<string, string>>

const OWN: readonly Pairs[] = [DATA, DRAW, FOCUS, FRAME, HEADINGS, NOW_WORDS, PHRASES, PLAN_WORDS, PROGRESS]
/** Words both languages write the same way, and names: add to it only what is really the same. */
const SAME = ['claude', 'code', 'opus', 'sonnet', 'haiku', 'fable', 'cursor', 'codex', 'git', 'cache', 'html', 'json', 'pdf', 'zip', 'md', 'api', 'usd', 'proj', 'status', 'relai', 'min', 'h']

/** What the panel keeps between two openings and would say again: a card waiting, the line about what was sent. */
const LEAVE = ['confirm-no', 'strip-hide']

async function reached($: Engine, host: Host, s: Screen, surface: Surface): Promise<Heard[]> {
  const ui = await open($, s.columns ?? 100, surface)
  if (s.tab === 'bar') {
    const bar = await $.ui.mount({ plugin: 'relai-panel', surface, component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: s.columns ?? 160, scroll: { offset: 0, bodyRows: 9 }, view: {} } } as never)
    await s.reach?.(ui, host, $)
    const said = heardIn(await bar.drawn())
    await Promise.all([bar.unmount(), ui.unmount()])
    return said
  }
  await ui.press({ key: `tab-${s.tab}` })
  await s.reach?.(ui, host, $)
  const said = heardIn(await ui.drawn())
  for (const key of LEAVE) if (await ui.find({ key })) await ui.press({ key })
  await ui.unmount()
  return said
}

/** The Polish words one screen of the English project says; `known` is what the Polish project taught. */
export async function polishOf($: Engine, host: Host, s: Screen, surface: Surface, pairs: readonly Pairs[] = []): Promise<string[]> {
  host.commands = s.commands ?? host.commands
  const files = s.english ?? ENGLISH
  // English first: the panel then holds nothing the Polish project said
  host.disk = { ...files }
  host.describe = (name) => `about ${name}`
  const english = await reached($, host, s, surface)
  host.disk = { ...(s.polish ?? POLISH) }
  host.describe = (name) => `opis ${name}`
  const polish = await reached($, host, s, surface)
  expect(english.length).toBeGreaterThan(0) // an empty screen says no Polish word either
  const sets = [...OWN, ...pairs]
  const known = lexicon([...sets.flatMap((x) => Object.keys(x)), ...polish.map((h) => h.text)], [...sets.flatMap((x) => Object.values(x)), ...Object.values(files), ...SAME])
  return english.flatMap((h) => polishIn(h.text, known).map((word) => `${word} ← ${h.where}: ${h.text.slice(0, 120)}`))
}

/**
 * The tests of a part's screens on every surface. A screen on `notYet` still speaks Polish somewhere, and the test holds
 * it to that: once it does not, the test fails until its name leaves the list, so the list can only shrink.
 */
export function guard(screens: readonly Screen[], notYet: readonly string[], pairs: readonly Pairs[] = []): void {
  for (const name of notYet) if (!screens.some((s) => s.name === name)) throw new Error(`no screen is called ${name}`)
  for (const s of screens) {
    const surfaces = s.surfaces ?? SURFACES
    if (notYet.includes(s.name)) {
      test(`${s.name}: waits for its English words`, async ($, on) => {
        const host = world(on)
        let found = 0
        for (const surface of surfaces) found += (await polishOf($, host, s, surface, pairs)).length
        if (!found) throw new Error(`"${s.name}" speaks English now: take it off the list`)
      })
      continue
    }
    for (const surface of surfaces) test(`${s.name} (${surface}): no Polish word in an English project`, async ($, on) => {
      expect(await polishOf($, world(on), s, surface, pairs)).toEqual([])
    })
  }
}

/**
 * Every `of`-th screen from `nth` (0-based). Each test file has a process of its own, and the screens of one part in one
 * file took as long as the whole suite, so they stand in a few files; a new screen needs no choice of a file.
 */
export const share = <T,>(screens: readonly T[], nth: number, of: number): T[] => screens.filter((_, i) => i % of === nth)

/** guard() over a share of the screens; a wrong name on `notYet` still fails in every file. */
export function guardShare(screens: readonly Screen[], notYet: readonly string[], pairs: readonly Pairs[], nth: number, of: number): void {
  for (const name of notYet) if (!screens.some((s) => s.name === name)) throw new Error(`no screen is called ${name}`)
  const mine = share(screens, nth, of)
  guard(mine, notYet.filter((name) => mine.some((s) => s.name === name)), pairs)
}
