import { describe, expect, test } from 'claude-code/testing'
import { FORMS, MODS } from './core/commands.mjs'
import { pressCommand } from './commands-fixture'
import { heightFor } from './core/scene.mjs'
import { pressRow, rowSays } from './map-fixture'
import { tileSays, wordsOf } from './drawn-fixture'
import { TABS } from './pane-parts'
import { ALL, CWD, P, PLAN, PLANLESS, RELAI, STATUS_X, drawings, endOf, focusFile, has, isDrawingEngine, kids, open, sceneSays, stagesOf, statusOf, walk, within, world } from './tabs-fixture'
import type { Any, Ui } from './tabs-fixture'

// "Mapa" and "Pomoc" in the trail look (USPRAWNIENIA_PANELU E6, part C): the start of a stage from the map, what each fact
// says once (U21), the mods folded in Pomoc (U16), the same buttons on every surface, and what the tabs held before.

const SURFACES = ['desktop', 'terminal', 'vscode'] as const
const CLOSED = 'ZREALIZOWANY 2026-12-20'
const READY = 'GOTOWY DO STARTU'
const planOf = (...states: string[]) => statusOf('PANEL_X', stagesOf(states.length, undefined, (k) => states[k] ?? 'OCZEKUJE'))
const withPlan = (...states: string[]) => ({ ...PLAN, [STATUS_X]: planOf(...states) })
const cardSays = async (ui: Ui) => wordsOf(await ui.find({ key: 'confirm-card' }))
const keyOf = (n: Any) => String((n as { key?: string } | undefined)?.key ?? P(n).key ?? '')
const buttons = async (ui: Ui) => [...walk(await ui.drawn())].filter((n) => n.type === 'Button').map(keyOf)
const openTab = async (ui: Ui, tab: 'map' | 'help') => { await ui.press({ key: `tab-${tab}` }) }

const KOMENDY = `${CWD}/docs/KOMENDY.md`
const row = (command: string, what: string) => `| \`/${command}\` | ${what} | kiedy trzeba |`
const SHEET = {
  ...PLAN,
  [KOMENDY]: ['# KOMENDY', '', '## Komendy', '', '| Komenda | Co robi | Kiedy użyć |', '|---|---|---|',
    row('relai-stage', 'uruchamia etap planu'), row('relai-stage E5', 'uruchamia wskazany etap'), ...RELAI.map((c) => c.slice('relai:'.length)).filter((c) => c !== 'relai-stage').map((c) => row(c, `robi ${c}`)),
    row('relai-release', 'sprawdza gotowość wydania'), '',
    '## Frazy, które działają', '', '| Powiesz | Co się stanie |', '|---|---|',
    '| „kontynuujemy pracę" | czyta stan i mówi, gdzie jesteśmy |', '| „sprawdź status" | stan, plany, ryzyka |', '| „kończymy na dziś" | zapisuje dokumenty |', '| „przygotuj plan…" | układa plan |', ''].join('\n'),
}

