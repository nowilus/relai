import { heard } from './costs-fixture'
import { pressDoc } from './documents-fixture'
import { wordsOf } from './drawn-fixture'
import { describe, expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On } from 'claude-code'
import { crewTasksPath } from './core/decisions.mjs'
import { parseRecords, serializeRecords, stepRecord } from './core/measure.mjs'
import { MUTED_FILE, PRICE_FILE, PRICING, serializePriceFile } from './core/pricing.mjs'

// The panel's data (plan USPRAWNIENIA_PANELU, E2): nothing measured is lost, a file the panel cannot
// read is never written over, the figures name the right price list, and a tab reckons again only
// what moved. Each test names the finding it holds (C1-n of ROZPOZNANIE/C_kod.md, C3 for speed) and
// failed on the code before E2, the controls aside. Proof by effect: what stands on the stub disk.

// The pricing page cut to one model, its cells as the page writes them
const cell = (usd: number) => `<td><div>$${usd}<!-- --> <span>/ MTok</span></div></td>`
const PAGE = '<html><table><thead><tr><th>Name</th><th>Input</th><th>Output</th><th>5m writes</th><th>1h writes</th><th>Hits and refreshes</th></tr></thead>'
  + `<tbody><tr><td rowSpan="1"><div><a href="/docs/x">Claude Fable 5.1</a><span>opis</span></div></td>${[10, 50, 12.5, 20, 0.25].map(cell).join('')}</tr></tbody></table></html>`

type Engine = Parameters<TestBody>[0]
type Ui = Pick<Awaited<ReturnType<Engine['ui']['mount']>>, 'find' | 'press' | 'unmount'>

const CWD = 'C:/proj'
const NOW = new Date(2027, 0, 9, 12, 0).getTime()
const MINE = 'session-1'
const DIR = `${CWD}/.claude/relai/pomiary`
const FILE = `${DIR}/2027-01-08-${MINE}.jsonl`
const PRICES = `${CWD}/${PRICE_FILE}`
const MERGES = `${CWD}/.claude/relai/panel/scalenia.json`
const RUN = '2027-01-09_110000'
const OLD_RUN = '2027-01-07_110000'
const PROMPT = `${CWD}/docs/plany/PANEL_X/PROMPT_ETAP_2.md`
const STATUS_FILE = `${CWD}/docs/plany/PANEL_X/STATUS.md`
const TASKS = JSON.stringify([{ id: 'a', title: 'Kod', files: [], dependsOn: [] }, { id: 'b', title: 'Testy', files: [], dependsOn: [] }])
const tasksOf = (run: string) => `${CWD}/${crewTasksPath(run)}`

const rec = (session: string, turn: string, model = 'claude-opus-5-5', output = 50_000) => stepRecord({
  session, turn, index: 0, agent: null, model, at: NOW - 3_600_000, stage: null, task: null,
  usage: { input_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0, output_tokens: output, model },
})

