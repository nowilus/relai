import { describe, expect, test } from 'claude-code/testing'
import { MERGE_FILE } from './core/flow.mjs'
import { FORMS, MODS, MOD_FORMS } from './core/commands.mjs'
import { serializeRecords, stepRecord, type MeasureRecord } from './core/measure.mjs'
import { tileSays, wordsOf } from './drawn-fixture'
import { pressRow, rowSays, taskSays } from './map-fixture'
import { ALL, CWD, NOW, P, PLAN, RELAI, STATUS_X, drawings, focusFile, has, isDrawingEngine, open, sceneSays, stagesOf, statusOf, walk, within, world } from './tabs-fixture'
import type { Any, Ui } from './tabs-fixture'

// Written by the tester of USPRAWNIENIA_PANELU E6, part C: the edges of "Mapa" and "Pomoc" — the data, the widths, the
// hands, the weight — and what a planted defect showed no other test looks at.

const SURFACES = ['desktop', 'terminal', 'vscode'] as const
const WEIRD = '設計 🚀 <script>alert("x")</script> & „cudzysłów” $(rm) kreska'
const CLOSED = 'ZREALIZOWANY 2026-12-20'
const READY = 'GOTOWY DO STARTU'
const STATUS_Y = `${CWD}/docs/plany/PANEL_Y/STATUS.md`
const KOMENDY = `${CWD}/docs/KOMENDY.md`
const RUN = '2026-12-20_100000'
const planOf = (name: string, ...states: string[]) => statusOf(name, stagesOf(states.length, undefined, (k) => states[k] ?? 'OCZEKUJE'))
const withPlan = (...states: string[]) => ({ ...PLAN, [STATUS_X]: planOf('PANEL_X', ...states) })
const crew = (count: number, title = (i: number) => `Zadanie numer ${i}`, run = RUN) => ({
  [`${CWD}/.claude/relai/work/CREW/${run}/zadania.json`]: JSON.stringify(Array.from({ length: count }, (_, i) => ({ id: `t${i + 1}`, title: title(i + 1), files: [`f${i}.mjs`], dependsOn: [] }))),
})
const sheet = (commands: string[], phrases: string[]) => ['# KOMENDY', '',
  ...(commands.length ? ['## Komendy', '', '| Komenda | Co robi | Kiedy użyć |', '|---|---|---|', ...commands, ''] : []),
  ...(phrases.length ? ['## Frazy, które działają', '', '| Powiesz | Co się stanie |', '|---|---|', ...phrases, ''] : [])].join('\n')
const PHRASES = ['| „kontynuujemy pracę" | czyta stan |', '| „kończymy na dziś" | zapisuje dokumenty |', '| „przygotuj plan…" | układa plan |']
const row = (command: string) => `| \`/${command}\` | robi swoje | kiedy trzeba |`

const keyOf = (n: Any) => String((n as { key?: string } | undefined)?.key ?? P(n).key ?? '')
const buttons = async (ui: Ui) => [...walk(await ui.drawn())].filter((n) => n.type === 'Button').map(keyOf)
const twice = (keys: string[]) => keys.filter((k, i) => keys.indexOf(k) !== i)
const says = async (ui: Ui, key: string) => wordsOf(await ui.find({ key }))
const onTab = async (ui: Ui, tab: 'map' | 'help', ...folds: string[]) => { await ui.press({ key: `tab-${tab}` }); for (const id of folds) await ui.press({ key: `fold-${tab}:${id}` }) }
/** The tab stands, whole: no fault, no way-back sentence, nothing the code forgot to fill. */
const stands = async (ui: Ui, landmark: string) => {
  expect(await has(ui, landmark)).toBe(true)
  for (const key of ['pane-error', 'pane-heavy']) expect(`${key}: ${await has(ui, key)}`).toBe(`${key}: false`)
  expect(JSON.stringify(await ui.drawn())).not.toMatch(/NaN|undefined|Infinity/)
  expect(twice(await buttons(ui))).toEqual([])
}