describe('a stage started from the map', () => {
  for (const surface of SURFACES) test(`the button prepares the card "Teraz" prepares, word for word (${surface})`, async ($, on) => {
    const host = world(on, withPlan(CLOSED, READY))
    const ui = await open($, 94, surface)
    await ui.press({ key: 'now-start' })
    const expected = await cardSays(ui)
    expect(expected).toContain('Start etapu E2')
    await ui.press({ key: 'confirm-no' })
    await openTab(ui, 'map')
    await ui.press({ key: 'map-start' })
    expect(await cardSays(ui)).toBe(expected)
    expect(await has(ui, 'map-start')).toBe(false) // one main button at a time: the card's
    expect(await has(ui, 'map-why')).toBe(false) // and nothing explains a button that waits on the card
    expect(host.prompts).toEqual([])
    expect(host.ran.filter((c) => c.includes('relai-stage'))).toEqual([])
    await ui.unmount()
  })

  test('its yes starts the stage; a second press of the same yes starts nothing more', async ($, on) => {
    const host = world(on, withPlan(CLOSED, READY))
    const ui = await open($)
    await pressCommand(ui, 'relai-stage')
    await ui.select({ key: 'f-chat', value: 'current' }) // the chat the person chose on the form holds for the map too
    await openTab(ui, 'map')
    await ui.press({ key: 'map-start' })
    const yes = ui.press({ key: 'confirm-yes' })
    await ui.press({ key: 'confirm-yes' }).catch(() => undefined)
    await yes
    expect([...host.ran.filter((c) => c !== 'relai-panel'), ...host.prompts]).toEqual([expect.stringMatching(/^relai:relai-stage PANEL_X E2 --zgoda-panelu /)])
    await ui.unmount()
  })

  test('two presses in a row make one card', async ($, on) => {
    world(on, withPlan(CLOSED, READY))
    const ui = await open($)
    await openTab(ui, 'map')
    const first = ui.press({ key: 'map-start' })
    await ui.press({ key: 'map-start' }).catch(() => undefined)
    await first
    expect([...walk(await ui.drawn())].filter((n) => keyOf(n) === 'confirm-card').length).toBe(1)
    await ui.press({ key: 'confirm-no' })
    expect(await has(ui, 'confirm-card')).toBe(false)
    expect(await has(ui, 'map-start')).toBe(true)
    await ui.unmount()
  })

  test('the stage was closed while the map stood: the card asks for the one that is next, never the closed one', async ($, on) => {
    const host = world(on, withPlan(CLOSED, READY, 'OCZEKUJE'))
    const ui = await open($)
    await openTab(ui, 'map')
    host.disk[STATUS_X] = planOf(CLOSED, CLOSED, READY)
    await ui.press({ key: 'map-start' })
    const said = await cardSays(ui)
    expect(said).not.toContain('Start etapu E2')
    expect(said).toContain('Start etapu E3')
    await ui.unmount()
  })

  test('the session works on something else: no button, and why', async ($, on) => {
    world(on, { ...withPlan(CLOSED, READY), ...focusFile({ kind: 'outside' }) })
    const ui = await open($)
    await openTab(ui, 'map')
    expect(await has(ui, 'map-start')).toBe(false)
    expect(wordsOf(await ui.find({ key: 'map-why' }))).toContain('Etap E2 czeka na start')
    await ui.press({ key: 'fold-map:active' })
    expect((await buttons(ui)).filter((k) => k.startsWith('map-start'))).toEqual([])
    await ui.unmount()
  })

  test('the work of the session is still to choose: the sentence asks for the choice and does not say it was made', async ($, on) => {
    world(on, { ...withPlan(CLOSED, READY), [STATUS_X]: planOf(CLOSED, READY).replace('model wykonawczy: Opus, w Claude Code', 'model wykonawczy etapów: **gpt-6.1-sol w Codeksie**') })
    const ui = await open($)
    await openTab(ui, 'map')
    expect(wordsOf(await ui.find({ key: 'map-session' }))).toContain('Nie wybrano pracy tej sesji')
    expect(await has(ui, 'map-start')).toBe(false)
    expect(wordsOf(await ui.find({ key: 'map-why' }))).toBe('Etap E2 czeka na start. Najpierw wybierz pracę tej sesji.')
    await ui.unmount()
  })

  test('no stage is ready: no button and nothing to explain', async ($, on) => {
    world(on) // E2 in progress
    const ui = await open($)
    await openTab(ui, 'map')
    expect((await buttons(ui)).filter((k) => k.startsWith('map-start'))).toEqual([])
    expect(await has(ui, 'map-why')).toBe(false)
    await ui.unmount()
  })

  test('the stages listed: every ready one has its own button, the main one stays on the card', async ($, on) => {
    world(on, withPlan(CLOSED, READY, READY))
    const ui = await open($)
    await openTab(ui, 'map')
    await ui.press({ key: 'fold-map:active' })
    expect((await buttons(ui)).filter((k) => k.startsWith('map-start'))).toEqual(['map-start', 'map-start:E2', 'map-start:E3'])
    await ui.press({ key: 'map-start:E3' })
    expect(await cardSays(ui)).toContain('Start etapu E3')
    await ui.unmount()
  })
})

describe('each fact of the plan once (U21)', () => {
  const STATUS = 'zaakceptowany'
  const count = (text: string, word: string) => text.split(word).length - 1
  for (const surface of SURFACES) test(`its name, status, progress and cost stand on the card and not again under it (${surface})`, async ($, on) => {
    world(on)
    const ui = await open($, 94, surface)
    await openTab(ui, 'map')
    const card = wordsOf(await ui.find({ key: 'map-plan' }))
    for (const words of ['PANEL_X', STATUS, '1 z 3 zamkniętych']) expect(card).toContain(words) // the control: the card says them
    await ui.press({ key: 'fold-map:active' })
    const under = wordsOf(await ui.find({ key: 'map-active' }))
    for (const words of ['PANEL_X', '1 z 3', 'E2 w toku']) expect(`${words}: ${count(under, words)}`).toBe(`${words}: 0`)
    expect(wordsOf(await ui.find({ key: 'map-plan' }))).toBe(card)
    await ui.unmount()
  })
})

