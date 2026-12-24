import { describe, expect, test } from 'claude-code/testing'
import type { RenderElement } from 'claude-code'
import { NUMSTAT_ARGV, UNTRACKED_ARGV } from './core/documents.mjs'
import { heightFor } from './core/scene.mjs'
import { DIFF as DIFF_LOOK, FILL_OF } from './core/theme.mjs'
import { DOCS, NUMSTAT, docButtons, docPaths, docsWorld, endOf, folders, heavy, labelOf, openDocs, pathOf, pressDoc, pressFolder } from './documents-fixture'
import { trailWords, wordsOf } from './drawn-fixture'
import { DRAW_CHARS } from './pane-parts'
import { CWD, P, drawings, has, isDrawingEngine, kids, mount, sceneSays, start, step, walk, within } from './tabs-fixture'
import type { Engine, Ui } from './tabs-fixture'

// "Dokumenty" as the person meets it (USPRAWNIENIA_PANELU E6, part B): the filter filters (U8), two files of one name can
// be told apart (U6), a document without changes opens on its content (U7), every document can be reached, and neither the
// heaviest project nor a page with its font in one line takes the tab away. git runs only through the core's closed argv.

const words = async (ui: Ui, key?: string) => wordsOf(key ? await ui.find({ key }) : await ui.drawn())
const windows = async (ui: Ui) => [...walk(await ui.drawn())].filter((n) => P(n).key === 'doc-window')
const markdown = async (ui: Ui) => { const n = [...walk(await ui.find({ key: 'doc-window' }))].find((x) => x.type === 'Markdown'); return n ? String(P(n).text) : null }
const buttons = async (ui: Ui) => [...walk(await ui.drawn())].filter((n) => n.type === 'Button').map((n) => String(P(n).key ?? ''))
const CHANGED = ['docs/STATE.md', 'docs/DZIENNIK.md']
const SURFACES = ['desktop', 'terminal', 'vscode'] as const

describe('the filter (U8)', () => {
  test('until the person chooses: the changed documents and no other, under the scene; git only through its argv', async ($, on) => {
    const h = docsWorld(on)
    const ui = await openDocs($)
    expect((await docPaths(ui)).sort()).toEqual([...CHANGED].sort())
    expect(await words(ui, 'docs-controls')).toContain('Zmienione: 2')
    expect(await words(ui, 'docs-controls')).toContain('Wszystkie: 11')
    expect(await sceneSays(ui)).toContain('11 dokumentów, 2 ze zmianami od ostatniego commita: DZIENNIK.md, STATE.md')
    const asked = h.git.filter((a) => !a.includes('--diff-filter=d')) // what "Teraz" asks before
    expect(asked).toContainEqual([...NUMSTAT_ARGV])
    expect(asked).toContainEqual([...UNTRACKED_ARGV])
    await ui.unmount()
  })

  test('"Wszystkie" shows the groups, "Zmienione" the changed alone again', async ($, on) => {
    docsWorld(on)
    const ui = await openDocs($)
    await ui.press({ key: 'docs-f-all' })
    for (const g of ['core', 'knowledge', 'plan', 'plans', 'resources', 'archive']) expect(await has(ui, `group-${g}`)).toBe(true)
    expect(await docPaths(ui)).toEqual(['docs/STATE.md', 'CLAUDE.md', 'docs/USTAWIENIA.md']) // the core, the changed first
    await ui.press({ key: 'docs-f-changed' })
    expect(await has(ui, 'group-core')).toBe(false)
    expect((await docPaths(ui)).sort()).toEqual([...CHANGED].sort())
    await ui.unmount()
  })

  test('nothing changed: the tab opens on all of them; "Zmienione" chosen then says in one sentence what to do', async ($, on) => {
    docsWorld(on, DOCS, { numstat: () => '' })
    const ui = await openDocs($)
    expect(await has(ui, 'group-core')).toBe(true)
    await ui.press({ key: 'docs-f-changed' })
    expect(await docPaths(ui)).toEqual([])
    expect(await words(ui, 'docs-empty')).toBe('Żaden dokument nie zmienił się od ostatniego commita. Wybierz „Wszystkie”, żeby je przejrzeć.')
    await ui.press({ key: 'docs-l-tree' })
    expect(await has(ui, 'docs-empty')).toBe(true)
    await ui.unmount()
  })

  test('a change of Claude\'s does not take the list from under a reader; the choice made by hand always holds', async ($, on) => {
    const h = docsWorld(on, DOCS, { numstat: () => '', uses: { 't1:main': [{ name: 'Edit', input: { file_path: `${CWD}/docs/STATE.md` } }] } })
    const ui = await openDocs($)
    await pressDoc(ui, 'CLAUDE.md')
    h.numstat = () => '1\t1\tdocs/STATE.md\n'
    await step($, 't1')
    expect(await has(ui, 'group-core')).toBe(true)
    expect(await words(ui, 'docs-controls')).toContain('Zmienione: 1')
    await ui.press({ key: 'dw-close' })
    expect(await docPaths(ui)).toEqual(['docs/STATE.md'])
    await ui.press({ key: 'docs-f-all' })
    expect(await has(ui, 'group-core')).toBe(true)
    await ui.unmount()
  })
})

