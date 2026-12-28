import { describe, expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'
import { consentFile } from './core/decisions.mjs'
import { setLanguage } from './core/lang.mjs'
import { lexicon, polishIn } from './core/polish.mjs'
import { EN as COMMAND_WORDS } from './core/words-commands.mjs'
import { EN as FORM_WORDS } from './core/words-command-form.mjs'
import { EN as DECISION_WORDS } from './core/words-decisions.mjs'
import { EN as LAUNCH_WORDS } from './core/words-launch.mjs'
import { EN as ACT_WORDS } from './core/words-pane-acts.mjs'
import { EN as THEME_WORDS } from './core/words-theme.mjs'
import { MUTED_FILE } from './core/pricing.mjs'
import { modelWords, weakWords } from './beside'
import { pressCommand } from './commands-fixture'
import { openPart } from './costs-fixture'
import { wordsOf } from './drawn-fixture'
import { ENGLISH, ENGLISH_PLANLESS, POLISH, STATUS_EN, englishWith, heardIn } from './english-fixture'
import { besideWords, openedSaid, startSessionArgs } from './launch'
import type { Started } from './launch'
import { CELL, CWD, NOW, P, endOf, has, isDrawingEngine, open, walk, world } from './tabs-fixture'
import type { Engine, Ui } from './tabs-fixture'

// Part A of the English panel (USPRAWNIENIA_PANELU E7), the tester's: what the screens of part A (english-a-fixture.ts) do not reach.
// The rare answers of the app and of a file, the field of a new plan, numbers, the language of the next project, long names.

const SETS = [COMMAND_WORDS, FORM_WORDS, DECISION_WORDS, LAUNCH_WORDS, ACT_WORDS, THEME_WORDS]
const KNOWN = lexicon(SETS.flatMap((s) => Object.keys(s)), SETS.flatMap((s) => Object.values(s)))
const polish = (text: string) => polishIn(text, KNOWN)
const saidBy = async (ui: Ui) => wordsOf(await ui.drawn())
const inEnglish = <T>(fn: () => T): T => { setLanguage('en'); try { return fn() } finally { setLanguage(null) } }
const MODELS = 'list-date: 2026-10-08\nstrong: Opus 5.6 | alias: opus | id: claude-opus-5-6\nbalanced: Sonnet 5.6 | alias: sonnet | id: claude-sonnet-5-6\n'

// ---------- the words of a new session ----------
describe('a session of its own, in words', () => {
  const how: [string, Started][] = [
    ['by the link', { via: 'link', session: null, isBeside: false }], ['beside', { via: 'app', session: 'local_a', isBeside: true, canShow: true }],
    ['not beside', { via: 'app', session: 'local_a', isBeside: false, canShow: true }],
  ]
  for (const [what, started] of how) test(`${what}: the card and the bar say it in English`, () => {
    const pl = [openedSaid('/x PANEL_X E2', started), besideWords('E2', started)]
    const en = inEnglish(() => [openedSaid('/x PANEL_X E2', started), besideWords('E2', started)] as const)
    const texts = [en[0].text, en[0].next ?? '', en[1]]
    expect(texts.flatMap(polish)).toEqual([])
    expect(texts.every((t) => t !== '')).toBe(true)
    expect(JSON.stringify(pl)).not.toBe(JSON.stringify(en))
    expect(en[0].text).toContain('/x PANEL_X E2')
    expect(en[1]).toContain('E2')
  })

  test('what the app is told: a consent only where the person gave one, and the command untouched', () => {
    const args = (isConsented: boolean) => startSessionArgs('PANEL_X', 'E2', '/relai:relai-stage PANEL_X E2', 'Bridge probe', { isConsented })
    const [yes, no] = inEnglish(() => [args(true), args(false)])
    expect(String(yes!.background)).toContain('the person confirmed on a card the start of stage E2 of plan PANEL_X')
    expect(String(yes!.background)).toContain('.claude/relai/zgoda-etapu/')
    expect(String(no!.background)).toContain('This is not consent to start the stage')
    expect(String(no!.background)).not.toContain('confirmed')
    for (const a of [yes!, no!]) {
      expect(polish(String(a.background))).toEqual([])
      expect(String(a.background).length).toBeGreaterThanOrEqual(80) // the app refuses a shorter one
      expect([a.prompt, a.title]).toEqual(['/relai:relai-stage PANEL_X E2', 'E2 · PANEL_X — Bridge probe'])
    }
  })

  test('the model the new session runs: each reason in English, the two models in their places', () => {
    const say = (required: string | null, session: string | null, md: string | null) => inEnglish(() => modelWords(required, session, md))
    expect(inEnglish(() => weakWords('Opus 5.6', 'claude-sonnet-5-6', MODELS))).toBe('This session runs on Sonnet 5.6, so a new one can be no stronger, but the plan needs Opus 5.6')
    expect(say(null, 'claude-opus-5-6', MODELS)).toBe('The plan names no model for the stage, so the new session will run on Opus 5.6, like this one')
    expect(say('Fable 5.2', 'claude-opus-5-6', MODELS)).toBe('The app cannot open Fable 5.2 from this session, so the new session will run on Opus 5.6, like this one')
    expect(say('Haiku 5.5', 'claude-opus-5-6', null)).toBe('The project has no list of models, so the new session will run on claude-opus-5-6, like this one')
    expect(say('Haiku 5.5', null, MODELS)).toBe('Haiku 5.5 is not on the model list, so the new session will run on the default model of the app')
  })
})

// ---------- what the app and the files answer ----------
const START = 'mcp__ccd_session__start_session'
const SHOW = 'mcp__ccd_window__open_session_in'
/** The app's tools; `refuse` names the one that says no, in no words of its own. */
function app(on: On, tools: string[]) {
  const state = { refuse: '' }
  on('tool.list', () => ({ value: tools.map((name) => ({ name, description: name, isDeferred: false, source: 'host' })) as never }))
  on('mcp.call', ($, e) => ({ value: { isError: state.refuse === e.tool, content: state.refuse === e.tool ? [] : [{ type: 'text', text: e.tool === 'start_session' ? 'session_id: local_abc' : 'ok' }] } as never }))
  return state
}
const startStage = async (ui: Ui) => { await ui.press({ key: 'tab-now' }); await ui.press({ key: 'now-start' }); await ui.press({ key: 'confirm-yes' }) }

describe('a stage in a new session', () => {
  test('"Open beside" in the strip: done, said in English', async ($, on) => {
    world(on, ENGLISH)
    app(on, [START, SHOW])
    const ui = await open($)
    await startStage(ui)
    await ui.press({ key: 'strip-session' })
    const done = await saidBy(ui)
    expect(done).toContain('The new session is open alongside.')
    expect(polish(done)).toEqual([])
  })

  test('the app cannot place it beside: where to look, in English, and the button stays', async ($, on) => {
    world(on, ENGLISH)
    const tools = app(on, [START, SHOW])
    const ui = await open($)
    await startStage(ui)
    tools.refuse = 'open_session_in'
    await ui.press({ key: 'strip-session' })
    const said = await saidBy(ui)
    expect(said).toContain('You will find it in the session list on the left.')
    expect(said).toContain('the app refused')
    expect(polish(said)).toEqual([])
    expect(await has(ui, 'strip-session')).toBe(true)
  })

  test('the app refuses the start without a word, and the second press after a good one finds it open', async ($, on) => {
    world(on, ENGLISH)
    const tools = app(on, [START, SHOW])
    tools.refuse = 'start_session'
    const ui = await open($)
    await startStage(ui)
    const refused = await saidBy(ui)
    expect(refused).toContain('the app refused to start the session')
    expect(refused).toContain('Not sent (Start stage E2, step newSession)')
    expect(polish(refused)).toEqual([])
    tools.refuse = ''
    await startStage(ui)
    await startStage(ui)
    const again = await saidBy(ui)
    expect(again).toContain('E2 is already open in a new session')
    expect(polish(again)).toEqual([])
  })

  test('no tool of the app and a system nobody knows: said in English', async ($, on) => {
    world(on, ENGLISH)
    on('env.get', () => ({ value: undefined }))
    const ui = await open($)
    await startStage(ui)
    const said = await saidBy(ui)
    expect(said).toContain('the operating system was not recognised')
    expect(polish(said)).toEqual([])
  })

  test('the text a card\'s link typed: the command keeps its token, the line about it is English', async ($, on) => {
    const consent = consentFile({ card: 'k7x2m9qa', topic: 'PANEL_X', stage: 'E2', cwd: CWD, at: NOW })
    const host = world(on, { ...ENGLISH, [`${CWD}/.claude/relai/zgoda-etapu/PANEL_X-E2.json`]: consent })
    await (await open($, 100, 'terminal')).unmount()
    const r = JSON.stringify(await $.prompt.submit({ text: '／relai:relai-stage PANEL_X E2', origin: { kind: 'composer' } } as never))
    expect(r).toContain('Start of stage PANEL_X E2 from the panel card (consent k7x2m9qa).')
    await host.clock.advance(10)
    expect(host.ran).toContain('relai:relai-stage PANEL_X E2 --zgoda-panelu k7x2m9qa')
    expect(host.prompts).toEqual([])
  })
})

describe('a card that cannot be made', () => {
  const prepared = async (ui: Ui) => { await pressCommand(ui, 'relai-stage'); await ui.press({ key: 'prepare' }) }
  for (const [what, files, words] of [
    ['no active plan', ENGLISH_PLANLESS, 'there is no active plan: type the TOPIC of a plan'],
    ['no stage left', englishWith(['COMPLETED', 'COMPLETED', 'PENDING']), 'plan PANEL_X has no stage to start'],
    ['a plan awaiting approval', englishWith(['PENDING', 'READY TO START', 'PENDING'], '**AWAITING APPROVAL**'), 'plan PANEL_X is awaiting approval, so no stage starts'],
  ] as const) test(`${what}: the reason is English`, async ($, on) => {
    world(on, files as Record<string, string>)
    const ui = await open($, 100, 'terminal')
    await prepared(ui)
    const said = await saidBy(ui)
    expect(said).toContain(words)
    expect(polish(said)).toEqual([])
    expect(await has(ui, 'confirm-yes')).toBe(false)
  })
})

describe('the line-up of a crew', () => {
  const RUN = '2026-10-09-goal'
  const TASKS = JSON.stringify([{ id: 'a', title: 'Code', files: ['src/a.js'], dependsOn: [], role: 'coder', runtime: 'claude-code', model: '' }])
  test('a wrong model, and a change under a waiting card: the strip says both in English', async ($, on) => {
    world(on, { ...ENGLISH, [`${CWD}/.claude/relai/work/CREW/${RUN}/zadania.json`]: TASKS })
    const ui = await open($, 100, 'terminal')
    for (const key of ['tab-map', 'fold-map:crew', `crew-open-${RUN}`]) await ui.press({ key })
    await ui.input({ key: `crew-model-${RUN}-a`, text: 'two words' })
    expect(await saidBy(ui)).toContain('Type a model name without spaces, or leave it empty.')
    expect(await saidBy(ui)).toContain('a was not changed: invalid model name: two words')
    await ui.input({ key: `crew-model-${RUN}-a`, text: 'opus' })
    await ui.press({ key: `crew-ok-${RUN}` })
    expect(await saidBy(ui)).toContain('Crew 2026-10-09-goal')
    await ui.select({ key: `crew-role-${RUN}-a`, value: 'tester' })
    expect(await saidBy(ui)).toContain('The line-up changed, so the card is gone. Approve it again.')
    expect(await has(ui, 'confirm-yes')).toBe(false)
  })
})

// ---------- the new plan ----------
describe('the card of a new plan in an English project', () => {
  const about = async (ui: Ui) => {
    const field = [...walk(await ui.drawn())].find((n) => String((n as { key?: string }).key ?? P(n).key ?? '') === 'plan-about')
    return P(field).value
  }
  test('after "Yes" the field is empty, though the card is called by its English name', async ($, on) => {
    const host = world(on, ENGLISH_PLANLESS)
    const ui = await open($, 100, 'terminal')
    await ui.input({ key: 'plan-about', text: 'export to PDF' })
    if (!(await has(ui, 'confirm-yes'))) await ui.press({ key: 'plan-go' })
    expect(await saidBy(ui)).toContain('New plan')
    await ui.press({ key: 'confirm-yes' })
    expect(host.prompts).toEqual(['make a plan: export to PDF'])
    expect(await about(ui)).toBe('')
  })

  test('after "No" the words stay, and the strip names the card in English', async ($, on) => {
    const host = world(on, ENGLISH_PLANLESS)
    const ui = await open($, 100, 'terminal')
    await ui.input({ key: 'plan-about', text: 'export to PDF' })
    if (!(await has(ui, 'confirm-yes'))) await ui.press({ key: 'plan-go' })
    await ui.press({ key: 'confirm-no' })
    expect(await saidBy(ui)).toContain('Cancelled: New plan; nothing was sent')
    expect(await about(ui)).toBe('export to PDF')
    expect(host.prompts).toEqual([])
  })
})

// ---------- the answer to the card of the price list ----------
describe('the card of the price list, answered in an English project', () => {
  const RECORD = JSON.stringify({ v: 1, tool: 'claude-code', session: 'session-1', turn: 't1', index: 0, agent: null, kind: 'step', model: 'claude-unknown-1-0', at: NOW - 3_600_000,
    input: 0, cacheRead: 0, cacheWrite: 0, output: 1000, missing: null, stage: null, task: null })
  const FILES = { ...ENGLISH, [`${CWD}/.claude/relai/pomiary/2026-12-24-session-1.jsonl`]: `${RECORD}\n` }
  const asked = async ($: Engine) => {
    const ui = await open($, 100, 'terminal')
    await ui.press({ key: 'tab-costs' })
    await openPart(ui as never, 'pricing')
    await ui.press({ key: 'pr-update' })
    return ui
  }
  test('the page cannot be read: what to do is English', async ($, on) => {
    world(on, FILES)
    on('http.fetch', () => ({ deny: 'ENOTFOUND' }))
    const ui = await asked($)
    await ui.press({ key: 'confirm-yes' })
    const said = await saidBy(ui)
    expect(said).toContain('Try again later with the button in the Price list section.')
    expect(said).toContain('The price list was not updated')
  })

  test('"No": what stays and what is muted; a mute file that will not open is said, and the reminder stays', async ($, on) => {
    const muted = `${CWD}/${MUTED_FILE}`
    const host = world(on, FILES)
    const ui = await asked($)
    await ui.press({ key: 'confirm-no' })
    expect(await saidBy(ui)).toContain('the price list is untouched, the reminder is muted until its date changes')
    expect(Object.keys(host.disk)).toContain(muted)
    const kept = host.disk[muted]
    host.disk = new Proxy(host.disk, { has: (files, path) => path !== muted && path in files }) // listed in its folder, and it will not open
    await ui.press({ key: 'pr-update' })
    await ui.press({ key: 'confirm-no' })
    const said = await saidBy(ui)
    expect(said).toContain('The reminder stays.')
    expect(said).toContain('the file cannot be read, so the panel does not overwrite it')
    expect(host.disk[muted]).toBe(kept)
  })
})

// ---------- the language and the numbers ----------
describe('the project decides, each time', () => {
  const report = JSON.stringify({ grupy: [{ id: 'work:E1', nazwa: 'E1', bajty: 1572864, pozycje: [{}] }, { id: 'temp:x', nazwa: 'temp', bajty: 1048576, pozycje: [{}, {}] }], chronione: [] })
  const card = async (ui: Ui) => {
    await pressCommand(ui, 'relai-clean')
    if (!(await has(ui, 'form'))) await ui.press({ key: 'cmd-relai-clean' })
    await ui.press({ key: (await has(ui, 'clean-load')) ? 'clean-load' : 'clean-reload' })
    const list = await saidBy(ui)
    await ui.press({ key: 'clean-pick-work:E1' })
    await ui.press({ key: 'clean-prepare' })
    const said = `${list}\n${await saidBy(ui)}`
    await ui.press({ key: 'confirm-no' })
    return said
  }
  test('Commands, a form and a card: English, Polish, English again; the sizes with the mark of each', async ($, on) => {
    const host = world(on, ENGLISH, { clean: report })
    for (const files of [ENGLISH, POLISH, ENGLISH]) {
      host.disk = { ...files }
      const ui = await open($, 100, 'terminal')
      const said = await card(ui)
      const [mine, other] = files === ENGLISH
        ? [['Recommended now', '1 item · 1.50 MB', '2 items · 1.00 MB', 'Delete 1 group (1.50 MB)?'], ['Polecane teraz', '1,50 MB', 'Skasować']]
        : [['Polecane teraz', '1 poz. · 1,50 MB', '2 poz. · 1,00 MB', 'Skasować 1 grupę (1,50 MB)?'], ['Recommended now', '1.50 MB', 'Delete']]
      for (const words of mine!) expect(said).toContain(words)
      for (const words of other!) expect(said).not.toContain(words)
      await ui.unmount()
    }
  })

  test('the report that cannot be read says what to press, in English', async ($, on) => {
    world(on, ENGLISH, { clean: 'junk' })
    const ui = await open($, 100, 'terminal')
    await pressCommand(ui, 'relai-clean')
    await ui.press({ key: 'clean-load' })
    const said = await saidBy(ui)
    expect(said).toContain('Try “Load again”, or type /relai-clean in the chat.')
    expect(polish(said)).toEqual([])
  })
})

// ---------- long names at 31 columns ----------
describe('31 columns, long names', () => {
  const PLAN = 'A_VERY_LONG_NAME_OF_A_PLAN_THAT_GOES_ON'
  const named = (files: Record<string, string>, plan: string, stage: string) => Object.fromEntries(Object.entries(files)
    .map(([p, t]) => [p.replaceAll('PANEL_X', plan), t.replaceAll('PANEL_X', plan).replaceAll('Bridge probe', stage).replaceAll('Etap numer 2', stage)]))
  // A long name of a stage is held by english-edges.test.ts
  for (const [what, plan, stage, reach] of [
    ['a long plan, the card from "Now"', PLAN, 'Bridge probe', 'now'], ['a long plan, the card from the form', PLAN, 'Bridge probe', 'form'],
  ] as const) test(`${what}: "Yes" stands where it did in Polish, and the names are whole`, async ($: Engine, on) => {
    const host = world(on, ENGLISH)
    const isDrawing = await isDrawingEngine($)
    const ends: number[] = []
    for (const files of [ENGLISH, POLISH]) {
      host.disk = named(files, plan, stage)
      const ui = await open($, 31)
      if (reach === 'now') {
        await ui.press({ key: 'tab-now' })
        await ui.press({ key: 'now-start' })
      } else {
        await pressCommand(ui, 'relai-stage')
        if (!(await has(ui, 'form'))) await ui.press({ key: 'cmd-relai-stage' }) // left open by the project before
        await ui.press({ key: 'prepare' })
      }
      const tree = await ui.drawn()
      const said = heardIn(tree).map((h) => h.text).join('').replace(/\s/g, '')
      for (const name of [plan, stage]) expect(said).toContain(name.replace(/\s/g, ''))
      ends.push(endOf(tree, 'confirm-yes', Math.floor(31 * CELL)) ?? Infinity)
      await ui.press({ key: 'confirm-no' })
      await ui.unmount()
    }
    if (isDrawing) expect(ends[0]!).toBeLessThanOrEqual(Math.max(480, ends[1]!))
  })
})
