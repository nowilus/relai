// relai-panel: the documents tab's shelf, moved out of register.tsx (USPRAWNIENIA_PANELU E4) without a
// change of behavior. No `$` here (P-023 pkt 10).

import { MAX_DEPTH, NUMSTAT_ARGV, UNTRACKED_ARGV, kindOf, parseNumstat, parseUntracked, shelf } from './core/documents.mjs'
import type { FileEntry } from './core/documents.mjs'
import type { DocsData } from './data'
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
  const planDir = h.session().plan.kind === 'ok' && h.session().plan.statusPath.includes('/') ? h.session().plan.statusPath.slice(0, h.session().plan.statusPath.lastIndexOf('/')) : null
  return { ...shelf(files, { planDir, changed: [...changed], counts: parseNumstat(counts.text), untracked: parseUntracked(untracked.text) }), gitError: counts.error || untracked.error }
}

export async function docsData(h: Host, key: string, pick: string, mode: 'diff' | 'preview', changed: readonly string[]): Promise<DocsData> {
  const s = await remember('docs', key, () => docsShelf(h, changed))
  const open = pick ? await remember('doc', `${key}|${pick}|${mode}`, () => docOpen(h, s, pick, mode)) : null
  return { ...s, now: await h.now(), open }
}
