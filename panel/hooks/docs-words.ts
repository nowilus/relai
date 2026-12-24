// relai-panel: the words of "Dokumenty" (USPRAWNIENIA_PANELU E6, part B): the short folder that tells two STATUS.md apart
// (U6), what is left of a long name or note in the room it has, what a document opens on (U7) and which list the filter
// shows (U8). Pure: no `$`, no elements.

import { filesOf } from './core/doc-names.mjs'
import type { Doc, TreeNode } from './core/documents.mjs'
import { fit, measure } from './core/drawntext.mjs'
import { plain, snug } from './core/trailkit.mjs'
import { pl, translator } from './core/lang.mjs'
import { EN } from './core/words-docs.mjs'

export type DocMode = 'diff' | 'preview'
export type DocFilter = 'auto' | 'changed' | 'all'

const tr = translator(EN)
export const ROOT = pl('folder projektu')
const TEXT_PAGE = 24_000
const LINE = '\n'
const HEADING = '\n#'
const foldersOf = (path: string): string[] => path.split('/').slice(0, -1)
const nameOf = (path: string): string => path.slice(path.lastIndexOf('/') + 1).toLowerCase()

/** Each document's folder, only as long as it takes to tell it from every other document of the same name. */
export function shortFolders(paths: readonly string[]): ReadonlyMap<string, string> {
  const namesakes = new Map<string, string[][]>()
  for (const p of paths) namesakes.set(nameOf(p), [...(namesakes.get(nameOf(p)) ?? []), foldersOf(p)])
  const endOf = (folders: readonly string[], n: number) => folders.slice(-n).join('/')
  const shortOf = (own: readonly string[], all: readonly string[][]): string => {
    for (let n = 1; n < own.length; n++) {
      const mine = endOf(own, n)
      if (all.filter((f) => endOf(f, n) === mine).length === 1) return mine
    }
    return own.join('/')
  }
  return new Map(paths.map((p) => [p, shortOf(foldersOf(p), namesakes.get(nameOf(p)) ?? []) || ROOT]))
}

/**
 * Words cut in the middle: a name keeps its number and its extension, a folder both of its ends. `most` is the size a tile
 * tries first and shrinks to fit: the shrunk words are exactly as wide as the room, and every other time a rounding error
 * makes the drawing cut their end (trailkit.mjs, `snug`), so a cut has to hold at the very size the drawing will take.
 */
export function fitMiddle(raw: string, px: number, room: number, most = px): string {
  const words = plain(raw)
  const holds = (w: string) => measure(w, snug(w, most, px, room)) <= room
  if (holds(words)) return words
  const all = [...words]
  for (let kept = all.length - 1; kept > 2; kept--) {
    const head = Math.ceil(kept / 2)
    const cut = `${all.slice(0, head).join('')}…${all.slice(all.length - (kept - head)).join('')}`
    if (holds(cut)) return cut
  }
  return fit(words, px, room)
}

/** A note of parts, the first one always there, the rest while there is room: never half a date. */
export function noteOf(parts: readonly string[], px: number, room: number, most = px): string {
  const [first = '', ...rest] = parts.filter(Boolean).map((p) => plain(p))
  return rest.reduce<{ words: string, isFull: boolean }>((was, part) => {
    const next = `${was.words} · ${part}`
    return was.isFull || fitMiddle(next, px, room, most) !== next ? { ...was, isFull: true } : { words: next, isFull: false }
  }, { words: fitMiddle(first, px, room, most), isFull: false }).words
}

