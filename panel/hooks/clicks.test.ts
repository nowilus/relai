import { heard } from './costs-fixture'
import { wordsOf } from './drawn-fixture'
import { describe, expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On } from 'claude-code'
import { FORMS } from './core/commands.mjs'
import { TABS } from './pane-parts'
import { fileName, serializeRecords, stepRecord } from './core/measure.mjs'
import { pressCommand } from './commands-fixture'

// Clicks and what the pane says of them (plan USPRAWNIENIA_PANELU, E1): a press does its work once,
// its sentence carries the right sign, and what could not be done is said. Each test names the
// finding it holds (C1-n and C2 of ROZPOZNANIE/C_kod.md, B3-n of B_ux.md); every one of them failed
// on relai-panel 0.25.0. Proof by effect: what reached the engine stubs beneath the plugin.

type Engine = Parameters<TestBody>[0]
type Ui = Pick<Awaited<ReturnType<Engine['ui']['mount']>>, 'find' | 'press' | 'select' | 'input' | 'unmount'>

const CWD = 'C:/proj'
const NOW = new Date(2026, 9, 9, 12, 0).getTime()
const RUN = '2026-10-09_130000'
const TASKS_FILE = `${CWD}/.claude/relai/work/CREW/${RUN}/zadania.json`
const MANIFEST = `${CWD}/.claude/relai/work/CREW/${RUN}/manifest.json`
const MERGES = `${CWD}/.claude/relai/panel/scalenia.json`
const STATUS_FILE = `${CWD}/docs/plany/PANEL_X/STATUS.md`
const MODELS = [
  'list-date: 2026-12-21', '',
  'strong: Opus 5.6 | alias: opus | id: claude-opus-5-6 | family: claude',
  'balanced: Sonnet 5.6 | alias: sonnet | id: claude-sonnet-5-6 | family: claude',
].join('\n')
const status = (e2: string, e3: string, model = 'Opus, w Claude Code') => [
  '# STATUS — plan PANEL_X', '',
  `[PLAN.html](PLAN.html) · **ZAAKCEPTOWANY 2026-10-08** · model wykonawczy: ${model}`, '',
  '| Etap | Nazwa | Status | Prompt | Uwagi |', '|---|---|---|---|---|',
  '| E1 | Szkielet | ZREALIZOWANY 2026-10-08 | — | |',
  `| E2 | Decyzje | ${e2} | — | |`,
  `| E3 | Mapa | ${e3} | — | |`,
].join('\n')
const KOMENDY = [
  '# KOMENDY', '', '## Komendy', '', '| Komenda | Co robi | Kiedy |', '|---|---|---|', '| `/relai-tour` | oprowadza | na start |', '',
  '## Frazy, które działają', '', '| Powiesz | Co się stanie |', '|---|---|',
  '| „sprawdź status" | krótki raport |',
  '| „zapisz pracę" | testy i **commit** lokalny |',
  '| „przygotuj plan…" | powstaje plan |',
  '| „zrób coś nowego" | fraza spoza znanych |',
].join('\n')
const TASKS = JSON.stringify([
  { id: 'a', title: 'Kod', files: ['src/a.js'], dependsOn: [], role: 'coder', runtime: 'claude-code', model: '', done: 'node --test przechodzi', priorytet: { waga: 3 } },
  { id: 'b', title: 'Testy', files: ['test/a.test.js'], dependsOn: ['a'], role: 'tester', runtime: 'claude-code' },
], null, 1)

