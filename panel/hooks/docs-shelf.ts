// relai-panel: the documents tab's shelf, moved out of register.tsx (USPRAWNIENIA_PANELU E4) without a
// change of behavior. No `$` here (P-023 pkt 10).

import { MAX_DEPTH, NUMSTAT_ARGV, UNTRACKED_ARGV, kindOf, parseNumstat, parseUntracked, shelf } from './core/documents.mjs'
import type { FileEntry } from './core/documents.mjs'
import type { DocsData } from './data'
import { openingMode, pickedOf, shortFolders } from './docs-words'
import type { DocMode } from './docs-words'
import { join } from './fmt'
import type { Host } from './host'
import { remember } from './memo'
import { docOpen } from './tab-data'
import type { Shelf } from './tab-data'

async function walkDocs(h: Host, rel: string, depth: number): Promise<FileEntry[]> {
  const entries = await h.list(join(h.session().cwd, rel)).catch(() => [])
  const nested = await Promise.all(entries.map(async (x): Promise<FileEntry[]> => {
    const p = `${rel}/${x.name}`
    if (x.kind === 'file' && kindOf(x.name) !== null) return [{ path: p, bytes: x.size, mtimeMs: x.mtimeMs }]
    return x.kind === 'dir' && depth < MAX_DEPTH ? walkDocs(h, p, depth + 1) : []
  }))
  return nested.flat()
}

// The shelf: the documents' listing, their line counts and the new ones, two gits side by side
async function docsShelf(h: Host, changed: readonly string[]): Promise<Shelf> {
  const root = (await h.list(h.session().cwd).catch(() => [])).filter((x) => x.kind === 'file' && (x.name === 'CLAUDE.md' || x.name === 'AGENTS.md'))
    .map((x) => ({ path: x.name, bytes: x.size, mtimeMs: x.mtimeMs }))
  const files = [...root, ...(await walkDocs(h, 'docs', 1))]
  const [counts, untracked] = await Promise.all([h.git(NUMSTAT_ARGV), h.git(UNTRACKED_ARGV)])
  const { plan } = h.session()
  const planDir = plan.kind === 'ok' && plan.statusPath.includes('/') ? plan.statusPath.slice(0, plan.statusPath.lastIndexOf('/')) : null
  return { folders: shortFolders(files.map((f) => f.path)), ...shelf(files, { planDir, changed: [...changed], counts: parseNumstat(counts.text), untracked: parseUntracked(untracked.text) }), gitError: counts.error || untracked.error }
}

/** `chosen`: "Zmiany" or "Podgląd" as last chosen by hand; a document without changes opens on its content all the same. */
export async function docsData(h: Host, key: string, pick: string, chosen: DocMode, changed: readonly string[]): Promise<DocsData> {
  const s = await remember('docs', key, () => docsShelf(h, changed))
  const picked = pickedOf(pick)
  const all = s.groups.flatMap((g) => g.docs)
  const doc = all.find((d) => d.path === picked.path)
  const mode = doc ? picked.mode ?? openingMode(chosen, doc) : 'diff'
  const open = doc ? await remember('doc', `${key}|${mode}|${doc.path}`, () => docOpen(h, all, doc, mode)) : null
  return { ...s, now: await h.now(), open, from: open ? picked.from : null }
}

/** The files a turn's tools named, for the shelf's "w tej turze". */
export type TurnPaths = { turn: string, paths: string[] }
export const NO_PATHS: TurnPaths = { turn: '', paths: [] }

/** The set with one step's paths: a main turn's first step starts it over; the same object when nothing changed. */
export function turnPaths(was: TurnPaths, turn: string, isMain: boolean, named: readonly string[]): TurnPaths {
  const base = isMain && was.turn !== turn ? { turn, paths: [] } : was
  const added = named.filter((p) => !base.paths.includes(p))
  return base === was && !added.length ? was : { ...base, paths: [...base.paths, ...added] }
}
