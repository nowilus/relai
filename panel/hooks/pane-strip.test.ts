import { describe, expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On, RenderNode } from 'claude-code'
import { isBarOfWords } from './drawn-fixture'
import { FORMS } from './core/commands.mjs'
import { parts, pathLines } from './pane-parts'
import { OLDEST, canOf, drawnFor } from './since'
import { pressCommand } from './commands-fixture'
import { wordsOf } from './drawn-fixture'

// The strip under the tabs (USPRAWNIENIA_PANELU E4): one place for the question, the work and the result,
// on every tab; a result that stays; one send for a double click; the
// two drawings of the version table. Proof by effect: the tree as drawn and what reached the engine stubs.
// Not here: the scroll back to the start. The kit has no `ui.scroll` for a plugin's call and no stub answers
// it (2.1.355), so that one is proved in the running app.

type Engine = Parameters<TestBody>[0]
type Ui = Awaited<ReturnType<typeof open>>

const CWD = 'C:/proj'
const NOW = new Date(2026, 11, 23, 12, 0).getTime()
// The version the panel is told of: by default the oldest, so that the file runs whole on 2.1.295 too
const OLD = '2.1.295'
const NEW_ID = 'local_ad4bcaad-3366-4632-891d-d3c35680ea40'
const START = 'mcp__ccd_session__start_session'
const SHOW = 'mcp__ccd_window__open_session_in'
const MODELS = [
  'list-date: 2026-12-21', '',
  'strong: Opus 5.6 | alias: opus | id: claude-opus-5-6 | family: claude',
  'balanced: Sonnet 5.6 | alias: sonnet | id: claude-sonnet-5-6 | family: claude',
].join('\n')
const STATUS = [
  '# STATUS — plan PANEL_X', '',
  'Plan: [PLAN.html](PLAN.html) · Status planu: **ZAAKCEPTOWANY 2026-10-08** · Model wykonawczy etapów: **Opus 5.6 w Claude Code** (klasa `strong`)', '',
  '| Etap | Nazwa | Status | Prompt | Uwagi |', '|---|---|---|---|---|',
  '| E1 | Szkielet | ZREALIZOWANY 2026-10-08 | — | |',
  '| E2 | Decyzje | GOTOWY DO STARTU | — | |',
].join('\n')
const KOMENDY = [
  '# KOMENDY', '', '## Komendy', '', '| Komenda | Co robi | Kiedy |', '|---|---|---|', '| `/relai-tour` | oprowadza | na start |', '',
  '## Frazy, które działają', '', '| Powiesz | Co się stanie |', '|---|---|', '| „sprawdź status" | krótki raport |',
].join('\n')
const FILES: Record<string, string> = {
  [`${CWD}/docs/USTAWIENIA.md`]: '# USTAWIENIA\n\nWersja RelAI: 3.13.1\n',
  [`${CWD}/docs/KOMENDY.md`]: KOMENDY,
  [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: [PANEL_X](docs/plany/PANEL_X/STATUS.md) — w toku.\n',
  [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: STATUS,
  [`${CWD}/.claude/relai/MODELE-claude-code.md`]: MODELS,
}

type Host = { refusals?: number, model?: string, version?: string, tools?: string[], failTool?: string, hold?: Promise<unknown>, holdClean?: Promise<unknown> }

function world(on: On, host: Host = {}) {
  const disk: Record<string, string> = { ...FILES }
  const calls = { commands: [] as string[], prompts: [] as string[], mcp: [] as { tool: string, args: Record<string, unknown> }[] }
  const key = (path: string) => path.replace(/\\/g, '/')
  const clock = mock.clock(on, { now: NOW })
  mock.store(on, {})
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: CWD }))
  on('session.id', () => ({ value: 'session-1' }))
  on('session.model', () => ({ value: host.model ?? 'claude-opus-5-6' }))
  on('session.version', () => ({ value: { version: host.version ?? OLD, base: host.version ?? OLD } as never }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { tokens: 1000 } as never, rateLimits: [], cost: { usd: 0 } } }))
  on('fs.exists', ($, e) => ({ value: key(e.path) in disk || Object.keys(disk).some((p) => p.startsWith(key(e.path) + '/')) }))
  on('fs.read', ($, e) => (key(e.path) in disk ? { value: disk[key(e.path)] ?? '' } : { deny: 'ENOENT ' + e.path }))
  on('fs.stat', ($, e) => (key(e.path) in disk ? { value: { kind: 'file' as const, size: 1, mtimeMs: 0, isLink: false } } : { deny: 'ENOENT ' + e.path }))
  on('fs.write', ($, e) => { disk[key(e.path)] = String(e.text); return { value: undefined } })
  on('fs.list', () => ({ value: [] }))
  on('command.list', () => ({ value: FORMS.map((f) => ({ name: 'relai:' + f.command, description: 'opis', source: 'plugin' as const })) }))
  on('command.run', async ($, e) => {
    calls.commands.push(`${e.command} ${e.args ?? ''}`.trim())
    if (host.hold && e.command !== 'relai-panel') await host.hold
    if (host.refusals && e.command !== 'relai-panel') { host.refusals -= 1; throw new Error('czat zajęty') }
    return { text: 'ok' }
  })
  on('prompt.submit', ($, e) => { calls.prompts.push(e.text); return { text: e.text } })
  on('process.run', async ($, e) => {
    if (e.argv[0] === 'node' && host.holdClean) await host.holdClean
    const stdout = e.argv[0] === 'node' ? '{"grupy":[],"chronione":[]}' : ''
    return { value: { exitCode: 0, stdout, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } as never }
  })
  on('env.get', ($, e) => ({ value: e.name === 'OS' ? 'Windows_NT' : undefined }))
  on('tool.list', () => ({ value: (host.tools ?? []).map((name) => ({ name, description: '', mcp: true })) }))
  on('mcp.call', ($, e) => {
    calls.mcp.push({ tool: e.tool, args: (e.args ?? {}) as Record<string, unknown> })
    const isFailed = host.failTool === e.tool || !(host.tools ?? []).some((t) => t.endsWith(`__${e.tool}`))
    const text = isFailed ? 'okno zajęte' : e.tool === 'start_session' ? `Started session "E2" (session_id: ${NEW_ID}, name: e2).` : 'ok'
    return { value: { content: [{ type: 'text', text }], isError: isFailed } as never }
  })
  on('ui.open', () => ({ value: { isPlaced: true as const } }))
  on('ui.render', { component: 'AbovePrompt' }, ($, e) => { const { Box } = $.ui.resolve(e); return Box({ key: 'engine', children: [] }) })
  return { disk, calls, clock, host }
}