describe('letters outside the face', () => {
  const files = { ...PLAN, ...crew(3, (i) => (i === 2 ? WEIRD : `Zadanie ${i}`)), [`${CWD}/docs/plany/設計/STATUS.md`]: statusOf('設計', stagesOf(2, () => WEIRD)),
    [STATUS_X]: statusOf('PANEL_X', stagesOf(3, (i) => (i === 1 ? 'Zwykła' : WEIRD), (k) => [CLOSED, READY][k] ?? 'OCZEKUJE')) }
  for (const surface of SURFACES) for (const columns of [20, 31, 200]) test(`a stage, a plan and a task named so are read and pressed (${surface}, ${columns})`, async ($, on) => {
    world(on, files)
    const ui = await open($, columns, surface)
    await onTab(ui, 'map', 'active', 'open', 'crew')
    await stands(ui, 'map-plan')
    expect(await rowSays(ui, 'stage', 'PANEL_X/E3')).toContain(WEIRD)
    expect(await rowSays(ui, 'plan', '設計')).toContain('1 z 2 zamkniętych')
    expect(await taskSays(ui, `${RUN}/t2`)).toContain(WEIRD)
    await pressRow(ui, 'stage', 'PANEL_X/E3')
    expect(await has(ui, 'st-more-PANEL_X/E3')).toBe(true)
    await pressRow(ui, 'plan', '設計')
    expect(await rowSays(ui, 'stage', '設計/E1')).toContain(WEIRD)
    for (const d of drawings(await ui.drawn())) expect(String(P(d).source)).not.toContain('<script')
    await ui.press({ key: 'map-start' })
    expect(await says(ui, 'confirm-card')).toContain('Start etapu E2')
    await ui.unmount()
  })

  for (const surface of SURFACES) test(`a phrase and its effect named so: read, and pressed into its own card (${surface})`, async ($, on) => {
    const host = world(on, { ...PLAN, [KOMENDY]: sheet([], [...PHRASES, `| „zrób 設計 🚀 teraz" | ${WEIRD} |`]) })
    const ui = await open($, 31, surface)
    await onTab(ui, 'help')
    await stands(ui, 'help-search')
    expect(await tileSays(ui, 'phrase-3')).toContain('設計 🚀')
    await ui.press({ key: 'phrase-3' })
    expect(await says(ui, 'confirm-card')).toContain('zrób 設計 🚀 teraz')
    expect(host.prompts).toEqual([])
    await ui.unmount()
  })
})