describe('the narrow pane', () => {
  // 56 and 57 columns are 420 and 430 px: the flag of the scene has no room for "N z M" there
  for (const columns of [31, 56, 57, 94]) test(`"N z M zamkniętych" is on the tab at ${columns} columns`, async ($, on) => {
    world(on, { ...PLAN, [STATUS_X]: statusOf('PANEL_X', stagesOf(9)) })
    const ui = await open($, columns)
    await openTab(ui, 'map')
    expect(wordsOf(await ui.find({ key: 'map-plan' }))).toContain('1 z 9 zamkniętych')
    expect(await sceneSays(ui)).toContain('1 z 9 zamkniętych')
    await ui.unmount()
  })

  const VISIBLE = 480 // half of a small laptop's window (trail-draw.test.tsx, NW1)
  for (const [tab, first] of [['map', 'map-start'], ['help', 'phrase-0']] as const) test(`31 columns with the scene: the first button of "${tab}" and "Tak" of a waiting card stand without scrolling (NW1)`, async ($, on) => {
    world(on, { ...SHEET, [STATUS_X]: planOf(CLOSED, READY) })
    if (!(await isDrawingEngine($))) return
    const ui = await open($, 31)
    await openTab(ui, tab)
    const px = Math.floor(31 * 7.5)
    expect(drawings(await ui.find({ key: 'scene' })).map((n) => P(n).height)).toEqual([heightFor(31 * 7.5)])
    const rest = endOf((await ui.drawn())!, first, px)
    expect(rest).toBeGreaterThan(heightFor(31 * 7.5))
    expect(rest).toBeLessThan(VISIBLE)
    await ui.press({ key: tab === 'map' ? first : 'phrase-2' })
    expect(await has(ui, 'scene')).toBe(true)
    const yes = endOf((await ui.drawn())!, 'confirm-yes', px)
    expect(yes).toBeGreaterThan(100)
    expect(yes).toBeLessThan(VISIBLE)
    await ui.unmount()
  })
})

