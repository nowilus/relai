// relai-panel: the other sessions' measurements in memory (audit F2). The costs and the map read
// every session file of .claude/relai/pomiary after each turn; a closed session's file does not
// change, so its sums (a digest, USPRAWNIENIA_PANELU E2: they used to be its records, added up
// again at every drawing) are kept here under the name, size and time its listing gave, and read
// again only when one of them moved — or when the price list did, since a digest is priced.
// No `$` here (P-023 pkt 10): register.tsx passes the read.
// Module memory: a reload starts it over, session.start forgets it.

import type { Digest } from './core/digest.mjs'

export type ListedFile = { name: string, size: number, mtimeMs: number }

type Kept = { key: string, digest: Digest }
let kept: Record<string, Kept> = {} // by file name; replaced, never mutated in place

export const fileKey = (x: ListedFile): string => `${x.name}|${x.size}|${x.mtimeMs}`

// A new session reads every file again
export function forgetRecords(): void { kept = {} }

// The digests of the listed files, in their order, priced by the list `prices` names: from memory
// while a file's key stands, read otherwise. A read that failed (null) gives none and is not kept:
// the next call tries again.
export async function othersFrom(files: readonly ListedFile[], prices: string, read: (name: string) => Promise<Digest | null>): Promise<Digest[]> {
  const next: Record<string, Kept> = {}
  const out = await Promise.all(files.map(async (x) => {
    const key = `${fileKey(x)}|${prices}`
    const hit = kept[x.name]
    if (hit && hit.key === key) {
      next[x.name] = hit
      return hit.digest
    }
    const digest = await read(x.name)
    if (digest !== null) next[x.name] = { key, digest }
    return digest
  }))
  kept = next
  return out.filter((d: Digest | null): d is Digest => d !== null)
}