describe('the folder under a name (U6)', () => {
  const STATUSES = ['docs/plany/PANEL_X/STATUS.md', 'docs/plany/INNY/STATUS.md', 'docs/archiwum/plany/PANEL_X/STATUS.md']
  for (const surface of SURFACES) for (const columns of [31, 94]) test(`three STATUS.md read as three (${surface}, ${columns} columns)`, async ($, on) => {
    docsWorld(on, DOCS, { numstat: () => STATUSES.map((p) => `1\t1\t${p}`).join('\n') })
    const ui = await openDocs($, columns, surface)
    const said = await words(ui, 'docs-tiles-box')
    expect(said.split('STATUS.md').length - 1).toBe(3)
    for (const folder of ['INNY', 'docs/plany/PANEL_X', 'archiwum/plany/PANEL_X']) expect(said).toContain(folder)
    expect(said).not.toContain('docs/plany/INNY') // no longer than it takes
    await ui.unmount()
  })
})

describe('what a document opens on (U7)', () => {
  test('unchanged: its content, git never asked for a difference; "Zmiany" pressed says there is none', async ($, on) => {
    const h = docsWorld(on)
    const ui = await openDocs($)
    await ui.press({ key: 'docs-f-all' })
    const asked = h.git.length
    await pressDoc(ui, 'CLAUDE.md')
    expect(await markdown(ui)).toContain('Aktywny plan')
    expect(await words(ui, 'doc-window')).toContain('bez zmian od ostatniego commita')
    expect(h.git.length).toBe(asked)
    await ui.press({ key: 'dw-diff-btn' })
    expect(await markdown(ui)).toBe(null)
    expect(await has(ui, 'dw-body')).toBe(true)
    expect(h.git.length).toBe(asked + 1)
    await ui.unmount()
  })

  test('changed: its difference, row by row; the content after "Podgląd"; closed by "Zamknij" and by a second press', async ($, on) => {
    const h = docsWorld(on)
    const ui = await openDocs($)
    await pressDoc(ui, 'docs/STATE.md')
    expect(h.git.at(-1)).toEqual(['git', '--literal-pathspecs', '-c', 'core.quotepath=false', 'diff', '--no-color', '--no-ext-diff', 'HEAD', '--', 'docs/STATE.md'])
    expect(h.reads.filter((p) => p.endsWith('/docs/STATE.md'))).toEqual([])
    const rows = kids(await ui.find({ key: 'dw-diff' })) as RenderElement[]
    const texts = (n: RenderElement) => [...walk(n)].filter((x) => x.type === 'Text').map((x) => wordsOf(x)).join('')
    expect(rows.map(texts)).toEqual(['@@ -1,3 +1,3 @@', '   1    1 # STATE', '   2     −Stan: E5', '        2+Stan: E6'])
    expect(P(rows[2]).backgroundColor).toBe(FILL_OF[DIFF_LOOK.delBg])
    expect(P(rows[3]).backgroundColor).toBe(FILL_OF[DIFF_LOOK.addBg])
    expect(P(rows[1]).backgroundColor).toBeUndefined()
    expect(await words(ui, 'dw-path')).toBe('docs/STATE.md')
    await ui.press({ key: 'dw-preview-btn' })
    expect(await markdown(ui)).toBe(DOCS[`${CWD}/docs/STATE.md`]!)
    await ui.press({ key: 'dw-close' })
    expect((await windows(ui)).length).toBe(0)
    await pressDoc(ui, 'docs/STATE.md')
    await pressDoc(ui, 'docs/STATE.md')
    expect((await windows(ui)).length).toBe(0)
    await ui.unmount()
  })

  test('new, outside git: marked as new, opened on its content; "Zmiany" says there is no earlier version', async ($, on) => {
    docsWorld(on, DOCS, { numstat: () => '', untracked: 'docs/plany/INNY/STATUS.md\n' })
    const ui = await openDocs($)
    expect(await docPaths(ui)).toEqual(['docs/plany/INNY/STATUS.md'])
    expect(await words(ui, 'docs-tiles-box')).toContain('nowy')
    await pressDoc(ui, 'docs/plany/INNY/STATUS.md')
    expect(await markdown(ui)).toBe('# STATUS innego planu\n')
    await ui.press({ key: 'dw-diff-btn' })
    expect(await words(ui, 'dw-body')).toContain('jeszcze poza gitem')
    await ui.unmount()
  })

  test('"Podgląd" chosen by hand holds for the next changed document, and "Zmiany" takes it back', async ($, on) => {
    docsWorld(on)
    const ui = await openDocs($)
    await pressDoc(ui, 'docs/STATE.md')
    await ui.press({ key: 'dw-preview-btn' })
    await pressDoc(ui, 'docs/DZIENNIK.md')
    expect(await markdown(ui)).toContain('nowy wpis')
    await ui.press({ key: 'dw-diff-btn' })
    await pressDoc(ui, 'docs/STATE.md')
    expect(await has(ui, 'dw-diff')).toBe(true)
    await ui.unmount()
  })

  test('written in this turn and already in a commit: the content, for there is no difference to show', async ($, on) => {
    docsWorld(on, DOCS, { diff: '', numstat: () => '', uses: { 't1:main': [{ name: 'Write', input: { file_path: `${CWD}/docs/STATE.md` } }] } })
    await start($)
    await step($, 't1')
    const ui = await openDocs($)
    // Neither the heading nor the scene says it differs from the commit
    expect(await words(ui, 'docs-turn')).not.toContain('Od ostatniego commita')
    expect(await words(ui, 'docs-turn')).toContain('1 w tej turze')
    expect(await sceneSays(ui)).toContain('0 ze zmianami od ostatniego commita, 1 z tej tury bez różnicy wobec niego: STATE.md')
    await pressDoc(ui, 'docs/STATE.md')
    expect(await markdown(ui)).toContain('# STATE')
    await ui.press({ key: 'dw-diff-btn' })
    expect(await words(ui, 'doc-window')).toContain('zmiana jest już zacommitowana albo git pomija ten plik')
    await ui.unmount()
  })

  test('its changes until they are committed, then its content; the content read stays when Claude writes the file', async ($, on) => {
    let counts = NUMSTAT
    docsWorld(on, DOCS, { numstat: () => counts })
    // The pane opened again reads the files again and keeps what was open
    const again = async (ui: Ui) => { await ui.unmount(); return openDocs($) }
    let ui = await openDocs($)
    await pressDoc(ui, 'docs/STATE.md')
    expect(await has(ui, 'dw-diff')).toBe(true)
    counts = ''
    ui = await again(ui)
    expect(await words(ui, 'docs-controls')).toContain('Zmienione: 0')
    expect(await markdown(ui)).toContain('# STATE')
    await ui.press({ key: 'dw-close' })
    await pressDoc(ui, 'docs/STATE.md')
    counts = NUMSTAT
    ui = await again(ui)
    expect(await words(ui, 'docs-controls')).toContain('Zmienione: 2')
    expect(await markdown(ui)).toContain('# STATE')
    await ui.unmount()
  })

  // git counts no lines of a binary file ("-"), and its difference has no rows
  test('a changed binary file: said to have changed, never "+0 –0" nor "bez zmian"', async ($, on) => {
    docsWorld(on, DOCS, { numstat: () => ['-', '-', 'docs/zasoby/raport.pdf'].join(String.fromCharCode(9)), diff: 'Binary files a/docs/zasoby/raport.pdf and b/docs/zasoby/raport.pdf differ' })
    const ui = await openDocs($)
    const all = await words(ui)
    expect(all).toContain('zmieniony')
    expect(all).not.toContain('+0')
    await pressDoc(ui, 'docs/zasoby/raport.pdf')
    expect(await words(ui, 'doc-window')).toContain('Git widzi zmianę')
    expect(await words(ui, 'doc-window')).not.toContain('Bez zmian')
    await ui.unmount()
  })
})