// What the review of 2026-12-24 found: a drawing cuts, and says nothing of what it cut
describe('nothing a drawing cuts is lost', () => {
  const LOOSE = '\n\n## Odnogi\n\n- **LUZEM** — rzecz · źródło: E99 · [karta](odnogi/LUZEM/ODNOGA.md) · **OTWARTA**\n\n## Dziennik wdrożenia\n'
  const textsUnder = (node: Any) => [...walk(node)].filter((n) => n.type === 'Text').map((n) => wordsOf(n))

  test('31 columns: facts longer than the card holds stand whole under it; at 94 they are not said twice', async ($, on) => {
    world(on, PLANLESS)
    for (const [columns, isUnder] of [[31, true], [94, false]] as const) {
      const ui = await open($, columns)
      await openTab(ui, 'map')
      // Without a plan the bar above the prompt has no words to tell the engine by: the card itself says whether it is drawn
      if (!drawings(await ui.find({ key: 'map-plan' })).length) return
      const under = await ui.find({ key: 'map-plan-whole' })
      expect(under !== undefined).toBe(isUnder)
      if (isUnder) expect(wordsOf(under)).toContain('Nowy plan przygotujesz na „Teraz”')
      await ui.unmount()
    }
  })

  test('the packets of a thread: cut by the drawing at 31 columns, so they stand in words with their state', async ($, on) => {
    const card = ['# ODNOGA — X', '', 'Plan: brak · Status: **OTWARTA** ·', '', '1. **Z1 · Bardzo długa nazwa pierwszej paczki tej odnogi** — a', '2. **Z2 · Druga** — b', '', '## Weryfikacja', '', '- [x] Z1: a', '- [ ] Z2: b'].join('\n')
    world(on, { ...PLAN, ...focusFile({ kind: 'branch', card: 'X' }), [`${CWD}/docs/fixy/X/ODNOGA.md`]: card })
    const ui = await open($, 31)
    await openTab(ui, 'map')
    if (!(await has(ui, 'packets'))) await ui.press({ key: 'fold-map:packets' })
    const said = textsUnder(await ui.find({ key: 'packets' })).join(' | ')
    expect(said).toContain('Bardzo długa nazwa pierwszej paczki tej odnogi · gotowe')
    await ui.unmount()
  })

  test('a task of a crew run cut by its tile is said whole when picked', async ($, on) => {
    const run = '2026-12-20_100000'
    const LONG = 'Bardzo długi tytuł zadania, którego kafel nie pokaże w całości przy żadnej szerokości panelu'
    world(on, { ...PLAN, [`${CWD}/.claude/relai/work/CREW/${run}/zadania.json`]: JSON.stringify([{ id: 't1', title: LONG, files: ['a.mjs'], dependsOn: [] }]) })
    if (!(await isDrawingEngine($))) return
    const ui = await open($, 46)
    await openTab(ui, 'map')
    await ui.press({ key: 'fold-map:crew' })
    await ui.press({ key: `pick-${run}/t1` })
    expect(textsUnder(await ui.find({ key: `run-act-${run}` })).join(' | ')).toContain(LONG)
    await ui.unmount()
  })

  test('two plans open, each with a branch from no stage of its own: no key stands twice', async ($, on) => {
    world(on, { ...PLAN, [STATUS_X]: planOf(CLOSED, 'W TOKU') + LOOSE, [`${CWD}/docs/plany/PANEL_Y/STATUS.md`]: statusOf('PANEL_Y', stagesOf(2)) + LOOSE })
    const ui = await open($)
    await openTab(ui, 'map')
    for (const id of ['active', 'open']) await ui.press({ key: `fold-map:${id}` })
    await pressRow(ui, 'plan', 'PANEL_Y')
    const keys = [...walk(await ui.drawn())].map(keyOf).filter((k) => k.startsWith('loose-'))
    expect(keys).toContain('loose-PANEL_X')
    expect(keys).toContain('loose-PANEL_Y')
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([])
    await ui.unmount()
  })
})

describe('Pomoc', () => {
  test('the phrases stand first, the rest folded; the search opens every section, and clearing it folds them again', async ($, on) => {
    world(on, SHEET)
    const ui = await open($)
    await openTab(ui, 'help')
    expect(await tileSays(ui, 'phrase-0')).toContain('kontynuujemy pracę')
    const inside = ['effect-0', 'sheet-relai-tour', 'mod-relai-browser']
    for (const key of inside) expect(`${key}: ${await has(ui, key)}`).toBe(`${key}: false`)
    await ui.input({ key: 'search', text: 'e' })
    for (const key of inside) expect(`${key}: ${await has(ui, key)}`).toBe(`${key}: true`)
    expect((await buttons(ui)).filter((k) => k.startsWith('fold-help:'))).toEqual([]) // nothing to fold while it searches
    within(await ui.drawn())
    await ui.input({ key: 'search', text: '' })
    for (const key of inside) expect(`${key}: ${await has(ui, key)}`).toBe(`${key}: false`)
    await ui.unmount()
  })

  test('everything open on the desktop is still drawn and under the limit', async ($, on) => {
    world(on, SHEET)
    if (!(await isDrawingEngine($))) return
    const ui = await open($, 94)
    await openTab(ui, 'help')
    for (const id of ['effects', 'sheet', 'mods']) await ui.press({ key: `fold-help:${id}` })
    expect(await has(ui, 'mod-relai-browser')).toBe(true)
    expect(await has(ui, 'pane-heavy')).toBe(false)
    expect(drawings(await ui.find({ key: 'scene' })).length).toBe(1)
    within(await ui.drawn())
    await ui.unmount()
  })

  test('a command with two rows in the sheet keeps both, each with a button of its own', async ($, on) => {
    world(on, SHEET)
    const ui = await open($)
    await openTab(ui, 'help')
    await ui.press({ key: 'fold-help:sheet' })
    const keys = (await buttons(ui)).filter((k) => k.startsWith('open-relai-stage'))
    expect(keys).toEqual(['open-relai-stage', 'open-relai-stage-1'])
    expect(wordsOf(await ui.find({ key: 'sheet-relai-stage-1' }))).toContain('uruchamia wskazany etap')
    await ui.press({ key: 'open-relai-stage-1' })
    expect(await has(ui, 'form')).toBe(true)
    await ui.unmount()
  })

  test('a command the panel has no form for says where to type it, with no button that leads nowhere', async ($, on) => {
    world(on, SHEET)
    const ui = await open($)
    await openTab(ui, 'help')
    await ui.press({ key: 'fold-help:sheet' })
    expect(wordsOf(await ui.find({ key: 'sheet-relai-release' }))).toContain('wpisujesz w czacie')
    expect(await has(ui, 'open-relai-release')).toBe(false)
    expect(await has(ui, 'open-relai-tour')).toBe(true)
    await ui.unmount()
  })

  test('no key of a button stands twice, even where the sheet lists the commands of the mods', async ($, on) => {
    world(on, { ...SHEET, [KOMENDY]: SHEET[KOMENDY].replace('| `/relai-release`', `${MODS.map((m) => row(m.id, 'mod')).join('\n')}\n| \`/relai-release\``) })
    const ui = await open($)
    await openTab(ui, 'help')
    for (const id of ['effects', 'sheet', 'mods']) await ui.press({ key: `fold-help:${id}` })
    const keys = await buttons(ui)
    expect(keys).toContain('open-relai-browser')
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([])
    await ui.unmount()
  })
})