async function open($: Engine, surface: 'desktop' | 'terminal' | 'vscode' = 'desktop') {
  await $.session.start({ cwd: CWD, surface, isInteractive: true })
  await $.command.run({ command: 'relai-panel' } as never)
  return $.ui.mount({
    plugin: 'relai-panel', surface, component: 'Pane' as const, requestId: 'relai-panel',
    props: { title: 'RelAI', isFocused: true, bodyColumns: 100, placement: 'dock' as const, scroll: { offset: 0, bodyRows: 60 }, view: {} },
  })
}

const TABS = ['now', 'commands', 'costs', 'docs', 'map', 'help'] as const
const kids = (n: unknown): RenderNode[] => ((n as { children?: RenderNode[] }).children ?? []).flat(9) as RenderNode[]
const keyOf = (n: RenderNode) => (n as { key?: string }).key ?? (n as { props?: { key?: string } }).props?.key ?? ''
/** Is there an element with that key under `n`? */
const holds = (n: unknown, key: string): boolean => kids(n).some((k) => keyOf(k) === key || holds(k, key))
const textIn = async (ui: Ui, key: string) => wordsOf(await ui.find({ key })).trim()
/** The parts of the pane from the top, by key. */
const order = async (ui: Ui) => kids(await ui.find({ key: 'relai-pane' })).map(keyOf).filter(Boolean)