// ---------- the open document ----------
// Kept as "<mode>|<path>". Up to 0.26.1 the first part was the group it was opened from: then the mode is reckoned anew
const isMode = (s: string): s is DocMode => s === 'diff' || s === 'preview'
/** Which list a document was opened from: that list stays under the reader; null: not known. */
export type DocList = 'changed' | 'all'
export type Picked = { mode: DocMode | null, from: DocList | null, path: string }
/** `mode` null: nobody chose it, so it follows the document (its changes until they are committed). */
export const pickOf = (p: Picked): string => `${p.mode ?? ''}${p.from ? `@${p.from}` : ''}|${p.path}`
export function pickedOf(pick: string): Picked {
  const at = pick.indexOf('|')
  const [mode = '', from = ''] = pick.slice(0, Math.max(0, at)).split('@')
  return { mode: isMode(mode) ? mode : null, from: from === 'changed' || from === 'all' ? from : null, path: pick.slice(at + 1) }
}

/** What a document opens on: its changes when git knows some, else the document itself; "Podgląd" chosen by hand holds. */
export const openingMode = (chosen: DocMode, d: Pick<Doc, 'isNew' | 'added'>): DocMode => (chosen === 'diff' && !d.isNew && d.added !== null ? 'diff' : 'preview')

/** The pick of a pressed document. Its content stays the content when Claude writes the file under the reader's eyes. */
export const pressedPick = (chosen: DocMode, d: Doc, from: DocList): string => pickOf({ mode: openingMode(chosen, d) === 'preview' ? 'preview' : null, from, path: d.path })

/** The page of the open document, and of which side of it: a page of the changes is none of the content's. */
export type DocPage = { of: DocMode, page: number }
export const pageKept = (kept: number | DocPage, mode: DocMode): number => (typeof kept === 'number' ? 0 : kept.of === mode ? kept.page : 0)

// ---------- what is known of the changes ----------
/** Git sees it differ from the last commit; a document written this turn and committed since does not. */
export const isDiffering = (d: Pick<Doc, 'isNew' | 'added'>): boolean => d.isNew || d.added !== null
/** Changed, with no line to count: a binary file, or its rights alone (git's "-" comes as 0). */
export const isUncounted = (d: Pick<Doc, 'isNew' | 'added' | 'removed'>): boolean => !d.isNew && d.added === 0 && !d.removed

/** The heading over the changed ones: it names the commit only when all of them differ from it. */
export const changedTitle = (docs: readonly Doc[], gitError: string): string => (!gitError && docs.every(isDiffering) ? tr`Od ostatniego commita` : tr`Zmienione`)

const NAMED = 6
/** The changed documents in one sentence, for the scene. */
export function changedSaid(docs: readonly Doc[], gitError: string): string {
  if (!docs.length) return gitError ? tr`zmian nie widać` : tr`0 ze zmianami od ostatniego commita`
  const names = `${docs.slice(0, NAMED).map((d) => d.name).join(', ')}${docs.length > NAMED ? tr` i inne` : ''}`
  if (gitError) return tr`zmienione, o których wiadomo mimo błędu gita: ${docs.length} (${names})`
  const same = docs.filter((d) => !isDiffering(d)).length
  return tr`${docs.length - same} ze zmianami od ostatniego commita${same ? tr`, ${same} z tej tury bez różnicy wobec niego` : ''}: ${names}`
}

// ---------- the filter ----------
/**
 * The list the filter stands for. Until the person chooses: the changed ones when there are any, and while a document stands
 * open the list it was opened from, so neither a write nor a commit takes the list from under the reader.
 */
export function shownFilter(filter: DocFilter, edited: number, from: DocList | null): DocList {
  if (filter !== 'auto') return filter
  return edited > 0 && from !== 'all' ? 'changed' : 'all'
}

/** Documents folder by folder, the folders in the order their first document has. */
export function byFolder(docs: readonly Doc[]): { dir: string, docs: Doc[] }[] {
  const all = new Map<string, Doc[]>()
  for (const d of docs) {
    const dir = foldersOf(d.path).join('/')
    all.set(dir, [...(all.get(dir) ?? []), d])
  }
  return [...all].map(([dir, own]) => ({ dir, docs: own }))
}

/** A folder that holds one folder and nothing else is one row with it, as an editor's explorer draws it. */
export function compact(n: TreeNode): TreeNode {
  const [only, second] = n.folders
  if (!only || second || n.docs.length) return n
  const inner = compact(only)
  return { ...inner, name: `${n.name}/${inner.name}` }
}