describe('the same buttons on every surface', () => {
  // A list drawn as one picture gives a field per row; in words each row has a button with its own key. Both are named here
  // by what they open, so the two lists can be compared
  const named = async (ui: Ui) => [...walk(await ui.drawn())].filter((n) => n.type === 'Button').map((n) => {
    const key = keyOf(n)
    if (!/^fold-(stage|plan):/.test(key)) return key
    const said = /^(?:Rozwiń|Zwiń): ([\w-]+)/.exec(String(P(n).label ?? ''))?.[1]
    if (said) return `${key.startsWith('fold-stage') ? 'stage' : 'plan'} ${said}`
    return key.startsWith('fold-stage') ? `stage ${key.split('/').at(-1)}` : `plan ${key.slice('fold-plan:'.length)}`
  }).sort()

  test('Mapa: at rest, listed and with a stage open', async ($, on) => {
    world(on, { ...withPlan(CLOSED, READY, 'OCZEKUJE'), [`${CWD}/docs/plany/PANEL_Y/STATUS.md`]: statusOf('PANEL_Y', stagesOf(2)) })
    const seen: string[][] = []
    for (const surface of SURFACES) {
      const ui = await open($, 94, surface)
      await openTab(ui, 'map')
      const at = [await named(ui)]
      for (const id of ['active', 'open']) await ui.press({ key: `fold-map:${id}` })
      await pressRow(ui, 'stage', 'PANEL_X/E2')
      at.push(await named(ui))
      expect(await rowSays(ui, 'stage', 'PANEL_X/E3')).toContain('Etap numer 3')
      seen.push(at.flat())
      for (const id of ['active', 'open']) await ui.press({ key: `fold-map:${id}` }) // the folds are the session's: closed for the next surface
      await ui.unmount()
    }
    for (const key of ['map-start', 'map-start:E2', 'stage E1', 'stage E3', 'plan PANEL_Y', 'fold-map:active']) expect(seen[0]).toContain(key)
    expect(seen[1]).toEqual(seen[0]!)
    expect(seen[2]).toEqual(seen[0]!)
  })

  test('Pomoc: at rest and with everything open', async ($, on) => {
    world(on, SHEET)
    const seen: string[][] = []
    for (const surface of SURFACES) {
      const ui = await open($, 94, surface)
      await openTab(ui, 'help')
      const at = [await named(ui)]
      for (const id of ['effects', 'sheet', 'mods']) await ui.press({ key: `fold-help:${id}` })
      at.push(await named(ui))
      seen.push(at.flat())
      for (const id of ['effects', 'sheet', 'mods']) await ui.press({ key: `fold-help:${id}` })
      await ui.unmount()
    }
    for (const key of ['phrase-0', 'phrase-1', 'phrase-2', 'fold-help:mods', 'open-relai-tour', 'open-mod-relai-browser']) expect(seen[0]).toContain(key)
    expect(seen[1]).toEqual(seen[0]!)
    expect(seen[2]).toEqual(seen[0]!)
  })
})

