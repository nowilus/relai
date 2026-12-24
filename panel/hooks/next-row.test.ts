import { isBarOfWords, wordsOf } from './drawn-fixture'
import { describe, expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On } from 'claude-code'
import { FORMS } from './core/commands.mjs'
import { consentFile } from './core/decisions.mjs'

// The next step drawn and pressed (USPRAWNIENIA_PANELU E8). Proof by effect: what reached the engine
// stubs beneath the plugin — the app's tools, the chat, the disk — never what the module holds.

type Engine = Parameters<TestBody>[0]

const CWD = 'C:/proj'
const NOW = new Date(2026, 11, 23, 12, 0).getTime()
const STATUS_FILE = `${CWD}/docs/plany/PANEL_X/STATUS.md`
const TRACE = `${CWD}/.claude/relai/fokus/otwarte-obok.json`
const CONSENT_DIR = `${CWD}/.claude/relai/zgoda-etapu`
const MODELS = [
  'list-date: 2026-12-21', '',
  'strong: Opus 5.6 | alias: opus | id: claude-opus-5-6 | family: claude',
  'balanced: Sonnet 5.6 | alias: sonnet | id: claude-sonnet-5-6 | family: claude',
].join('\n')
const status = (e2: string) => [
  '# STATUS — plan PANEL_X', '',
  'Plan: [PLAN.html](PLAN.html) · Status planu: **ZAAKCEPTOWANY 2026-10-08** · Model wykonawczy etapów: **Opus 5.6 w Claude Code** (klasa `strong`)', '',
  '| Etap | Nazwa | Status | Prompt | Uwagi |', '|---|---|---|---|---|',
  '| E1 | Szkielet | ZREALIZOWANY 2026-10-08 | — | |',
  `| E2 | Decyzje | ${e2} | [PROMPT_ETAP_2.md](PROMPT_ETAP_2.md) | |`,
].join('\n')
const FILES: Record<string, string> = {
  [`${CWD}/docs/USTAWIENIA.md`]: '# USTAWIENIA\n\nWersja RelAI: 3.12.1\n',
  [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: [PANEL_X](docs/plany/PANEL_X/STATUS.md) — w toku.\n',
  [STATUS_FILE]: status('GOTOWY DO STARTU'),
  [`${CWD}/docs/plany/PANEL_X/PROMPT_ETAP_2.md`]: '# PROMPT\n\nWykonawca: **Opus 5.6** — `/effort high`\n',
  [`${CWD}/.claude/relai/MODELE-claude-code.md`]: MODELS,
}
// Live 2026-12-24 (PAMIETAJ E2): the plan named two models, the bar passed none, the app took Sonnet
const MIXED = status('GOTOWY DO STARTU').replace('**Opus 5.6 w Claude Code** (klasa `strong`)', 'Opus 5.6, etapy mechaniczne Sonnet 5.6 (ustawienie projektu)')
const PROMPT = `${CWD}/docs/plany/PANEL_X/PROMPT_ETAP_2.md`
const RUNNING = { ...FILES, [STATUS_FILE]: status('W TOKU') }

const APP = ['mcp__ccd_session__start_session', 'mcp__ccd_window__open_session_in', 'mcp__ccd_session_mgmt__detach_session', 'mcp__ccd_session_mgmt__list_sessions']
const NEW_ID = 'local_ad4bcaad-3366-4632-891d-d3c35680ea40'
const Z = String.fromCharCode(0)
const CHANGED = '1 .M N... 100644 100644 100644 aaa bbb docs/STATE.md'

type Host = {
  model?: string, version?: string, tools?: string[]
  git?: { records: string[], remote?: string, unsent?: string } // none: not a git folder
  sessions?: unknown[]
  fail?: string // a tool of the app that answers with an error
  failSubmit?: boolean
  other?: string // the trace another window writes at the very moment ours does
}

function world(on: On, files: Record<string, string> = FILES, host: Host = {}) {
  const disk: Record<string, string> = { ...files }
  const versions: Record<string, number> = Object.fromEntries(Object.keys(disk).map((k) => [k, 1]))
  const state = { ...host }
  const calls = { mcp: [] as { tool: string, args: Record<string, unknown> }[], prompts: [] as { text: string, consent?: unknown }[], commands: [] as string[], processes: [] as string[][], opens: [] as string[], closes: [] as string[] }
  const key = (path: string) => path.replace(/\\/g, '/')
  const bump = (path: string) => { versions[path] = (versions[path] ?? 0) + 1 }
  const clock = mock.clock(on, { now: NOW })
  mock.store(on, {})
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: CWD }))
  on('session.id', () => ({ value: 'session-1' }))
  on('session.model', () => ({ value: state.model ?? 'claude-opus-5-6' }))
  on('session.version', () => ({ value: { version: state.version ?? '2.1.355', base: state.version ?? '2.1.355' } as never }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { tokens: 1000 } as never, rateLimits: [], cost: { usd: 0 } } }))
  on('fs.exists', ($, e) => ({ value: key(e.path) in disk || Object.keys(disk).some((p) => p.startsWith(key(e.path) + '/')) }))
  on('fs.read', ($, e) => (key(e.path) in disk ? { value: disk[key(e.path)] ?? '' } : { deny: 'ENOENT ' + e.path }))
  on('fs.stat', ($, e) => {
    const path = key(e.path)
    const answer = path in disk ? { value: { kind: 'file' as const, size: (disk[path] ?? '').length, mtimeMs: versions[path] ?? 0, isLink: false, version: versions[path] } as never } : { deny: 'ENOENT ' + e.path }
    return answer
  })
  on('fs.write', ($, e) => {
    const path = key(e.path)
    const wanted = (e as { ifVersion?: number }).ifVersion
    const other = path === TRACE ? state.other : undefined
    if (other !== undefined) {
      state.other = undefined
      disk[path] = other // the engine that compares versions finds it there; an older one is written over by it
      bump(path)
      if (wanted === undefined) return { value: undefined }
    }
    if (wanted !== undefined && wanted !== (path in disk ? versions[path] : 0)) return { value: { isSet: false, version: versions[path] ?? 0 } as never }
    disk[path] = e.text
    bump(path)
    return { value: (wanted === undefined ? undefined : { isSet: true, version: versions[path] }) as never }
  })
  on('fs.list', () => ({ value: [] }))
  on('command.list', () => ({ value: [...FORMS.map((f) => ({ name: 'relai:' + f.command, description: 'opis', source: 'plugin' as const })), ] }))
  on('command.run', ($, e) => { calls.commands.push(`${e.command} ${e.args ?? ''}`.trim()); return { text: 'ok' } })
  on('prompt.submit', ($, e) => {
    if (state.failSubmit) return { drop: 'sesja zajęta' }
    calls.prompts.push({ text: e.text, consent: (e as { consent?: unknown }).consent })
    return { text: e.text }
  })
  on('process.run', ($, e) => {
    calls.processes.push([...e.argv])
    const answer = (exitCode: number, stdout: string) => ({ value: { exitCode, stdout, stderr: exitCode ? 'fatal: not a git repository' : '', isStdoutTruncated: false, isStderrTruncated: false } as never })
    if (e.argv[0] !== 'git') return answer(0, '')
    if (!state.git) return answer(128, '')
    if (e.argv.includes('status')) return answer(0, state.git.records.join(Z) + Z)
    if (e.argv[1] === 'remote') return answer(0, state.git.remote ?? 'origin\n')
    return answer(0, state.git.unsent ?? '0\n')
  })
  on('env.get', ($, e) => ({ value: e.name === 'OS' ? 'Windows_NT' : undefined }))
  on('tool.list', () => ({ value: (state.tools ?? APP).map((name) => ({ name, description: '', mcp: true })) }))
  on('mcp.call', ($, e) => {
    calls.mcp.push({ tool: e.tool, args: (e.args ?? {}) as Record<string, unknown> })
    const text = e.tool === 'list_sessions' ? JSON.stringify(state.sessions ?? []) : e.tool === 'start_session' ? `Started session "E2" (session_id: ${NEW_ID}, name: e2).` : 'ok'
    return { value: { content: [{ type: 'text', text: state.fail === e.tool ? 'aplikacja odmówiła' : text }], isError: state.fail === e.tool } as never }
  })
  on('ui.panes', () => ({ value: calls.opens.filter((id) => !calls.closes.includes(id)).map((id) => ({ id, title: id })) as never }))
  on('ui.open', ($, e) => { calls.opens.push(e.id); return { value: { isPlaced: true as const } } })
  on('ui.close', ($, e) => { calls.closes.push(e.id); return { value: undefined as never } })
  on('agent.spawn', () => ({ model: 'claude-opus-5-6', agentId: 'agent-7' }))
  on('turn.step', async function* ($, e) {
    return { turnId: e.turnId, index: e.index, answer: 'ok', toolUses: steps.shift() ?? [], stopReason: 'end_turn', usage: null } as never
  })
  on('turn.complete', ($, e) => ({ text: e.answer }))
  on('ui.render', { component: 'AbovePrompt' }, ($, e) => { const { Box } = $.ui.resolve(e); return Box({ key: 'engine', children: [] }) })
  const steps: { name: string, input: Record<string, unknown> }[][] = []
  return { disk, calls, clock, state, steps, bump }
}
type World = ReturnType<typeof world>