describe('a plan the map did not expect', () => {
  for (const [what, text, words] of [
    ['no stages', statusOf('PANEL_X', []), 'zaakceptowany · 0 z 0 zamkniętych'],
    ['no status', statusOf('PANEL_X', stagesOf(3), 'bez niczego'), 'status nieznany · 1 z 3 zamkniętych'],
    ['an empty file', '', 'status nieznany · 0 z 0 zamkniętych'],
  ] as const) test(`${what}: said in words, no start, no fault`, async ($, on) => {
    world(on, { ...PLAN, [STATUS_X]: text })
    for (const surface of SURFACES) {
      const ui = await open($, 60, surface)
      await onTab(ui, 'map', 'active')
      await stands(ui, 'map-active')
      expect(await says(ui, 'map-plan')).toContain(words)
      expect((await buttons(ui)).filter((k) => k.startsWith('map-start'))).toEqual([])
      await ui.press({ key: 'fold-map:active' })
      await ui.unmount()
    }
  })

  for (const columns of [31, 94]) test(`forty stages with long names: each row is there, the ready one starts (${columns})`, async ($, on) => {
    const long = (i: number) => `Etap ${i} ${'o bardzo długiej nazwie '.repeat(6)}KONIEC${i}`
    world(on, { ...PLAN, [STATUS_X]: statusOf('PANEL_X', stagesOf(40, long, (k) => (k < 34 ? CLOSED : k === 34 ? READY : 'OCZEKUJE'))) + '\n\n## Odnogi\n\n- **BOCZNY** — rzecz · źródło: E3 · **OTWARTA**\n' })
    const ui = await open($, columns)
    await onTab(ui, 'map', 'active')
    for (const i of [1, 20, 40]) expect(await rowSays(ui, 'stage', `PANEL_X/E${i}`)).toContain(`KONIEC${i}`)
    expect((await buttons(ui)).filter((k) => k.startsWith('map-start:'))).toEqual(['map-start:E35'])
    if (columns === 94 && (await isDrawingEngine($))) expect(String(P(drawings(await ui.find({ key: 'scene' }))[0]).source)).toMatch(/<circle r=.8\.4/) // the branch of E3, a stage out of sight
    await stands(ui, 'map-active')
    within(await ui.drawn())
    await ui.unmount()
  })

  for (const columns of [31, 94]) test(`a long name the drawing cuts stands whole under its open row (${columns})`, async ($, on) => {
    const name = `Etap ${'o bardzo długiej nazwie '.repeat(6)}KONIEC`
    world(on, { ...PLAN, [STATUS_X]: statusOf('PANEL_X', stagesOf(3, (i) => (i === 2 ? name : 'Krótka'))) })
    if (!(await isDrawingEngine($))) return
    const ui = await open($, columns)
    await onTab(ui, 'map', 'active')
    expect(await says(ui, 'stages-PANEL_X')).not.toContain('KONIEC') // the control: the row alone cuts it
    await pressRow(ui, 'stage', 'PANEL_X/E2')
    expect(await says(ui, 'stage:PANEL_X/E2-whole')).toContain('KONIEC')
    await pressRow(ui, 'stage', 'PANEL_X/E1')
    expect(await has(ui, 'stage:PANEL_X/E1-whole')).toBe(false) // a short one is not said twice
    await ui.unmount()
  })

  test('a ready stage of another plan has no start: only the active plan is started from here', async ($, on) => {
    world(on, { ...withPlan(CLOSED, READY), [STATUS_Y]: planOf('PANEL_Y', CLOSED, READY, READY) })
    const ui = await open($)
    await onTab(ui, 'map', 'active', 'open')
    await pressRow(ui, 'plan', 'PANEL_Y')
    expect(await rowSays(ui, 'stage', 'PANEL_Y/E3')).toContain('gotowy do startu')
    expect((await buttons(ui)).filter((k) => k.startsWith('map-start:'))).toEqual(['map-start:E2'])
    await ui.unmount()
  })

  for (const columns of [31, 94]) test(`a skipped stage counts as closed, and each row says its cost without pointing at it (${columns})`, async ($, on) => {
    world(on, withPlan(CLOSED, 'POMINIĘTY', 'W TOKU', 'OCZEKUJE'))
    const ui = await open($, columns)
    await onTab(ui, 'map', 'active')
    expect((await says(ui, 'stages-PANEL_X')).split('bez pomiaru').length - 1).toBe(4)
    expect(await says(ui, 'map-plan')).toContain('2 z 4 zamkniętych')
    expect(await sceneSays(ui)).toContain('2 z 4 zamkniętych')
    await ui.unmount()
  })

  test('the packets of a thread are counted as closed, not as left', async ($, on) => {
    const card = ['# ODNOGA — X', '', 'Status: **OTWARTA** 2026-12-20', '', '1. **Z1 · Jeden** — a', '2. **Z2 · Dwa** — b', '3. **Z3 · Trzy** — c', '', '## Weryfikacja', '', '- [x] Z1: a', '- [ ] Z2: b', '- [ ] Z3: c'].join('\n')
    world(on, { ...PLAN, ...focusFile({ kind: 'branch', card: 'X' }), [`${CWD}/docs/fixy/X/ODNOGA.md`]: card })
    const ui = await open($)
    await onTab(ui, 'map')
    expect(await says(ui, 'map-session')).toContain('zamknięte 1 z 3 paczek')
    expect(await says(ui, 'map-packets')).toContain('1 z 3')
    await ui.unmount()
  })
})

