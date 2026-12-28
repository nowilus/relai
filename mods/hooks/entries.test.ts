import { describe, expect, test } from 'claude-code/testing'
import { askedOf, entriesFacts, entriesOf, entriesWords, removalSaid, removeArgv, reportArgv, toolPaths } from './entries'
import type { Entries } from './entries'
import type { Install } from './inventory'
import { language } from './core/lang.mjs'

// The section "Wpisy instalacji" (LEKKA_INSTALACJA E2): what the cockpit reads from the tool and says about it. The tool
// itself is tested in core/process/tests/install-entries.test.js.

const relai = (version: string, scope = 'local'): Install => ({ id: 'relai@relai', scope, version, projectPath: '', installPath: `C:\\x\\relai\\${version}` })
const answer = (v: unknown, exitCode = 0) => ({ exitCode, stdout: typeof v === 'string' ? v : JSON.stringify(v), stderr: '' })

const folder = (klucz: string, n: number) => ({ klucz, folder: `C:\\stare\\${klucz}`, powod: '', wpisy: Array.from({ length: n }, () => ({ id: 'relai@relai', zakres: 'local', wersja: '3.6.0' })) })
const REPORT = {
  ok: true,
  plik: 'C:\\Users\\Ktos\\.claude\\plugins\\installed_plugins.json',
  martwe: [folder('aaaaaaa1', 4), folder('aaaaaaa2', 1)],
  wersje: [{ id: 'relai@relai', wersja: '3.6.0', tylkoMartwe: true }, { id: 'relai-panel@relai', wersja: '0.28.1', tylkoMartwe: false }],
}
const read = (over: Record<string, unknown> = {}): Entries => entriesOf('t.js', answer({ ...REPORT, ...over }))!
const KEYS = ['aaaaaaa1', 'aaaaaaa2']

describe('install entries', () => {
  test('the tool comes from the installed relai, the newest version first, never from another plugin', () => {
    const other: Install = { ...relai('9.9.9'), id: 'relai@stranger' }
    expect(toolPaths([relai('3.9.0'), relai('3.13.1'), other, relai('3.13.1', 'user')]))
      .toEqual(['C:/x/relai/3.13.1/core/process/install-entries.js', 'C:/x/relai/3.9.0/core/process/install-entries.js'])
    expect(toolPaths([other])).toEqual([])
  })

  test('the report asks without the weights; the removal names only the keys', () => {
    expect(reportArgv('t.js')).toEqual(['node', 't.js', 'raport', '--json', '--bez-wag'])
    expect(removeArgv('t.js', KEYS)).toEqual(['node', 't.js', 'usun', ...KEYS, '--json'])
  })

  test('a failed report or an unknown shape is no report', () => {
    for (const r of [answer(REPORT, 1), answer('{'), answer({ ok: false, blad: 'x' }), answer({ ok: true }), answer([])]) expect(entriesOf('t.js', r)).toBeNull()
    expect(read().dead.map((f) => [f.key, f.entries])).toEqual([['aaaaaaa1', 4], ['aaaaaaa2', 1]])
    // a key goes to a command line: anything but the tool's own shape is dropped
    expect(read({ martwe: [folder('--cli', 1), folder('aaaaaaa1', 1)] }).dead.map((f) => f.key)).toEqual(['aaaaaaa1'])
  })

  test('the words count entries, not folders, in both languages', () => {
    expect(entriesWords(read()).title).toBe('5 wpisów bez istniejącego folderu')
    expect(entriesWords(read({ martwe: [folder('aaaaaaa1', 1)] })).title).toBe('1 wpis bez istniejącego folderu')
    const en: Entries = { ...read(), language: 'en' }
    expect(entriesWords(en)).toEqual({ eyebrow: 'Install entries', title: '5 entries without an existing folder', clean: 'Clean up', yes: 'Yes', no: 'No' })
    expect(entriesFacts(en, KEYS).question).toBe('Remove 5 entries?')
    expect(language()).toBe('pl') // the rest of the cockpit is drawn after it
  })

  test('the card names the folders, the freed versions, the file and what stays', () => {
    const { facts, question } = entriesFacts(read(), KEYS)
    expect(question).toBe('Usunąć 5 wpisów instalacji?')
    expect(facts.map(([label]) => label)).toEqual(['Foldery', 'Wersje', 'Plik', 'Bez zmian'])
    expect(facts[0]?.[1]).toBe('C:\\stare\\aaaaaaa1, C:\\stare\\aaaaaaa2')
    expect(facts[1]?.[1]).toContain('relai 3.6.0 —')
    expect(facts[1]?.[1]).not.toContain('0.28.1')
    const many = read({ martwe: Array.from({ length: 11 }, (_, i) => folder(`bbbbbbb${i.toString(16)}`, 1)) })
    expect(entriesFacts(many, many.dead.map((f) => f.key)).facts[0]?.[1]).toContain('i 7 więcej')
  })

  test('a folder that died after the card opened is not on it, and no version is promised', () => {
    expect(askedOf(read(), ['aaaaaaa1', 'gone']).map((f) => f.key)).toEqual(['aaaaaaa1'])
    const { facts, question } = entriesFacts(read(), ['aaaaaaa1'])
    expect(question).toBe('Usunąć 4 wpisy instalacji?')
    expect(facts.map(([label]) => label)).not.toContain('Wersje')
  })

  test('after the removal: the copy on success, the first reason otherwise', () => {
    expect(removalSaid(answer({ ok: true, usuniete: 5, kopia: 'C:/k.json', bledy: [] }))).toEqual({ note: '✓ Usunięto: 5 wpisów. Kopia pliku: C:/k.json', error: '' })
    expect(removalSaid(answer({ ok: false, usuniete: 1, bledy: ['kod 1: x'], pominiete: [] }, 1)).error).toBe('Usunięto: 1 wpis. Reszta została: kod 1: x')
    expect(removalSaid(answer({ ok: false, usuniete: 0, bledy: [], pominiete: [{}] }, 1)).error).toContain('otwórz ją ponownie')
    expect(removalSaid(answer('', 2)).error).toBe('Narzędzie nie zwróciło wyniku (kod 2).')
  })
})
