// relai-panel: what git says of the folder, for "Commit i push" on the plan bar (USPRAWNIENIA_PANELU
// E8). Pure: register.tsx runs the commands (read only, by argv, no shell) and sends the prompt; the
// bar itself never runs `git commit` or `git push`.

import { translator } from './core/lang.mjs'
import { EN } from './core/words-bar.mjs'

const tr = translator(EN)

/** One read answers the changed files, the new ones, the branch and its unsent commits. */
// Without the optional lock: this look may fall in the middle of a commit, which would find the index locked
export const STATUS_ARGV = ['git', '--no-optional-locks', 'status', '--porcelain=v2', '--branch', '-z', '--untracked-files=all'] as const
export const REMOTE_ARGV = ['git', 'remote'] as const
/** The commits no remote has: asked only for a branch that follows none. */
export const UNSENT_ARGV = ['git', 'rev-list', '--count', 'HEAD', '--not', '--remotes'] as const

export type GitStatus = { changed: number, untracked: string[], ahead: number | null, isBorn: boolean, branch: string | null }

export type RepoState = {
  files: number // the tracked files changed and the new ones made since the session began
  unsent: number
  hasRemote: boolean
}

/**
 * The records of `git status --porcelain=v2 --branch -z`. ahead: null for a branch that follows
 * none; isBorn: false before the first commit; branch: null on a commit without one.
 */
export function parseGitStatus(text: string): GitStatus {
  let changed = 0
  let ahead: number | null = null
  let isBorn = true
  let branch: string | null = null
  const untracked: string[] = []
  const records = text.split(String.fromCharCode(0))
  for (let i = 0; i < records.length; i++) {
    const r = records[i] ?? ''
    if (r.startsWith('# branch.oid ')) isBorn = !r.endsWith('(initial)')
    else if (r.startsWith('# branch.head ')) branch = r.endsWith(' (detached)') ? null : r.slice('# branch.head '.length)
    else if (r.startsWith('# branch.ab ')) ahead = Number(/\+(\d+)/.exec(r)?.[1] ?? 0)
    else if (r.startsWith('1 ') || r.startsWith('u ')) changed += 1
    else if (r.startsWith('2 ')) { changed += 1; i += 1 } // a rename's old name is a record of its own
    else if (r.startsWith('? ')) untracked.push(r.slice(2))
  }
  return { changed, untracked, ahead, isBorn, branch }
}

/** The state from one status: a new file counts only when the session's beginning did not have it. */
export function repoState(s: GitStatus, w: { base: readonly string[], hasRemote: boolean, unsent: number }): RepoState {
  const known = new Set(w.base)
  return { files: s.changed + s.untracked.filter((p) => !known.has(p)).length, unsent: w.hasRemote ? w.unsent : 0, hasRemote: w.hasRemote }
}

/** The button's words; null when there is nothing to save or to send. */
export function commitLabel(r: RepoState): string | null {
  if (r.files === 0 && r.unsent === 0) return null
  return r.hasRemote ? tr`Commit i push` : tr`Commit`
}

export function repoWords(r: RepoState): string {
  const parts = [
    r.files ? tr.count(r.files, 'niezapisany plik', 'niezapisane pliki', 'niezapisanych plików') : '',
    r.unsent ? tr.count(r.unsent, 'niewysłany commit', 'niewysłane commity', 'niewysłanych commitów') : '',
  ].filter(Boolean)
  return parts.length ? tr`${parts.join(', ')} w folderze` : ''
}

/** What the button sends to the chat: the scope is checked first, the commit is Claude's to make. */
export function commitPrompt(r: RepoState): string {
  const push = r.hasRemote
  return [
    push ? tr`Zrób commit i push.` : tr`Zrób commit.`,
    tr`Najpierw sprawdź zakres: git status i git diff.`,
    tr`W folderze mogą być zmiany z innych sesji: do commita wchodzą tylko pliki tej pracy, a resztę wymień i zapytaj, co z nią zrobić.`,
    tr`Wiadomość commita według reguł projektu.`,
    ...(push ? [tr`Na końcu wyślij commity do zdalnego repozytorium i podaj wynik.`] : []),
  ].join(' ')
}