const bar = (isWorking = false, bodyColumns = 140) => ({
  component: 'AbovePrompt' as const,
  props: { hasSurvey: false, isWorking, maxRows: 10, bodyColumns, scroll: { offset: 0, bodyRows: 9 }, view: {} },
})
const mount = ($: Engine, isWorking = false, bodyColumns = 140) => $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...bar(isWorking, bodyColumns) })
type Ui = Awaited<ReturnType<typeof mount>>

async function start($: Engine, w: World) {
  await $.session.start({ cwd: CWD, surface: 'desktop', isInteractive: true })
  await w.clock.advance(10)
}
async function turn($: Engine, w: World, o: { reason?: string, tools?: { name: string, input: Record<string, unknown> }[], agentId?: string } = {}) {
  const turnId = `t-${Math.random()}`
  w.steps.push(o.tools ?? [])
  const s = $.turn.step({ turnId, index: 0, model: 'claude-opus-5-6', messageCount: 1, ...(o.agentId ? { agentId: o.agentId } : {}) } as never)
  for await (const _ of s) { /* drained */ }
  await $.turn.complete({ turnId, reason: o.reason ?? 'answer', answer: 'ok', durationMs: 1, isAborted: false, ...(o.agentId ? { agentId: o.agentId } : {}) } as never)
  await w.clock.advance(10)
}
const typed = ($: Engine, args: string) => $.command.run({ command: 'relai:relai-stage', args, origin: { kind: 'composer' } } as never)
const buttons = async (ui: Ui) => {
  const out: string[] = []
  for (const k of ['band-pick', 'band-start', 'band-open', 'band-show', 'band-commit', 'band-session']) {
    const b = await ui.find({ key: k })
    if (b) out.push(b.text)
  }
  return out
}
const words = async (ui: Ui) => wordsOf(await ui.find({ key: 'band-next-words' }))
const tools = (w: World) => w.calls.mcp.map((c) => c.tool).filter((t) => t !== 'list_sessions')

