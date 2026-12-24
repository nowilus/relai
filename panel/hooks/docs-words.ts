// relai-panel: the words of "Dokumenty" (USPRAWNIENIA_PANELU E6, part B): the short folder that tells two STATUS.md apart
// (U6), what is left of a long name or note in the room it has, what a document opens on (U7) and which list the filter
// shows (U8). Pure: no `$`, no elements.

import { isEdited } from './core/documents.mjs'
import type { Doc, TreeNode } from './core/documents.mjs'
import { fit, measure } from './core/drawntext.mjs'
import { plain } from './core/trailkit.mjs'

export type DocMode = 'diff' | 'preview'
export type DocFilter = 'auto' | 'changed' | 'all'

export const ROOT = 'folder projektu'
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

/** Words cut in the middle: a name keeps its number and its extension, a folder both of its ends. */
export function fitMiddle(raw: string, px: number, room: number): string {
  const words = plain(raw)
  if (measure(words, px) <= room) return words
  const all = [...words]
  for (let kept = all.length - 1; kept > 2; kept--) {
    const head = Math.ceil(kept / 2)
    const cut = `${all.slice(0, head).join('')}…${all.slice(all.length - (kept - head)).join('')}`
    if (measure(cut, px) <= room) return cut
  }
  return fit(words, px, room)
}

/** A note of parts, the first one always there, the rest while there is room: never half a date. */
export function noteOf(parts: readonly string[], px: number, room: number): string {
  const [first = '', ...rest] = parts.filter(Boolean).map((p) => plain(p))
  return rest.reduce<{ words: string, isFull: boolean }>((was, part) => {
    const next = `${was.words} · ${part}`
    return was.isFull || measure(next, px) > room ? { ...was, isFull: true } : { words: next, isFull: false }
  }, { words: fitMiddle(first, px, room), isFull: false }).words
}

// ---------- the open document ----------
// Kept as "<mode>|<path>". Up to 0.26.1 the first part was the group it was opened from: then the mode is reckoned anew
const isMode = (s: string): s is DocMode => s === 'diff' || s === 'preview'
export const pickOf = (mode: DocMode, path: string): string => `${mode}|${path}`
export function pickedOf(pick: string): { mode: DocMode | null, path: string } {
  const at = pick.indexOf('|')
  const first = pick.slice(0, Math.max(0, at))
  return { mode: isMode(first) ? first : null, path: pick.slice(at + 1) }
}

/** What a document opens on: its changes when git knows some, else the document itself; "Podgląd" chosen by hand holds. */
export const openingMode = (chosen: DocMode, d: Pick<Doc, 'isNew' | 'added'>): DocMode => (chosen === 'diff' && !d.isNew && d.added !== null ? 'diff' : 'preview')

// ---------- the filter ----------
/**
 * The list the filter stands for. Until the person chooses: the changed ones when there are any, except while a document
 * without changes stands open, so a write of Claude's does not take the list from under the reader.
 */
export function shownFilter(filter: DocFilter, edited: number, open: Doc | null): 'changed' | 'all' {
  if (filter !== 'auto') return filter
  return edited > 0 && !(open && !isEdited(open)) ? 'changed' : 'all'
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

export const isJournal = (path: string): boolean => /(^|\/)DZIENNIK\.md$/i.test(path)
/** A document in parts that fit one drawing, cut before a heading, else after a line; the journal's newest entries first. */
export function textPages(path: string, text: string, most = TEXT_PAGE): string[] {
  if (isJournal(path)) return fromEnd(text, most)
  const parts: string[] = []
  for (let rest = text; rest;) {
    const ahead = rest.slice(0, most + 1)
    const cuts = rest.length <= most ? [rest.length] : [ahead.lastIndexOf(HEADING) + 1, ahead.lastIndexOf(LINE, most - 1) + 1, most]
    const end = cuts.find((at) => at > most / 4) ?? most
    parts.push(rest.slice(0, end))
    rest = rest.slice(end)
  }
  return parts
}
function fromEnd(text: string, most: number): string[] {
  const parts: string[] = []
  for (let rest = text; rest;) {
    const least = Math.max(0, rest.length - most)
    const at = least ? rest.indexOf(HEADING, least) + 1 : 0
    const from = at > 0 && at < rest.length - most / 4 ? at : least
    parts.push(rest.slice(from))
    rest = rest.slice(0, from)
  }
  return parts
}

export const countOf = (n: TreeNode): number => n.docs.length + n.folders.reduce((sum, f) => sum + countOf(f), 0)

/** Why no change can be seen, in plain words; git's own stand under them. */
export const gitWords = (error: string): string => (/\bHEAD\b/.test(error)
  ? 'Nie ma tu jeszcze żadnego commita, więc nie widać, co się zmieniło.'
  : 'Git nie odpowiada albo nie ma go tutaj, więc nie widać, co się zmieniło.')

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
