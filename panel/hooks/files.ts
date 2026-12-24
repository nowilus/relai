// relai-panel: a file's three answers — its text, not there, there but it will not open — and a
// folder's subfolders; moved out of register.tsx (USPRAWNIENIA_PANELU E4) without a change of
// behavior. No `$` here (P-023 pkt 10): every read goes through a closure of Host (./host.ts).

import { pl } from './core/lang.mjs'
import { join } from './fmt'
import type { Host } from './host'

// "Not there" and "there, but it will not open" (an antivirus holds it) are two answers: a file of the
// second kind is never written over, since what it holds is not known (C1-5, C1-23)
export type OnDisk = { kind: 'text', text: string } | { kind: 'absent' } | { kind: 'unreadable' }
// Said by tr() where it is shown, over words-pane-acts.mjs
export const UNREADABLE = pl('pliku nie da się odczytać, więc panel go nie nadpisuje')

export async function onDisk(h: Host, path: string): Promise<OnDisk> {
  const text = await h.read(path)
  if (text !== null) return { kind: 'text', text }
  const cut = path.lastIndexOf('/')
  try {
    if (!(await h.exists(path.slice(0, cut)))) return { kind: 'absent' }
    const isListed = (await h.list(path.slice(0, cut))).some((x) => x.name === path.slice(cut + 1))
    return isListed ? { kind: 'unreadable' } : { kind: 'absent' }
  } catch {
    return { kind: 'unreadable' }
  }
}

export async function folders(h: Host, rel: string): Promise<string[]> {
  const dir = join(h.session().cwd, rel)
  const entries = (await h.exists(dir).catch(() => false)) ? await h.list(dir).catch(() => []) : []
  return entries.filter((x) => x.kind === 'dir').map((x) => x.name).sort()
}