const FILES: Record<string, string> = {
  [`${CWD}/docs/USTAWIENIA.md`]: '# USTAWIENIA\n\nWersja RelAI: 3.12.0\n',
  [`${CWD}/docs/KOMENDY.md`]: KOMENDY,
  [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: [PANEL_X](docs/plany/PANEL_X/STATUS.md) — w toku.\n',
  [STATUS_FILE]: status('GOTOWY DO STARTU', 'OCZEKUJE'),
  [`${CWD}/.claude/relai/MODELE-claude-code.md`]: MODELS,
}

type Listed = { name: string, description: string, source: 'plugin', plugin?: string }
type Host = {
  model?: string, tools?: string[], commands?: Listed[], copied?: boolean
  refuseWrite?: string // a path whose write the disk refuses
  failCommand?: string // a command that throws
  hold?: Promise<unknown> // a command that waits for this before it ends
  clean?: { exitCode: number, stdout: string } | 'throws'
}

function world(on: On, files: Record<string, string> = FILES, host: Host = {}) {
  const disk: Record<string, string> = { ...files }
  const calls = { commands: [] as string[], prompts: [] as string[], writes: [] as string[], processes: [] as string[][], opens: [] as string[], registered: [] as Record<string, unknown>[] }
  const key = (path: string) => path.replace(/\\/g, '/')
  const clock = mock.clock(on, { now: NOW })
  mock.store(on, {})
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: CWD }))
  on('session.id', () => ({ value: 'session-1' }))
  on('session.model', () => ({ value: host.model ?? 'claude-opus-5-6' }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { tokens: 1000 } as never, rateLimits: [], cost: { usd: 0 } } }))
  on('fs.exists', ($, e) => ({ value: key(e.path) in disk || Object.keys(disk).some((p) => p.startsWith(key(e.path) + '/')) }))
  on('fs.read', ($, e) => (key(e.path) in disk ? { value: disk[key(e.path)] ?? '' } : { deny: 'ENOENT ' + e.path }))
  on('fs.stat', ($, e) => (key(e.path) in disk ? { value: { kind: 'file' as const, size: (disk[key(e.path)] ?? '').length, mtimeMs: 0, isLink: false } } : { deny: 'ENOENT ' + e.path }))
  on('fs.write', ($, e) => {
    if (host.refuseWrite !== undefined && key(e.path).includes(host.refuseWrite)) return { deny: 'EBUSY dysk zajęty' }
    disk[key(e.path)] = e.text
    calls.writes.push(key(e.path))
    return { value: undefined }
  })
  on('fs.list', ($, e) => {
    const dir = key(e.path ?? '') + '/'
    const names = new Map<string, 'file' | 'dir'>()
    for (const p of Object.keys(disk).filter((x) => x.startsWith(dir))) {
      const rest = p.slice(dir.length)
      const cut = rest.indexOf('/')
      names.set(cut < 0 ? rest : rest.slice(0, cut), cut < 0 ? 'file' : 'dir')
    }
    return { value: [...names].map(([name, kind]) => ({ name, kind, size: 1, mtimeMs: 0, isLink: false })) }
  })
  on('command.list', () => ({ value: [...FORMS.map((f) => ({ name: 'relai:' + f.command, description: 'opis', source: 'plugin' as const })), ...(host.commands ?? [])] }))
  on('command.register', ($, e, next) => { calls.registered.push({ ...(e as unknown as Record<string, unknown>) }); return next(e) })
  on('command.run', async ($, e) => {
    if (host.failCommand === e.command) throw new Error('strażnik: zły próg')
    calls.commands.push(`${e.command} ${e.args ?? ''}`.trim())
    if (host.hold && e.command !== 'relai-panel') await host.hold
    return { text: 'ok' }
  })
  on('prompt.submit', ($, e) => { calls.prompts.push(e.text); return { text: e.text } })
  on('process.run', ($, e) => {
    if (e.argv[0] !== 'git') calls.processes.push([...e.argv]) // "Teraz" asks git what changed: a read
    if (e.argv[0] === 'node' && host.clean === 'throws') return { deny: 'brak programu node' }
    const out = e.argv[0] === 'node' && host.clean && host.clean !== 'throws' ? host.clean : { exitCode: 0, stdout: '{"grupy":[],"chronione":[]}' }
    return { value: { ...out, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } as never }
  })
  on('env.get', ($, e) => ({ value: e.name === 'OS' ? 'Windows_NT' : undefined }))
  on('tool.list', () => ({ value: (host.tools ?? []).map((name) => ({ name, description: '', mcp: true })) }))
  on('mcp.call', () => ({ value: { content: [{ type: 'text', text: 'started' }], isError: false } as never }))
  on('ui.copy', () => ({ value: (host.copied === false ? { isCopied: false, reason: 'no-clipboard' } : { isCopied: true }) as never }))
  on('ui.open', ($, e) => { calls.opens.push(e.id); return { value: { isPlaced: true as const } } })
  on('ui.render', { component: 'AbovePrompt' }, ($, e) => { const { Box } = $.ui.resolve(e); return Box({ key: 'engine', children: [] }) })
  return { disk, calls, clock }
}

const pane = {
  component: 'Pane' as const, requestId: 'relai-panel',
  props: { title: 'RelAI', isFocused: true, bodyColumns: 100, placement: 'dock' as const, scroll: { offset: 0, bodyRows: 60 }, view: {} },
}
const bar = {
  component: 'AbovePrompt' as const,
  props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 140, scroll: { offset: 0, bodyRows: 9 }, view: {} },
}

async function open($: Engine) {
  await $.session.start({ cwd: CWD, surface: 'desktop', isInteractive: true })
  await $.command.run({ command: 'relai-panel' })
  return $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...pane })
}
const band = ($: Engine) => $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...bar })

const said = async (ui: Ui) => (await ui.find({ key: 'sent' }))?.text ?? ''
const cardText = async (ui: Ui) => wordsOf(await ui.find({ key: 'confirm-card' }))

