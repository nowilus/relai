import { describe, expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'
import { wordsOf } from './drawn-fixture'
import { CWD, PLAN, P, has, open, walk, world } from './tabs-fixture'
import type { Host, Ui } from './tabs-fixture'

// The craft vocabulary in "Pomoc" (SLOWNIK_RZEMIOSLA E3): the state the project's tool gives, one button through a card,
// the answer of the tool on the screen, and words instead of an error where the project has no tool.

const SURFACES = ['desktop', 'terminal', 'vscode'] as const
const TOOL = '.claude/relai/tools/craft-vocabulary.js'
const WITH_TOOL = { ...PLAN, [`${CWD}/${TOOL}`]: '// the tool' }
const HINT = 'nowy katalog .claude/skills: skill widoczny po /reload-skills albo w nowej sesji'

type Tool = { isOn: boolean | null, ran: string[], fail: string, isBroken: boolean }

// A project whose tool keeps its row in memory and answers as craft-vocabulary.js does (its real answers: craft.test.js)
function craftWorld(on: On, files: Record<string, string> = WITH_TOOL, given: Partial<Tool> = {}): { host: Host, tool: Tool } {
  const tool: Tool = { isOn: null, ran: [], fail: '', isBroken: false, ...given }
  let base: ((...a: unknown[]) => unknown) | undefined
  const outer = ((name: string, ...rest: unknown[]) => {
    if (name === 'process.run') base = rest.at(-1) as typeof base
    else (on as unknown as (...a: unknown[]) => void)(name, ...rest)
  }) as unknown as On
  const host = world(outer, files)
  on('process.run', ($, e) => {
    if (e.argv[1] !== TOOL) return base!($, e) as never
    if (tool.isBroken) return { deny: 'node is not on PATH' } as never
    const verb = e.argv[2]
    if (verb !== 'status') tool.ran.push(e.argv.join(' '))
    const isRefused = tool.fail !== '' && verb !== 'status'
    if (!isRefused && verb !== 'status') tool.isOn = verb === 'on'
    const said = isRefused ? { blad: tool.fail } : verb === 'status' ? { stan: tool.isOn, zrodlo: tool.isOn === null ? 'brak' : 'projekt', nierozpoznany: false }
      : verb === 'on' ? { komorka: 'włączony', kopia: { co: 'utworzona', katalog: '.claude/skills/craft-anchors' }, wskazowka: HINT } : { komorka: 'wyłączony', usuniete: ['.claude/skills/craft-anchors'] }
    return { value: { exitCode: isRefused ? 1 : 0, stdout: JSON.stringify(said), stderr: '', isStdoutTruncated: false, isStderrTruncated: false } as never }
  })
  return { host, tool }
}

const says = async (ui: Ui, key: string) => wordsOf(await ui.find({ key }))
const labelOf = async (ui: Ui, key: string) => { const n = await ui.find({ key }); return `${String(P(n).label ?? '')} ${wordsOf(n)}` }
const all = async (ui: Ui) => [...walk(await ui.drawn())].map((n) => `${String(P(n).label ?? '')} ${String(P(n).alt ?? '')}`).join('\n') + wordsOf(await ui.drawn())
const help = async (ui: Ui) => { await ui.press({ key: 'tab-help' }) }

describe('the switch', () => {
  for (const surface of SURFACES) test(`on and off, each through its card, the answer on the screen (${surface})`, async ($, on) => {
    const { tool, host } = craftWorld(on)
    const ui = await open($, 94, surface)
    await help(ui)
    expect(await says(ui, 'craft-state')).toContain('Jeszcze nie wybrano')
    await ui.press({ key: 'craft-switch' })
    expect(tool.ran).toEqual([]) // the card only asks
    expect(await says(ui, 'confirm-card')).toContain('Słownik rzemiosła = włączony')
    await ui.press({ key: 'confirm-yes' })
    expect(tool.ran).toEqual([`node ${TOOL} on --narzedzie claude-code`])
    expect(await says(ui, 'craft-state')).toContain('Włączony w tym projekcie')
    expect(await all(ui)).toContain('/reload-skills')
    expect(await labelOf(ui, 'craft-switch')).toContain('Wyłącz')
    await ui.press({ key: 'craft-switch' })
    await ui.press({ key: 'confirm-yes' })
    expect(tool.ran.at(-1)).toBe(`node ${TOOL} off`)
    expect(await says(ui, 'craft-state')).toContain('Wyłączony w tym projekcie')
    expect(host.prompts).toEqual([]) // nothing goes to the chat
    await ui.unmount()
  })

  test('"Nie" runs nothing and says nothing was changed', async ($, on) => {
    const { tool } = craftWorld(on)
    const ui = await open($)
    await help(ui)
    await ui.press({ key: 'craft-switch' })
    await ui.press({ key: 'confirm-no' })
    expect(tool.ran).toEqual([])
    expect(await all(ui)).toContain('nic nie zmieniono')
    await ui.unmount()
  })

  test('two presses of one yes switch once', async ($, on) => {
    const { tool } = craftWorld(on)
    const ui = await open($)
    await help(ui)
    await ui.press({ key: 'craft-switch' })
    const yes = ui.press({ key: 'confirm-yes' })
    await ui.press({ key: 'confirm-yes' }).catch(() => undefined)
    await yes
    expect(tool.ran.length).toBe(1)
    await ui.unmount()
  })

  test('the tool refuses: its reason is said and the state stays as it is', async ($, on) => {
    craftWorld(on, WITH_TOOL, { fail: 'brak miejsca na dysku' })
    const ui = await open($)
    await help(ui)
    await ui.press({ key: 'craft-switch' })
    await ui.press({ key: 'confirm-yes' })
    expect(await all(ui)).toContain('Nie włączono słownika rzemiosła: brak miejsca na dysku')
    expect(await says(ui, 'craft-state')).toContain('Jeszcze nie wybrano')
    await ui.unmount()
  })
})

test('the program does not start: the section says so with no button; when it breaks under a card, the answer says why', async ($, on) => {
  const { tool } = craftWorld(on)
  const ui = await open($)
  await help(ui)
  await ui.press({ key: 'craft-switch' })
  tool.isBroken = true
  await ui.press({ key: 'confirm-yes' })
  expect(await all(ui)).toContain('Nie włączono słownika rzemiosła:')
  expect(await says(ui, 'craft-state')).toContain('Nie odczytano stanu słownika')
  expect(await has(ui, 'craft-switch')).toBe(false)
  await ui.unmount()
})

test('an English project: the section, the card with its title and the answer are in English', async ($, on) => {
  craftWorld(on, { [`${CWD}/docs/SETTINGS.md`]: '# SETTINGS\n\nRelAI version: 4.1.0\n', [`${CWD}/CLAUDE.md`]: '# CLAUDE\n', [`${CWD}/${TOOL}`]: '// the tool' })
  const ui = await open($)
  await help(ui)
  expect(await says(ui, 'craft-state')).toContain('Not chosen yet')
  await ui.press({ key: 'craft-switch' })
  const card = await says(ui, 'confirm-card')
  expect(card).toContain('Turn on the craft vocabulary')
  expect(card).toContain('Craft vocabulary = on')
  await ui.press({ key: 'confirm-yes' })
  expect(await all(ui)).toContain('Craft vocabulary is on.')
  await ui.unmount()
})

for (const surface of SURFACES) test(`a project without the tool: a sentence that says what to do, no button, nothing run (${surface})`, async ($, on) => {
  const { tool } = craftWorld(on, PLAN)
  const ui = await open($, 94, surface)
  await help(ui)
  expect(await says(ui, 'craft-state')).toContain('Zaktualizuj plugin RelAI')
  expect(await has(ui, 'craft-switch')).toBe(false)
  expect(tool.ran).toEqual([])
  await ui.unmount()
})

test('a phrase said in the chat changed the row: the tab opened again shows it', async ($, on) => {
  const { tool } = craftWorld(on)
  const ui = await open($)
  await help(ui)
  tool.isOn = true
  await ui.press({ key: 'tab-now' })
  await help(ui)
  expect(await says(ui, 'craft-state')).toContain('Włączony w tym projekcie')
  await ui.unmount()
})

test('the search keeps the section for its own words and hides it for others', async ($, on) => {
  craftWorld(on)
  const ui = await open($)
  await help(ui)
  await ui.input({ key: 'search', text: 'rzemiosła' })
  expect(await has(ui, 'craft-state')).toBe(true)
  await ui.input({ key: 'search', text: 'backup' })
  expect(await has(ui, 'craft-state')).toBe(false)
  await ui.unmount()
})
