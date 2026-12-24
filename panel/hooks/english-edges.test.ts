import { describe, expect, test } from 'claude-code/testing'
import type { RenderNode } from 'claude-code'
import { wordsOf } from './drawn-fixture'
import { ENGLISH, POLISH, STATUS_EN, SURFACES, englishWith, heardIn, polishOf } from './english-fixture'
import { cardPathOf } from './focus'
import { DRAW_CHARS, DRAW_LIMIT, treeWeight } from './pane-parts'
import { CELL, CWD, MIN, NOW, P, endOf, focusFile, has, isDrawingEngine, open, sceneSays, walk, world } from './tabs-fixture'
import type { Any, Engine, Ui } from './tabs-fixture'

// The edges of an English project (USPRAWNIENIA_PANELU E7, step 1, the tester's): documents as people really leave them,
// the language when the project under the session is another one, numbers and dates, and the narrowest pane with long names.

const SETTINGS = `${CWD}/docs/SETTINGS.md`
const SETTINGS_PL = `${CWD}/docs/USTAWIENIA.md`
const PROMPT_2 = `${CWD}/docs/plany/PANEL_X/PROMPT_ETAP_2.md`
const VISIBLE = 480

const mapped = (files: Record<string, string>, change: (text: string) => string) => Object.fromEntries(Object.entries(files).map(([p, t]) => [p, change(t)]))
const saidBy = async (ui: Ui) => wordsOf(await ui.drawn())
/** Everything a tree says, the alt of its drawings and the labels of its buttons too. */
const heard = async (ui: Ui) => heardIn(await ui.drawn()).map((h) => h.text).join('\n')
const crowd = async ($: Engine, n: number) => { for (let i = 0; i < n; i++) await $.agent.spawn({ prompt: `p${i}`, subagentType: 'general-purpose', description: 'reads files' } as never) }