async function prepareStage(ui: Ui, chat: 'new' | 'fresh' | 'current' = 'current') {
  await pressCommand(ui, 'relai-stage')
  await ui.select({ key: 'f-chat', value: chat })
  await ui.press({ key: 'prepare' })
}
async function openCrew(ui: Ui) {
  await ui.press({ key: 'tab-map' })
  await ui.press({ key: 'fold-map:crew' })
  await ui.press({ key: `crew-open-${RUN}` })
}

describe('C1-1: the sign of a sentence comes from what happened, not from its first word', () => {
  // Every success the pane can say, but the saved price list (pricing.test.ts holds its sign)
  const update = async (ui: Ui) => { await pressCommand(ui, 'relai-update'); await ui.press({ key: 'prepare' }); await ui.press({ key: 'confirm-yes' }) }
  const SUCCESSES: [string, Host, (ui: Ui) => Promise<void>, string][] = [
    ['a new session by the link', {}, async (ui) => { await prepareStage(ui, 'new'); await ui.press({ key: 'confirm-yes' }) }, 'Otwarto nową sesję'],
    ['a new session by the app', { tools: ['mcp__ccd_session__start_session'] }, async (ui) => { await prepareStage(ui, 'new'); await ui.press({ key: 'confirm-yes' }) }, 'Nowa sesja z /relai:relai-stage PANEL_X E2 ruszyła'],
    ['a stage in this chat', {}, async (ui) => { await prepareStage(ui); await ui.press({ key: 'confirm-yes' }) }, 'Wysłano do czatu: Start etapu E2'],
    ['a carded command', {}, update, 'Wysłano do czatu: /relai-update'],
    ['a command sent from its form', {}, async (ui) => { await pressCommand(ui, 'relai-tour'); await ui.press({ key: 'send' }) }, 'Wysłano do czatu: /relai:relai-tour'],
    ['a copied prompt', {}, async (ui) => { await pressCommand(ui, 'relai-stage'); await ui.press({ key: 'copy' }) }, 'do schowka'],
    ['a phrase', {}, async (ui) => { await ui.press({ key: 'tab-help' }); await ui.press({ key: 'phrase-0' }) }, 'Wysłano do czatu: sprawdź status'],
    ['a crew approved', {}, async (ui) => { await openCrew(ui); await ui.press({ key: `crew-ok-${RUN}` }); await ui.press({ key: 'confirm-yes' }) }, `Wysłano do czatu: Załoga ${RUN}`],
  ]
  for (const [what, host, act, words] of SUCCESSES) test(`${what}: ✓, and the line stays until "Schowaj"`, async ($, on) => {
    const { clock } = world(on, { ...FILES, [TASKS_FILE]: TASKS }, host)
    const ui = await open($)
    await act(ui)
    expect(await said(ui)).toContain(words)
    expect(await said(ui)).toStartWith('✓ ')
    await clock.advance(60_000)
    expect(await said(ui)).toContain(words)
    await ui.press({ key: 'strip-hide' })
    expect(await said(ui)).toBe('')
    await ui.unmount()
  })

  test('a cancel has no sign, a failure has ✗ and stays (the control of the test above)', async ($, on) => {
    const { clock } = world(on, FILES, { failCommand: 'relai:relai-tour' })
    const ui = await open($)
    await prepareStage(ui)
    await ui.press({ key: 'confirm-no' })
    expect(await said(ui)).toStartWith('Anulowano')
    await pressCommand(ui, 'relai-tour')
    await ui.press({ key: 'send' })
    expect(await said(ui)).toStartWith('✗ ')
    await clock.advance(60_000)
    expect(await said(ui)).toStartWith('✗ ')
    await ui.unmount()
  })
})

describe('C1-2: one card, one "Tak"', () => {
  test('two presses of "Tak" at once send one command', async ($, on) => {
    const { calls } = world(on)
    const ui = await open($)
    await pressCommand(ui, 'relai-update')
    await ui.press({ key: 'prepare' })
    await Promise.all([ui.press({ key: 'confirm-yes' }), ui.press({ key: 'confirm-yes' })])
    expect(calls.commands.filter((c) => c === 'relai:relai-update')).toEqual(['relai:relai-update'])
    expect(await said(ui)).toStartWith('✓ ') // the second press says nothing over the first
    await ui.unmount()
  })

  test('once in the pane and once on the bar: one command too', async ($, on) => {
    const { calls } = world(on)
    const ui = await open($)
    await pressCommand(ui, 'relai-update')
    await ui.press({ key: 'prepare' })
    const above = await band($)
    await Promise.all([ui.press({ key: 'confirm-yes' }), above.press({ key: 'band-yes' })])
    expect(calls.commands.filter((c) => c === 'relai:relai-update')).toEqual(['relai:relai-update'])
    await above.unmount()
    await ui.unmount()
  })

  // UP3: the app may still show a card that has its answer; a press on that picture was mute
  for (const again of ['confirm-yes', 'confirm-no'] as const) test(`"${again}" on a card already answered runs nothing, draws again and says so`, async ($, on) => {
    let release = (): void => undefined
    const hold = new Promise<void>((resolve) => { release = resolve })
    const { calls } = world(on, FILES, { hold })
    const n = { invalidate: 0 }
    on('ui.invalidate', ($, e, next) => { n.invalidate += 1; return next(e) })
    const ui = await open($)
    await pressCommand(ui, 'relai-update')
    await ui.press({ key: 'prepare' })
    const before = n.invalidate
    await Promise.all([ui.press({ key: 'confirm-yes' }), ui.press({ key: again })])
    expect(calls.commands.filter((c) => c === 'relai:relai-update')).toEqual(['relai:relai-update'])
    // The first press is still at work: that stays in sight, and the second press has its answer under it
    expect((await ui.find({ key: 'strip-words' }))?.text).toContain('jest już nieaktualna')
    expect(n.invalidate).toBeGreaterThan(before)
    release()
    await ui.press({ key: 'tab-commands' }) // any press: lets the released command end
    await ui.unmount()
  })
})

