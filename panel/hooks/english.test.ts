import { describe, expect, test } from 'claude-code/testing'
import { lexicon, polishIn } from './core/polish.mjs'
import { wordsOf } from './drawn-fixture'
import { ENGLISH, ENGLISH_PLANLESS, POLISH, POLISH_PLANLESS, STATUS_EN, englishWith, guard, polishOf } from './english-fixture'
import type { Screen } from './english-fixture'
import { DRAW_CHARS, DRAW_LIMIT, treeWeight } from './pane-parts'
import { CWD, P, STATUS_X, endOf, focusFile, has, isDrawingEngine, open, statusOf, walk, world } from './tabs-fixture'
import type { Any, Ui } from './tabs-fixture'

// The panel in an English project (USPRAWNIENIA_PANELU E7, step 1): the frame, and "Now". The other tabs and the cards have guards of their own, one file for each part of step 2: english-a, english-b, english-c.

const stagesPl = (...statuses: string[]) => statuses.map((status, i) => `| E${i + 1} | Etap numer ${i + 1} | ${status} | ${i === 1 ? '[PROMPT_ETAP_2.md](PROMPT_ETAP_2.md)' : '—'} | |`)
const polishWith = (statuses: string[], metric?: string) => ({ ...POLISH, [STATUS_X]: statusOf('PANEL_X', stagesPl(...statuses), metric) })
const press = (...keys: string[]) => async (ui: Ui) => { for (const key of keys) await ui.press({ key }) }
const own = (key: string) => (key.startsWith('focus-') && key !== 'focus-outside')
/** Opens the list of works and picks one: "outside", or the first stage or branch it offers. */
const pickWork = (isOutside: boolean) => async (ui: Ui) => {
  await ui.press({ key: 'now-focus-change' })
  if (isOutside) return ui.press({ key: 'focus-outside' })
  const keys = [...walk(await ui.find({ key: 'now-focus-list' }))].filter((n) => n.type === 'Button').map((n) => String((n as { key?: string }).key))
  return ui.press({ key: keys.find(own) ?? 'focus-outside' })
}

const SCREENS: Screen[] = [
  { name: 'Now: a stage under way', tab: 'now' },
  { name: 'Now: the narrowest pane', tab: 'now', columns: 31 },
  { name: 'Now: the works to choose from', tab: 'now', reach: press('now-focus-change') },
  { name: 'Now: a session outside the plan', tab: 'now', reach: pickWork(true) },
  { name: 'Now: another work chosen', tab: 'now', reach: pickWork(false) },
  { name: 'Now: a stage ready to start', tab: 'now', english: englishWith(['COMPLETED 2026-12-20', 'READY TO START', 'PENDING']), polish: polishWith(['ZREALIZOWANY 2026-12-20', 'GOTOWY DO STARTU', 'OCZEKUJE']) },
  { name: 'Now: every stage done', tab: 'now', english: englishWith(['COMPLETED 2026-12-20', 'DONE 2026-12-21', 'SKIPPED']), polish: polishWith(['ZREALIZOWANY 2026-12-20', 'ZREALIZOWANY 2026-12-21', 'POMINIĘTY']) },
  { name: 'Now: no stage can start', tab: 'now', english: englishWith(['PENDING', 'PENDING', 'PENDING'], '**ON HOLD 2026-12-20**'), polish: polishWith(['OCZEKUJE', 'OCZEKUJE', 'OCZEKUJE'], '**WSTRZYMANY 2026-12-20**') },
  { name: 'Now: a plan not accepted yet', tab: 'now', english: englishWith(['READY TO START', 'PENDING', 'PENDING'], '**AWAITING APPROVAL**'), polish: polishWith(['GOTOWY DO STARTU', 'OCZEKUJE', 'OCZEKUJE'], '**DO AKCEPTACJI**') },
  { name: 'Now: no plan', tab: 'now', english: ENGLISH_PLANLESS, polish: POLISH_PLANLESS },
  { name: 'Now: statuses nobody knows', tab: 'now', english: englishWith(['blorp', 'zorg', 'quux']), polish: polishWith(['blorp', 'zorg', 'quux']) },
  { name: 'Now: a table without the columns', tab: 'now', english: { ...ENGLISH, [STATUS_EN]: '# STATUS\n\n| Key | Value |\n|---|---|\n| x | y |\n' }, polish: { ...POLISH, [STATUS_X]: '# STATUS\n\n| Klucz | Dane |\n|---|---|\n| x | y |\n' } },
  { name: 'Now: a plan file that is gone', tab: 'now', english: Object.fromEntries(Object.entries(ENGLISH).filter(([p]) => p !== STATUS_EN)), polish: Object.fromEntries(Object.entries(POLISH).filter(([p]) => p !== STATUS_X)) },
  { name: 'Now: without the RelAI plugin', tab: 'now', commands: [] },
  { name: 'Now: a helper at work', tab: 'now', reach: async (_ui, _host, $) => { await $.agent.spawn({ prompt: 'x', subagentType: 'general-purpose', description: 'reads files' } as never) } },
]