// What the two tabs of 0.26.1 let a person do and read, and where each stands now. The list is checked, not told: a line whose
// place is empty is named, and a planted line proves the check can fail.
describe('before → after: nothing of the old tabs is lost', () => {
  type Line = readonly [what: string, where: (ui: Ui) => Promise<boolean>]
  const says = (key: string, ...words: (string | RegExp)[]) => async (ui: Ui) => { const text = wordsOf(await ui.find({ key })); return words.every((w) => (typeof w === 'string' ? text.includes(w) : w.test(text))) }
  const stands = (key: string) => (ui: Ui) => has(ui, key)
  const lost = async (ui: Ui, lines: readonly Line[]) => { const out: string[] = []; for (const [what, where] of lines) if (!(await where(ui))) out.push(what); return out }

  const RUN = '2026-12-20_100000'
  const CREW = {
    [`${CWD}/.claude/relai/work/CREW/${RUN}/zadania.json`]: JSON.stringify([{ id: 't1', title: 'Rdzeń', files: ['a.mjs'], dependsOn: [] }, { id: 't2', title: 'Testy', files: ['b.mjs'], dependsOn: ['t1'] }]),
    [`${CWD}/.claude/relai/work/CREW/${RUN}/manifest.json`]: JSON.stringify({ runId: RUN, tasks: [{ id: 't1', status: 'done' }] }),
  }
  const MAP: readonly Line[] = [
    ['the session\'s own work', says('map-session', 'Ta sesja')],
    ['the plan: name, status, progress, stage in progress, branches', says('map-plan', 'PANEL_X', 'zaakceptowany', '1 z 3 zamkniętych', 'E2 w toku', '1 odnoga, 1 otwarta')],
    ['the plan\'s cost', says('map-plan', /bez pomiaru|\$\d/)],
    ['a stage: name, status, cost', async (ui) => /E1 · Etap numer 1.*zamknięty.*(bez pomiaru|\$\d)/.test(await rowSays(ui, 'stage', 'PANEL_X/E1'))],
    ['the unfolding of a stage', stands('st-more-PANEL_X/E2')],
    ['a branch by its stage, with its status', says('st-more-PANEL_X/E2', 'BOCZNY', 'OTWARTA')],
    ['the other plans', async (ui) => (await rowSays(ui, 'plan', 'PANEL_Y')).includes('zamkniętych')],
    ['the archive', async (ui) => (await rowSays(ui, 'plan', 'STARY')).includes('2 z 2 zamkniętych')],
    ['a crew run with its tasks', says(`run-${RUN}`, '2026-12-20')],
    ['the pick of a task', stands(`pick-${RUN}/t1`)],
    ['the crew of a run to edit', stands(`crew-open-${RUN}`)],
    ['what the costs are counted from', says('map-foot', 'według cen API z')],
  ]
  const mapWorld = {
    ...PLAN, ...CREW,
    [STATUS_X]: planOf(CLOSED, 'W TOKU', 'OCZEKUJE') + '\n\n## Odnogi\n\n- **BOCZNY** — rzecz · źródło: E2 · [karta](odnogi/BOCZNY/ODNOGA.md) · **OTWARTA**\n\n## Dziennik wdrożenia\n',
    [`${CWD}/docs/plany/PANEL_Y/STATUS.md`]: statusOf('PANEL_Y', stagesOf(2)),
    [`${CWD}/docs/archiwum/plany/STARY/STATUS.md`]: statusOf('STARY', stagesOf(2, undefined, () => CLOSED), 'Status: **ZREALIZOWANY 2026-12-01** (2/2 etapów)'),
  }
  for (const surface of SURFACES) test(`Mapa (${surface})`, async ($, on) => {
    world(on, mapWorld)
    const ui = await open($, 94, surface)
    await openTab(ui, 'map')
    for (const id of ['active', 'open', 'crew', 'archive']) await ui.press({ key: `fold-map:${id}` })
    await pressRow(ui, 'stage', 'PANEL_X/E2')
    expect(await lost(ui, MAP)).toEqual([])
    expect(await lost(ui, [...MAP.slice(0, 1), ['a planted line', stands('nie-ma-takiego')]])).toEqual(['a planted line'])
    await ui.unmount()
  })

  const HELP: readonly Line[] = [
    ['the search', stands('search')],
    ['the keys of the tabs', says('help-keys', `1–${TABS.length}`)],
    ['a reading phrase to send', async (ui) => (await has(ui, 'phrase-0')) && wordsOf(await ui.find({ key: 'phrases-cells' })).includes('od razu')],
    ['a phrase that changes the project, by a card', async (ui) => (await has(ui, 'phrase-2')) && wordsOf(await ui.find({ key: 'phrases-cells' })).includes('po „Tak”')],
    ['a template to fill', stands('fill-3')],
    ['what each phrase does', says('effect-1', 'sprawdź status', 'stan, plany, ryzyka')],
    ...FORMS.map((f): Line => [`the form of /${f.command}`, stands(`open-${f.command}`)]),
    ...MODS.map((m): Line => [`what ${m.id} is for and when`, says(`mod-${m.id}`, m.title, m.what, m.when)]),
  ]
  for (const surface of SURFACES) test(`Pomoc (${surface})`, async ($, on) => {
    world(on, SHEET)
    const ui = await open($, 94, surface)
    await openTab(ui, 'help')
    for (const id of ['effects', 'sheet', 'mods']) await ui.press({ key: `fold-help:${id}` })
    expect(HELP.length).toBe(6 + FORMS.length + MODS.length)
    expect(await lost(ui, HELP)).toEqual([])
    expect(await lost(ui, [['a planted line', says('mod-relai-browser', 'czego tu nie ma')]])).toEqual(['a planted line'])
    await ui.unmount()
  })
})