describe('C2-3: a card that waited is held to the files as they are now', () => {
  for (const [what, change, why] of [
    ['its stage was closed', (d: Record<string, string>) => { d[STATUS_FILE] = status('ZREALIZOWANY 2026-10-09', 'GOTOWY DO STARTU') }, 'etap E2 jest już zamknięty'],
    ['another plan became active', (d: Record<string, string>) => { d[`${CWD}/CLAUDE.md`] = '# CLAUDE\n\nAktywny plan: [INNY](docs/plany/INNY/STATUS.md)\n' }, 'aktywny plan to już nie PANEL_X'],
    ['its plan went to the archive', (d: Record<string, string>) => { delete d[STATUS_FILE] }, 'nie można odczytać docs/plany/PANEL_X/STATUS.md'],
  ] as const) for (const chat of ['new', 'fresh'] as const) test(`${what} (${chat}): "Tak" takes the card away, says why and sends nothing`, async ($, on) => {
    const { disk, calls } = world(on)
    const ui = await open($)
    await prepareStage(ui, chat)
    expect(await cardText(ui)).toContain('Start etapu E2')
    change(disk)
    await ui.press({ key: 'confirm-yes' })
    expect(await cardText(ui)).toBe('')
    expect(await said(ui)).toContain(why)
    expect(await said(ui)).toStartWith('✗ ')
    expect(calls.commands.filter((c) => c !== 'relai-panel')).toEqual([])
    expect(calls.processes).toEqual([])
    expect(calls.writes).toEqual([])
    await ui.unmount()
  })
})