describe('documents as people leave them', () => {
  test('Windows line ends in every document: the plan, the stage, its checks and the command', async ($, on) => {
    const host = world(on, mapped(ENGLISH, (t) => t.replace(/\n/g, '\r\n')))
    const ui = await open($, 100, 'terminal')
    const said = await saidBy(ui)
    for (const words of ['PANEL_X · E2 of 3', 'Bridge probe', 'in progress', 'next: Probe of the bridge']) expect(said).toContain(words)
    await ui.press({ key: 'now-start' })
    await ui.press({ key: 'confirm-yes' })
    expect([...host.prompts, ...host.ran].filter((r) => r.includes('relai-stage'))).toEqual([expect.stringMatching(/^\/?relai:relai-stage PANEL_X E2 --zgoda-panelu \S+$/)])
  })

  for (const [how, statuses] of [
    ['small letters', ['completed 2026-12-20', 'in progress', 'pending']], ['bold with a dash', ['**Done** — 2026-12-20', '**In progress** — since Monday', '**Waiting**']],
    ['Polish statuses under an English head', ['ZREALIZOWANY 2026-12-20', '**W TOKU**', 'OCZEKUJE']],
  ] as const) test(`statuses in ${how}: the same stage, the same count`, async ($, on) => {
    world(on, englishWith(statuses))
    const ui = await open($, 100, 'terminal')
    const said = await saidBy(ui)
    for (const words of ['PANEL_X · E2 of 3', 'in progress', 'Progress of the plan: 1 of 3', 'Back to stage E2']) expect(said).toContain(words)
    await ui.unmount()
  })

  test('English statuses under a Polish head, in a Polish project: read, and said in Polish', async ($, on) => {
    const path = Object.keys(POLISH).find((p) => p.endsWith('PANEL_X/STATUS.md'))!
    world(on, { ...POLISH, [path]: POLISH[path]!.replace(/ZREALIZOWANY/g, 'COMPLETED').replace(/W TOKU/g, 'IN PROGRESS').replace(/OCZEKUJE/g, 'PENDING') })
    const said = await saidBy(await open($, 100, 'terminal'))
    for (const words of ['PANEL_X · E2 z 3', 'w toku', 'Postęp planu: 1 z 3']) expect(said).toContain(words)
    expect(said).not.toMatch(/in progress/i)
  })

  const { [STATUS_EN]: _gone, ...withoutStatus } = ENGLISH
  for (const [what, files, why] of [
    ['its file is gone', withoutStatus, /docs\/plany\/PANEL_X\/STATUS\.md/],
    ['the line links nothing', { ...ENGLISH, [`${CWD}/CLAUDE.md`]: '**Active plan:** PANEL_X, see STATE\n' }, /STATUS\.md/],
  ] as const) test(`a plan that cannot be read (${what}) says why in English, and offers neither a stage nor a new plan`, async ($, on) => {
    world(on, files as Record<string, string>)
    const ui = await open($, 100, 'terminal')
    const said = await saidBy(ui)
    expect(said).toContain('The plan cannot be read')
    expect(said).toMatch(why)
    expect(said).not.toMatch(/nie można|bez linku|rozpoznaj/)
    expect([await has(ui, 'now-start'), await has(ui, 'plan-go')]).toEqual([false, false])
  })

  test('a plan on hold without a stage to start names its status once, in English', async ($, on) => {
    world(on, englishWith(['COMPLETED', 'PENDING', 'PENDING'], '**ACCEPTED 2026-12-01** · **ON HOLD 2026-12-20**'))
    const said = await saidBy(await open($, 100, 'terminal'))
    expect(said).toContain('No stage is ready to start')
    expect(said).toContain('Plan PANEL_X: on hold. The Map has its stages.')
  })

  test('the work of an English branch card: its packets counted, a closed card asks again', async ($, on) => {
    const path = `${CWD}/${cardPathOf('SIDE_ROAD')}`
    const card = (status: string) => `# SIDE_ROAD\n\nStatus: **${status}**\n\n**Z1 · Measure** and **Z2 · Paint**\n\n## Verification\n\n- [x] Z1: measured\n- [ ] Z2: painted\n`
    const host = world(on, { ...ENGLISH, ...focusFile({ kind: 'branch', card: 'SIDE_ROAD' }), [path]: card('OPEN') })
    const ui = await open($, 100, 'terminal')
    const said = await saidBy(ui)
    for (const words of ['SIDE_ROAD · Z2 of 2', 'Paint', 'Progress of the branch: 1 of 2', 'packets']) expect(said).toContain(words)
    expect(said).not.toMatch(/paczek|odnoga/)
    await ui.unmount()
    host.disk[path] = card('CLOSED 2026-12-24')
    const again = await open($, 100, 'terminal')
    const closed = await saidBy(again)
    expect(closed).toMatch(/SIDE_ROAD/)
    expect(closed).toContain('This session has no work chosen')
    expect(closed).not.toMatch(/zamknięta|wybierz/)
  })
})

describe('whose language', () => {
  test('both settings files: the Polish one decides; one without the marker does not', async ($, on) => {
    const host = world(on, { ...ENGLISH, [SETTINGS_PL]: 'Wersja RelAI: 3.13.1\n' })
    const first = await open($, 100, 'terminal')
    expect(await saidBy(first)).toContain('Teraz')
    await first.unmount()
    host.disk = { ...ENGLISH, [SETTINGS_PL]: '# notatki\n' }
    expect(await saidBy(await open($, 100, 'terminal'))).toContain('Commands')
  })

  test('a session deep in the project finds it; the plan is read from its root', async ($, on) => {
    const host = world(on, ENGLISH, { cwd: `${CWD}/src/deep/er` })
    const said = await saidBy(await open($, 100, 'terminal'))
    expect(said).toContain('PANEL_X · E2 of 3')
    expect(host.cwd).toBe(`${CWD}/src/deep/er`)
  })

  test('an English project inside a Polish one is English; the next session in the outer one is Polish', async ($, on) => {
    const inner = Object.fromEntries(Object.entries(ENGLISH).map(([p, t]) => [p.replace(CWD, `${CWD}/packages/inner`), t]))
    const host = world(on, { ...POLISH, ...inner }, { cwd: `${CWD}/packages/inner/src` })
    const ui = await open($, 100, 'terminal')
    expect(await saidBy(ui)).toContain('Back to stage E2')
    await ui.unmount()
    host.cwd = `${CWD}/packages`
    expect(await saidBy(await open($, 100, 'terminal'))).toContain('Wróć do etapu E2')
  })

  test('a folder outside RelAI after an English project says so in both languages; the English one is English again', async ($, on) => {
    const host = world(on, ENGLISH)
    await (await open($, 100, 'terminal')).unmount()
    host.disk = { [`${CWD}/README.md`]: '# x' }
    const out = await open($, 100, 'terminal')
    const said = await saidBy(out)
    expect(said).toMatch(/not a RelAI project/)
    expect(said).toMatch(/nie jest|nie ma/)
    expect(said).not.toContain('Commands')
    await out.unmount()
    host.disk = { ...ENGLISH }
    expect(await saidBy(await open($, 100, 'terminal'))).toContain('Commands')
  })

  test('the version line of the settings changed: the next session speaks the other language', async ($, on) => {
    const host = world(on, ENGLISH)
    const ui = await open($, 100, 'terminal')
    host.disk[SETTINGS] = ENGLISH[SETTINGS]!.replace('RelAI version', 'Wersja RelAI')
    await ui.press({ key: 'tab-costs' })
    await ui.press({ key: 'tab-now' })
    expect(await saidBy(ui)).toContain('Back to stage E2') // never half of a screen in each
    await ui.unmount()
    expect(await saidBy(await open($, 100, 'terminal'))).toContain('Wróć do etapu E2')
  })
})