/** The open folders from the root down, each with the folders beside it: one a level, the first one left open. */
export function wayTo(root: TreeNode, isOpen: (dir: string) => boolean): { node: TreeNode, siblings: TreeNode[] }[] {
  const siblings = root.folders.map(compact)
  const node = siblings.find((f) => isOpen(f.dir))
  return node ? [{ node, siblings }, ...wayTo(node, isOpen)] : []
}

/** Which of `all` things a page holds; a page past the last one is the last one. */
export function pageOf(all: number, most: number, asked: number): { page: number, pages: number, from: number, to: number } {
  const pages = Math.max(1, Math.ceil(all / most))
  const page = Math.min(Math.max(0, asked), pages - 1)
  return { page, pages, from: page * most, to: Math.min(all, (page + 1) * most) }
}

const JOURNALS = filesOf('journal').map((file) => file.slice(file.lastIndexOf('/') + 1).toLowerCase())
export const isJournal = (path: string): boolean => JOURNALS.includes(nameOf(path))
/** A document in parts that fit one drawing, cut before a heading, else after a line; the journal's newest entries first. */
export function textPages(path: string, text: string, most = TEXT_PAGE): string[] {
  if (isJournal(path)) return fromEnd(text, most)
  const parts: string[] = []
  for (let rest = text; rest;) {
    const ahead = rest.slice(0, most + 1)
    const cuts = rest.length <= most ? [rest.length] : [ahead.lastIndexOf(HEADING) + 1, ahead.lastIndexOf(LINE, most - 1) + 1, most]
    const end = whole(rest, cuts.find((at) => at > most / 4) ?? most)
    parts.push(rest.slice(0, end))
    rest = rest.slice(end)
  }
  return parts
}
/** A cut moved off the middle of a letter of two code units (an emoji). */
const whole = (text: string, at: number): number => (at > 1 && /^[\udc00-\udfff]/.test(text.slice(at, at + 1)) ? at - 1 : at)
function fromEnd(text: string, most: number): string[] {
  const parts: string[] = []
  for (let rest = text; rest;) {
    const least = Math.max(0, rest.length - most)
    const at = least ? rest.indexOf(HEADING, least) + 1 : 0
    const from = whole(rest, at > 0 && at < rest.length - most / 4 ? at : least)
    parts.push(rest.slice(from))
    rest = rest.slice(0, from)
  }
  return parts
}

export const countOf = (n: TreeNode): number => n.docs.length + n.folders.reduce((sum, f) => sum + countOf(f), 0)

/** Why changes cannot be seen, or not all of them (`hasSome`: the list still has a few); git's own words stand under it. */
export function gitWords(error: string, hasSome: boolean): string {
  if (/\bHEAD\b/.test(error)) return tr`Nie ma tu jeszcze żadnego commita, więc ${hasSome ? tr`widać tylko nowe dokumenty i te z tej tury` : tr`nie widać, co się zmieniło`}.`
  return hasSome ? tr`Git nie odpowiedział na wszystko, więc lista zmienionych może być niepełna.` : tr`Git nie odpowiada albo nie ma go tutaj, więc nie widać, co się zmieniło.`
}

/** A path in rows that fit: cut after a slash, and inside a name longer than the row. */
export function pathRows(path: string, room: number): string[] {
  const most = Math.max(8, room)
  return (path.match(/[^/]*\/|[^/]+$/g) ?? [path]).flatMap((part) => {
    const letters = [...part]
    return Array.from({ length: Math.ceil(letters.length / most) }, (_, i) => letters.slice(i * most, (i + 1) * most).join(''))
  }).reduce<string[]>((rows, part) => {
    const last = rows.at(-1)
    return last !== undefined && last.length + part.length <= most ? [...rows.slice(0, -1), last + part] : [...rows, part]
  }, [])
}