describe('C1-3, C1-4, C1-15: the crew before its start', () => {
  test('fields the panel does not know are in the file after the approval; only the edited one moved; the editor closes', async ($, on) => {
    const { disk } = world(on, { ...FILES, [TASKS_FILE]: TASKS })
    const ui = await open($)
    await openCrew(ui)
    await ui.select({ key: `crew-role-${RUN}-b`, value: 'reviewer' })
    await ui.press({ key: `crew-ok-${RUN}` })
    await ui.press({ key: 'confirm-yes' })
    const before = JSON.parse(TASKS)
    expect(JSON.parse(disk[TASKS_FILE] ?? '[]')).toEqual([before[0], { ...before[1], role: 'reviewer' }])
    expect(await ui.find({ key: `crew-ok-${RUN}` })).toBeUndefined()
    await ui.unmount()
  })

  test('the run started while the card waited: the file is not touched, the reason is said, the editor closes', async ($, on) => {
    const { disk, calls } = world(on, { ...FILES, [TASKS_FILE]: TASKS })
    const ui = await open($)
    await openCrew(ui)
    await ui.select({ key: `crew-role-${RUN}-b`, value: 'reviewer' })
    await ui.press({ key: `crew-ok-${RUN}` })
    disk[MANIFEST] = '{"tasks":[]}'
    await ui.press({ key: 'confirm-yes' })
    expect(disk[TASKS_FILE]).toBe(TASKS)
    expect(calls.writes).toEqual([])
    expect(calls.prompts).toEqual([])
    expect(await said(ui)).toContain('przebieg wystartował')
    expect(await ui.find({ key: `crew-ok-${RUN}` })).toBeUndefined()
    await ui.unmount()
  })

  test('the file changed since the editor opened: not overwritten', async ($, on) => {
    const { disk, calls } = world(on, { ...FILES, [TASKS_FILE]: TASKS })
    const ui = await open($)
    await openCrew(ui)
    await ui.press({ key: `crew-ok-${RUN}` })
    const theirs = TASKS.replace('Kod', 'Kod poprawiony w czacie')
    disk[TASKS_FILE] = theirs
    await ui.press({ key: 'confirm-yes' })
    expect(disk[TASKS_FILE]).toBe(theirs)
    expect(calls.prompts).toEqual([])
    expect(await said(ui)).toContain('zmienił się od otwarcia edycji')
    await ui.unmount()
  })

  for (const [what, change, isLeft] of [
    ['changed', (ui: Ui) => ui.select({ key: `crew-role-${RUN}-b`, value: 'coder' }), true],
    ['abandoned', (ui: Ui) => ui.press({ key: `crew-drop-${RUN}` }), false],
  ] as const) test(`the crew ${what} while its card waited: the card goes, nothing old is written`, async ($, on) => {
    const { disk } = world(on, { ...FILES, [TASKS_FILE]: TASKS })
    const ui = await open($)
    await openCrew(ui)
    await ui.select({ key: `crew-role-${RUN}-b`, value: 'reviewer' })
    await ui.press({ key: `crew-ok-${RUN}` })
    expect(await cardText(ui)).toContain('reviewer')
    await change(ui)
    expect(await cardText(ui)).toBe('')
    expect(disk[TASKS_FILE]).toBe(TASKS)
    expect(await ui.find({ key: `crew-ok-${RUN}` }) !== undefined).toBe(isLeft)
    if (isLeft) {
      expect(await said(ui)).toContain('Zatwierdź go ponownie')
      await ui.press({ key: `crew-ok-${RUN}` })
      await ui.press({ key: 'confirm-yes' })
      expect(JSON.parse(disk[TASKS_FILE] ?? '[]')[1].role).toBe('coder')
    }
    await ui.unmount()
  })

  test('a task without an id: the editor does not open and says which', async ($, on) => {
    world(on, { ...FILES, [TASKS_FILE]: JSON.stringify([{ id: 'a', title: 'Kod' }, { title: 'bez id' }]) })
    const ui = await open($)
    await openCrew(ui)
    expect(await ui.find({ key: `crew-ok-${RUN}` })).toBeUndefined()
    expect(await said(ui)).toContain('zadanie nr 2')
    await ui.unmount()
  })

  test('a model typed without Enter is on the card', async ($, on) => {
    world(on, { ...FILES, [TASKS_FILE]: TASKS })
    const ui = await open($)
    await openCrew(ui)
    // `change` is an edit left in the field, with no Enter
    await ui.input({ key: `crew-model-${RUN}-a`, text: 'opus', kind: 'change' })
    await ui.press({ key: `crew-ok-${RUN}` })
    expect(await cardText(ui)).toContain('a @claude-code/coder [opus]')
    await ui.unmount()
  })
})

describe('C1-8: the model on the stage card goes by classes', () => {
  for (const [model, plan, isWarned] of [
    ['claude-opus-5-6', 'Opus 5.5 w Claude Code', false],
    ['claude-opus-5-6[1m]', 'Opus 5.6 w Claude Code', false],
    ['claude-opus-5-6', '**Opus 5.6 w Claude Code**, świeże sesje wg `PROMPT_ETAP_N.md`', false],
    ['claude-sonnet-5-6', 'Opus 5.6 w Claude Code', true],
  ] as const) test(`${model} on a plan with ${plan}: ${isWarned ? 'a warning' : 'none'}`, async ($, on) => {
    world(on, { ...FILES, [STATUS_FILE]: status('GOTOWY DO STARTU', 'OCZEKUJE', plan) }, { model })
    const ui = await open($)
    await prepareStage(ui)
    const text = await cardText(ui)
    expect(text).toContain('Opus 5.')
    expect(text.includes('przełącz przed startem')).toBe(isWarned)
    expect(text.includes('⚠')).toBe(isWarned)
    await ui.unmount()
  })
})

test('C1-14: the start button prepares the stage "Teraz" names, not the first ready one', async ($, on) => {
  world(on, { ...FILES, [STATUS_FILE]: status('W TOKU', 'GOTOWY DO STARTU') })
  const ui = await open($)
  expect((await ui.find({ key: 'now' }))?.text).toContain('PANEL_X · E2')
  await ui.press({ key: 'now-start' })
  expect(await cardText(ui)).toContain('Start etapu E2')
  await ui.unmount()
})

test('after a card refused for another active plan, the start button makes the card of that plan', async ($, on) => {
  const { disk } = world(on, { ...FILES, [`${CWD}/docs/plany/INNY/STATUS.md`]: status('GOTOWY DO STARTU', 'OCZEKUJE').replaceAll('PANEL_X', 'INNY') })
  const ui = await open($)
  await ui.press({ key: 'now-start' })
  disk[`${CWD}/CLAUDE.md`] = '# CLAUDE\n\nAktywny plan: [INNY](docs/plany/INNY/STATUS.md)\n'
  await ui.press({ key: 'confirm-yes' })
  expect(await said(ui)).toContain('aktywny plan to już nie PANEL_X')
  await ui.press({ key: 'now-start' })
  expect(await cardText(ui)).toContain('INNY')
  await ui.unmount()
})