describe('what a row and a heading count', () => {
  test('the calls outside any stage: those tagged so and those from before the tag, together', async ($, on) => {
    const call = (i: number) => stepRecord({ session: 'other', turn: `o${i}`, index: 0, agent: null, model: 'claude-opus-5-5', at: NOW - i * 1_000, stage: null, task: null,
      usage: { input_tokens: 3, cache_read_input_tokens: 40_000, cache_creation_input_tokens: 2_000, output_tokens: 300, model: 'claude-opus-5-5' } })
    const old = [1, 2].map((i) => { const { stage: _dropped, ...rest } = call(i); return rest as MeasureRecord })
    world(on, { ...PLAN, [`${CWD}/.claude/relai/pomiary/2026-12-20-other.jsonl`]: serializeRecords([...old, call(3)]) })
    const ui = await open($)
    await onTab(ui, 'map', 'outside')
    for (const words of ['1 wywołanie ·', '2 wywołania ·', '3 wywołania']) expect(await says(ui, 'map-outside')).toContain(words)
    await ui.unmount()
  })

  test('a crew task given to a stage is counted on its row and named under it, and on no other stage', async ($, on) => {
    world(on, { ...PLAN, ...crew(2), [`${CWD}/${MERGE_FILE}`]: JSON.stringify({ v: 1, groups: [{ id: 'g1', run: RUN, tasks: ['t1'], name: null, stage: 'PANEL_X/E2' }] }) })
    const ui = await open($)
    await onTab(ui, 'map', 'active')
    expect(await rowSays(ui, 'stage', 'PANEL_X/E2')).toContain('1 zadanie załogi')
    expect(await rowSays(ui, 'stage', 'PANEL_X/E1')).not.toContain('załogi')
    await pressRow(ui, 'stage', 'PANEL_X/E2')
    expect(await says(ui, 'st-more-PANEL_X/E2')).toContain('Zadanie numer 1')
    await ui.unmount()
  })
})

describe('the crew runs', () => {
  for (const surface of SURFACES) test(`thirty tasks in one wave, one with an emoji: every one is there and can be picked (${surface})`, async ($, on) => {
    world(on, { ...PLAN, ...crew(30, (i) => (i === 3 ? 'Zadanie numer 3 🚀' : `Zadanie numer ${i}`)) })
    const ui = await open($, 60, surface)
    await onTab(ui, 'map', 'crew')
    const [keys, lost]: [string[], string[]] = [await buttons(ui), []]
    for (let i = 1; i <= 30; i++) if (!keys.includes(`pick-${RUN}/t${i}`) || !(await taskSays(ui, `${RUN}/t${i}`)).includes(`Zadanie numer ${i}`)) lost.push(`t${i}`)
    expect(lost).toEqual([])
    await stands(ui, 'map-crew')
    await ui.unmount()
  })

  test('a broken merge file: said on the map, never written over, and the picked tasks stay picked', async ($, on) => {
    const host = world(on, { ...PLAN, ...crew(3), [`${CWD}/${MERGE_FILE}`]: '{ zepsuty' })
    for (const surface of SURFACES) {
      const ui = await open($, 60, surface)
      await onTab(ui, 'map')
      expect(await says(ui, 'merges-broken')).toContain('jest uszkodzony')
      await ui.press({ key: 'fold-map:crew' })
      for (const id of ['t1', 't2']) await ui.press({ key: `pick-${RUN}/${id}` })
      await ui.press({ key: `merge-${RUN}` })
      expect(host.disk[`${CWD}/${MERGE_FILE}`]).toBe('{ zepsuty')
      expect(wordsOf(await ui.drawn())).toContain('Zaznaczenie zostaje')
      expect(await says(ui, `run-act-${RUN}`)).toContain('Zaznaczone: t1, t2')
      await ui.press({ key: `unpick-${RUN}` })
      await ui.press({ key: 'fold-map:crew' })
      await ui.unmount()
    }
  })
})