describe('the turn', () => {
  test('its documents first and named so, a subagent\'s too; a shell write is not seen; the next turn starts over', async ($, on) => {
    docsWorld(on, DOCS, { uses: {
      't1:main': [{ name: 'Write', input: { file_path: `${CWD}/docs/STATE.md` } }, { name: 'Bash', input: { command: 'printf x >> docs/USTAWIENIA.md' } }],
      's1:agent-1': [{ name: 'Edit', input: { file_path: `${CWD}/docs/LEKCJE.md` } }],
    } })
    await start($)
    await step($, 't1')
    await step($, 's1', 'agent-1')
    const ui = await openDocs($)
    expect(await docPaths(ui)).toEqual(['docs/STATE.md', 'docs/LEKCJE.md', 'docs/DZIENNIK.md'])
    expect(await words(ui, 'docs-turn')).toContain('2 w tej turze')
    expect((await words(ui, 'docs-tiles-box')).split('w tej turze').length - 1).toBe(2)
    await step($, 't2')
    expect(await words(ui, 'docs-turn')).not.toContain('w tej turze')
    expect((await docPaths(ui)).length).toBe(2)
    await ui.unmount()
  })

  test('the scene moves only while a turn is under way', async ($, on) => {
    docsWorld(on, DOCS, { uses: { 't1:main': [{ name: 'Write', input: { file_path: `${CWD}/docs/STATE.md` } }] } })
    if (!(await isDrawingEngine($))) return
    const ui = await openDocs($)
    await step($, 't1')
    const moves = async () => String(P(drawings(await ui.find({ key: 'scene' }))[0]).source).includes('class="hot"') || String(P(drawings(await ui.find({ key: 'scene' }))[0]).source).includes("class='hot'")
    expect(await moves()).toBe(true)
    await $.turn.complete({ answer: 'ok', durationMs: 1000, isAborted: false, turnId: 't1', reason: 'answer' } as never)
    expect(await moves()).toBe(false)
    await ui.unmount()
  })
})