test('C1-14: a session still on a stage it has closed: the start button prepares the next ready one', async ($, on) => {
  const focus = JSON.stringify({ kind: 'plan', plan: 'PANEL_X', stage: 'E1', source: 'auto', at: NOW })
  world(on, { ...FILES, [`${CWD}/.claude/relai/fokus/session-1.json`]: focus })
  const ui = await open($)
  expect((await ui.find({ key: 'now' }))?.text).toContain('PANEL_X · E1') // positive control: the bar names the closed one
  await ui.press({ key: 'now-start' })
  expect(await cardText(ui)).toContain('Start etapu E2')
  await ui.unmount()
})

describe('C1-9: the limit threshold goes to the keeper alone', () => {
  const KEEPER = 'relai-cache-keeper@relai'
  const entry = (name: string, plugin: string): Listed => ({ name, description: '', source: 'plugin', plugin })
  for (const [what, commands, sent] of [
    ['its own name first', [entry('cache', KEEPER), entry('relai-cache-keeper', KEEPER)], ['relai-cache-keeper limit-warn 95']],
    ['an old keeper: its alias', [entry('cache', 'obcy@inny'), entry('ckp-cache', KEEPER)], ['ckp-cache limit-warn 95']],
    ['another plugin\'s /cache: nothing runs', [entry('cache', 'obcy@inny')], []],
  ] as const) test(what, async ($, on) => {
    const { calls } = world(on, FILES, { commands: [...commands] })
    const ui = await open($)
    await ui.press({ key: 'tab-costs' })
    await ui.press({ key: 'fold-costs:limits' })
    await ui.press({ key: 'limit-set-five-95' })
    expect(calls.commands.filter((c) => c !== 'relai-panel')).toEqual([...sent])
    if (sent.length === 0) expect(await said(ui)).toContain('w tej sesji go nie ma')
    await ui.unmount()
  })

  test('the keeper\'s own refusal is said in its words, not as "install it"', async ($, on) => {
    world(on, FILES, { commands: [entry('relai-cache-keeper', KEEPER)], failCommand: 'relai-cache-keeper' })
    const ui = await open($)
    await ui.press({ key: 'tab-costs' })
    await ui.press({ key: 'fold-costs:limits' })
    await ui.press({ key: 'limit-set-five-95' })
    // The harness turns a stub's throw into its own words; what matters is that they are passed on
    expect(await said(ui)).toContain('Nie zmieniono progu limitu: no implementation for command.run')
    expect(await said(ui)).not.toContain('Zainstaluj')
    await ui.unmount()
  })
})

describe('C1-10: a clean report that failed is no empty report', () => {
  for (const [what, clean, why] of [
    ['the tool ended with an error', { exitCode: 1, stdout: '' }, 'raport sprzątania nieczytelny'],
    ['the tool did not run', 'throws' as const, 'brak programu node'],
  ] as const) test(`${what}: the list says so, on another visit too`, async ($, on) => {
    world(on, FILES, { clean })
    const ui = await open($)
    await pressCommand(ui, 'relai-clean')
    await ui.press({ key: 'clean-load' })
    await ui.press({ key: 'tab-help' })
    await ui.press({ key: 'tab-commands' })
    const list = (await ui.find({ key: 'clean' }))?.text ?? ''
    expect(list).toContain(why)
    expect(list).not.toContain('Raport pusty')
    await ui.unmount()
  })

  test('a report read and empty still says there is nothing to clean', async ($, on) => {
    world(on, FILES)
    const ui = await open($)
    await pressCommand(ui, 'relai-clean')
    await ui.press({ key: 'clean-load' })
    expect((await ui.find({ key: 'clean' }))?.text).toContain('Raport pusty')
    await ui.unmount()
  })
})

test('C1-17, C1-18: a switch word as a text and a model with a space stop the form with the reason', async ($, on) => {
  world(on)
  const ui = await open($)
  await pressCommand(ui, 'relai-prompt')
  await ui.input({ key: 'f-text', text: 'off' })
  expect((await ui.find({ key: 'errors' }))?.text).toContain('przełączniki')
  expect(await ui.find({ key: 'send' })).toBeUndefined()
  await ui.input({ key: 'f-text', text: 'popraw to' })
  await ui.input({ key: 'f-model', text: 'opus 5.6' })
  expect((await ui.find({ key: 'errors' }))?.text).toContain('bez spacji')
  await ui.input({ key: 'f-model', text: 'opus' })
  expect((await ui.find({ key: 'preview' }))?.text).toContain('/relai:relai-prompt --model opus popraw to')
  expect(await ui.find({ key: 'send' })).toBeDefined()
  await ui.unmount()
})