const IDLE = 'Tu zobaczysz pytanie przed zmianą i wynik każdego kliknięcia.'

async function cardOf(ui: Ui) { await pressCommand(ui, 'relai-update'); await ui.press({ key: 'prepare' }) }
async function newSession(ui: Ui) {
  await pressCommand(ui, 'relai-stage')
  await ui.select({ key: 'f-chat', value: 'new' })
  await ui.press({ key: 'prepare' })
  await ui.press({ key: 'confirm-yes' })
}

describe('one place, the same on every tab', () => {
  for (const surface of ['desktop', 'terminal'] as const) test(`at rest, a question and a result stand between the tabs and the sheet, nothing under it (${surface})`, async ($, on) => {
    world(on)
    const ui = await open($, surface)
    const everywhere = async (what: string, key: string) => {
      for (const tab of TABS) {
        await ui.press({ key: `tab-${tab}` })
        const parts = await order(ui)
        // A tab in the trail look has its scene between the strip and the body (E5)
        const rest = parts.filter((k) => k !== 'scene')
        expect({ what, tab, parts: rest.slice(0, 2), count: rest.length }).toEqual({ what, tab, parts: ['pane-head', 'strip'], count: 3 })
        if (parts.includes('scene')) expect(parts[2]).toBe('scene')
        const strip = await ui.find({ key: 'strip' })
        const isIn = key === 'strip-idle' ? strip?.text === IDLE : holds(strip, key)
        expect({ what, tab, isInStrip: isIn }).toEqual({ what, tab, isInStrip: true })
      }
      await ui.press({ key: 'tab-commands' })
    }
    await everywhere('spoczynek', 'strip-idle')
    await cardOf(ui)
    await everywhere('pytanie', 'confirm-card')
    expect(await textIn(ui, 'strip')).not.toContain(IDLE)
    // A card is answered by a press meant for it, never by a letter typed with the pane in focus (R4, U23)
    for (const key of ['confirm-yes', 'confirm-no']) {
      const answer = (await ui.find({ key }))?.props as { hotkey?: string, autoFocus?: boolean } | undefined
      expect(answer).toBeDefined()
      expect([answer?.hotkey, answer?.autoFocus]).toEqual([undefined, undefined])
    }
    await ui.press({ key: 'confirm-yes' })
    await everywhere('wynik', 'strip-said')
    await ui.unmount()
  })

  test('"Pracuję nad tym" stands there while the command runs, then the result takes its place', async ($, on) => {
    let release = (): void => undefined
    world(on, { hold: new Promise<void>((resolve) => { release = resolve }) })
    const ui = await open($)
    await cardOf(ui)
    await ui.press({ key: 'confirm-yes' })
    expect(await ui.find({ key: 'confirm-card' })).toBeUndefined()
    expect(await textIn(ui, 'strip')).toContain('Pracuję nad tym')
    expect(await ui.find({ key: 'strip-hide' })).toBeUndefined() // nothing to put away yet
    release()
    await ui.press({ key: 'tab-commands' })
    expect(await textIn(ui, 'strip')).toContain('Zrobione')
    expect(await textIn(ui, 'sent')).toBe('✓ Wysłano do czatu: /relai-update')
    expect(await textIn(ui, 'sent-next')).not.toBe('') // what to do now
    await ui.unmount()
  })

  test('the clean list says it is being read (U18)', async ($, on) => {
    let release = (): void => undefined
    world(on, { holdClean: new Promise<void>((resolve) => { release = resolve }) })
    const ui = await open($)
    await pressCommand(ui, 'relai-clean')
    await ui.press({ key: 'clean-load' })
    expect(await textIn(ui, 'strip')).toContain('Wczytuję listę')
    release()
    await ui.press({ key: 'tab-commands' })
    expect(await textIn(ui, 'sent')).toContain('Lista wczytana')
    await ui.unmount()
  })
})