describe('numbers, dates and what stands in the values', () => {
  test('one agent, two, five: the scene counts them in English', async ($, on) => {
    world(on, ENGLISH)
    const ui = await open($, 100)
    expect(await sceneSays(ui)).toContain('Nobody is working now.')
    await crowd($, 1)
    expect(await sceneSays(ui)).toContain('1 agent is working.')
    await crowd($, 5)
    expect(await sceneSays(ui)).toMatch(/[2-6] agents are working\./)
  })

  test('the cost with a point, the limit of today by its hour, one of another day by its date', async ($, on) => {
    const host = world(on, ENGLISH, { cost: { usd: 1234.5 } })
    const ui = await open($, 100, 'terminal')
    const said = await saidBy(ui)
    for (const words of ['$1234.50', '5-hour limit', '38% left', 'resets at 15:00']) expect(said).toContain(words)
    await ui.unmount()
    host.limits = [{ kind: 'seven_day', percentUsed: 99, resetsAt: new Date(NOW + 4 * 24 * 60 * MIN).toISOString() }]
    const week = await saidBy(await open($, 100, 'terminal'))
    for (const words of ['Weekly limit', '1% left', 'resets on 2026-12-28 at 12:00']) expect(week).toContain(words)
    expect(`${said}\n${week}`).not.toMatch(/\d,\d\d\b/)
  })

  test('names that look like holes and patterns stay as they were written', async ($, on) => {
    world(on, { ...ENGLISH, [STATUS_EN]: ENGLISH[STATUS_EN]!.replace('Bridge probe', () => "{1} $& {2} $' probe"), [PROMPT_2]: ENGLISH[PROMPT_2]!.replace('Probe of the bridge', () => 'Check {1} and $&') }, { branch: 'fix/{2}-$&' })
    const ui = await open($, 100)
    const said = await heard(ui)
    expect(said).toContain("{1} $& {2} $' probe")
    expect(said).toContain('next: Check {1} and $&')
    expect(await sceneSays(ui)).not.toContain('undefined')
  })

  test('names that are Polish words of the pairs stay names', async ($, on) => {
    world(on, { ...ENGLISH, [STATUS_EN]: ENGLISH[STATUS_EN]!.replace('Bridge probe', 'Zmień') })
    expect(await heard(await open($, 100, 'terminal'))).toContain('Zmień')
  })
})

describe('every surface', () => {
  for (const surface of SURFACES) test(`${surface}: a stage name of a hundred letters, a branch in git and helpers say no Polish`, async ($, on) => {
    const host = world(on, ENGLISH, { branch: 'feature/bridge' })
    const files = { ...ENGLISH, [STATUS_EN]: ENGLISH[STATUS_EN]!.replace('Bridge probe', 'A very long name of the stage that nobody would shorten because every word of it matters here') }
    expect(await polishOf($, host, { name: 'x', tab: 'now', english: files, reach: async (_ui, _h, e) => crowd(e, 2) }, surface)).toEqual([])
  })

  for (const [what, limits, commands] of [['no limits', [], undefined], ['the last percent', [{ kind: 'five_hour', percentUsed: 100, resetsAt: new Date(NOW + 90 * MIN).toISOString() }], undefined], ['no cache keeper', undefined, ['relai:relai-stage']]] as const) {
    test(`the tiles with ${what} say no Polish`, async ($, on) => {
      const host = world(on, ENGLISH, limits ? { limits: [...limits] } : {})
      expect(await polishOf($, host, { name: 'x', tab: 'now', ...(commands ? { commands: [...commands] } : {}) }, 'desktop')).toEqual([])
    })
  }
})