describe('C1-22 and A2: what a press could not do is said', () => {
  test('the work\'s choice not written', async ($, on) => {
    world(on, FILES, { refuseWrite: '/.claude/relai/fokus/' })
    const ui = await open($)
    await ui.press({ key: 'now-focus-change' })
    await ui.press({ key: 'focus-outside' })
    expect(await said(ui)).toStartWith('✗ ')
    expect(await said(ui)).toContain('Nie zapisano wyboru pracy')
    expect(await said(ui)).toContain('EBUSY')
    await ui.unmount()
  })

  test('merged tasks not written: said, and the tasks stay picked', async ($, on) => {
    world(on, { ...FILES, [TASKS_FILE]: TASKS }, { refuseWrite: MERGES })
    const ui = await open($)
    await ui.press({ key: 'tab-map' })
    await ui.press({ key: 'fold-map:crew' })
    await ui.press({ key: `pick-${RUN}/a` })
    await ui.press({ key: `pick-${RUN}/b` })
    await ui.press({ key: `merge-${RUN}` })
    expect(await said(ui)).toContain('Nie zapisano .claude/relai/panel/scalenia.json')
    expect((await ui.find({ key: `run-act-${RUN}` }))?.text).toContain('Zaznaczone: a, b')
    await ui.unmount()
  })

  test('a clipboard that took nothing is a failure with the way out', async ($, on) => {
    world(on, FILES, { copied: false })
    const ui = await open($)
    await pressCommand(ui, 'relai-stage')
    await ui.press({ key: 'copy' })
    expect(await said(ui)).toStartWith('✗ ')
    expect(await said(ui)).toContain('skopiuj go ręcznie')
    expect(await said(ui)).toContain('no-clipboard')
    await ui.unmount()
  })
})

describe('B3-5: a card with a warning is not confirmed on the bar', () => {
  test('"Zobacz" opens the pane and answers nothing; "Nie" still cancels', async ($, on) => {
    const { calls } = world(on, FILES, { model: 'claude-sonnet-5-6' })
    const ui = await open($)
    await prepareStage(ui)
    const above = await band($)
    expect(await above.find({ key: 'band-yes' })).toBeUndefined()
    expect(wordsOf(await above.find({ key: 'band-confirm' }))).toContain('ostrzeżeni')
    const opened = calls.opens.length
    await above.press({ key: 'band-see' })
    expect(calls.opens.length).toBe(opened + 1)
    expect(await cardText(ui)).toContain('przełącz przed startem') // the card waits on, its facts in view
    await above.press({ key: 'band-no' })
    expect(await cardText(ui)).toBe('')
    expect(calls.commands.filter((c) => c !== 'relai-panel')).toEqual([])
    await above.unmount()
    await ui.unmount()
  })

  test('a card without a warning keeps "Tak" (the control)', async ($, on) => {
    world(on)
    const ui = await open($)
    await prepareStage(ui)
    const above = await band($)
    expect(await above.find({ key: 'band-yes' })).toBeDefined()
    expect(await above.find({ key: 'band-see' })).toBeUndefined()
    await above.unmount()
    await ui.unmount()
  })
})

test('B3-13: a phrase that changes the project, a template and an unknown one wait for "Tak"; a reading one goes at once', async ($, on) => {
  const { calls } = world(on)
  const ui = await open($)
  await ui.press({ key: 'tab-help' })
  await ui.press({ key: 'phrase-0' })
  expect(calls.prompts).toEqual(['sprawdź status'])
  await ui.press({ key: 'phrase-1' })
  expect(calls.prompts).toEqual(['sprawdź status'])
  expect(await cardText(ui)).toContain('zapisz pracę')
  expect(await cardText(ui)).toContain('testy i commit lokalny')
  await ui.press({ key: 'confirm-no' })
  await ui.press({ key: 'phrase-3' })
  expect(await cardText(ui)).toContain('zrób coś nowego')
  await ui.press({ key: 'confirm-no' })
  await ui.input({ key: 'fill-2', text: 'migracji bazy' })
  await ui.press({ key: 'phrase-2' })
  expect(calls.prompts).toEqual(['sprawdź status'])
  await ui.press({ key: 'confirm-yes' })
  expect(calls.prompts).toEqual(['sprawdź status', 'przygotuj plan migracji bazy'])
  await ui.unmount()
})

test('A1b: /relai-panel is registered to run mid-turn, names what the pane holds, and leaves no text for the model', async ($, on) => {
  const { calls } = world(on)
  await $.session.start({ cwd: CWD, surface: 'desktop', isInteractive: true })
  const spec = calls.registered.find((c) => c.name === 'relai-panel')
  expect(spec?.immediate).toBe(true)
  expect(String(spec?.description).split(': ').at(-1)).toBe(TABS.map(([, label]) => label).join(', ')) // every tab by its own name, and none that is gone
  const r = await $.command.run({ command: 'relai-panel' })
  expect(calls.opens).toEqual(['relai-panel'])
  expect(r.text).toBeUndefined()
})