describe('between the drawing and the press', () => {
  test('the last ready stage was closed: no card, nothing sent, and why', async ($, on) => {
    const host = world(on, withPlan(CLOSED, READY))
    const ui = await open($)
    await onTab(ui, 'map')
    host.disk[STATUS_X] = planOf('PANEL_X', CLOSED, CLOSED)
    await ui.press({ key: 'map-start' })
    expect(await has(ui, 'confirm-card')).toBe(false)
    expect(wordsOf(await ui.drawn())).toContain('nie ma etapu do startu')
    expect(host.prompts).toEqual([])
    await ui.unmount()
  })

  test('CLAUDE.md names another plan by now: "Tak" sends nothing and says why, the map shows the new plan', async ($, on) => {
    const host = world(on, { ...withPlan(CLOSED, READY), [STATUS_Y]: planOf('PANEL_Y', READY) })
    const ui = await open($)
    await onTab(ui, 'map')
    host.disk[`${CWD}/CLAUDE.md`] = '# CLAUDE\n\nAktywny plan: [PANEL_Y](docs/plany/PANEL_Y/STATUS.md) — w toku.\n'
    await ui.press({ key: 'map-start' })
    await ui.press({ key: 'confirm-yes' })
    expect(wordsOf(await ui.drawn())).toContain('aktywny plan to już nie PANEL_X')
    expect([...host.prompts, ...host.ran.filter((c) => c.includes('relai-stage'))]).toEqual([])
    expect(await says(ui, 'map-plan')).toContain('PANEL_Y')
    await ui.unmount()
  })
})

