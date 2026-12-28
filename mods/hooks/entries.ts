// relai-mods: the install entries of folders that no longer exist (LEKKA_INSTALACJA E2) — pure logic, no $ (P-017).
// The counting and the removal belong to core/process/install-entries.js; the cockpit runs it from the installed relai
// plugin, shows what it found and passes back only the keys of the folders the person saw on the card. It is never taken
// from the session's folder: opening the pane must not run a script of a stranger's repository.

import { joinPath } from './inventory'
import type { CliResult, Install } from './inventory'
import { setLanguage, translator } from './core/lang.mjs'
import { EN } from './core/words-entries.mjs'

const tr = translator(EN)

export type Language = 'pl' | 'en'

// The section speaks the project's language, the rest of the cockpit Polish: the language stands only while the words
// of the section are made, or an English project would get drawn headings in English over a Polish list
function inLanguage<T>(to: Language, say: () => T): T {
  setLanguage(to)
  try {
    return say()
  } finally {
    setLanguage('pl')
  }
}

/** The section's key in the queue and the errors. */
export const ENTRIES_KEY = 'entries-row'
export const REPORT_TIMEOUT_MS = 15_000
/** One entry took 0.5-1 s (measured 2026-12-28); a run cut short would leave an empty folder behind. */
export const REMOVE_TIMEOUT_MS = 300_000
/** Folders the card names; the rest are counted. */
const FOLDERS_NAMED = 4

export type DeadFolder = { key: string, folder: string, entries: number }
export type Entries = {
  language: Language
  /** The tool's path, as the report ran it. */
  tool: string
  file: string
  dead: DeadFolder[]
  /** "relai 3.13.1": versions held by nothing but these entries. */
  freed: string[]
}

const isObject = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v)
const listOf = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.filter(isObject) : [])
const textOf = (v: unknown): string => (typeof v === 'string' ? v : '')
const shortName = (id: string) => id.split('@')[0] ?? id

function parsed(stdout: string): Record<string, unknown> | null {
  try {
    const v: unknown = JSON.parse(stdout)
    return isObject(v) ? v : null
  } catch {
    return null
  }
}

/** Where the tool may stand: each installed relai, the newest version first (an old one does not have it). */
export function toolPaths(installs: readonly Install[]): string[] {
  const own = installs.filter((i) => i.id === 'relai@relai' && i.installPath)
  const newest = [...own].sort((a, b) => b.version.localeCompare(a.version, 'en', { numeric: true }))
  return [...new Set(newest.map((i) => joinPath(i.installPath, 'core/process/install-entries.js')))]
}

export const reportArgv = (tool: string): string[] => ['node', tool, 'raport', '--json', '--bez-wag']
export const removeArgv = (tool: string, keys: readonly string[]): string[] => ['node', tool, 'usun', ...keys, '--json']

/** The report as the section needs it; null when it failed or has a shape this code does not know. */
export function entriesOf(tool: string, r: CliResult, language: Language = 'pl'): Entries | null {
  const v = r.exitCode === 0 ? parsed(r.stdout) : null
  if (!v || v.ok !== true || !Array.isArray(v.martwe)) return null
  return {
    language,
    tool,
    file: textOf(v.plik),
    dead: listOf(v.martwe)
      .map((f) => ({ key: textOf(f.klucz), folder: textOf(f.folder), entries: listOf(f.wpisy).length }))
      .filter((f) => /^[0-9a-f]+$/.test(f.key)),
    freed: listOf(v.wersje).filter((w) => w.tylkoMartwe === true).map((w) => `${shortName(textOf(w.id))} ${textOf(w.wersja)}`),
  }
}

const sum = (dead: readonly DeadFolder[]) => dead.reduce((n, f) => n + f.entries, 0)
const entriesCount = (n: number) => tr.count(n, 'wpis', 'wpisy', 'wpisów')

export type EntriesWords = { eyebrow: string, title: string, clean: string, yes: string, no: string }

export const entriesWords = (e: Entries): EntriesWords => inLanguage(e.language, () => ({
  eyebrow: tr`Wpisy instalacji`,
  title: tr`${entriesCount(sum(e.dead))} bez istniejącego folderu`,
  clean: tr`Posprzątaj`,
  yes: tr`Tak`,
  no: tr`Nie`,
}))

/** The folders of a card opened earlier that the report still holds: what "Tak" may remove. */
export const askedOf = (e: Entries, keys: readonly string[]): DeadFolder[] => e.dead.filter((f) => keys.includes(f.key))

/** The card's rows, what a "Tak" changes and what it does not, and its question. */
export const entriesFacts = (e: Entries, keys: readonly string[]) => inLanguage(e.language, () => factsOf(e, keys))

function factsOf(e: Entries, keys: readonly string[]): { facts: Array<[string, string]>, question: string } {
  const dead = askedOf(e, keys)
  const named = dead.slice(0, FOLDERS_NAMED).map((f) => f.folder)
  const more = dead.length - named.length
  const isAll = dead.length === e.dead.length
  const facts: Array<[string, string]> = [
    [tr`Foldery`, [...named, ...(more > 0 ? [tr`i ${more} więcej`] : [])].join(', ')],
    // A version is free only when every dead entry goes
    ...(isAll && e.freed.length ? [[tr`Wersje`, tr`${e.freed.join(', ')} — nikt inny ich nie trzyma, Claude Code sam je skasuje`] as [string, string]] : []),
    [tr`Plik`, tr`${e.file}, przed zmianą powstanie kopia`],
    [tr`Bez zmian`, tr`istniejące projekty i foldery na odłączonych dyskach`],
  ]
  return { facts, question: tr`Usunąć ${entriesCount(sum(dead))} instalacji?` }
}

/** What a removal left to say: `error` '' when every chosen entry is gone. */
export const removalSaid = (r: CliResult, language: Language = 'pl') => inLanguage(language, () => saidOf(r))

function saidOf(r: CliResult): { note: string, error: string } {
  const v = parsed(r.stdout)
  if (!v || typeof v.usuniete !== 'number') return { note: '', error: tr`Narzędzie nie zwróciło wyniku (kod ${r.exitCode ?? '—'}).` }
  const removed = entriesCount(v.usuniete)
  if (v.ok === true) return { note: tr`✓ Usunięto: ${removed}. Kopia pliku: ${textOf(v.kopia)}`, error: '' }
  const first = Array.isArray(v.bledy) ? textOf(v.bledy[0]) : ''
  return { note: '', error: tr`Usunięto: ${removed}. Reszta została: ${first || tr`stan folderów zmienił się od otwarcia karty, otwórz ją ponownie`}` }
}

export const noTool = (language: Language): string => inLanguage(language, () => tr`Nie znaleziono narzędzia w zainstalowanym pluginie relai.`)
export const notFinished = (why: string, language: Language): string => inLanguage(language, () => tr`Narzędzie nie dokończyło pracy: ${why}`)