describe('frame and Now', () => guard(SCREENS, []))

describe('the guard itself', () => {
  test('a planted Polish word is caught, in a text, on a button and in a drawing', async ($, on) => {
    const known = lexicon(['Uruchom etap', 'Koszty'], ['Run the stage', 'Costs'])
    world(on, { ...ENGLISH, [STATUS_EN]: ENGLISH[STATUS_EN]!.replace('Bridge probe', 'Uruchom koszty') })
    const ui = await open($, 100, 'desktop')
    const said = wordsOf(await ui.drawn())
    expect(polishIn(said, known).sort()).toEqual(['koszty', 'uruchom'])
    expect(polishIn('Zażółć the plan', known)).toEqual(['Zażółć'])
    expect(polishIn('docs/plany/USTAWIENIA.md PROMPT_ETAP_2', known)).toEqual([])
  })

  test('a pair taken away is caught: the panel of a Polish project fails the guard of an English one', async ($, on) => {
    const found = await polishOf($, world(on), { name: 'x', tab: 'now', english: { ...POLISH, note: 'x' } }, 'terminal')
    expect(found.length).toBeGreaterThan(0)
  })
})

describe('an English project is read as a Polish one is', () => {
  test('plan, stage, checks and statuses are on the first tab', async ($, on) => {
    world(on, ENGLISH)
    const said = wordsOf(await (await open($, 100, 'terminal')).drawn())
    for (const words of ['PANEL_X · E2 of 3', 'Bridge probe', 'in progress', 'next: Probe of the bridge', 'Back to stage E2']) expect(said).toContain(words)
  })

  test('the button of the stage sends the command with the plan and the stage', async ($, on) => {
    const host = world(on, ENGLISH)
    const ui = await open($, 100, 'terminal') // the desktop opens a session beside this one instead
    await ui.press({ key: 'now-start' })
    expect(host.prompts.concat(host.ran.filter((r) => r.includes('stage')))).toEqual([])
    await ui.press({ key: 'confirm-yes' })
    expect([...host.prompts, ...host.ran].filter((r) => r.includes('relai-stage'))).toEqual([expect.stringMatching(/relai:relai-stage PANEL_X E2 --zgoda-panelu /)])
  })

  test('the phrases and the commands of its cheat sheet are on Help', async ($, on) => {
    world(on, ENGLISH)
    const ui = await open($, 100, 'terminal')
    await ui.press({ key: 'tab-help' })
    const said = wordsOf(await ui.drawn())
    for (const phrase of ["let's continue", 'status check', 'wrapping up']) expect(said).toContain(phrase)
    await ui.press({ key: 'fold-help:sheet' })
    expect(wordsOf(await ui.drawn())).toContain('packs the project into an archive')
  })

  test('the language follows the project when another one opens, both ways', async ($, on) => {
    const host = world(on, ENGLISH)
    const first = await open($, 100, 'terminal')
    expect(wordsOf(await first.drawn())).toContain('Now')
    await first.unmount()
    host.disk = { ...POLISH }
    const second = await open($, 100, 'terminal')
    expect(wordsOf(await second.drawn())).toContain('Teraz')
    await second.unmount()
    host.disk = { ...ENGLISH }
    expect(wordsOf(await (await open($, 100, 'terminal')).drawn())).toContain('Commands')
  })

  test('outside RelAI the pane says so in both languages', async ($, on) => {
    world(on, { [`${CWD}/README.md`]: '# x' })
    const said = wordsOf(await (await open($, 100, 'terminal')).drawn())
    expect(said).toMatch(/RelAI/)
    expect(said).toMatch(/nie jest|nie ma/)
    expect(said).toMatch(/not a RelAI project/)
  })
})

describe('the English words fit where the Polish ones did', () => {
  for (const [state, reach] of [['the first look', null], ['the card of the stage', 'now-start']] as const) test(`31 columns: ${state}`, async ($, on) => {
    world(on, { ...ENGLISH, ...focusFile({ kind: 'plan', plan: 'PANEL_X', stage: 'E2' }) })
    const ui = await open($, 31)
    if (reach) await ui.press({ key: reach })
    const tree: Any = await ui.drawn()
    if (!(await isDrawingEngine($))) return
    expect(treeWeight(tree)).toBeLessThanOrEqual(DRAW_LIMIT)
    const drawn = [...walk(tree)].filter((n) => n.type === 'Svg').reduce((sum, n) => sum + String(P(n).source ?? '').length, 0)
    expect(drawn).toBeLessThanOrEqual(DRAW_CHARS)
    const button = reach ? 'confirm-yes' : 'now-start'
    expect(await has(ui, button)).toBe(true)
    expect(endOf(tree, button, 31 * 7.5) ?? Infinity).toBeLessThanOrEqual(480)
  })
})