describe('a double click sends once', () => {
  const twice = (ui: Ui, key: string) => Promise.all([ui.press({ key }), ui.press({ key }).catch(() => undefined)])

  test('"Wyślij do czatu": at once and a moment later; after the guard it sends again', async ($, on) => {
    const { calls, clock } = world(on)
    const ui = await open($)
    const tours = () => calls.commands.filter((c) => c.startsWith('relai:relai-tour')).length
    await pressCommand(ui, 'relai-tour')
    await twice(ui, 'send')
    await clock.advance(300)
    await ui.press({ key: 'send' })
    expect(tours()).toBe(1)
    await clock.advance(1_000)
    await ui.press({ key: 'send' })
    expect(tours()).toBe(2)
    await ui.unmount()
  })

  test('a send that failed holds nothing: the next press sends at once', async ($, on) => {
    const { calls } = world(on, { refusals: 1 })
    const ui = await open($)
    const tours = () => calls.commands.filter((c) => c.includes('relai-tour')).length
    await pressCommand(ui, 'relai-tour')
    await ui.press({ key: 'send' })
    expect(await textIn(ui, 'strip-said')).toStartWith('Nie udało się')
    await ui.press({ key: 'send' })
    expect(tours()).toBe(2)
    expect(await textIn(ui, 'strip-said')).toStartWith('Zrobione')
    await ui.unmount()
  })

  test('a phrase', async ($, on) => {
    const { calls, clock } = world(on)
    const ui = await open($)
    await ui.press({ key: 'tab-help' })
    await twice(ui, 'phrase-0')
    await clock.advance(300)
    await ui.press({ key: 'phrase-0' })
    expect(calls.prompts).toEqual(['sprawdź status'])
    await ui.unmount()
  })
})

describe('a stage opened in a new session', () => {
  test('the result says where it is and what to do; "Otwórz obok" asks the app for that session, once', async ($, on) => {
    const { calls } = world(on, { tools: [START, SHOW] })
    const ui = await open($)
    await newSession(ui)
    expect(await textIn(ui, 'sent')).toContain('stoi obok')
    expect(await textIn(ui, 'sent-next')).toContain('„Zaczynamy”')
    calls.mcp.length = 0
    await Promise.all([ui.press({ key: 'strip-session' }), ui.press({ key: 'strip-session' }).catch(() => undefined)])
    expect(calls.mcp).toEqual([{ tool: 'open_session_in', args: { session_id: NEW_ID, target: 'split' } }])
    expect(await textIn(ui, 'sent')).toStartWith('✓ ')
    await ui.unmount()
  })

  test('an app without that tool: no button, the words say where the session is', async ($, on) => {
    world(on, { tools: [START] })
    const ui = await open($)
    await newSession(ui)
    expect(await ui.find({ key: 'strip-session' })).toBeUndefined()
    expect(await textIn(ui, 'sent')).toContain('na liście sesji po lewej')
    await ui.unmount()
  })

  test('the app refuses: ✗, where to look, and the button stays', async ($, on) => {
    const { host } = world(on, { tools: [START, SHOW] })
    const ui = await open($)
    await newSession(ui)
    host.failTool = 'open_session_in'
    await ui.press({ key: 'strip-session' })
    expect(await textIn(ui, 'sent')).toStartWith('✗ Znajdziesz ją na liście')
    expect(await ui.find({ key: 'strip-session' })).toBeDefined()
    await ui.unmount()
  })

  for (const [model, isWarned] of [['claude-opus-5-6', false], ['claude-sonnet-5-6', true]] as const) test(`the card warns of the model only for a weaker session (${model})`, async ($, on) => {
    world(on, { model, tools: [START, SHOW] })
    const ui = await open($)
    await ui.press({ key: 'now-start' })
    expect((await textIn(ui, 'confirm-card')).includes('⚠')).toBe(isWarned)
    await ui.unmount()
  })
})