describe('the open document', () => {
  test('a long difference by pages of 40 rows, the way back to the first; a line of a hundred thousand letters is cut and said', async ($, on) => {
    const long = `+${'A'.repeat(100_000)}`
    const rows = Array.from({ length: 100 }, (_, i) => `+wiersz ${i}`)
    docsWorld(on, DOCS, { diff: ['@@ -1,1 +1,102 @@', long, ...rows].join('\n') })
    const ui = await openDocs($)
    await pressDoc(ui, 'docs/STATE.md')
    expect(await words(ui, 'dw-diff')).toContain('… (jeszcze 99600 znaków w tym wierszu)')
    expect(await has(ui, 'pane-heavy')).toBe(false)
    expect(await words(ui, 'dw-body')).toContain('Pokazano wiersze 1–40')
    expect(await words(ui, 'dw-paging')).toContain('Pokaż dalej (40 z 62 pozostałych)')
    await ui.press({ key: 'dw-more' })
    expect(await words(ui, 'dw-diff')).toContain('wiersz 77')
    expect(await words(ui, 'dw-diff')).not.toContain('wiersz 37')
    await ui.press({ key: 'dw-first' })
    expect(await words(ui, 'dw-diff')).toContain('wiersz 37')
    await ui.unmount()
  })

  test('a long document by parts, every letter of it once; the journal from its newest entries', async ($, on) => {
    const big = Array.from({ length: 900 }, (_, i) => `## Punkt ${i}\n\nTreść punktu numer ${i}, dość długa, żeby zająć miejsce.\n`).join('\n')
    docsWorld(on, { ...DOCS, [`${CWD}/docs/LEKCJE.md`]: big, [`${CWD}/docs/DZIENNIK.md`]: big })
    const ui = await openDocs($)
    await ui.press({ key: 'docs-f-all' })
    await ui.press({ key: 'fold-docs:all:knowledge' })
    const parts = async () => {
      const all = [await markdown(ui) ?? '']
      while (await has(ui, 'dw-more')) { await ui.press({ key: 'dw-more' }); all.push(await markdown(ui) ?? '') }
      return all
    }
    await pressDoc(ui, 'docs/LEKCJE.md')
    const lessons = await parts()
    expect(lessons.length).toBeGreaterThan(2)
    expect(lessons.join('')).toBe(big)
    expect(lessons.slice(1).every((x) => x.startsWith('## '))).toBe(true) // cut before a heading
    await pressDoc(ui, 'docs/DZIENNIK.md')
    await ui.press({ key: 'dw-preview-btn' })
    expect(await words(ui, 'dw-body')).toContain('od najnowszych wpisów')
    const journal = await parts()
    expect(journal[0]).toContain('## Punkt 899')
    expect((journal[0] ?? '').length).toBeGreaterThan(20_000) // the newest part is not the leftover
    expect([...journal].reverse().join('')).toBe(big)
    await ui.unmount()
  })

  test('a page as its source with the way to see it whole, a PDF in words, an empty file and one that cannot be read', async ($, on) => {
    docsWorld(on, { ...DOCS, [`${CWD}/docs/zasoby/pusty.md`]: '' })
    const ui = await openDocs($)
    await ui.press({ key: 'docs-f-all' })
    await ui.press({ key: 'fold-docs:all:plan' })
    await pressDoc(ui, 'docs/plany/PANEL_X/PLAN.html')
    const code = [...walk(await ui.find({ key: 'doc-window' }))].find((n) => n.type === 'Code')
    expect(String(P(code).source)).toBe('<html>plan</html>')
    expect(await words(ui, 'doc-window')).toContain('otwórz docs/plany/PANEL_X/PLAN.html w przeglądarce')
    await ui.press({ key: 'fold-docs:all:resources' })
    await pressDoc(ui, 'docs/zasoby/raport.pdf')
    expect(await words(ui, 'doc-window')).toContain('Plik PDF — panel nie rysuje go w środku')
    await pressDoc(ui, 'docs/zasoby/pusty.md')
    expect(await words(ui, 'doc-window')).toContain('Ten plik jest pusty.')
    await ui.unmount()
  })

  test('its window stands right under it, and above the list when the list does not show it: always one', async ($, on) => {
    docsWorld(on)
    const ui = await openDocs($)
    await ui.press({ key: 'docs-f-all' })
    await pressDoc(ui, 'docs/STATE.md')
    const order = async () => [...walk(await ui.drawn())].map((n) => (P(n).key === 'doc-window' ? 'OKNO' : n.type === 'Button' ? pathOf(n) : '')).filter(Boolean)
    expect(await order()).toEqual(['docs/STATE.md', 'OKNO', 'CLAUDE.md', 'docs/USTAWIENIA.md'])
    for (const go of ['fold-docs:all:archive', 'docs-l-tree', 'docs-f-changed', 'docs-l-tiles', 'docs-f-all']) {
      await ui.press({ key: go })
      expect(`${go}: ${(await windows(ui)).length}`).toBe(`${go}: 1`)
    }
    expect((await order())[0]).toBe('OKNO')
    await ui.unmount()
  })
})

