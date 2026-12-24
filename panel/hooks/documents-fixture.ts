import type { On, RenderElement, RenderNode } from 'claude-code'
import { drawnCells, wordsOf } from './drawn-fixture'
import { CWD, P, PLAN, kids, open, walk, world } from './tabs-fixture'
import type { Engine, Host, Ui } from './tabs-fixture'

// Test-only: a project's documents for the tests of "Dokumenty" (USPRAWNIENIA_PANELU E6, part B), and the ways a person
// gets to one. A document is found by what its button says, "Otwórz: <name> (<path>)", as the person and a screen reader
// find it: a drawn row's key is its place in the list, a tile's and a word row's is the path.

/** Two plans with files of the same names, a thread card deep in the archive, a page, a binary file, a file not shown. */
export const DOCS: Record<string, string> = {
  ...PLAN,
  [`${CWD}/docs/STATE.md`]: '# STATE\n\n## Gdzie jesteśmy\n\nE6 w toku.\n',
  [`${CWD}/docs/DZIENNIK.md`]: '# DZIENNIK\n\nnowy wpis\n',
  [`${CWD}/docs/LEKCJE.md`]: '# LEKCJE\n\n1. zasada\n',
  [`${CWD}/docs/plany/PANEL_X/PLAN.html`]: '<html>plan</html>',
  [`${CWD}/docs/plany/INNY/STATUS.md`]: '# STATUS innego planu\n',
  [`${CWD}/docs/archiwum/plany/PANEL_X/STATUS.md`]: '# STATUS z archiwum\n',
  [`${CWD}/docs/zasoby/raport.pdf`]: '%PDF-1.7',
  [`${CWD}/docs/zasoby/font.woff2`]: 'wOF2',
  [`${CWD}/src/kod.ts`]: 'export {}',
}
export const NUMSTAT = '12\t3\tdocs/STATE.md\n94\t2\tdocs/DZIENNIK.md\n'
export const DIFF = ['diff --git a/docs/STATE.md b/docs/STATE.md', 'index 1..2 100644', '--- a/docs/STATE.md', '+++ b/docs/STATE.md',
  '@@ -1,3 +1,3 @@', ' # STATE', '-Stan: E5', '+Stan: E6', ''].join('\n')

/** `failing`: the one git question that ends in `gitError`; without it all of them do. */
export type DocsWorld = Host & { diff: string, git: string[][], gitError: string, failing?: '--numstat' | 'ls-files', old: Record<string, unknown>, uses: Record<string, { name: string, input: unknown }[]>, reads: string[] }

type Handler = ($: unknown, e: never) => unknown
const answer = (stdout: string, exitCode = 0, stderr = '') => ({ value: { exitCode, stdout, stderr, isStdoutTruncated: false, isStderrTruncated: false } as never })