describe('the form Pomoc opens (U3)', () => {
  test('it stands above the tiles, whoever opened it; its own tile closes it', async ($, on) => {
    world(on)
    const ui = await open($)
    await ui.press({ key: 'tab-help' })
    await ui.press({ key: 'fold-help:sheet' })
    await ui.press({ key: 'open-relai-tour' })
    const above = async () => {
      const all = JSON.stringify(await ui.drawn())
      const [form, tiles] = [all.indexOf('"form-top"'), all.indexOf('"group-featured"')]
      expect(tiles).toBeGreaterThan(0)
      return form >= 0 && form < tiles
    }
    expect(await above()).toBe(true)
    await pressCommand(ui, 'relai-tour') // its tile closes it
    expect(await ui.find({ key: 'form' })).toBeUndefined()
    await pressCommand(ui, 'relai-tour')
    expect(await above()).toBe(true)
    await ui.unmount()
  })

  test('"Zamknij" in the form closes it, also where the form cannot be sent', async ($, on) => {
    world(on)
    const ui = await open($)
    for (const text of ['popraw to', 'off']) { // "off" is a switch word: the form refuses it
      await pressCommand(ui, 'relai-prompt')
      await ui.input({ key: 'f-text', text })
      expect((await ui.find({ key: 'no-send' })) !== undefined).toBe(text === 'off')
      await ui.press({ key: 'close' })
      expect(await ui.find({ key: 'form' })).toBeUndefined()
    }
    await ui.unmount()
  })
})

test('a path too long for the card breaks after a slash, never inside a name', () => {
  const path = '.claude/relai/work/NOWY_WYGLAD/E1/'
  expect(pathLines(path, 25)).toEqual(['.claude/relai/work/', 'NOWY_WYGLAD/E1/'])
  expect(pathLines(path, 60)).toEqual([path])
  expect(pathLines(path + ' (prompt go nie podaje)', 25)).toEqual(['.claude/relai/work/', 'NOWY_WYGLAD/E1/ (prompt go nie podaje)'])
  expect(pathLines('E1 z E7 · Wzór w aplikacji · gotowy do startu', 25)).toHaveLength(1)
})

describe('the version table (R1)', () => {
  test('each entry turns on at its version; an unknown one is the oldest', () => {
    const on = (v: string | null) => Object.entries(canOf(v)).filter(([, is]) => is).map(([k]) => k)
    expect(on('2.1.295')).toEqual([])
    expect(on(null)).toEqual([])
    expect(on('nie wiem')).toEqual([])
    expect(on('2.1.299')).toEqual(['textLook'])
    expect(on('2.1.326')).toEqual(['textLook', 'clampedText'])
    expect(on('2.1.333')).toEqual(['textLook', 'clampedText', 'consentedSubmit', 'placedToast'])
    expect(on('2.1.337').length).toBe(5)
    expect(on('2.1.352').length).toBe(5)
    expect(on('2.1.353')).toContain('hoverReveal')
    expect(on('2.1.353')).toContain('contextRows')
    expect(on('2.2.0').length).toBe(7)
  })

  test('the newer look asks for a size, the older one for bold alone', () => {
    const lookUnder = (v: string) => parts({ el: {}, Svg: null, can: canOf(v), isGui: true, width: 60 } as never).look('title')
    expect(lookUnder('2.1.355')).toEqual({ weight: 'semibold', size: 'heading' })
    expect(lookUnder('2.1.295')).toEqual({ bold: true })
  })

  test('an element refused as it is made: the older drawing, and from then on at once; a fault of its own is thrown', () => {
    const asked: boolean[] = []
    const draw = (can: { tileButton: boolean }) => {
      asked.push(can.tileButton)
      if (can.tileButton) throw new Error('JSX element <Button> holds strings and Text, not <Box>')
      return 'starszy rysunek'
    }
    expect(() => drawnFor('2.1.355', () => { throw new Error('własny błąd') })).toThrow('własny błąd')
    expect(drawnFor('2.1.355', draw)).toBe('starszy rysunek')
    expect(drawnFor('2.1.355', draw)).toBe('starszy rysunek')
    expect(asked).toEqual([true, false, false])
    expect(OLDEST.tileButton).toBe(false)
  })

  for (const version of ['2.1.295', '2.1.355'] as const) test(`the result in words is led under ${version} in its own way`, async ($, on) => {
    world(on, { version })
    const ui = await open($, 'vscode') // a desktop draws the heading (USPRAWNIENIA_PANELU E5)
    // An engine older than the table's entries draws the plan bar in words; there the newer look has nothing to stand on
    const band = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 160, scroll: { offset: 0, bodyRows: 9 }, view: {} } } as never)
    const isOldEngine = await isBarOfWords(band)
    await band.unmount()
    if (isOldEngine && version !== OLD) return
    await cardOf(ui)
    await ui.press({ key: 'confirm-no' })
    expect(await ui.find({ key: 'pane-error' })).toBeUndefined()
    const head = kids(await ui.find({ key: 'strip-said' }))[0] as { props?: Record<string, unknown> }
    expect(await textIn(ui, 'strip-said')).toStartWith('Informacja')
    const props = (head.props ?? {}) as { size?: string, bold?: boolean }
    if (version === '2.1.295') expect(props).toMatchObject({ bold: true })
    if (version === '2.1.295') expect(props.size).toBeUndefined()
    else expect(props.size).toBe('heading')
    await ui.unmount()
  })
})