describe('every document can be reached', () => {
  const MANY = { ...DOCS, ...Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`${CWD}/docs/archiwum/stare/S${i}.md`, '# s'])) }
  const EVERY = Object.keys(MANY).map((p) => p.slice(CWD.length + 1)).filter((p) => !p.startsWith('src/') && !p.endsWith('.woff2')).sort()
  /** The documents seen over all pages of the list that stands open. */
  const pages = async (ui: Ui): Promise<string[]> => {
    const seen = await docPaths(ui)
    while (await has(ui, 'docs-next')) { await ui.press({ key: 'docs-next' }); seen.push(...await docPaths(ui)) }
    return seen
  }

  test('through the groups, one open at a time, by pages of 12', async ($, on) => {
    docsWorld(on, MANY)
    const ui = await openDocs($)
    await ui.press({ key: 'docs-f-all' })
    const seen = await pages(ui)
    for (const g of ['knowledge', 'plan', 'plans', 'resources', 'archive']) {
      await ui.press({ key: `fold-docs:all:${g}` })
      expect((await docButtons(ui)).length).toBeLessThanOrEqual(12)
      seen.push(...await pages(ui))
    }
    expect([...seen].sort()).toEqual(EVERY) // each one once
    expect(await words(ui, 'docs-pages')).toContain('25–31 z 31')
    await ui.press({ key: 'docs-prev' })
    expect(await words(ui, 'docs-pages')).toContain('13–24 z 31')
    await ui.press({ key: 'fold-docs:all:archive' })
    expect(await docPaths(ui)).toEqual([])
    await ui.unmount()
  })

  test('through the folders: each folder opens and closes, the way to it stands over what it holds', async ($, on) => {
    docsWorld(on, MANY)
    const ui = await openDocs($)
    await ui.press({ key: 'docs-f-all' })
    await ui.press({ key: 'docs-l-tree' })
    expect(await docPaths(ui)).toEqual(['CLAUDE.md'])
    const seen: string[] = []
    const visit = async (dir: string) => {
      const beside = await folders(ui)
      if (dir) await pressFolder(ui, dir)
      seen.push(...await pages(ui))
      for (const f of (await folders(ui)).filter((x) => !beside.includes(x) || !dir)) await visit(f)
      if (dir) await pressFolder(ui, dir)
      expect((await folders(ui)).sort()).toEqual([...beside].sort()) // closed: as it was
    }
    await visit('')
    expect([...new Set(seen)].sort()).toEqual(EVERY)
    await pressFolder(ui, 'docs')
    await pressFolder(ui, 'docs/archiwum')
    expect((await folders(ui)).slice(0, 2)).toEqual(['docs', 'docs/archiwum'])
    await ui.unmount()
  })

  test('the changed ones folder by folder, each folder named whole, nothing but the changed', async ($, on) => {
    docsWorld(on, DOCS, { untracked: 'docs/plany/INNY/STATUS.md\n' })
    const ui = await openDocs($)
    await ui.press({ key: 'docs-l-tree' })
    expect((await docPaths(ui)).sort()).toEqual([...CHANGED, 'docs/plany/INNY/STATUS.md'].sort())
    expect(await words(ui, 'docs-tree')).toContain('docs/plany/INNY')
    await ui.unmount()
  })
})