describe('Pomoc: the sheet and the search', () => {
  for (const [what, files, said] of [
    ['no docs/KOMENDY.md', PLAN, 'nie można odczytać docs/KOMENDY.md'],
    ['a sheet without phrases', { ...PLAN, [KOMENDY]: sheet([row('relai-tour')], []) }, 'Ściąga komend'],
    ['a sheet with neither section', { ...PLAN, [KOMENDY]: '# KOMENDY\n' }, 'bez sekcji'],
  ] as const) test(`${what}: said once, no empty heading, the mods and the search still there`, async ($, on) => {
    world(on, files)
    for (const surface of SURFACES) {
      const ui = await open($, 60, surface)
      await onTab(ui, 'help')
      await stands(ui, 'search')
      expect(await says(ui, 'body')).toContain(said)
      for (const key of ['phrases-ready', 'phrases-fill', 'help-effects']) expect(`${key}: ${await has(ui, key)}`).toBe(`${key}: false`)
      await ui.input({ key: 'search', text: 'subagent' })
      expect(await has(ui, 'mod-relai-model-router')).toBe(true)
      await ui.input({ key: 'search', text: '' })
      await ui.unmount()
    }
  })

  test('spaces alone are no search; two words belong to one mod, not to two', async ($, on) => {
    world(on, { ...PLAN, [KOMENDY]: sheet([row('relai-tour')], PHRASES) })
    const ui = await open($)
    await onTab(ui, 'help')
    const before = await buttons(ui)
    await ui.input({ key: 'search', text: '   ' })
    expect(await buttons(ui)).toEqual(before)
    expect(before).toContain('fold-help:mods')
    await ui.input({ key: 'search', text: 'subagent keepwarm' }) // each finds a mod of its own
    expect(await has(ui, 'sheet-none')).toBe(true)
    await ui.unmount()
  })

  test('every button of the sheet and of the mods opens its own form, not just a form', async ($, on) => {
    world(on, { ...PLAN, [KOMENDY]: sheet(RELAI.map((c) => row(c.slice('relai:'.length))), PHRASES) }, { commands: ALL })
    const ui = await open($, 94, 'terminal')
    await onTab(ui, 'help', 'sheet', 'mods')
    const wrong: string[] = []
    const all = [...FORMS.map((f) => [`open-${f.command}`, f.command]), ...MODS.map((m) => [`open-mod-${m.id}`, MOD_FORMS.find((f) => f.mod === m.id)!.command])] as [string, string][]
    for (const [key, command] of all) {
      await ui.press({ key })
      const said = await says(ui, 'preview')
      if (!new RegExp(`/(relai:)?${command}(?![\\w-])`).test(said)) wrong.push(`${key}: ${said}`)
      await ui.press({ key: 'tab-help' })
    }
    expect(all.length).toBe(FORMS.length + MODS.length)
    expect(wrong).toEqual([])
    await ui.unmount()
  })

  test('what a press sends: a reading phrase once however often pressed, any other by a card, a template with the words typed', async ($, on) => {
    const host = world(on, { ...PLAN, [KOMENDY]: sheet([], PHRASES) })
    const ui = await open($)
    await onTab(ui, 'help')
    const first = ui.press({ key: 'phrase-0' })
    await ui.press({ key: 'phrase-0' }).catch(() => undefined)
    await first
    expect(host.prompts).toEqual(['kontynuujemy pracę'])
    await ui.input({ key: 'search', text: 'kończymy' }) // alone on the tab, it is still itself
    expect((await buttons(ui)).filter((k) => k.startsWith('phrase-'))).toEqual(['phrase-1'])
    await ui.press({ key: 'phrase-1' })
    expect(await says(ui, 'confirm-card')).toContain('kończymy na dziś')
    await ui.press({ key: 'confirm-no' })
    await ui.input({ key: 'search', text: '' })
    expect(await has(ui, 'phrase-2')).toBe(false) // nothing typed: no button that would send „…”
    await ui.input({ key: 'fill-2', text: 'migracji bazy' })
    await ui.press({ key: 'phrase-2' })
    expect(await says(ui, 'confirm-card')).toContain('przygotuj plan migracji bazy')
    expect(host.prompts).toEqual(['kontynuujemy pracę'])
    await ui.unmount()
  })

  test('a tile says how its phrase goes; its long effect is cut on the tile and whole in the section below', async ($, on) => {
    const effect = `${'robi to i jeszcze tamto, '.repeat(12)}KONIEC`
    world(on, { ...PLAN, [KOMENDY]: sheet([], [`| „kontynuujemy pracę" | ${effect} |`, ...PHRASES.slice(1)]) })
    for (const surface of SURFACES) {
      const ui = await open($, 60, surface)
      await onTab(ui, 'help', 'effects')
      expect(await tileSays(ui, 'phrase-0')).not.toContain('KONIEC')
      expect(await says(ui, 'effect-0')).toContain('KONIEC')
      const shown = await says(ui, 'phrases-cells')
      expect(shown.indexOf('od razu')).toBeGreaterThan(-1)
      expect(shown.indexOf('po „Tak”')).toBeGreaterThan(shown.indexOf('od razu')) // the reading one stands first
      await ui.press({ key: 'fold-help:effects' })
      await ui.unmount()
    }
  })

  test('without the relai plugin in the session: the phrases are read, none has a button, a filled one neither', async ($, on) => {
    world(on, { ...PLAN, [KOMENDY]: sheet([], PHRASES) }, { commands: ['relai-panel'] })
    for (const surface of SURFACES) {
      const ui = await open($, 60, surface)
      await onTab(ui, 'help')
      expect(await says(ui, 'phrases-ready')).toContain('kontynuujemy pracę')
      await ui.input({ key: 'fill-2', text: 'migracji' })
      expect(await says(ui, 'phrases-fill')).toContain('przygotuj plan migracji')
      expect((await buttons(ui)).filter((k) => k.startsWith('phrase-'))).toEqual([])
      await ui.unmount()
    }
  })
})