describe('"Otwórz E… obok"', () => {
  test('starts the session with the plan’s model and effort, places it beside, then lets it go; says so in the row', async ($, on) => {
    const w = world(on)
    await start($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Otwórz E2 obok'])
    await ui.press({ key: 'band-open' })
    expect(tools(w)).toEqual(['start_session', 'open_session_in', 'detach_session'])
    const [startCall, openCall, detachCall] = w.calls.mcp.filter((c) => c.tool !== 'list_sessions')
    expect(startCall?.args).toMatchObject({ initiation: 'user_asked', prompt: '/relai:relai-stage PANEL_X E2', model: 'claude-opus-5-6', effort: 'high', use_worktree: false })
    expect(openCall?.args).toEqual({ session_id: NEW_ID, target: 'split' })
    expect(detachCall?.args).toEqual({ session_id: NEW_ID })
    expect(await words(ui)).toContain('E2 stoi obok')
    expect(await buttons(ui)).toEqual(['Pokaż'])
    await ui.unmount()
  })

  const CASES: [string, string, string, string][] = [
    ['the stage prompt decides when the plan names two', '# PROMPT\n\nWykonawca: **Sonnet 5.6** (plan: złożone Opus) — `/effort high`\n', 'claude-sonnet-5-6', ''],
    ['neither names one: this session’s model, said in the row', '# PROMPT\n', 'claude-opus-5-6', 'nowa sesja ruszy jak ta: na Opus 5.6'],
  ]
  for (const [name, prompt, model, said] of CASES) {
    test(`the model: ${name}`, async ($, on) => {
      expect(MIXED).toContain('etapy mechaniczne') // positive control: the plan's line did change
      const w = world(on, { ...FILES, [STATUS_FILE]: MIXED, [PROMPT]: prompt })
      await start($, w)
      const ui = await mount($)
      if (said) expect(await words(ui)).toContain(said)
      else expect(await words(ui)).not.toContain('ruszy')
      await ui.press({ key: 'band-open' })
      expect(w.calls.mcp.find((c) => c.tool === 'start_session')?.args.model).toBe(model)
      await ui.unmount()
    })
  }

  test('a link carries no model: the row promises none', async ($, on) => {
    const w = world(on, { ...FILES, [STATUS_FILE]: MIXED, [PROMPT]: '# PROMPT\n' }, { tools: [] })
    await start($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Otwórz E2 w nowej sesji']) // positive control: the stage is offered
    expect(await words(ui)).not.toContain('ruszy')
    await ui.unmount()
  })

  test('D-35: it writes no consent file, and the brief says there is none', async ($, on) => {
    const w = world(on)
    await start($, w)
    const ui = await mount($)
    await ui.press({ key: 'band-open' })
    expect(tools(w)).toContain('start_session') // positive control: the session did start
    expect(Object.keys(w.disk).filter((p) => p.startsWith(CONSENT_DIR))).toEqual([])
    expect(String(w.calls.mcp.find((c) => c.tool === 'start_session')?.args.background)).toContain('To nie jest zgoda')
    await ui.unmount()
  })

  test('a double click, and a click in another window later, start one session', async ($, on) => {
    const w = world(on)
    await start($, w)
    const ui = await mount($)
    await Promise.all([ui.press({ key: 'band-open' }), ui.press({ key: 'band-open' }).catch(() => undefined)])
    expect(tools(w).filter((t) => t === 'start_session').length).toBe(1)
    await ui.unmount()
  })

  test('another window opened it first: the press starts nothing, the row says so and "Pokaż" brings that session', async ($, on) => {
    const w = world(on)
    await start($, w)
    const ui = await mount($)
    w.disk[TRACE] = JSON.stringify({ topic: 'PANEL_X', stage: 'E2', cwd: CWD, at: NOW, by: 'inne-okno', session: 'local_inna' })
    w.bump(TRACE)
    await ui.press({ key: 'band-open' })
    expect(tools(w)).toEqual([])
    expect(await words(ui)).toBe('E2 jest już otwarty')
    await ui.press({ key: 'band-show' })
    expect(w.calls.mcp.filter((c) => c.tool === 'open_session_in').map((c) => c.args)).toEqual([{ session_id: 'local_inna', target: 'split' }])
    await ui.unmount()
  })

  for (const version of ['2.1.355', '2.1.295']) test(`two windows pressed at the same moment: the one that lost the file starts nothing (${version})`, async ($, on) => {
    const other = JSON.stringify({ topic: 'PANEL_X', stage: 'E2', cwd: CWD, at: NOW, by: 'inne-okno', session: null })
    const w = world(on, FILES, { version, other })
    await start($, w)
    const ui = await mount($)
    await ui.press({ key: 'band-open' })
    expect(tools(w)).toEqual([])
    expect(w.disk[TRACE]).toBe(other)
    expect(await words(ui)).toBe('E2 jest już otwarty')
    await ui.unmount()
  })

  test('after ten minutes the trace is old and the button comes back, if the stage still waits', async ($, on) => {
    const w = world(on)
    await start($, w)
    const ui = await mount($)
    await ui.press({ key: 'band-open' })
    expect(await buttons(ui)).toEqual(['Pokaż'])
    await w.clock.advance(10 * 60_000 + 2_000)
    expect(await buttons(ui)).toEqual(['Otwórz E2 obok'])
    await ui.unmount()
  })

  test('another window’s trace runs out in an idle window by itself', async ($, on) => {
    const trace = JSON.stringify({ topic: 'PANEL_X', stage: 'E2', cwd: CWD, at: NOW, by: 'inne-okno', session: null })
    const w = world(on, { ...FILES, [TRACE]: trace })
    await start($, w)
    const ui = await mount($)
    expect(await words(ui)).toBe('E2 jest już otwarty')
    expect(await buttons(ui)).toEqual([])
    await w.clock.advance(10 * 60_000 + 2_000)
    expect(await buttons(ui)).toEqual(['Otwórz E2 obok'])
    await ui.unmount()
  })

  test('a start that failed leaves no work for a later session to take', async ($, on) => {
    const w = world(on, FILES, { fail: 'start_session' })
    await start($, w)
    const ui = await mount($)
    await ui.press({ key: 'band-open' })
    const kept = JSON.parse(w.disk[`${CWD}/.claude/relai/fokus/przekazanie.json`] ?? '{}') as Record<string, unknown>
    expect(Object.keys(kept).length).toBeGreaterThan(0) // positive control: it was written
    expect(kept.usedAt ?? kept.isUsed ?? kept.used ?? null).not.toBe(null)
    await ui.unmount()
  })

  test('the stage started meanwhile: the press opens nothing and says why', async ($, on) => {
    const w = world(on)
    await start($, w)
    const ui = await mount($)
    w.disk[STATUS_FILE] = status('W TOKU')
    await ui.press({ key: 'band-open' })
    expect(tools(w)).toEqual([])
    expect(await words(ui)).toContain('nic nie otwarto')
    await ui.unmount()
  })

  test('the app declined: said in the row, the button stays and the next press starts it', async ($, on) => {
    const w = world(on, FILES, { fail: 'start_session' })
    await start($, w)
    const ui = await mount($)
    await ui.press({ key: 'band-open' })
    expect(await words(ui)).toContain('Nie otwarto E2: aplikacja odmówiła')
    expect(await buttons(ui)).toEqual(['Otwórz E2 obok'])
    w.state.fail = undefined
    await ui.press({ key: 'band-open' })
    expect(await words(ui)).toContain('stoi obok')
    await ui.unmount()
  })

  test('started but not placed beside: the start stands, the row says where the session is', async ($, on) => {
    const w = world(on, FILES, { fail: 'open_session_in' })
    await start($, w)
    const ui = await mount($)
    await ui.press({ key: 'band-open' })
    expect(await words(ui)).toContain('na liście sesji po lewej')
    expect(tools(w)).toEqual(['start_session', 'open_session_in', 'detach_session'])
    await ui.unmount()
  })

  test('without the app’s tools the link opens, with no consent file', async ($, on) => {
    const w = world(on, FILES, { tools: ['Read'] })
    await start($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Otwórz E2 w nowej sesji'])
    await ui.press({ key: 'band-open' })
    expect(w.calls.processes.filter((a) => a[0] === 'rundll32').length).toBe(1)
    expect(Object.keys(w.disk).filter((p) => p.startsWith(CONSENT_DIR))).toEqual([])
    expect(await words(ui)).toContain('naciśnij w nim Enter')
    await ui.unmount()
  })

  test('a weaker session says so before the press; a stage in progress shows no button', async ($, on) => {
    const w = world(on, FILES, { model: 'claude-sonnet-5-6' })
    await start($, w)
    const ui = await mount($)
    expect(await words(ui)).toContain('Ta sesja działa na Sonnet 5.6')
    w.disk[STATUS_FILE] = status('W TOKU')
    w.bump(STATUS_FILE)
    await turn($, w)
    expect(await buttons(ui)).toEqual([])
    await ui.unmount()
  })

  test('nothing while Claude works; at rest the same state shows it', async ($, on) => {
    const w = world(on)
    await start($, w)
    const working = await mount($, true)
    expect(await working.find({ key: 'band-next' })).toBeUndefined()
    await working.unmount()
    const rest = await mount($)
    expect(await buttons(rest)).toEqual(['Otwórz E2 obok'])
    await rest.unmount()
  })
})

describe('"Zaczynamy"', () => {
  test('after the start card’s turn the button sends "Zaczynamy" once, as the person’s press', async ($, on) => {
    const w = world(on)
    await start($, w)
    await typed($, 'PANEL_X E2')
    await turn($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Zaczynamy'])
    await Promise.all([ui.press({ key: 'band-start' }), ui.press({ key: 'band-start' }).catch(() => undefined)])
    expect(w.calls.prompts.map((p) => p.text)).toEqual(['Zaczynamy'])
    expect(await ui.find({ key: 'band-start' })).toBeUndefined()
    await turn($, w) // the stage still waits (Claude asked something): the consent is not offered twice
    expect(await ui.find({ key: 'band-start' })).toBeUndefined()
    await ui.unmount()
  })

  for (const [what, before] of [
    ['a session no /relai-stage ran in', async () => undefined],
    ['a card the person stopped', async ($: Engine, w: World) => { await typed($, 'PANEL_X E2'); await turn($, w, { reason: 'aborted' }) }],
    ['a stage that has started since', async ($: Engine, w: World) => { await typed($, 'PANEL_X E2'); w.disk[STATUS_FILE] = status('W TOKU'); w.bump(STATUS_FILE); await turn($, w) }],
  ] as const) test(`no button in ${what}`, async ($, on) => {
    const w = world(on)
    await start($, w)
    await before($, w)
    const ui = await mount($)
    expect(await ui.find({ key: 'band-start' })).toBeUndefined()
    // positive control: the card shown now brings it
    w.disk[STATUS_FILE] = status('GOTOWY DO STARTU')
    w.bump(STATUS_FILE)
    await typed($, 'PANEL_X E2')
    await turn($, w)
    expect(await buttons(ui)).toEqual(['Zaczynamy'])
    await ui.unmount()
  })

  for (const args of ['', 'PANEL_X', 'PANEL_X E2']) test(`answered in words, the stage done: the next one is not taken for the card that waited ("${args}")`, async ($, on) => {
    const w = world(on)
    await start($, w)
    await typed($, args)
    await turn($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Zaczynamy'])
    const move = (e2: string, e3: string) => { w.disk[STATUS_FILE] = `${status(e2)}\n| E3 | Wydanie | ${e3} | — | |`; w.bump(STATUS_FILE) }
    move('W TOKU', 'OCZEKUJE')
    await turn($, w)
    move('ZREALIZOWANY 2026-12-23', 'GOTOWY DO STARTU')
    await turn($, w)
    expect(await buttons(ui)).toEqual(['Otwórz E3 obok'])
    await ui.unmount()
  })

  test('a start the card of the pane has consented to is not asked for again', async ($, on) => {
    const consent = consentFile({ card: 'k7x2m9qa', topic: 'PANEL_X', stage: 'E2', cwd: CWD, at: NOW })
    const w = world(on, { ...FILES, [`${CONSENT_DIR}/PANEL_X-E2.json`]: consent })
    await start($, w)
    await typed($, 'PANEL_X E2')
    expect(w.calls.commands.join()).toContain('--zgoda-panelu') // positive control: the file gave its consent
    await turn($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Otwórz E2 obok'])
    // A token somebody typed is no consent: the card there asks, and the button answers it
    await typed($, 'PANEL_X E2 --zgoda-panelu abc123')
    await turn($, w)
    expect(await buttons(ui)).toEqual(['Zaczynamy'])
    await ui.unmount()
  })

  // Łukasz, 2026-12-23: "zamiast mieć teraz przycisk zaczynamy na pasku powinienem mieć przycisk do startu w nowej sesji"
  test('a card the person answered with anything else no longer waits: the stage opens beside again', async ($, on) => {
    const w = world(on)
    await start($, w)
    await typed($, 'PANEL_X E2')
    await turn($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Zaczynamy'])
    // Not the person's words: the card still waits
    await $.prompt.submit({ text: 'zadanie w tle skończone', origin: { kind: 'task-notification' } } as never)
    await turn($, w)
    expect(await buttons(ui)).toEqual(['Zaczynamy'])
    await $.prompt.submit({ text: '/relai:relai-help', origin: { kind: 'composer' } } as never)
    await turn($, w)
    expect(await buttons(ui)).toEqual(['Zaczynamy'])
    await $.prompt.submit({ text: 'nie, popraw najpierw testy', origin: { kind: 'composer' } } as never)
    await turn($, w)
    expect(await buttons(ui)).toEqual(['Otwórz E2 obok'])
    // The card shown again waits again; an answer from the phone counts the same
    await typed($, 'PANEL_X E2')
    await turn($, w)
    expect(await buttons(ui)).toEqual(['Zaczynamy'])
    await $.prompt.submit({ text: 'jeszcze nie', origin: { kind: 'bridge' } } as never)
    await turn($, w)
    expect(await buttons(ui)).toEqual(['Otwórz E2 obok'])
    await ui.unmount()
  })

  test('the stage command that came as text, in a session opened with it, waits for its card the same', async ($, on) => {
    const w = world(on)
    await start($, w)
    await $.prompt.submit({ text: '/relai:relai-stage PANEL_X E2', origin: { kind: 'composer' } } as never)
    await turn($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Zaczynamy'])
    await ui.unmount()
  })

  test('a session too weak for the plan gets no "Zaczynamy": its card warns', async ($, on) => {
    const w = world(on, FILES, { model: 'claude-sonnet-5-6' })
    await start($, w)
    await typed($, 'PANEL_X E2')
    await turn($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Otwórz E2 obok'])
    await ui.unmount()
  })

  test('the procedure begun by Claude itself, through the Skill tool, counts the same', async ($, on) => {
    const w = world(on)
    await start($, w)
    await turn($, w, { tools: [{ name: 'Skill', input: { skill: 'relai:relai-stage' } }] })
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Zaczynamy'])
    await ui.unmount()
  })

  test('a plan of two models: the stage prompt says whether this session is strong enough for "Zaczynamy"', async ($, on) => {
    const w = world(on, { ...FILES, [STATUS_FILE]: MIXED }, { model: 'claude-sonnet-5-6' })
    await start($, w)
    await typed($, 'PANEL_X E2')
    await turn($, w)
    const ui = await mount($)
    expect(await buttons(ui)).not.toContain('Zaczynamy') // the prompt asks for Opus 5.6
    w.disk[PROMPT] = '# PROMPT\n\nWykonawca: **Sonnet 5.6**\n'
    w.bump(PROMPT)
    await turn($, w)
    expect(await buttons(ui)).toEqual(['Zaczynamy'])
    await ui.unmount()
  })

  test('not sent: said in the row, the button stays', async ($, on) => {
    const w = world(on, FILES, { failSubmit: true })
    await start($, w)
    await typed($, 'PANEL_X E2')
    await turn($, w)
    const ui = await mount($)
    await ui.press({ key: 'band-start' })
    expect(await words(ui)).toContain('Napisz „Zaczynamy” w czacie')
    expect(await buttons(ui)).toEqual(['Zaczynamy'])
    await ui.unmount()
  })
})

// Łukasz, 2026-12-23: the folder and the branch stand in the bar itself, not on a badge over it
describe('the signpost', () => {
  const said = async (ui: Ui) => wordsOf(await ui.find({ key: 'project' }))

  test('the folder and its branch before the road; another branch follows after a turn', async ($, on) => {
    const w = world(on, RUNNING, { git: { records: ['# branch.oid abc', '# branch.head main'] } })
    await start($, w)
    const ui = await mount($)
    if (await isBarOfWords(ui)) { await ui.unmount(); return } // an older app: the bar of words
    const folder = (await said(ui)).replace(/ main$/, '')
    expect(folder).toMatch(/^[\w-]+$/)
    expect(await said(ui)).toBe(`${folder} main`)
    w.state.git = { records: ['# branch.oid abc', '# branch.head fix/okno'] }
    await w.clock.advance(60_000)
    await turn($, w)
    expect(await said(ui)).toBe(`${folder} fix/okno`)
    await ui.unmount()
  })

  test('no active plan: the signpost stands all the same, the words beside it without the folder', async ($, on) => {
    const w = world(on, { ...FILES, [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: brak\n' }, { git: { records: ['# branch.oid abc', '# branch.head main'] } })
    await start($, w)
    const ui = await mount($)
    if (await ui.find({ key: 'plan' })) { await ui.unmount(); return } // only the bar of words of an older app has it
    expect(await said(ui)).toMatch(/^[\w-]+ main$/)
    expect(wordsOf(await ui.find({ key: 'words' }))).toBe('brak aktywnego planu')
    await ui.unmount()
  })

  test('the work not chosen, the active plan run in Codex: the signpost, the plan mentioned, the choice', async ($, on) => {
    const inCodex = status('W TOKU').replace(/model wykonawczy[^\n]*/i, 'model wykonawczy etapów: **gpt-6.1-sol w Codeksie**')
    expect(inCodex).toContain('w Codeksie') // positive control: the head was there to change
    const w = world(on, { ...FILES, [STATUS_FILE]: inCodex }, { git: { records: ['# branch.oid abc', '# branch.head main'] } })
    await start($, w)
    const ui = await mount($)
    if (await ui.find({ key: 'plan' })) { await ui.unmount(); return }
    expect(await said(ui)).toMatch(/^[\w-]+ main$/)
    expect(wordsOf(await ui.find({ key: 'mention' }))).toContain('(Codex)')
    expect(await buttons(ui)).toContain('Wybierz pracę')
    await ui.unmount()
  })

  test('a folder without git: its name alone', async ($, on) => {
    const w = world(on, RUNNING)
    await start($, w)
    const ui = await mount($)
    if (await isBarOfWords(ui)) { await ui.unmount(); return }
    expect(await said(ui)).toMatch(/^[\w-]+$/)
    await ui.unmount()
  })
})

describe('"Commit i push"', () => {
  const AHEAD = ['# branch.oid abc', '# branch.head main', '# branch.upstream origin/main', '# branch.ab +1 -0']

  test('counts the folder, sends one instruction to the chat and runs no commit or push itself', async ($, on) => {
    const w = world(on, RUNNING, { git: { records: [...AHEAD, CHANGED] } })
    await start($, w)
    const ui = await mount($)
    expect(await words(ui)).toBe('1 niezapisany plik, 1 niewysłany commit w folderze')
    expect(await buttons(ui)).toEqual(['Commit i push'])
    await Promise.all([ui.press({ key: 'band-commit' }), ui.press({ key: 'band-commit' }).catch(() => undefined)])
    expect(w.calls.prompts.length).toBe(1)
    expect(w.calls.prompts[0]?.text).toContain('Najpierw sprawdź zakres')
    const gits = w.calls.processes.filter((a) => a[0] === 'git').map((a) => a.find((x, i) => i > 0 && !x.startsWith('-')))
    expect(gits).toContain('status') // positive control: git was asked
    expect(gits.filter((x) => x === 'commit' || x === 'push' || x === 'add')).toEqual([])
    await ui.unmount()
  })

  test('saved elsewhere meanwhile: the press sends nothing and says so', async ($, on) => {
    const w = world(on, RUNNING, { git: { records: ['# branch.oid abc', CHANGED] } })
    await start($, w)
    await turn($, w)
    const ui = await mount($)
    w.state.git = { records: ['# branch.oid abd'] }
    await ui.press({ key: 'band-commit' })
    expect(w.calls.prompts).toEqual([])
    expect(await words(ui)).toContain('nic nie wysłano')
    expect(await buttons(ui)).toEqual([])
    await ui.unmount()
  })

  test('every stage closed: a look at one keeps the button that saves the work', async ($, on) => {
    const w = world(on, { ...FILES, [STATUS_FILE]: status('ZREALIZOWANY 2026-12-23') }, { git: { records: ['# branch.oid abc', CHANGED] } })
    await start($, w)
    await turn($, w)
    const ui = await mount($)
    const before = await buttons(ui)
    expect(before.length).toBe(1)
    if (await isBarOfWords(ui)) { await ui.unmount(); return } // no road in the bar of words
    await ui.press({ key: 'stage-E1' })
    expect(await buttons(ui)).toEqual(before)
    await ui.unmount()
  })

  test('git is asked without its optional lock, so a commit under way never meets it', async ($, on) => {
    const w = world(on, RUNNING, { git: { records: ['# branch.oid abc'] } })
    await start($, w)
    const asked = w.calls.processes.filter((a) => a.includes('status'))
    expect(asked.length).toBeGreaterThan(0)
    expect(asked.every((a) => a[1] === '--no-optional-locks')).toBe(true)
  })

  test('beside the stage that waits, after its button', async ($, on) => {
    const w = world(on, FILES, { git: { records: [...AHEAD, CHANGED] } })
    await start($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Otwórz E2 obok', 'Commit i push'])
    await ui.unmount()
  })

  test('not sent: said in the row, the button stays and the next press sends it', async ($, on) => {
    const w = world(on, RUNNING, { git: { records: ['# branch.oid abc', CHANGED] }, failSubmit: true })
    await start($, w)
    await turn($, w)
    const ui = await mount($)
    const [label] = await buttons(ui)
    await ui.press({ key: 'band-commit' })
    expect(await words(ui)).toContain(`Nie wysłano „${label}”`)
    expect(await buttons(ui)).toEqual([label])
    w.state.failSubmit = false
    await ui.press({ key: 'band-commit' })
    expect(w.calls.prompts.length).toBe(1)
    await ui.unmount()
  })

  test('a folder without git shows none; without a remote it is "Commit"', async ($, on) => {
    const w = world(on, RUNNING)
    await start($, w)
    const ui = await mount($)
    expect(await ui.find({ key: 'band-next' })).toBeUndefined()
    w.state.git = { records: ['# branch.oid abc', '# branch.head main', CHANGED], remote: '' }
    await w.clock.advance(60_000)
    await turn($, w)
    expect(await buttons(ui)).toEqual(['Commit'])
    await ui.unmount()
  })

  test('a file outside git from before the session holds no button; a new one does', async ($, on) => {
    const w = world(on, RUNNING, { git: { records: ['# branch.oid abc', '# branch.ab +0 -0', '? .claude/launch.json'] } })
    await start($, w)
    const ui = await mount($)
    expect(await ui.find({ key: 'band-next' })).toBeUndefined()
    w.state.git = { records: ['# branch.oid abc', '# branch.ab +0 -0', '? .claude/launch.json', '? docs/nowy.md'] }
    await w.clock.advance(60_000)
    await turn($, w, { tools: [{ name: 'Write', input: {} }] })
    expect(await words(ui)).toBe('1 niezapisany plik w folderze')
    await ui.unmount()
  })

  test('a branch that follows none counts the commits no remote has', async ($, on) => {
    const w = world(on, RUNNING, { git: { records: ['# branch.oid abc', '# branch.head nowa'], unsent: '2\n' } })
    await start($, w)
    const ui = await mount($)
    expect(await words(ui)).toBe('2 niewysłane commity w folderze')
    await ui.unmount()
  })

  test('git is asked once a minute at most, never by drawing; old counts go when tools ran', async ($, on) => {
    const w = world(on, RUNNING, { git: { records: [...AHEAD, CHANGED] } })
    await start($, w)
    const asked = () => w.calls.processes.filter((a) => a[0] === 'git' && a.includes('status')).length
    expect(asked()).toBe(1)
    for (let i = 0; i < 3; i++) await (await mount($)).unmount()
    expect(asked()).toBe(1)
    w.state.git = { records: ['# branch.oid abc', '# branch.ab +0 -0'] } // the turn committed and pushed
    await turn($, w, { tools: [{ name: 'Bash', input: {} }] })
    const ui = await mount($)
    expect(asked()).toBe(1)
    expect(await ui.find({ key: 'band-commit' })).toBeUndefined()
    await w.clock.advance(60_000)
    expect(asked()).toBe(2)
    expect(await ui.find({ key: 'band-commit' })).toBeUndefined()
    await ui.unmount()
  })
})

describe('another session waiting', () => {
  const row = (id: string, state: string, at: string) => ({ sessionId: id, title: `Sesja ${id}`, state, lastActivityAt: at })
  const SESSIONS = [row('local_a', 'needs_input', '2026-12-23T06:00:00Z'), row('local_b', 'needs_input', '2026-12-23T05:00:00Z'), row('local_c', 'idle', '2026-12-23T01:00:00Z')]

  test('the one waiting longest, only when nothing else is to do; its title is written nowhere', async ($, on) => {
    const w = world(on, RUNNING, { sessions: SESSIONS })
    await start($, w)
    const ui = await mount($)
    expect(await words(ui)).toContain('Sesja local_b')
    await ui.press({ key: 'band-session' })
    expect(w.calls.mcp.filter((c) => c.tool === 'open_session_in').map((c) => c.args)).toEqual([{ session_id: 'local_b', target: 'split' }])
    expect(Object.values(w.disk).some((t) => t.includes('Sesja local_'))).toBe(false)
    await ui.unmount()
  })

  test('a stage to open comes first', async ($, on) => {
    const w = world(on, FILES, { sessions: SESSIONS })
    await start($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Otwórz E2 obok'])
    await ui.unmount()
  })

  test('answered meanwhile: the row leaves an idle session within a minute', async ($, on) => {
    const w = world(on, RUNNING, { sessions: SESSIONS })
    await start($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Otwórz obok'])
    w.state.sessions = []
    await w.clock.advance(60_000)
    expect(await ui.find({ key: 'band-next' })).toBeUndefined()
    await ui.unmount()
  })

  test('not placed beside: the row says where the session is, and the button stays', async ($, on) => {
    const w = world(on, RUNNING, { sessions: SESSIONS, fail: 'open_session_in' })
    await start($, w)
    await turn($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Otwórz obok'])
    await ui.press({ key: 'band-session' })
    expect(await words(ui)).toContain('Nie otwarto sesji obok')
    expect(await buttons(ui)).toEqual(['Otwórz obok'])
    await ui.unmount()
  })

  test('an app without the list shows nothing', async ($, on) => {
    const w = world(on, RUNNING, { sessions: SESSIONS, tools: ['Read'] })
    await start($, w)
    const ui = await mount($)
    expect(await ui.find({ key: 'band-next' })).toBeUndefined()
    expect(w.calls.mcp).toEqual([])
    // positive control: the same sessions, the app's tools there
    w.state.tools = undefined
    await w.clock.advance(60_000)
    await turn($, w)
    expect(await words(ui)).toContain('Sesja local_b')
    await ui.unmount()
  })
})

describe('the stages on the road', () => {
  const points = (done: number, open: number) => `# PROMPT\n\n## Weryfikacja\n\n${'- [x] punkt\n'.repeat(done)}${'- [ ] punkt\n'.repeat(open)}`
  const PROMPT_FILE = `${CWD}/docs/plany/PANEL_X/PROMPT_ETAP_2.md`

  test('a press on a stage shows its card; the next step stays with the stage it is about', async ($, on) => {
    const w = world(on)
    await start($, w)
    const ui = await mount($)
    if (await isBarOfWords(ui)) return
    expect(await ui.find({ key: 'about-E2' })).toBeDefined()
    await ui.press({ key: 'stage-E1' })
    expect(await ui.find({ key: 'about-E2' })).toBeUndefined()
    expect(wordsOf(await ui.find({ key: 'about-E1' }))).toBe('E1 Szkielet zamknięty')
    expect(await buttons(ui)).toEqual([])
    await ui.press({ key: 'stage-E2' })
    expect(await buttons(ui)).toEqual(['Otwórz E2 obok'])
    await ui.unmount()
  })

  test('the plan moves on: the card follows the stage in progress, not the one pressed before', async ($, on) => {
    const w = world(on, RUNNING)
    await start($, w)
    const ui = await mount($)
    if (await isBarOfWords(ui)) return
    await ui.press({ key: 'stage-E1' })
    w.disk[STATUS_FILE] = status('ZREALIZOWANY 2026-12-23') + '\n| E3 | Wydanie | W TOKU | — | |'
    w.bump(STATUS_FILE)
    await turn($, w)
    expect(await ui.find({ key: 'about-E3' })).toBeDefined()
    expect(wordsOf(await ui.find({ key: 'plan-title' }))).toBe('2 z 3 PANEL_X')
    await ui.unmount()
  })

  test('the stage in progress says how many points of its prompt are ticked, and follows them turn by turn', async ($, on) => {
    const w = world(on, { ...RUNNING, [PROMPT_FILE]: points(3, 7) })
    await start($, w)
    const ui = await mount($)
    if (await isBarOfWords(ui)) return
    expect(wordsOf(await ui.find({ key: 'about-E2' }))).toContain('3 z 10 punktów')
    w.disk[PROMPT_FILE] = points(5, 5)
    w.bump(PROMPT_FILE)
    await turn($, w)
    expect(wordsOf(await ui.find({ key: 'about-E2' }))).toContain('5 z 10 punktów')
    await ui.unmount()
  })

  test('VS Code and mobile, which show a button by its label alone, keep the bar of words', async ($, on) => {
    const w = world(on)
    await start($, w)
    for (const surface of ['vscode', 'mobile', 'terminal'] as const) {
      const ui = await $.ui.mount({ plugin: 'relai-panel', surface, ...bar() } as never) as Ui
      expect(await ui.find({ key: 'stages' })).toBeUndefined()
      expect((await ui.find({ key: 'plan' }))?.text).toContain('PANEL_X · E2')
      await ui.unmount()
    }
  })
})