describe('the drawing keeps within its bounds', () => {
  for (const columns of [31, 94, 200]) test(`460 documents, all changed, long names: every list, a difference and the journal open (${columns} columns)`, async ($, on) => {
    const h = heavy()
    docsWorld(on, h.files, { numstat: () => h.numstat, diff: h.diff })
    const ui = await openDocs($, columns)
    // The program sees them first (L-0406)
    expect(await words(ui, 'docs-controls')).toContain(`Zmienione: ${Object.keys(h.files).length - 2}`)
    const check = async (what: string) => {
      const tree = await ui.drawn()
      expect(`${what}: ${await has(ui, 'pane-heavy')}`).toBe(`${what}: false`)
      within(tree)
      expect(Math.max(0, ...drawings(tree).map((n) => String(P(n).source).length))).toBeLessThan(131_072)
    }
    await check('zmienione')
    await pressDoc(ui, 'CLAUDE.md')
    expect(kids(await ui.find({ key: 'dw-diff' })).length).toBe(40)
    await check('zmienione i różnica')
    await ui.press({ key: 'docs-l-tree' })
    await check('foldery zmienionych')
    await ui.press({ key: 'docs-f-all' })
    await pressFolder(ui, 'docs')
    await pressDoc(ui, 'docs/DZIENNIK.md')
    await ui.press({ key: 'dw-preview-btn' })
    expect((await markdown(ui) ?? '').length).toBeGreaterThan(20_000)
    await pressFolder(ui, 'docs/archiwum/plany')
    await check('foldery i dziennik')
    await ui.press({ key: 'docs-l-tiles' })
    await ui.press({ key: 'fold-docs:all:archive' })
    await check('archiwum i dziennik')
    await ui.press({ key: 'dw-diff-btn' })
    await check('archiwum i różnica')
    await ui.unmount()
  })

  test('the check itself: with 40 rows a page the heaviest list would not fit (planted)', async ($, on) => {
    const h = heavy()
    docsWorld(on, h.files, { numstat: () => h.numstat })
    if (!(await isDrawingEngine($))) return
    const ui = await openDocs($, 94)
    await ui.press({ key: 'docs-f-all' })
    await ui.press({ key: 'fold-docs:all:archive' })
    const list = JSON.stringify(await ui.find({ key: 'list-archive' })).length
    const rest = JSON.stringify(await ui.drawn()).length - list
    expect(rest + (list / 12) * 40).toBeGreaterThan(DRAW_CHARS)
    await ui.unmount()
  })

  test('no row carries a flag, so a long folder has nothing to run into; its words end before the numbers', async ($, on) => {
    const h = heavy()
    docsWorld(on, h.files, { numstat: () => h.numstat })
    if (!(await isDrawingEngine($))) return
    for (const columns of [31, 94]) {
      const ui = await openDocs($, columns)
      await ui.press({ key: 'docs-f-all' })
      if (!(await has(ui, 'list-archive'))) await ui.press({ key: 'fold-docs:all:archive' })
      const art = drawings(await ui.find({ key: 'list-archive' })).map((n) => String(P(n).source).replaceAll("'", '"')).sort((a, b) => b.length - a.length)[0] ?? ''
      expect(art).toContain('<use href')
      expect(art).not.toContain('class="gr"')
      expect(await words(ui, 'list-archive')).not.toMatch(/PLAN_O_DLUGIEJ_NAZWIE_\d+ · \d*…/) // a part whole or not at all
      await ui.unmount()
    }
  })

  test('at 31 columns the scene stands, the first button is in sight without scrolling and the first document begins there (NW1)', async ($, on) => {
    docsWorld(on)
    const ui = await openDocs($, 31)
    if (!(await isDrawingEngine($))) return
    const px = Math.floor(31 * 7.5)
    expect(drawings(await ui.find({ key: 'scene' })).map((n) => P(n).height)).toEqual([heightFor(px)])
    const tree = await ui.drawn()
    expect(endOf(tree, 'docs-f-changed', px)).toBeLessThan(480)
    const first = endOf(tree, `doc-${(await docPaths(ui))[0]}`, px)
    expect(first).toBeGreaterThan(200)
    expect(first! - 44).toBeLessThan(480) // a row of a list is 44 px tall (trail.mjs): its name and folder are seen
    await ui.unmount()
  })
})

describe('where nothing is drawn', () => {
  const ACTS = ['docs-f-changed', 'docs-f-all', 'docs-l-tiles', 'docs-l-tree', 'dw-diff-btn', 'dw-preview-btn', 'dw-close']
  test('the same documents, actions and facts on the desktop, in the terminal and in VS Code', async ($, on) => {
    docsWorld(on, DOCS, { untracked: 'docs/plany/INNY/STATUS.md\n' })
    const seen: unknown[] = []
    for (const surface of SURFACES) {
      const ui = await openDocs($, 60, surface)
      const all: string[] = []
      const note = async () => { all.push(...await docPaths(ui), ...(await buttons(ui)).filter((k) => /^(docs|dw|fold)-/.test(k)), ...await folders(ui)) }
      await note()
      const said = await words(ui, 'docs-tiles-box')
      for (const w of ['STATE.md', 'docs', '+12', 'nowy', 'dziś 12:00', '0,0 KB']) expect(said).toContain(w)
      await pressDoc(ui, 'docs/STATE.md')
      expect((await buttons(ui)).filter((k) => ACTS.includes(k)).sort()).toEqual([...ACTS].sort())
      await note()
      await ui.press({ key: 'dw-close' })
      await ui.press({ key: 'docs-f-all' })
      await note()
      await ui.press({ key: 'docs-l-tree' })
      await note()
      seen.push(all)
      await ui.press({ key: 'docs-l-tiles' })
      await ui.press({ key: 'docs-f-changed' })
      if (surface !== 'desktop') expect(drawings(await ui.find({ key: 'docs-body' }))).toEqual([])
      await ui.unmount()
    }
    expect(seen[1]).toEqual(seen[0])
    expect(seen[2]).toEqual(seen[0])
  })

  test('a name with a letter the drawing lacks keeps its row in words, its neighbours stay drawn', async ($, on) => {
    docsWorld(on, { ...DOCS, [`${CWD}/docs/Заметка.md`]: '# x' }, { numstat: () => '1\t1\tdocs/Заметка.md\n2\t2\tdocs/STATE.md\n' })
    const ui = await openDocs($)
    expect((await docPaths(ui)).sort()).toEqual(['docs/STATE.md', 'docs/Заметка.md'].sort())
    expect(await words(ui, 'docs-body')).toContain('Заметка.md')
    await pressDoc(ui, 'docs/Заметка.md')
    expect((await windows(ui)).length).toBe(1)
    await ui.unmount()
  })
})