test('B3-19: "2 wywołania", "1 wywołanie", never "2 wywołań"', async ($, on) => {
  const usage = { input_tokens: 10, cache_read_input_tokens: 0, cache_creation_input_tokens: 0, output_tokens: 10, model: 'claude-opus-5-6' }
  const record = (n: number) => stepRecord({ session: 'session-1', turn: `t${n}`, index: 0, agent: null, model: 'claude-opus-5-6', at: NOW, usage, stage: `PANEL_X/E${n}`, task: null })
  const path = `${CWD}/.claude/relai/pomiary/${fileName(new Date(NOW), 'session-1')}`
  const { disk } = world(on, { ...FILES, [path]: serializeRecords([record(1), record(2)]) })
  const ui = await open($)
  await ui.press({ key: 'tab-costs' })
  const all = heard((await ui.drawn()) as never)
  expect(all).toContain('2 wywołania, 2 tury')
  expect(all).toContain('1 wywołanie')
  expect(disk[path]).toBeDefined()
  await ui.unmount()
})

describe('an update in the middle of a session: the state 0.25.0 left behind', () => {
  // What stands in $.state before the new code reads it, bare as 0.25.0 wrote it: no tag, no new field
  const OLD_CARD = {
    id: 'karta-z-0-25-01', title: 'Start etapu E2', facts: [{ label: 'Model', value: 'plan nie wskazuje modelu', tone: 'warn' }], question: 'Zaczynamy?', second: null,
    actions: [{ kind: 'newSession', command: 'relai-stage', args: 'PANEL_X E2', topic: 'PANEL_X', stage: 'E2', name: 'Decyzje', card: 'karta-z-0-25-01' }], state: 'open', fetch: null,
  }
  const OLD_DRAFT = { run: RUN, tasks: [{ id: 'a', title: 'Kod', files: [], dependsOn: [], role: 'coder', runtime: 'claude-code', model: '' }], isEditable: true, reason: '' }
  function leftBehind(on: On, old: Record<string, unknown>) {
    const held = { ...old }
    let version = 1
    on('state.get', ($, e, next) => {
      const x = e as unknown as { plugin?: string, key?: string }
      return x.plugin === 'relai-panel' && x.key !== undefined && x.key in held ? { value: { value: held[x.key], version } } as never : next(e)
    })
    on('state.set', ($, e, next) => {
      const x = e as unknown as { plugin?: string, key?: string, value?: unknown }
      if (x.plugin !== 'relai-panel' || x.key === undefined || !(x.key in held)) return next(e)
      held[x.key] = x.value
      version += 1
      return { value: { isSet: true, version } } as never
    })
  }

  test('a bare sent line, an old card and an old draft: every part draws, and the old card still answers', async ($, on) => {
    leftBehind(on, { sent: 'Otwarto nową sesję z /relai-stage', confirm: OLD_CARD, drafts: { [RUN]: OLD_DRAFT } })
    const { calls } = world(on, { ...FILES, [TASKS_FILE]: TASKS })
    const ui = await open($)
    expect(await ui.find({ key: 'pane-error' })).toBeUndefined()
    expect(await said(ui)).toBe('')
    expect(await cardText(ui)).toContain('Start etapu E2')
    await ui.press({ key: 'confirm-yes' })
    expect(calls.processes.length).toBe(1)
    expect(await said(ui)).toStartWith('✓ Otwarto')
    await ui.press({ key: 'tab-map' })
    await ui.press({ key: 'fold-map:crew' })
    // The old draft never kept the task's other fields: it is gone, and the edit opens from the file
    expect(await ui.find({ key: `crew-ok-${RUN}` })).toBeUndefined()
    await ui.press({ key: `crew-open-${RUN}` })
    // A write the test answers itself draws nothing anew: a fold and back does
    await ui.press({ key: 'fold-map:crew' })
    await ui.press({ key: 'fold-map:crew' })
    expect(await ui.find({ key: `crew-ok-${RUN}` })).toBeDefined()
    await ui.unmount()
  })

  test('an old crew card without the text it was made from writes nothing', async ($, on) => {
    leftBehind(on, { confirm: { ...OLD_CARD, title: `Załoga ${RUN}`, facts: [], actions: [{ kind: 'write', path: `.claude/relai/work/CREW/${RUN}/zadania.json`, text: '[]\n' }, { kind: 'submit', text: 'start' }] } })
    const { disk, calls } = world(on, { ...FILES, [TASKS_FILE]: TASKS })
    const ui = await open($)
    await ui.press({ key: 'confirm-yes' })
    expect(disk[TASKS_FILE]).toBe(TASKS)
    expect(calls.prompts).toEqual([])
    expect(await said(ui)).toContain('przed aktualizacją panelu')
    await ui.unmount()
  })
})