describe('what an older panel left in the session (R5)', () => {
  function leftBehind(on: On, old: Record<string, unknown>) {
    const held = { ...old }
    let version = 1
    const mine = (e: unknown) => { const x = e as { plugin?: string, key?: string }; return x.plugin === 'relai-panel' && x.key !== undefined && x.key in held ? x.key : null }
    on('state.get', ($, e, next) => { const k = mine(e); return k === null ? next(e) : { value: { value: held[k], version } } as never })
    on('state.set', ($, e, next) => {
      const k = mine(e)
      if (k === null) return next(e)
      held[k] = (e as { value?: unknown }).value
      version += 1
      return { value: { isSet: true, version } } as never
    })
  }
  const CARD = {
    id: 'karta-z-0-26-01', title: 'Start etapu E2', facts: [], question: 'Zaczynamy?', second: null, state: 'open', fetch: null,
    start: { topic: 'PANEL_X', stage: 'E2', statusPath: 'docs/plany/PANEL_X/STATUS.md', status: 'GOTOWY DO STARTU', isActive: true },
    actions: [{ kind: 'command', command: 'relai-stage', args: 'PANEL_X E2 --zgoda-panelu karta-z-0-26-01' }],
  }

  for (const [from, sent] of [['0.25.1', { shape: 'said-2', value: { text: 'Wysłano', kind: 'ok' } }], ['0.26.1', { shape: 'said-2', value: { text: 'Nie wysłano', kind: 'error' } }]] as const) test(`${from}: its line reads as nothing said, its card is drawn in the strip and answers`, async ($, on) => {
    leftBehind(on, { sent, confirm: CARD })
    const { calls } = world(on)
    const ui = await open($)
    expect(await ui.find({ key: 'pane-error' })).toBeUndefined()
    expect(await textIn(ui, 'sent')).toBe('')
    expect(holds(await ui.find({ key: 'strip' }), 'confirm-card')).toBe(true)
    await ui.press({ key: 'confirm-yes' })
    expect(calls.commands.filter((c) => c.startsWith('relai:relai-stage')).length).toBe(1)
    expect(await textIn(ui, 'sent')).toStartWith('✓ Wysłano do czatu')
    await ui.unmount()
  })

  test('work cut off by a reload says so instead of standing for ever', async ($, on) => {
    leftBehind(on, { sent: { shape: 'said-3', value: { text: 'Otwieram nową sesję z etapem E2…', kind: 'work' } } })
    world(on)
    const ui = await open($)
    expect(await textIn(ui, 'strip')).not.toContain('Pracuję nad tym')
    expect(await textIn(ui, 'sent')).toContain('panel przeładował się w trakcie')
    await ui.press({ key: 'strip-hide' })
    await ui.press({ key: 'tab-help' })
    expect(await textIn(ui, 'sent')).toBe('')
    await ui.unmount()
  })
})