/** The world of tabs-fixture.ts with a git that answers per question, writing tools per step and the reads counted. */
export function docsWorld(on: On, files: Record<string, string> = DOCS, given: Partial<DocsWorld> = {}): DocsWorld {
  const h = { diff: DIFF, git: [], gitError: '', old: {}, uses: {}, reads: [], numstat: () => NUMSTAT, ...given } as unknown as DocsWorld
  // The engine takes one hook of a name: these three are kept here and asked by their own wrappers
  const base: Record<string, Handler> = {}
  const own = ['process.run', 'fs.read', 'turn.step']
  const outer = ((name: string, ...rest: unknown[]) => {
    if (own.includes(name)) base[name] = rest.at(-1) as Handler
    else (on as unknown as (...a: unknown[]) => void)(name, ...rest)
  }) as unknown as On
  const host = world(outer, files, h)
  on('process.run', ($, e) => {
    if (e.argv[0] !== 'git') return base['process.run']!($, e as never) as never
    h.git.push([...e.argv])
    if (h.gitError && (!h.failing || e.argv.includes(h.failing))) return answer('', 128, h.gitError)
    return e.argv.includes('diff') && !e.argv.includes('--numstat') ? answer(h.diff) : base['process.run']!($, e as never) as never
  })
  // What an older panel left in $.state, bare as it wrote it
  const held = { ...h.old }
  let version = 1
  const isHeld = (e: { plugin?: string, key?: string }) => e.plugin === 'relai-panel' && e.key !== undefined && e.key in held
  on('state.get', ($, e, next) => (isHeld(e as never) ? { value: { value: held[(e as unknown as { key: string }).key], version } } as never : next(e)))
  // Written here it does not call for a drawing: a test that presses one of these keys mounts the pane again
  on('state.set', ($, e, next) => {
    if (!isHeld(e as never)) return next(e)
    const { key, value } = e as unknown as { key: string, value: unknown }
    held[key] = value
    version += 1
    return { value: { isSet: true, version } } as never
  })
  on('fs.read', ($, e) => { h.reads.push(e.path.replaceAll(String.fromCharCode(92), '/')); return base['fs.read']!($, e as never) as never })
  on('turn.step', async function* ($, e) {
    const toolUses = h.uses[`${e.turnId}:${e.agentId ?? 'main'}`] ?? []
    return { turnId: e.turnId, index: e.index, answer: 'x', toolUses, stopReason: 'end_turn', usage: { input_tokens: 1, output_tokens: 1, model: 'claude-opus-5-6' } } as never
  })
  return Object.assign(h, { disk: host.disk, clock: host.clock })
}

export async function openDocs($: Engine, columns = 100, surface: 'desktop' | 'terminal' | 'vscode' = 'desktop'): Promise<Ui> {
  const ui = await open($, columns, surface)
  await ui.press({ key: 'tab-docs' })
  return ui
}

export const labelOf = (n: RenderElement): string => String(P(n).label ?? '')
/** The buttons of the documents the list shows now, in its order. */
export const docButtons = async (ui: Ui): Promise<RenderElement[]> =>
  [...walk(await ui.drawn())].filter((n) => n.type === 'Button' && /^(Otwórz|Zamknij): .* \(.*\)\. /.test(labelOf(n)) || (n.type === 'Button' && String(P(n).key ?? '').startsWith('doc-')))
export const pathOf = (n: RenderElement): string => {
  const key = String(P(n).key ?? '')
  return key.startsWith('doc-') ? key.slice(4) : /\((.*)\)\. /.exec(labelOf(n))?.[1] ?? ''
}
export const docPaths = async (ui: Ui): Promise<string[]> => (await docButtons(ui)).map(pathOf)

export async function pressDoc(ui: Ui, path: string): Promise<void> {
  const button = (await docButtons(ui)).find((n) => pathOf(n) === path)
  if (!button) throw new Error(`no row of ${path}`)
  await ui.press({ key: String(P(button).key) })
}
const folderOf = (n: RenderElement): string => {
  if (n.type !== 'Button') return ''
  const key = String(P(n).key ?? '')
  return key.startsWith('dir-') ? key.slice(4) : /^(?:Zwiń|Rozwiń): folder (.*), \d/.exec(labelOf(n))?.[1] ?? ''
}
/** Turns a folder of the tree, by its path. */
export async function pressFolder(ui: Ui, dir: string): Promise<void> {
  const button = [...walk(await ui.drawn())].find((n) => folderOf(n) === dir)
  if (!button) throw new Error(`no folder ${dir}`)
  await ui.press({ key: String(P(button).key) })
}
export const folders = async (ui: Ui): Promise<string[]> => [...walk(await ui.drawn())].map(folderOf).filter(Boolean)