describe('git gone', () => {
  test('said in plain words with git\'s own under them; the documents stay, and nothing claims they are unchanged', async ($, on) => {
    docsWorld(on, DOCS, { gitError: 'warning: x\nfatal: not a git repository' })
    const ui = await openDocs($)
    expect(await words(ui, 'docs-git')).toContain('Git nie odpowiada albo nie ma go tutaj, więc nie widać, co się zmieniło.')
    expect(await words(ui, 'docs-git')).toContain('git zakończył się kodem 128: fatal: not a git repository')
    expect(await sceneSays(ui)).toContain('zmian nie widać')
    await pressDoc(ui, 'docs/STATE.md')
    expect(await markdown(ui)).toContain('# STATE')
    expect(await words(ui, 'doc-window')).not.toContain('bez zmian')
    await ui.press({ key: 'docs-f-changed' })
    expect(await words(ui, 'docs-empty')).toContain('Wybierz „Wszystkie”')
    await ui.unmount()
  })

  test('before the first commit: that, and not a missing git', async ($, on) => {
    docsWorld(on, DOCS, { gitError: "fatal: ambiguous argument 'HEAD': unknown revision" })
    const ui = await openDocs($)
    expect(await words(ui, 'docs-git')).toContain('Nie ma tu jeszcze żadnego commita')
    await ui.unmount()
  })

  // There `git diff HEAD` fails and `git ls-files` answers: the list has the new files, so nothing may deny it
  test('before the first commit with new documents: the list, and no word against it', async ($, on) => {
    docsWorld(on, DOCS, { gitError: "fatal: bad revision 'HEAD'", failing: '--numstat', untracked: 'docs/STATE.md' + String.fromCharCode(10) })
    const ui = await openDocs($)
    expect(await docPaths(ui)).toEqual(['docs/STATE.md'])
    expect(await words(ui, 'docs-git')).toContain('widać tylko nowe dokumenty i te z tej tury')
    expect(await words(ui, 'docs-turn')).not.toContain('Od ostatniego commita')
    expect(await sceneSays(ui)).toContain('zmienione, o których wiadomo mimo błędu gita: 1 (STATE.md)')
    await ui.unmount()
  })

  test('only the new ones unknown: the list may lack some, and it says so', async ($, on) => {
    docsWorld(on, DOCS, { gitError: 'fatal: cannot read', failing: 'ls-files' })
    const ui = await openDocs($)
    expect((await docPaths(ui)).length).toBe(2)
    expect(await words(ui, 'docs-git')).toContain('lista zmienionych może być niepełna')
    await ui.unmount()
  })
})

describe('what 0.26.1 left in the session', () => {
  const OLD = { view: 'docs', docPick: 'archive|docs/archiwum/plany/PANEL_X/STATUS.md', docMode: 'diff', docFilter: 'all', docLayout: 'tiles',
    unfolded: { 'docs:all:core': false, 'docs:all:archive': true, 'docs:all:plan': true, 'docs:changed:core': true, 'docs:all:dir:docs': true } }
  test('its open document, its filter and its folds: the document on its content, one group open, no fault', async ($, on) => {
    docsWorld(on, DOCS, { old: OLD })
    const ui = await openDocs($)
    expect(await has(ui, 'pane-error')).toBe(false)
    expect((await windows(ui)).length).toBe(1)
    expect(await markdown(ui)).toBe('# STATUS z archiwum\n')
    expect((await docPaths(ui)).every((p) => p.startsWith('docs/plany/PANEL_X/'))).toBe(true) // the first of the two left open
    await ui.press({ key: 'docs-l-tree' })
    await ui.press({ key: 'dw-close' })
    await ui.unmount()
    const again = await mount($)
    expect((await folders(again))[0]).toBe('docs')
    expect((await windows(again)).length).toBe(0)
    await again.unmount()
  })

  test('a document gone since: no window, no fault', async ($, on) => {
    docsWorld(on, DOCS, { old: { ...OLD, docPick: 'edited|docs/NIE_MA.md' } })
    const ui = await openDocs($)
    expect(await has(ui, 'pane-error')).toBe(false)
    expect((await windows(ui)).length).toBe(0)
    await ui.unmount()
  })

  test('a changed document left open there shows its difference', async ($, on) => {
    docsWorld(on, DOCS, { old: { ...OLD, docPick: 'edited|docs/STATE.md' } })
    const ui = await openDocs($)
    expect(await has(ui, 'dw-diff')).toBe(true)
    await ui.unmount()
  })
})