describe('the heaviest map with a card waiting', () => {
  const others = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`${CWD}/docs/${i < 6 ? 'plany' : 'archiwum/plany'}/P${i}/STATUS.md`, statusOf(`P${i}`, stagesOf(7, (k) => `Etap ${k} planu P${i}`))]))
  const runs = Object.assign({}, ...[0, 1, 2].map((i) => crew(8, undefined, `2026-12-1${i}_100000`))) as Record<string, string>
  const heavy = { ...PLAN, ...others, ...runs, [STATUS_X]: planOf('PANEL_X', ...Array.from({ length: 10 }, (_, k) => (k < 7 ? CLOSED : READY))) }
  for (const columns of [31, 94]) for (const folds of [['active', 'open'], ['crew', 'archive'], ['active', 'open', 'crew', 'archive']]) test(`the tab and "Tak" stand with ${folds.join(', ')} open (${columns})`, async ($, on) => {
    world(on, heavy)
    if (!(await isDrawingEngine($))) return
    const ui = await open($, columns)
    await onTab(ui, 'map')
    for (const [id, count] of [['active', 'Etapy planu 10'], ['open', 'Inne plany 6'], ['crew', 'Przebiegi załogi 3'], ['archive', columns < 43 ? 'Archiwum 24' : 'Archiwum planów 24']] as const) expect(JSON.stringify(await ui.find({ key: `map-${id}` }))).toContain(count) // the data is seen: a narrow heading keeps its number in its alt
    await ui.press({ key: 'map-start' })
    for (const id of folds) await ui.press({ key: `fold-map:${id}` })
    await stands(ui, 'confirm-yes')
    if (folds.includes('crew')) expect(await taskSays(ui, '2026-12-12_100000/t8')).toContain('Zadanie numer 8')
    if (folds.includes('archive')) expect(await rowSays(ui, 'plan', 'P13')).toContain('1 z 7')
    within(await ui.drawn())
    await ui.unmount()
  })
})

// RED on the code of 2026-12-24: each names a fault the tester found and did not mend.
describe('faults found', () => {
  test('a command typed as the mod\'s own row shows it, with its slash, finds the mod', async ($, on) => {
    world(on)
    const ui = await open($)
    await onTab(ui, 'help', 'mods')
    expect(await says(ui, 'mod-relai-browser')).toContain('/relai-browser')
    await ui.input({ key: 'search', text: '/relai-browser' })
    expect(await has(ui, 'mod-relai-browser')).toBe(true)
    await ui.unmount()
  })

  test('a STATUS.md that cannot be read is not "no plan": the map does not say CLAUDE.md names none', async ($, on) => {
    const { [STATUS_X]: _gone, ...files } = PLAN
    world(on, files)
    const ui = await open($)
    await onTab(ui, 'map')
    expect(await says(ui, 'map-session')).toContain('nie można odczytać docs/plany/PANEL_X/STATUS.md')
    expect(await says(ui, 'map-plan')).not.toContain('mówi „brak” albo jej nie ma')
    await ui.unmount()
  })

  test('forty stages, four crew runs, thirty other plans, all open with a card: the tab the desktop gets is within its own limit', async ($, on) => {
    const plans = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`${CWD}/docs/${i < 2 ? 'plany' : 'archiwum/plany'}/P${i}/STATUS.md`, statusOf(`P${i}`, stagesOf(7, (k) => `Etap ${k} planu P${i}`))]))
    const runs = Object.assign({}, ...[0, 1, 2, 3].map((i) => crew(6, (k) => `Zadanie numer ${k} z opisem`, `2026-12-1${i}_100000`))) as Record<string, string>
    world(on, { ...PLAN, ...plans, ...runs, [STATUS_X]: planOf('PANEL_X', ...Array.from({ length: 40 }, (_, k) => (k < 37 ? CLOSED : READY))) })
    if (!(await isDrawingEngine($))) return
    const ui = await open($, 94)
    await onTab(ui, 'map')
    await ui.press({ key: 'map-start' })
    for (const id of ['active', 'open', 'crew', 'archive']) await ui.press({ key: `fold-map:${id}` })
    within(await ui.drawn())
    await ui.unmount()
  })

  test('a plan standing both in docs/plany and in the archive: no button key twice, each row opens its own', async ($, on) => {
    world(on, { ...PLAN, [STATUS_Y]: planOf('PANEL_Y', CLOSED, 'W TOKU'), [`${CWD}/docs/archiwum/plany/PANEL_Y/STATUS.md`]: planOf('PANEL_Y', CLOSED, CLOSED) })
    const ui = await open($)
    await onTab(ui, 'map', 'open', 'archive')
    expect(twice(await buttons(ui))).toEqual([])
    await ui.unmount()
  })
})