describe('31 columns with long English names', () => {
  const LONG = 'Internationalization of the measurement pipeline, including counterintuitively misrepresented characteristics'
  const longPlan = { ...ENGLISH, [STATUS_EN]: ENGLISH[STATUS_EN]!.replace('Bridge probe', LONG), [PROMPT_2]: ENGLISH[PROMPT_2]!.replace('Probe of the bridge', LONG) }
  const ready = { ...englishWith(['COMPLETED 2026-12-20', 'READY TO START', 'PENDING']) }
  const planless = { ...ENGLISH, [`${CWD}/CLAUDE.md`]: '**Active plan:** none\n' }
  const done = englishWith(['COMPLETED', 'DONE', 'SKIPPED'])
  // The card of a name this long ends at 516 px in Polish too, so it stands under a test of its own, against the Polish one
  const cases: [string, Record<string, string>, string | null, string][] = [
    ['a long stage', longPlan, null, 'now-start'], ['a stage ready to start', ready, null, 'now-start'],
    ['no plan', planless, null, 'plan-go'], ['every stage done', done, null, 'plan-go'], ['the card of a new plan', planless, 'plan-go', 'confirm-yes'],
  ]
  for (const [what, files, reach, button] of cases) test(what, async ($, on) => {
    // Asked with a plan: without one the bar of an older app has no words to tell it by
    const host = world(on, ENGLISH)
    const isDrawing = await isDrawingEngine($)
    host.disk = { ...files }
    const ui = await open($, 31)
    if (reach) await ui.press({ key: reach })
    const tree: Any = await ui.drawn()
    expect(await has(ui, button)).toBe(true)
    if (!isDrawing) return
    expect(treeWeight(tree)).toBeLessThanOrEqual(DRAW_LIMIT)
    expect(JSON.stringify(tree).length).toBeLessThanOrEqual(DRAW_CHARS)
    const end = endOf(tree, button, Math.floor(31 * CELL))
    expect(end).toBeGreaterThan(100)
    expect(end).toBeLessThanOrEqual(VISIBLE)
  })

  test('the card of a stage with a long name is no taller than the Polish one', async ($, on) => {
    const host = world(on, ENGLISH)
    const long = (files: Record<string, string>) => Object.fromEntries(Object.entries(files).map(([p, t]) => [p, t.replace(/Bridge probe|Etap numer 2|Probe of the bridge|Sonda mostka/g, () => LONG)]))
    const ends: number[] = []
    for (const files of [POLISH, ENGLISH]) {
      host.disk = long(files)
      const ui = await open($, 31)
      await ui.press({ key: 'now-start' })
      ends.push(endOf(await ui.drawn(), 'confirm-yes', Math.floor(31 * CELL)) ?? Infinity)
      await ui.press({ key: 'confirm-no' })
      await ui.unmount()
    }
    if (!(await isDrawingEngine($))) return
    expect(ends[1]).toBeLessThanOrEqual(ends[0]!)
  })

  test('no word of a button is cut where the Polish one was whole', async ($, on) => {
    const cut = async (files: Record<string, string>) => {
      host.disk = { ...files }
      const ui = await open($, 31)
      const tree = (await ui.drawn()) as RenderNode
      const out = [...walk(tree)].filter((n) => n.type === 'Button').flatMap((n) => {
        const key = String((n as { key?: string }).key ?? P(n).key ?? '')
        return /[^\s.]…$/.test(wordsOf(n).trim()) && !/^now-start$|^plan-go$/.test(key) ? [key] : []
      })
      await ui.unmount()
      return out
    }
    const host = world(on, POLISH)
    const polish = await cut(POLISH)
    expect((await cut(ENGLISH)).filter((k) => !polish.includes(k))).toEqual([])
  })
})