describe('the look is really drawn on the desktop of 2.1.355', () => {
  const drawnButtons = (tree: Any) => [...walk(tree)].filter((n) => n.type === 'Button' && kids(n).some((k) => P(k).source !== undefined)).map(keyOf)
  test('Mapa: the scene, the card with its button, the rows; Pomoc: the scene and the phrases', async ($, on) => {
    world(on, { ...SHEET, [STATUS_X]: planOf(CLOSED, READY) })
    if (!(await isDrawingEngine($))) return
    const ui = await open($, 94)
    await openTab(ui, 'map')
    expect(drawings(await ui.find({ key: 'scene' })).length).toBe(1)
    expect(drawings(await ui.find({ key: 'map-plan' })).length).toBeGreaterThan(0)
    expect(drawnButtons(await ui.drawn())).toContain('map-start')
    await ui.press({ key: 'fold-map:active' })
    expect(drawings(await ui.find({ key: 'stages-PANEL_X' })).length).toBeGreaterThan(0)
    await openTab(ui, 'help')
    expect(drawings(await ui.find({ key: 'scene' })).length).toBe(1)
    for (const key of ['phrase-0', 'phrase-2', 'fold-help:sheet']) expect(drawnButtons(await ui.drawn())).toContain(key)
    await ui.unmount()
  })
})

describe('what 0.26.1 left in the session', () => {
  for (const [old, landmark] of [['map', 'map-plan'], ['sheet', 'help-search'], ['phrases', 'help-search']] as const) test(`the pane opens on the tab "${old}" it stood on`, async ($, on) => {
    world(on, SHEET)
    on('state.get', ($, e, next) => ((e as { plugin?: string, key?: string }).plugin === 'relai-panel' && (e as { key?: string }).key === 'view' ? { value: { value: old, version: 1 } } as never : next(e)))
    const ui = await open($)
    expect(await has(ui, landmark)).toBe(true)
    await ui.unmount()
  })

  test('its folds — a section and a stage — are open as they were', async ($, on) => {
    world(on)
    const folds = { 'map:active': true, 'stage:PANEL_X/E2': true }
    on('state.get', ($, e, next) => ((e as { plugin?: string }).plugin === 'relai-panel' && (e as { key?: string }).key === 'unfolded' ? { value: { value: folds, version: 1 } } as never : next(e)))
    const ui = await open($)
    await openTab(ui, 'map')
    expect(await has(ui, 'st-more-PANEL_X/E2')).toBe(true)
    await ui.unmount()
  })
})

test('no plan: the map says so and where a plan is prepared, on every surface', async ($, on) => {
  world(on, PLANLESS, { commands: ALL })
  for (const surface of SURFACES) {
    const ui = await open($, 94, surface)
    await openTab(ui, 'map')
    expect(wordsOf(await ui.find({ key: 'map-plan' }))).toContain('Nie ma aktywnego planu')
    expect((await buttons(ui)).filter((k) => k.startsWith('map-start'))).toEqual([])
    await ui.unmount()
  }
})
