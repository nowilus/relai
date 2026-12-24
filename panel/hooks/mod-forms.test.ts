// The mods' commands in the pane (POPRAWKI_MODOW E6, Aneks D): a form for each mod command the
// session lists, sent only on "Wyślij" with the exact text; a grey entry with the install line and
// no send for a mod the session lacks; the mods of Pomoc, folded (U16), with the search that opens them.
// Proof by effect: the engine stub records every command that reaches it.

import { describe, expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On } from 'claude-code'
import { FORMS, MODS, MOD_FORMS } from './core/commands.mjs'
import { pressCommand } from './commands-fixture'
import { wordsOf } from './drawn-fixture'

type Engine = Parameters<TestBody>[0]

const CWD = 'C:/proj'
const FILES: Record<string, string> = {
  [`${CWD}/docs/USTAWIENIA.md`]: '# USTAWIENIA\n\nWersja RelAI: 3.10.0 · zainicjowano: 2026-08-07\n',
  [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: brak\n',
  [`${CWD}/docs/KOMENDY.md`]: '# KOMENDY\n\n## Komendy\n\n| Komenda | Co robi | Kiedy użyć |\n|---|---|---|\n| `/relai-tour` | oprowadza po projekcie | po przerwie |\n',
}
// Browser and the keeper in the session, Effort and the rest not
const LISTED = ['relai-browser', 'relai-cache-keeper', 'relai-cache-keeper-keepwarm', 'relai-cache-keeper-handoff']
const COMMANDS = [...FORMS.map((f) => 'relai:' + f.command), ...LISTED]

const PANE = {
  component: 'Pane' as const,
  requestId: 'relai-panel',
  props: { title: 'RelAI', isFocused: true, bodyColumns: 100, placement: 'dock' as const, scroll: { offset: 0, bodyRows: 60 }, view: {} },
}

function world(on: On) {
  const sent: { command: string, args: string }[] = []
  mock.clock(on, { now: 1_000_000 })
  mock.store(on, {})
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: CWD }))
  on('session.id', () => ({ value: 'session-1' }))
  const key = (path: string) => path.replace(/\\/g, '/')
  on('fs.exists', ($, e) => ({ value: key(e.path) in FILES }))
  on('fs.read', ($, e) => (key(e.path) in FILES ? { value: FILES[key(e.path)] ?? '' } : { deny: 'ENOENT ' + e.path }))
  on('command.list', () => ({ value: COMMANDS.map((name) => ({ name, description: `opis ${name}`, source: 'plugin' as const })) }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { tokens: 1000 } as never, rateLimits: [], cost: { usd: 0 } } }))
  on('command.run', ($, e) => { sent.push({ command: e.command, args: e.args }); return { text: 'ok' } })
  on('prompt.submit', ($, e) => ({ text: e.text }))
  on('ui.open', () => ({ value: { isPlaced: true as const } }))
  return sent
}

async function open($: Engine, surface: 'terminal' | 'desktop') {
  await $.session.start({ cwd: CWD, surface: 'terminal', isInteractive: true })
  await $.command.run({ command: 'relai-panel' })
  return $.ui.mount({ plugin: 'relai-panel', surface, ...PANE })
}

// One group of "Komendy" is open at a time (USPRAWNIENIA_PANELU E5)
async function unfoldMods(ui: Awaited<ReturnType<typeof open>>) {
  await ui.press({ key: 'tab-commands' })
  if (!(await ui.find({ key: 'group-mods-cells' }))) await ui.press({ key: 'fold-cmd:mods' })
}

const mods = (sent: { command: string }[]) => sent.filter((c) => c.command !== 'relai-panel')

