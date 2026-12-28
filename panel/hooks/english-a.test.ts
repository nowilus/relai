import { describe, expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'
import { drawnWords, trailWords, wordsOf } from './drawn-fixture'
import { DRAW_CHARS, DRAW_LIMIT, treeWeight } from './pane-parts'
import { ENGLISH, ENGLISH_PLANLESS, POLISH, POLISH_PLANLESS, polishOf } from './english-fixture'
import type { Screen } from './english-fixture'
import { CELL, P, endOf, has, isDrawingEngine, open, walk, world } from './tabs-fixture'
import type { Any, Host, Ui } from './tabs-fixture'
import { pressCommand } from './commands-fixture'
import { press, openForm, TASKS_EN, RUN, crew, cleanCardOf, PAIRS } from './english-a-fixture'

// What part A says beside its screens; the screens themselves are in english-a-screens*.test.ts.

// The app's own start_session and the window beside: the strip after them, and what goes to the app in the person's name
describe('a new session from the app', () => {
  const answer = (text: string, isError = false) => ({ value: { isError, content: [{ type: 'text', text }] } as never })
  const app = (on: On, how: 'beside' | 'alone' | 'refused') => {
    const asked: Record<string, unknown>[] = []
    on('tool.list', () => ({ value: ['mcp__ccd_session__start_session', 'mcp__ccd_window__open_session_in'].map((name) => ({ name, description: name, isDeferred: false, source: 'host' })) as never }))
    on('mcp.call', ($, e) => {
      if (e.tool === 'start_session') { asked.push((e.args ?? {}) as Record<string, unknown>); return how === 'refused' ? answer('', true) : answer('session_id: local_abc') }
      return e.tool === 'open_session_in' && how === 'alone' ? answer('no', true) : answer('ok')
    })
    return asked
  }
  const screen: Screen = { name: 'x', tab: 'now', reach: press('now-start', 'confirm-yes') }
  for (const how of ['beside', 'alone', 'refused'] as const) test(`no Polish word after it: ${how}`, async ($, on) => {
    const host = world(on)
    const asked = app(on, how)
    expect(await polishOf($, host, screen, 'desktop', PAIRS)).toEqual([])
    expect(asked.length).toBeGreaterThan(0)
    expect(JSON.stringify([asked[0]!.title, asked[0]!.prompt, asked[0]!.background])).not.toMatch(/[ąćęłńóśźż]/i)
  })
})

describe('a send that fails', () => {
  for (const what of ['a command', 'a phrase of a plan'] as const) test(`the strip says it without a Polish word: ${what}`, async ($, on) => {
    const host = world(on, what === 'a command' ? ENGLISH : ENGLISH_PLANLESS)
    const refusing = () => ({ length: 0, push: (): number => { throw new Error('refused') } }) as unknown as string[]
    host.prompts = refusing()
    host.ran = refusing()
    const screen: Screen = what === 'a command'
      ? { name: 'x', tab: 'commands', reach: async (ui) => { await openForm(ui, 'relai-tour'); await ui.press({ key: 'send' }) } }
      : { name: 'x', tab: 'now', english: ENGLISH_PLANLESS, polish: POLISH_PLANLESS, reach: press('plan-go', 'confirm-yes') }
    expect(await polishOf($, host, screen, 'terminal', PAIRS)).toEqual([])
    expect(host.prompts.length + host.ran.length).toBe(0)
  })
})

// ---------- 31 columns ----------
// The English words stand where the Polish ones did: the first button of a card or a form ends no lower than 480 px
// where the Polish one did not, and no tile or button loses the end of a word it kept in Polish
const VISIBLE = 480
const narrow: [string, Record<string, string>, Record<string, string>, (ui: Ui, host: Host) => Promise<unknown>, string][] = [
  ['the card of a stage', ENGLISH, POLISH, press('now-start'), 'confirm-yes'],
  ['the card of a new plan', ENGLISH_PLANLESS, POLISH_PLANLESS, press('plan-go'), 'confirm-yes'],
  ['the card of an update', ENGLISH, POLISH, async (ui) => { await openForm(ui, 'relai-update'); await ui.press({ key: 'prepare' }) }, 'confirm-yes'],
  ['the card of the models', ENGLISH, POLISH, async (ui) => { await openForm(ui, 'relai-models'); await ui.press({ key: 'prepare' }) }, 'confirm-yes'],
  ['the card of a clean-up', ENGLISH, POLISH, (ui, host) => cleanCardOf(ui, host, null), 'confirm-yes'],
  ['the form of a stage', ENGLISH, POLISH, (ui) => openForm(ui, 'relai-stage'), 'prepare'],
  ['the form of a command', ENGLISH, POLISH, (ui) => openForm(ui, 'relai-tour'), 'send'],
  ['the form of a mod', ENGLISH, POLISH, (ui) => openForm(ui, 'relai-cache-keeper'), 'send'],
]

describe('31 columns, both languages', () => {
  for (const [what, english, polish, reach, button] of narrow) test(what, async ($, on) => {
    const host = world(on, ENGLISH)
    const isDrawing = await isDrawingEngine($)
    const measured: { end: number, chars: number, weight: number, cut: string[] }[] = []
    for (const files of [english, polish]) {
      host.disk = { ...files }
      const ui = await open($, 31)
      await ui.press({ key: 'tab-now' })
      await reach(ui, host)
      const tree: Any = await ui.drawn()
      expect(await has(ui, button)).toBe(true)
      const cut = [...walk(tree)].filter((n) => n.type === 'Button' && /[^\s.]…$/.test(wordsOf(n).trim())).map((n) => String((n as { key?: string }).key ?? P(n).key ?? ''))
      measured.push({ end: endOf(tree, button, Math.floor(31 * CELL)) ?? Infinity, chars: JSON.stringify(tree).length, weight: treeWeight(tree), cut })
      for (const key of ['confirm-no', 'strip-hide']) if (await ui.find({ key })) await ui.press({ key })
      await ui.unmount()
    }
    if (!isDrawing) return
    const [en, pl] = [measured[0]!, measured[1]!]
    expect(en.weight).toBeLessThanOrEqual(DRAW_LIMIT)
    expect(en.chars).toBeLessThanOrEqual(DRAW_CHARS)
    if (pl.end <= VISIBLE) expect(en.end).toBeLessThanOrEqual(VISIBLE)
    else expect(en.end).toBeLessThanOrEqual(pl.end)
    expect(en.cut.filter((k) => !pl.cut.includes(k))).toEqual([])
  })

  test('the tab "Commands" with each group open cuts no word of a tile the Polish one kept', async ($, on) => {
    const host = world(on, ENGLISH)
    if (!(await isDrawingEngine($))) return
    const found: string[][] = []
    for (const files of [ENGLISH, POLISH]) {
      host.disk = { ...files }
      const ui = await open($, 31)
      await ui.press({ key: 'tab-commands' })
      const cut: string[] = []
      for (const group of ['work', 'know', 'care', 'mods']) {
        if (!(await ui.find({ key: `group-${group}-cells` }))) await ui.press({ key: `fold-cmd:${group}` })
        const tree: Any = await ui.drawn()
        expect(treeWeight(tree)).toBeLessThanOrEqual(DRAW_LIMIT)
        expect(JSON.stringify(tree).length).toBeLessThanOrEqual(DRAW_CHARS)
        for (const n of walk(tree)) if (n.type === 'Svg') {
          const svg = String(P(n).source ?? '')
          for (const d of [...drawnWords(svg).map((x) => x.words), ...trailWords(svg)]) if (/…/.test(d)) cut.push(`${group}: ${d}`)
        }
      }
      found.push(cut)
      await ui.unmount()
    }
    expect(found[0]!.length).toBeLessThanOrEqual(found[1]!.length)
  })
})

describe('what goes to the chat', () => {
  test('a plan is asked for by the phrase the English cheat sheet and the planning skill know', async ($, on) => {
    const host = world(on, ENGLISH_PLANLESS)
    const ui = await open($, 100, 'terminal')
    await ui.input({ key: 'plan-about', text: 'export to PDF' }) // the field's own submit prepares the card
    await ui.press({ key: 'confirm-yes' })
    expect(host.prompts).toEqual(['make a plan: export to PDF'])
    expect(wordsOf(await ui.drawn())).toContain('Sent to the chat: New plan')
  })

  test('the same in a Polish project, word for word', async ($, on) => {
    const host = world(on, POLISH_PLANLESS)
    const ui = await open($, 100, 'terminal')
    await ui.input({ key: 'plan-about', text: 'eksport do PDF' })
    await ui.press({ key: 'confirm-yes' })
    expect(host.prompts).toEqual(['Przygotuj plan: eksport do PDF'])
    expect(wordsOf(await ui.drawn())).toContain('Wysłano do czatu: Nowy plan')
  })

  test('the values of a command and the consent token stay as they are', async ($, on) => {
    const host = world(on, ENGLISH)
    const ui = await open($, 100, 'terminal')
    await pressCommand(ui, 'relai-audit')
    await ui.select({ key: 'f-part', value: 'porzadki' })
    await ui.press({ key: 'send' })
    await ui.press({ key: 'tab-now' })
    await ui.press({ key: 'now-start' })
    expect(host.ran).toEqual(['relai:relai-audit porzadki']) // the card alone sends nothing
    await ui.press({ key: 'confirm-yes' })
    const consents = host.ran.filter((r) => r.includes('relai-stage'))
    expect(consents.length).toBe(1) // one "Yes", one consent
    expect(consents[0]).toMatch(/^relai:relai-stage PANEL_X E2 --zgoda-panelu karta-/)
  })

  test('the decision of a clean-up and of a crew goes in English', async ($, on) => {
    const host = world(on, crew(ENGLISH, TASKS_EN))
    const ui = await open($, 100, 'terminal')
    await cleanCardOf(ui, host, 'confirm-yes')
    expect(host.ran.at(-1)).toMatch(/^relai:relai-clean a decision from the panel card, confirmed by the person: delete the groups `work:E1`/)
    for (const key of ['tab-map', 'fold-map:crew', `crew-open-${RUN}`, `crew-ok-${RUN}`, 'confirm-yes']) await ui.press({ key })
    expect(host.prompts.at(-1)).toBe(`Crew, run ${RUN}: the line-up was approved in the panel (2 tasks, 2 waves) and saved in .claude/relai/work/CREW/${RUN}/zadania.json. Start working from that file.`)
  })

  test('the Polish guard of its own: a planted pair taken from a card is caught', async ($, on) => {
    const found = await polishOf($, world(on), { name: 'x', tab: 'now', english: { ...POLISH, note: 'x' }, reach: press('now-start') }, 'terminal', PAIRS)
    expect(found.some((f) => f.startsWith('zaczynamy'))).toBe(true)
  })
})