/** The heaviest project: `changed` documents of the archive, the resources and the threads differ, their names long. */
export function heavy(changed = true): { files: Record<string, string>, numstat: string, diff: string } {
  const files: Record<string, string> = { ...DOCS }
  for (let i = 0; i < 350; i++) files[`${CWD}/docs/archiwum/plany/PLAN_O_DLUGIEJ_NAZWIE_${Math.floor(i / 14)}/PROMPT_ETAP_${i % 14}_${'ĄĆĘŁŃÓŚŹŻ'.slice(i % 9)}x.md`] = '# D\n'
  for (let i = 0; i < 60; i++) files[`${CWD}/docs/zasoby/Zasób numer ${i} (kopia robocza) – wersja.html`] = '<html></html>'
  for (let i = 0; i < 45; i++) files[`${CWD}/docs/fixy/ODNOGA_${i}/ODNOGA.md`] = '# F\n'
  files[`${CWD}/docs/DZIENNIK.md`] = Array.from({ length: 3000 }, (_, i) => `### 2026-10-${String((i % 28) + 1).padStart(2, '0')} — wpis "${i}"\n\nTreść wpisu.\n`).join('\n')
  const numstat = changed ? Object.keys(files).map((p, i) => `${1000 + i}\t${900 + i}\t${p.slice(CWD.length + 1)}`).join('\n') : ''
  const rows = Array.from({ length: 400 }, (_, i) => `${i % 3 === 0 ? '+' : i % 3 === 1 ? '-' : ' '}wiersz ${i} dziennika z treścią wpisu, ścieżką docs/plany/X/STATUS.md i datą`)
  return { files, numstat, diff: ['@@ -1,400 +1,400 @@', ...rows].join('\n') }
}

// ---------- how tall it stands ----------
// Not the measure of tabs-fixture.ts: that one gives each button of a wrapping row a line of its own, and "Dokumenty" has four in one
const CELL = 7.5
const LINE = 20
/** How far down the pane the element under `key` ends, CSS px, its texts broken at the pane's width; null: not there. */
export function endOf(tree: RenderNode, key: string, px: number): number | null {
  let found: number | null = null
  const room = (p: Record<string, unknown>, side: 'X' | 'Y') => Number(p[`padding${side}`] ?? p.padding ?? 0)
  const heightOf = (n: RenderNode, top: number, w: number): number => {
    if (typeof n === 'string') return 0
    const p = P(n)
    if (n.type === 'Svg') return Number(p.height ?? 0)
    if (n.type === 'Button') return drawnCells(n) === null ? 28 : Number(P(kids(n).find((k) => P(k).height !== undefined)).height)
    if (n.type === 'Text') return Math.ceil((wordsOf(n).length * 6.8) / Math.max(1, w)) * LINE
    const border = p.borderStyle ? 2 : 0
    const inner = w - 2 * (room(p, 'X') * CELL + border)
    const start = top + room(p, 'Y') * LINE + border
    const flow = kids(n).filter((k) => P(k).position !== 'absolute')
    if (p.flexDirection === 'row' && p.flexWrap === 'wrap') { // buttons side by side while they fit
      const wide = (k: RenderNode) => { const b = [...walk(k)].find((x) => x.type === 'Button'); return b ? (drawnCells(b) ?? 12) * CELL : inner }
      const rowTall = 28 + Number(p.rowGap ?? p.gap ?? 0) * LINE // with the air under it
      let [x, y] = [0, 0]
      for (const k of flow) {
        if (x > 0 && x + wide(k) > inner) { x = 0; y += rowTall }
        place(k, start + y, inner)
        x += wide(k) + 2 * CELL
      }
      return y + 28
    }
    const isRow = p.flexDirection === 'row' && p.flexWrap !== 'wrap'
    const gap = Number(p.rowGap ?? p.gap ?? 0) * LINE
    let at = start
    flow.forEach((k, i) => { if (!isRow) at += (i ? gap : 0) + place(k, at + (i ? gap : 0), inner) })
    const body = isRow ? Math.max(0, ...flow.map((k) => place(k, start, inner))) : at - start
    for (const over of kids(n).filter((k) => P(k).position === 'absolute')) place(over, start + Number(P(over).top ?? 0) * LINE, inner)
    return body + 2 * (room(p, 'Y') * LINE + border)
  }
  const place = (n: RenderNode, top: number, w: number): number => {
    const tall = heightOf(n, top, w)
    if (typeof n !== 'string' && String(P(n).key ?? '') === key) found = top + tall
    return tall
  }
  place(tree, 0, px)
  return found
}