const BASE: Record<string, string> = {
  [`${CWD}/docs/USTAWIENIA.md`]: '# USTAWIENIA\n\nWersja RelAI: 3.12.0\n',
  [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: [PANEL_X](docs/plany/PANEL_X/STATUS.md) — w toku.\n',
  [STATUS_FILE]: ['# STATUS', '', '[PLAN.html](PLAN.html) · **ZAAKCEPTOWANY 2027-01-01**', '', '| Etap | Nazwa | Status | Prompt | Uwagi |', '|---|---|---|---|---|', '| E2 | Dane | W TOKU | [p](PROMPT_ETAP_2.md) | |'].join('\n'),
  [PROMPT]: '- [x] jeden\n- [ ] dwa\n- [ ] trzy\n',
  [`${CWD}/docs/STATE.md`]: '# STATE\n',
  [FILE]: serializeRecords([rec(MINE, 'dawna')]),
  [`${DIR}/2027-01-05-inna.jsonl`]: serializeRecords([rec('inna', 't1')]),
}

function world(on: On, given: Record<string, string> = BASE) {
  const disk: Record<string, string> = { ...given }
  const locked = new Set<string>() // files that are there and will not open
  const reads: string[] = []
  const who = { id: MINE } // /clear changes it, with no session.start
  const net = { answer: () => Promise.resolve({ status: 503, text: '' }), fetches: 0 }
  const key = (path: string) => path.replace(/\\/g, '/')
  const clock = mock.clock(on, { now: NOW })
  mock.store(on, {})
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: CWD }))
  on('session.id', () => ({ value: who.id }))
  on('session.model', () => ({ value: 'claude-opus-5-5' }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { tokens: 1000 } as never, rateLimits: [], cost: { usd: 0 } } }))
  on('fs.exists', ($, e) => ({ value: key(e.path) in disk || Object.keys(disk).some((p) => p.startsWith(key(e.path) + '/')) }))
  on('fs.read', ($, e) => {
    reads.push(key(e.path))
    if (locked.has(key(e.path))) return { deny: 'EBUSY plik zajęty' }
    return key(e.path) in disk ? { value: disk[key(e.path)] ?? '' } : { deny: 'ENOENT ' + e.path }
  })
  const timeOf = (text: string) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
  on('fs.stat', ($, e) => (key(e.path) in disk ? { value: { kind: 'file' as const, size: (disk[key(e.path)] ?? '').length, mtimeMs: timeOf(disk[key(e.path)] ?? ''), isLink: false } } : { deny: 'ENOENT ' + e.path }))
  on('fs.write', ($, e) => { disk[key(e.path)] = e.text; return { value: undefined } })
  on('fs.list', ($, e) => {
    const dir = key(e.path ?? '') + '/'
    const names = new Map<string, 'file' | 'dir'>()
    for (const p of Object.keys(disk).filter((x) => x.startsWith(dir))) {
      const rest = p.slice(dir.length)
      const cut = rest.indexOf('/')
      names.set(cut < 0 ? rest : rest.slice(0, cut), cut < 0 ? 'file' : 'dir')
    }
    return { value: [...names].map(([name, kind]) => ({ name, kind, size: (disk[dir + name] ?? '').length, mtimeMs: timeOf(disk[dir + name] ?? ''), isLink: false })) }
  })
  on('http.fetch', async () => {
    net.fetches += 1
    const r = await net.answer()
    return { value: { status: r.status, ok: r.status === 200, headers: {}, text: r.text } }
  })
  on('command.list', () => ({ value: [] }))
  on('process.run', ($, e) => ({ value: { exitCode: 0, stdout: e.argv.includes('ls-files') ? 'docs/STATE.md\n' : '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } as never }))
  on('env.get', () => ({ value: undefined }))
  on('ui.open', () => ({ value: { isPlaced: true as const } }))
  on('turn.step', async function* ($, e) {
    return { turnId: e.turnId, index: e.index, answer: '', toolUses: [], stopReason: 'end_turn', usage: { input_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0, output_tokens: 50_000, model: 'claude-opus-5-5' } } as never
  })
  on('turn.complete', ($, e) => ({ text: e.answer }))
  return { disk, locked, reads, net, clock, who }
}

const pane = {
  component: 'Pane' as const, requestId: 'relai-panel',
  props: { title: 'RelAI', isFocused: true, bodyColumns: 100, placement: 'dock' as const, scroll: { offset: 0, bodyRows: 60 }, view: {} },
}
const start = ($: Engine) => $.session.start({ cwd: CWD, surface: 'desktop', isInteractive: true })
async function open($: Engine, tab: string) {
  await start($)
  await $.command.run({ command: 'relai-panel' } as never)
  const ui = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...pane })
  await ui.press({ key: 'tab-' + tab })
  return ui
}
async function turn($: Engine, turnId: string) {
  const s = $.turn.step({ turnId, index: 0, model: 'claude-opus-5-5', messageCount: 1 } as never)
  for await (const _chunk of s) { /* the chunks are the engine's */ }
  await s.result
  await $.turn.complete({ turnId, reason: 'completed', answer: '' } as never)
}
const textAt = async (ui: Ui, key: string) => (await ui.find({ key }))?.text ?? ''
const allOf = async (ui: Ui) => heard((await ui.drawn()) as never) // the words of the drawings too
const turnsIn = (text: string | undefined) => parseRecords(text ?? null).records.map((r) => r.turn).sort()

describe('the measurements of one session in two windows (C1-5)', () => {
  test('C1-5: what the other window added to the file stays through this window’s write', async ($, on) => {
    const { disk } = world(on)
    await start($)
    await turn($, 'moja-1')
    disk[FILE] = serializeRecords([...parseRecords(disk[FILE] ?? null).records, rec(MINE, 'obca-1'), rec(MINE, 'obca-2')])
    await turn($, 'moja-2')
    expect(turnsIn(disk[FILE])).toEqual(['dawna', 'moja-1', 'moja-2', 'obca-1', 'obca-2'])
  })

  test('C1-5: a file that will not open is not written over, the costs say so, and the next turn writes both', async ($, on) => {
    const { disk, locked } = world(on)
    locked.add(FILE)
    await start($)
    const before = disk[FILE]
    await turn($, 'moja-1')
    expect(disk[FILE]).toBe(before)
    expect(Object.keys(disk).filter((p) => p.includes(MINE)).length).toBe(1) // no second file beside it
    const ui = await open($, 'costs')
    expect(await textAt(ui, 'write-error')).toContain('nie da się odczytać')
    expect(disk[FILE]).toBe(before)
    locked.clear()
    await turn($, 'moja-2')
    expect(turnsIn(disk[FILE])).toEqual(['dawna', 'moja-1', 'moja-2'])
    expect(await ui.find({ key: 'write-error' })).toBeUndefined()
    await ui.unmount()
  })

  test('C1-5: a file that locks in the middle of a session keeps what it holds', async ($, on) => {
    const { disk, locked } = world(on)
    await start($)
    await turn($, 'moja-1')
    disk[FILE] = serializeRecords([...parseRecords(disk[FILE] ?? null).records, rec(MINE, 'obca-1')])
    const before = disk[FILE]
    locked.add(FILE)
    await turn($, 'moja-2')
    expect(disk[FILE]).toBe(before)
    locked.clear()
    await turn($, 'moja-3')
    expect(turnsIn(disk[FILE])).toEqual(['dawna', 'moja-1', 'moja-2', 'moja-3', 'obca-1'])
  })

  const ofSession = (disk: Record<string, string>, id: string) => turnsIn(Object.entries(disk).find(([p]) => p.endsWith(`-${id}.jsonl`))?.[1])

  test('C1-5: the costs opened right after /clear do not drop what the locked file still waits for', async ($, on) => {
    const { disk, locked, who } = world(on)
    const ui = await open($, 'help')
    await turn($, 'moja-1')
    locked.add(FILE)
    await turn($, 'moja-2')
    who.id = 'session-2'
    await ui.press({ key: 'tab-costs' })
    locked.clear()
    await turn($, 'nowa-1')
    expect(ofSession(disk, MINE)).toEqual(['dawna', 'moja-1', 'moja-2'])
    expect(ofSession(disk, 'session-2')).toEqual(['nowa-1'])
    await ui.unmount()
  })

  test('C1-5: a session come back to takes its waiting records along', async ($, on) => {
    const { disk, locked, who } = world(on)
    await start($)
    locked.add(FILE)
    await turn($, 'moja-1')
    who.id = 'session-2'
    await turn($, 'nowa-1')
    who.id = MINE
    await turn($, 'moja-2')
    locked.clear()
    await turn($, 'moja-3')
    expect(ofSession(disk, MINE)).toEqual(['dawna', 'moja-1', 'moja-2', 'moja-3'])
    expect(ofSession(disk, 'session-2')).toEqual(['nowa-1'])
  })

  test('control: no file yet is no obstacle, the first turn makes it', async ($, on) => {
    const files = Object.fromEntries(Object.entries(BASE).filter(([p]) => !p.startsWith(DIR)))
    const { disk } = world(on, files)
    await start($)
    await turn($, 'moja-1')
    expect(turnsIn(disk[`${DIR}/2027-01-09-${MINE}.jsonl`])).toEqual(['moja-1'])
  })
})

describe('the price list (C1-6, C1-16, the card)', () => {
  const saved = (from: number, date: string) => serializePriceFile([], { date, source: 'test', from, models: { 'claude-opus-5-5': { input: 4, output: 20 } } })

  test('C1-6: a list saved on 2026-10-09 is older than the built-in one: its date is not shown, no update is urged', async ($, on) => {
    world(on, { ...BASE, [PRICES]: saved(Date.UTC(2026, 9, 9), '2026-10-09') })
    const ui = await open($, 'costs')
    const head = await allOf(ui)
    expect(head).toContain(`cennika API z ${PRICING.date}`)
    expect(head).not.toContain('2026-10-09')
    expect(head).not.toContain('Cennik wymaga uwagi')
    await ui.unmount()
  })

  test('C1-6, control: a list saved after the built-in one is the one shown', async ($, on) => {
    world(on, { ...BASE, [PRICES]: saved(PRICING.from + 1000, '2027-01-02') })
    const ui = await open($, 'costs')
    expect(await allOf(ui)).toContain('cennika API z 2027-01-02')
    await ui.unmount()
  })

  const UNPRICED = { ...BASE, [FILE]: serializeRecords([rec(MINE, 'dawna', 'claude-nieznany-1-0')]) }
  const unfold = async (ui: Ui) => { if (!await ui.find({ key: 'cost-pricing' })) await ui.press({ key: 'fold-costs:pricing' }) }

  test('C1-16: a reminder muted by "Nie" is still muted in the next session, until the list’s date moves', async ($, on) => {
    const { disk } = world(on, UNPRICED)
    const ui = await open($, 'costs')
    await unfold(ui)
    expect(await textAt(ui, 'cost-pricing')).toContain('claude-nieznany-1-0 — 1 rekord bez ceny')
    await ui.press({ key: 'pr-update' })
    await ui.press({ key: 'confirm-no' })
    expect(await textAt(ui, 'cost-pricing')).toContain('wyciszone do zmiany daty cennika')
    await ui.unmount()
    expect(JSON.parse(disk[`${CWD}/${MUTED_FILE}`] ?? 'null')).toEqual({ v: 1, models: { 'claude-nieznany-1-0': PRICING.date } })
  })

  test('C1-16: "Nie" mutes the models the card named, not one met while it waited', async ($, on) => {
    const { disk } = world(on, UNPRICED)
    const ui = await open($, 'costs')
    await unfold(ui)
    await ui.press({ key: 'pr-update' })
    disk[`${DIR}/2027-01-06-druga.jsonl`] = serializeRecords([rec('druga', 't1', 'claude-inny-1-0')])
    await ui.press({ key: 'confirm-no' })
    expect(JSON.parse(disk[`${CWD}/${MUTED_FILE}`] ?? 'null')).toEqual({ v: 1, models: { 'claude-nieznany-1-0': PRICING.date } })
    await ui.unmount()
  })

  test('C1-16: "Nie" on a card that named no model mutes nothing and does not say it did', async ($, on) => {
    const { disk } = world(on)
    const ui = await open($, 'costs')
    await unfold(ui)
    await ui.press({ key: 'pr-update' })
    await ui.press({ key: 'confirm-no' })
    const said = await textAt(ui, 'sent')
    expect(said).toContain('cennik nietknięty')
    expect(said).not.toContain('wyciszone')
    expect(disk[`${CWD}/${MUTED_FILE}`]).toBeUndefined()
    await ui.unmount()
  })

  test('C1-16: a muted file that will not open stands as it was, and the pane says so', async ($, on) => {
    const kept = JSON.stringify({ v: 1, models: { 'claude-dawny-1-0': PRICING.date } })
    const { disk, locked } = world(on, { ...UNPRICED, [`${CWD}/${MUTED_FILE}`]: kept })
    locked.add(`${CWD}/${MUTED_FILE}`)
    const ui = await open($, 'costs')
    await unfold(ui)
    await ui.press({ key: 'pr-update' })
    await ui.press({ key: 'confirm-no' })
    expect(disk[`${CWD}/${MUTED_FILE}`]).toBe(kept)
    expect(await textAt(ui, 'sent')).toContain('wyciszenia nie zapisano')
    await ui.unmount()
  })

  for (const [name, date, isMuted] of [['the same date: muted', PRICING.date, true], ['an older date: reminded again', '2026-12-21', false]] as const) {
    test(`C1-16: a session that starts with the muted file, ${name}`, async ($, on) => {
      world(on, { ...UNPRICED, [`${CWD}/${MUTED_FILE}`]: JSON.stringify({ v: 1, models: { 'claude-nieznany-1-0': date } }) })
      const ui = await open($, 'costs')
      await unfold(ui)
      const box = await textAt(ui, 'cost-pricing')
      expect(box.includes('wyciszone do zmiany daty cennika')).toBe(isMuted)
      expect(box.includes('1 rekord bez ceny')).toBe(!isMuted)
      await ui.unmount()
    })
  }

  test('the card: a reload while the page was read leaves a "Tak" that reads it again', async ($, on) => {
    // What a reload leaves behind: the card in its second step, and no module reading for it (P-083)
    const card = { id: 'karta-cennik-9', title: 'Zaktualizować cennik?', facts: [], question: 'Pobrać?', actions: [], state: 'second', fetch: 'https://platform.claude.com/docs/en/about-claude/pricing', second: { question: 'Czytam stronę cennika…', facts: [] } }
    let held: unknown = card
    let version = 1
    on('state.get', ($, e, next) => ((e as { key?: string }).key === 'confirm' ? { value: { value: held, version } } as never : next(e)))
    on('state.set', ($, e, next) => {
      const x = e as unknown as { key?: string, value?: unknown }
      if (x.key !== 'confirm') return next(e)
      held = x.value
      version += 1
      return { value: { isSet: true, version } } as never
    })
    const { net } = world(on, UNPRICED)
    const ui = await open($, 'costs')
    const shown = await textAt(ui, 'confirm-card')
    expect(shown).toContain('Przeczytać ją jeszcze raz?')
    expect(shown).not.toContain('Czytam stronę')
    await ui.press({ key: 'confirm-yes' })
    expect(net.fetches).toBe(1)
    expect(held).toBe(null) // answered 503: the card ends in words
    expect(await textAt(ui, 'sent')).toContain('503')
    await ui.unmount()
  })

  test('the card: whatever fails after the page was read takes the card away and says why', async ($, on) => {
    // The engine refuses the one write that would turn the card to what the page brought
    let refused = 0
    on('state.set', ($, e, next) => {
      const x = e as unknown as { key?: string, value?: { actions?: unknown[] } | null }
      if (x.key === 'confirm' && x.value?.actions?.length) { refused += 1; return { deny: 'silnik nie przyjął karty' } as never }
      return next(e)
    })
    const { net, disk } = world(on, UNPRICED)
    const ui = await open($, 'costs')
    if (!await ui.find({ key: 'pr-update' })) await ui.press({ key: 'fold-costs:pricing' })
    await ui.press({ key: 'pr-update' })
    net.answer = () => Promise.resolve({ status: 200, text: PAGE })
    await ui.press({ key: 'confirm-yes' })
    expect(refused).toBeGreaterThan(0)
    expect(await ui.find({ key: 'confirm-card' })).toBeUndefined()
    expect(await textAt(ui, 'sent')).toContain('Nie zaktualizowano cennika')
    expect(PRICES in disk).toBe(false)
    await ui.unmount()
  })
})

describe('documents, merges and the crew', () => {
  test('C1-12: a document git does not track is on top as new, and its window says there is nothing to compare', async ($, on) => {
    world(on)
    const ui = await open($, 'docs')
    expect(wordsOf(await ui.find({ key: 'docs-controls' }))).toContain('Zmienione: 1')
    expect(wordsOf(await ui.find({ key: 'docs-tiles-box' }))).toContain('nowy')
    await pressDoc(ui, 'docs/STATE.md')
    await ui.press({ key: 'dw-diff-btn' }) // it opens on its content (U7)
    expect(await textAt(ui, 'doc-window')).toContain('jeszcze poza gitem')
    await ui.unmount()
  })

  const CREW = { ...BASE, [tasksOf(RUN)]: TASKS }
  const mergeBoth = async (ui: Ui) => {
    if (!await ui.find({ key: `pick-${RUN}/a` })) await ui.press({ key: 'fold-map:crew' })
    for (const id of ['a', 'b']) await ui.press({ key: `pick-${RUN}/${id}` })
    await ui.press({ key: `merge-${RUN}` })
  }

  for (const [name, text, isLocked] of [['broken', '{"v":1,"groups":[{"id":"g1"', false], ['one that will not open', '{"v":1,"groups":[]}', true]] as const) {
    test(`C1-23: a merge file, ${name}, stands as it was after "Scal zaznaczone", and the pane says why`, async ($, on) => {
      const { disk, locked } = world(on, { ...CREW, [MERGES]: text })
      if (isLocked) locked.add(MERGES)
      const ui = await open($, 'map')
      await mergeBoth(ui)
      expect(disk[MERGES]).toBe(text)
      const said = await textAt(ui, 'sent')
      expect(said).toContain('✗')
      expect(said).toContain('nie nadpisuje')
      if (!isLocked) expect(await textAt(ui, 'merges-broken')).toContain('uszkodzony')
      await ui.unmount()
    })
  }

  const OTHERS = JSON.stringify({ v: 1, groups: [{ id: 'g1', run: 'inny', tasks: ['x', 'y'], name: null, stage: null }] })
  for (const [name, drawn, isLocked] of [
    ['locked when the map was drawn', OTHERS, true], ['broken then and mended since', '{"v":1,"groups":[{"id":"g1"', false],
    ['changed since by another window', '{"v":1,"groups":[]}', false],
  ] as const) {
    test(`C1-23: a merge file ${name} keeps its merges; the second press adds to them`, async ($, on) => {
      const { disk, locked } = world(on, { ...CREW, [MERGES]: drawn })
      if (isLocked) locked.add(MERGES)
      const ui = await open($, 'map')
      if (!await ui.find({ key: `pick-${RUN}/a` })) await ui.press({ key: 'fold-map:crew' })
      for (const id of ['a', 'b']) await ui.press({ key: `pick-${RUN}/${id}` })
      locked.clear()
      disk[MERGES] = OTHERS
      await ui.press({ key: `merge-${RUN}` })
      expect(disk[MERGES]).toBe(OTHERS)
      expect(await textAt(ui, 'sent')).toContain('zmienił się od narysowania')
      await ui.press({ key: `merge-${RUN}` })
      expect(JSON.parse(disk[MERGES] ?? '{}').groups.map((g: { tasks: string[] }) => g.tasks)).toEqual([['x', 'y'], ['a', 'b']])
      await ui.unmount()
    })
  }

  test('C1-23, control: with no merge file the same press writes one', async ($, on) => {
    const { disk } = world(on, CREW)
    const ui = await open($, 'map')
    await mergeBoth(ui)
    expect(JSON.parse(disk[MERGES] ?? '{}').groups[0].tasks).toEqual(['a', 'b'])
    await ui.unmount()
  })

  test('C1-24: a crew planned two days ago and never started leaves "Teraz" to the stage', async ($, on) => {
    world(on, { ...BASE, [tasksOf(OLD_RUN)]: TASKS })
    const ui = await open($, 'now')
    const now = wordsOf(await ui.find({ key: 'relai-pane' }))
    expect(now).toContain('1 z 3')
    expect(now).not.toContain(OLD_RUN)
    await ui.unmount()
  })
})

describe('a tab reckons again only what moved (C3)', () => {
  const priceReads = (reads: string[]) => reads.filter((p) => p === PRICES).length
  const sessionReads = (reads: string[]) => reads.filter((p) => p.endsWith('-inna.jsonl')).length

  test('C3: other tabs pressed and the costs opened again: not reckoned anew while nothing moved', async ($, on) => {
    const { reads } = world(on)
    const ui = await open($, 'help')
    reads.length = 0 // "Teraz", the tab the pane opens on, has its own read of the prices
    await ui.press({ key: 'tab-costs' })
    expect(priceReads(reads)).toBe(2) // once for what was spent, once for what was saved: two tabs before E6
    for (const tab of ['docs', 'help', 'costs', 'costs']) await ui.press({ key: 'tab-' + tab })
    expect(await allOf(ui)).toContain('Zmierzone przez panel')
    expect(priceReads(reads)).toBe(4) // the costs none again; the ledger of savings is read at each opening, as its own tab did
    await ui.unmount()
  })

  test('C3, control: what moved meanwhile shows — another session’s file, a saved list, a turn', async ($, on) => {
    const { reads, disk } = world(on)
    const ui = await open($, 'help')
    reads.length = 0
    await ui.press({ key: 'tab-costs' })
    disk[`${DIR}/2027-01-05-inna.jsonl`] = serializeRecords([rec('inna', 't1'), rec('inna', 't2')])
    await ui.press({ key: 'tab-help' })
    await ui.press({ key: 'tab-costs' })
    expect(priceReads(reads)).toBe(4)
    disk[PRICES] = serializePriceFile([], { date: '2027-01-02', source: 'test', from: PRICING.from + 1, models: { 'claude-opus-5-5': { input: 4, output: 40 } } })
    await ui.press({ key: 'tab-help' })
    await ui.press({ key: 'tab-costs' })
    // Three records measured under the saved list: 50 000 tokens at $40 each, the other session's too
    expect(await allOf(ui)).toContain('cennika API z 2027-01-02')
    expect(await allOf(ui)).toContain('Zmierzone przez panel: $2.00')
    await turn($, 'moja-1')
    expect(await allOf(ui)).toContain('Zmierzone przez panel: $4.00')
    await ui.unmount()
  })

  for (const [name, path, there] of [
    ['another session’s file', `${DIR}/2027-01-05-inna.jsonl`, BASE[`${DIR}/2027-01-05-inna.jsonl`] ?? ''],
    ['the saved price list', PRICES, serializePriceFile([], { date: '2027-01-02', source: 'test', from: PRICING.from + 1, models: { 'claude-opus-5-5': { input: 4, output: 40 } } })],
  ] as const) {
    test(`C3: ${name}, locked while the costs were read, is read when the tab is opened again`, async ($, on) => {
      const { locked } = world(on, { ...BASE, [path]: there })
      locked.add(path)
      const ui = await open($, 'costs')
      const short = await allOf(ui)
      locked.clear()
      await ui.press({ key: 'tab-help' })
      await ui.press({ key: 'tab-costs' })
      expect(await allOf(ui)).not.toBe(short)
      await ui.unmount()
    })
  }

  test('C3: a closed session is read once, whatever the tabs and the turns; its sum stays in the project’s', async ($, on) => {
    const { reads } = world(on)
    const ui = await open($, 'costs')
    for (const tab of ['map', 'costs']) await ui.press({ key: 'tab-' + tab })
    await turn($, 'moja-1')
    await ui.press({ key: 'tab-map' })
    expect(sessionReads(reads)).toBe(1)
    await ui.unmount()
  })

  test('C3: "Teraz" reads STATUS.md of the active plan once a refresh', async ($, on) => {
    const { reads } = world(on)
    const ui = await open($, 'help')
    const before = reads.filter((p) => p === STATUS_FILE).length
    await ui.press({ key: 'tab-now' })
    expect(wordsOf(await ui.find({ key: 'now-card' }))).toContain('1 z 3')
    expect(reads.filter((p) => p === STATUS_FILE).length - before).toBe(1)
    await ui.unmount()
  })
})