describe('the mods group of the commands tab', () => {
  for (const surface of ['terminal', 'desktop'] as const) {
    test(`${surface}: a listed mod's form shows the exact text and only "Wyślij" sends it`, async ($, on) => {
      const sent = world(on)
      const ui = await open($, surface)
      await ui.press({ key: 'tab-commands' })
      expect(await ui.find({ key: 'group-mods' })).toBeDefined()
      expect(await ui.find({ key: 'group-mods-cells' })).toBeUndefined() // folded by default
      await unfoldMods(ui)
      await pressCommand(ui, 'relai-browser')
      await ui.select({ key: 'f-action', value: 'scale' })
      await ui.input({ key: 'f-scale', text: '0.5' })
      expect((await ui.find({ key: 'preview' }))?.text).toContain('Do czatu pójdzie: /relai-browser scale 0.5')
      expect(mods(sent)).toEqual([]) // nothing went out on filling the form
      await ui.press({ key: 'send' })
      expect(mods(sent)).toEqual([{ command: 'relai-browser', args: 'scale 0.5' }])
      await ui.unmount()
    })

    test(`${surface}: a mod the session lacks opens to its install line, a copy and what to do next, and sends nothing (U12)`, async ($, on) => {
      const sent = world(on)
      const copied: string[] = []
      on('ui.copy', ($, e) => { copied.push(e.text); return { value: { isCopied: true } as never } })
      const ui = await open($, surface)
      await unfoldMods(ui)
      const install = MODS.find((m) => m.id === 'relai-effort')?.install ?? '?'
      expect(wordsOf(await ui.find({ key: 'group-mods-cells' }))).toContain('Nie masz tego moda')
      await ui.press({ key: 'cmd-relai-effort' })
      expect((await ui.find({ key: 'install' }))?.text).toBe(install)
      expect((await ui.find({ key: 'install-next' }))?.text).toContain('Wklej je w terminalu')
      expect((await ui.find({ key: 'install-next' }))?.text).toContain('/reload-plugins')
      expect(await ui.find({ key: 'send' })).toBeUndefined()
      expect(await ui.find({ key: 'preview' })).toBeUndefined()
      await ui.press({ key: 'copy-install' })
      expect(copied).toEqual([install])
      expect((await ui.find({ key: 'sent-next' }))?.text).toContain('Wklej je w terminalu')
      // A listed mod has its form, no install line
      await ui.press({ key: 'cmd-relai-browser' })
      expect(await ui.find({ key: 'install' })).toBeUndefined()
      expect(await ui.find({ key: 'preview' })).toBeDefined()
      expect(mods(sent)).toEqual([])
      await ui.unmount()
    })
  }

  test('a value the mod parser refuses shows why and offers no "Wyślij"', async ($, on) => {
    const sent = world(on)
    const ui = await open($, 'terminal')
    await unfoldMods(ui)
    await pressCommand(ui, 'relai-cache-keeper')
    await ui.select({ key: 'f-setting', value: 'limit-warn' })
    await ui.input({ key: 'f-limit', text: '100' })
    expect((await ui.find({ key: 'errors' }))?.text).toContain('od 1 do 99')
    expect(await ui.find({ key: 'send' })).toBeUndefined()
    await ui.input({ key: 'f-limit', text: '90' })
    await ui.press({ key: 'send' })
    expect(mods(sent)).toEqual([{ command: 'relai-cache-keeper', args: 'limit-warn 90' }])
    await ui.unmount()
  })

})

describe('the mods in Pomoc', () => {
  test('folded at first (U16); then a row for every mod: one opens its form, a missing one says so and leads to its install line', async ($, on) => {
    const sent = world(on)
    const ui = await open($, 'terminal')
    await ui.press({ key: 'tab-help' })
    for (const m of MODS) expect(await ui.find({ key: `mod-${m.id}` })).toBeUndefined()
    await ui.press({ key: 'fold-help:mods' })
    for (const m of MODS) expect((await ui.find({ key: `mod-${m.id}` }))?.text).toContain(m.title)
    expect((await ui.find({ key: 'mod-relai-effort' }))?.text).toContain('nie masz go w tej sesji')
    expect((await ui.find({ key: 'mod-relai-cache-keeper' }))?.text).not.toContain('nie masz go')
    await ui.press({ key: 'open-mod-relai-effort' })
    expect((await ui.find({ key: 'install' }))?.text).toContain(MODS.find((m) => m.id === 'relai-effort')?.install ?? '?')
    await ui.press({ key: 'tab-help' })
    expect((await ui.find({ key: 'mod-relai-cache-keeper' }))?.text).toContain('/relai-cache-keeper-handoff')
    await ui.press({ key: 'open-mod-relai-cache-keeper' })
    expect((await ui.find({ key: 'preview' }))?.text).toContain('/relai-cache-keeper')
    expect((await ui.find({ key: 'form-top' }))?.text).toContain('/relai-cache-keeper') // above the tiles, its group left folded (U3)
    expect(await ui.find({ key: 'group-mods-cells' })).toBeUndefined()
    expect(mods(sent)).toEqual([])
    await ui.unmount()
  })

  test('the search finds a mod by its words and its commands', async ($, on) => {
    world(on)
    const ui = await open($, 'terminal')
    await ui.press({ key: 'tab-help' })
    await ui.input({ key: 'search', text: 'subagent' })
    expect(await ui.find({ key: 'mod-relai-model-router' })).toBeDefined()
    expect(await ui.find({ key: 'mod-relai-browser' })).toBeUndefined()
    await ui.input({ key: 'search', text: 'keepwarm' })
    expect(await ui.find({ key: 'mod-relai-cache-keeper' })).toBeDefined()
    expect(await ui.find({ key: 'mod-relai-research' })).toBeUndefined()
    await ui.press({ key: 'open-mod-relai-cache-keeper' }) // the form of the command the words name, not the mod's first one
    expect((await ui.find({ key: 'preview' }))?.text).toContain('/relai-cache-keeper-keepwarm')
    await ui.press({ key: 'tab-help' })
    await ui.input({ key: 'search', text: 'nic-takiego' })
    expect(await ui.find({ key: 'sheet-none' })).toBeDefined()
    await ui.unmount()
  })

  test('each mod form belongs to a mod of the list', () => {
    for (const f of MOD_FORMS) expect(MODS.some((m) => m.id === f.mod)).toBe(true)
  })
})