// ---------- before and after ----------
// What the tab could do and said in 0.26.1, and where it is now; the list goes to WPIS_ETAP_6B.md
const BEFORE: Record<string, (ui: Ui, $: Engine) => Promise<boolean>> = {
  'filtr „Zmienione”': (ui) => has(ui, 'docs-f-changed'),
  'filtr „Wszystkie”': (ui) => has(ui, 'docs-f-all'),
  'układ „Kafle”': (ui) => has(ui, 'docs-l-tiles'),
  'układ „Drzewo”': (ui) => has(ui, 'docs-l-tree'),
  'liczba zmienionych': async (ui) => (await words(ui, 'docs-controls')).includes('Zmienione: 2'),
  'nazwa, rozmiar i data dokumentu': async (ui) => /STATE\.md.*dziś 12:00.*KB/s.test(await words(ui, 'docs-tiles-box')),
  'dodane i usunięte wiersze': async (ui) => /\+12 [−–]3/.test(await words(ui, 'docs-tiles-box')),
  'skąd „w tej turze” i liczby': async (ui) => /Edit i Write.*powłoki/s.test(await words(ui, 'docs-legend')),
  'otwarcie i zamknięcie dokumentu': async (ui) => { await pressDoc(ui, 'docs/STATE.md'); const n = (await windows(ui)).length; return n === 1 },
  'pełna ścieżka, „Zmiany”, „Podgląd”, „Zamknij”': async (ui) => await words(ui, 'dw-path') === 'docs/STATE.md' && await has(ui, 'dw-diff-btn') && await has(ui, 'dw-preview-btn') && await has(ui, 'dw-close'),
  'liczba dokumentów i zmienionych w grupie': async (ui) => { await ui.press({ key: 'dw-close' }); await ui.press({ key: 'docs-f-all' }); return /3 · 1 ze zmianami/.test(await words(ui, 'group-core')) },
  'zwijanie i rozwijanie grupy': async (ui) => { await ui.press({ key: 'fold-docs:all:archive' }); return (await docPaths(ui)).includes('docs/archiwum/plany/PANEL_X/STATUS.md') },
  'folder z liczbą zmienionych, rozwijany': async (ui) => { await ui.press({ key: 'docs-l-tree' }); const said = await words(ui, 'docs-tree'); await pressFolder(ui, 'docs'); return said.includes('10 dokumentów · 2 ze zmianami') && (await docPaths(ui)).includes('docs/STATE.md') },
}
const lost = async (ui: Ui, $: Engine, list: typeof BEFORE) => {
  const gone: string[] = []
  for (const [what, isThere] of Object.entries(list)) if (!(await isThere(ui, $).catch(() => false))) gone.push(what)
  return gone
}

describe('before and after', () => {
  for (const surface of SURFACES) test(`every action and number of 0.26.1 is still there (${surface})`, async ($, on) => {
    docsWorld(on)
    const ui = await openDocs($, 94, surface)
    expect(await lost(ui, $, BEFORE)).toEqual([])
    await ui.unmount()
  })

  test('the same check names what is gone (planted case)', async ($, on) => {
    docsWorld(on)
    const ui = await openDocs($, 94)
    expect(await lost(ui, $, { ...BEFORE, 'drukowanie dokumentu': (u) => has(u, 'dw-print') })).toEqual(['drukowanie dokumentu'])
    await ui.unmount()
  })
})

// The end of a folder is its plan's number: "PLAN_O_DLUGIEJ_NAZWIE_…" four times over tells nobody which plan it is
test('a tile keeps the end of its name and of its folder, at every width of the pane', async ($, on) => {
  const plans = [10, 11, 12, 13].map((i) => `docs/plany/PLAN_O_DLUGIEJ_NAZWIE_${i}/PROMPT_ETAP_${i}.md`)
  docsWorld(on, { ...DOCS, ...Object.fromEntries(plans.map((p) => [`${CWD}/${p}`, '# P'])) }, { numstat: () => plans.map((p) => [5, 1, p].join(String.fromCharCode(9))).join('\n') })
  if (!(await isDrawingEngine($))) return
  for (let columns = 54; columns <= 94; columns += 4) {
    const ui = await openDocs($, columns)
    const tiles = [...walk(await ui.drawn())].filter((n) => n.type === 'Svg').map((n) => trailWords(String(P(n).source))).filter((said) => said.some((w) => w.endsWith('.md')))
    expect(tiles.length).toBe(4)
    for (const said of tiles) {
      const number = /1[0-3](?=[.]md$)/.exec(said.find((w) => w.endsWith('.md')) ?? '')?.[0]
      expect([columns, number !== undefined && said.some((w) => w.startsWith('PLAN_O') && new RegExp(`_${number}( |$)`).test(w)), said]).toEqual([columns, true, said])
    }
    await ui.unmount()
  }
})

test('a tile and a row say to a screen reader what they open, with the whole path', async ($, on) => {
  docsWorld(on)
  if (!(await isDrawingEngine($))) return
  const ui = await openDocs($)
  await ui.press({ key: 'docs-f-all' })
  expect((await docButtons(ui)).map(labelOf)[0]).toBe('Otwórz: STATE.md (docs/STATE.md). +12 −3 · dziś 12:00 · 0,0 KB')
  await ui.unmount()
})
