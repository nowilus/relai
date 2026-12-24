import { describe, expect, test } from 'claude-code/testing'
import { DOCS, docPaths, docsWorld, openDocs, pathOf, pressDoc } from './documents-fixture'
import { wordsOf } from './drawn-fixture'
import { CWD, P, drawings, has, isDrawingEngine, start, step, walk } from './tabs-fixture'
import type { Ui } from './tabs-fixture'

// What documents.test.ts let through when defects were planted in "Dokumenty" (USPRAWNIENIA_PANELU E6, part B, the tester):
// pages that carry over from one list or document to another, the window's place in one column, what is said when git
// refuses a single question, and what tells an open document from its neighbours.

const words = async (ui: Ui, key: string): Promise<string> => wordsOf(await ui.find({ key }))
const markdown = async (ui: Ui): Promise<string> => {
  const n = [...walk(await ui.find({ key: 'doc-window' }))].find((x) => x.type === 'Markdown')
  return n ? String(P(n).text) : ''
}
const ROWS = ['@@ -1,1 +1,101 @@', ...Array.from({ length: 100 }, (_, i) => `+wiersz ${i}.`)].join('\n')
const LONG = Array.from({ length: 900 }, (_, i) => `## Punkt ${i}\n\nTreść punktu numer ${i}, dość długa, żeby zająć miejsce.\n`).join('\n')
const many = (dir: string, n: number): Record<string, string> => Object.fromEntries(Array.from({ length: n }, (_, i) => [`${CWD}/${dir}/S${String(i).padStart(2, '0')}.md`, '# s']))

describe('a page belongs to its list and to its document', () => {
  test('another list opens at its first page, whatever page the last one stood at', async ($, on) => {
    docsWorld(on, { ...DOCS, ...many('docs/archiwum/stare', 30), ...many('docs/zasoby', 30) })
    const ui = await openDocs($)
    await ui.press({ key: 'docs-f-all' })
    await ui.press({ key: 'fold-docs:all:archive' })
    await ui.press({ key: 'docs-next' })
    expect(await words(ui, 'docs-pages')).toContain('13–24 z 31')
    await ui.press({ key: 'fold-docs:all:resources' })
    expect(await words(ui, 'docs-pages')).toContain('1–12 z 31')
    await ui.unmount()
  })

  test('another document opens at the start of its difference; "Podgląd" and "Zmiany" at the start of theirs', async ($, on) => {
    docsWorld(on, { ...DOCS, [`${CWD}/docs/STATE.md`]: LONG }, { diff: ROWS })
    const ui = await openDocs($)
    await pressDoc(ui, 'docs/DZIENNIK.md')
    await ui.press({ key: 'dw-more' })
    expect(await words(ui, 'dw-diff')).not.toContain('wiersz 0.')
    await pressDoc(ui, 'docs/STATE.md')
    expect(await words(ui, 'dw-diff')).toContain('wiersz 0.')
    await ui.press({ key: 'dw-more' })
    await ui.press({ key: 'dw-preview-btn' })
    expect(await markdown(ui)).toContain('## Punkt 0\n')
    await ui.press({ key: 'dw-more' })
    expect(await markdown(ui)).not.toContain('## Punkt 0\n')
    await ui.press({ key: 'dw-diff-btn' })
    expect(await words(ui, 'dw-diff')).toContain('wiersz 0.')
    await ui.unmount()
  })
})

describe('the open document and its place', () => {
  const order = async (ui: Ui): Promise<string[]> =>
    [...walk(await ui.drawn())].map((n) => (P(n).key === 'doc-window' ? 'OKNO' : n.type === 'Button' ? pathOf(n) : '')).filter(Boolean)
  for (const [columns, at] of [[31, 1], [94, 2]] as const) test(`among the tiles its window stands under its own line of them (${columns} columns)`, async ($, on) => {
    docsWorld(on, DOCS, { numstat: () => ['docs/STATE.md', 'docs/DZIENNIK.md', 'docs/LEKCJE.md'].map((p) => `1\t1\t${p}`).join('\n') })
    if (!(await isDrawingEngine($))) return
    const ui = await openDocs($, columns)
    await pressDoc(ui, (await docPaths(ui))[0]!)
    expect((await order(ui)).indexOf('OKNO')).toBe(at)
    await ui.unmount()
  })

  test('its row is marked as the open one, drawn and in words', async ($, on) => {
    docsWorld(on)
    for (const surface of ['desktop', 'terminal'] as const) {
      const ui = await openDocs($, 94, surface)
      await ui.press({ key: 'docs-f-all' })
      const list = async (): Promise<string> => {
        const node = await ui.find({ key: 'list-core' })
        return `${drawings(node).map((n) => String(P(n).source)).join('').replaceAll("'", '"').split('opacity=".2"').length - 1} ${wordsOf(node).split('▾ CLAUDE.md').length - 1}`
      }
      const closed = await list()
      await pressDoc(ui, 'CLAUDE.md')
      expect(closed).toBe('0 0')
      expect(await list()).not.toBe('0 0')
      await ui.press({ key: 'dw-close' })
      await ui.unmount()
    }
  })

  test('its whole path stands in the window at 31 columns, folder by folder', async ($, on) => {
    const path = 'docs/notatki/Zespół projektowy/Rok 2026, kwartał czwarty/Ustalenia po spotkaniu z klientem.md'
    docsWorld(on, { ...DOCS, [`${CWD}/${path}`]: '# n' }, { numstat: () => `1\t1\t${path}\n` })
    const ui = await openDocs($, 31)
    await pressDoc(ui, path)
    const rows = [...walk(await ui.find({ key: 'dw-path' }))].filter((n) => n.type === 'Text').map((n) => wordsOf(n))
    expect(rows.length).toBeGreaterThan(2)
    expect(rows.join('')).toBe(path)
    expect(Math.max(...rows.map((r) => r.length))).toBeLessThanOrEqual(27)
    await ui.unmount()
  })
})

describe('a binary file', () => {
  test('is never read: its window says so in words', async ($, on) => {
    const h = docsWorld(on)
    const ui = await openDocs($)
    await ui.press({ key: 'docs-f-all' })
    await ui.press({ key: 'fold-docs:all:resources' })
    await pressDoc(ui, 'docs/zasoby/raport.pdf')
    expect(await words(ui, 'dw-body')).toContain('Plik PDF')
    expect(h.reads.filter((p) => p.endsWith('.pdf'))).toEqual([])
    await ui.unmount()
  })
})

describe('what git refuses is said', () => {
  test('the difference of one document alone: its window gives git\'s words and never "bez zmian"', async ($, on) => {
    const h = docsWorld(on)
    const ui = await openDocs($)
    h.gitError = 'fatal: bad object HEAD'
    await pressDoc(ui, 'docs/STATE.md')
    expect(await words(ui, 'dw-body')).toContain('fatal: bad object HEAD')
    expect(await words(ui, 'dw-body')).not.toContain('Bez zmian')
    await ui.unmount()
  })
})

describe('the lists', () => {
  test('past the tiles no changed document is skipped, each with what it gained and lost, the turn named', async ($, on) => {
    const extra = many('docs/zasoby', 9)
    const paths = Object.keys(extra).map((p) => p.slice(CWD.length + 1))
    docsWorld(on, { ...DOCS, ...extra }, {
      numstat: () => paths.map((p, i) => `${10 + i}\t${20 + i}\t${p}`).join('\n'),
      uses: { 't1:main': paths.slice(0, 6).map((p) => ({ name: 'Edit', input: { file_path: `${CWD}/${p}` } })) },
    })
    await start($)
    await step($, 't1')
    const ui = await openDocs($)
    expect((await docPaths(ui)).sort()).toEqual([...paths].sort())
    const said = await words(ui, 'list-changed')
    expect(said).toContain('+14')
    expect(said).toContain('–24')
    expect(said.split('w tej turze').length - 1).toBe(2) // four of the six are tiles
    await ui.unmount()
  })

  test('the pager says how many are left after this page', async ($, on) => {
    docsWorld(on, { ...DOCS, ...many('docs/archiwum/stare', 30) })
    const ui = await openDocs($)
    await ui.press({ key: 'docs-f-all' })
    await ui.press({ key: 'fold-docs:all:archive' })
    expect(await words(ui, 'docs-pages')).toContain('Następne (19)')
    await ui.press({ key: 'docs-next' })
    expect(await words(ui, 'docs-pages')).toContain('Następne (7)')
    await ui.unmount()
  })

  test('no document at all: one sentence says where the panel looks, under either filter', async ($, on) => {
    const h = docsWorld(on, DOCS, { numstat: () => '', uses: { 't1:main': [{ name: 'Write', input: { file_path: `${CWD}/docs/x.md` } }] } })
    const ui = await openDocs($)
    for (const p of Object.keys(h.disk)) delete h.disk[p]
    await step($, 't1')
    for (const filter of ['docs-f-all', 'docs-f-changed']) {
      await ui.press({ key: filter })
      expect(await words(ui, 'docs-none')).toContain('Panel szuka ich w folderze docs/')
      expect(await has(ui, 'docs-empty')).toBe(false)
    }
    await ui.unmount()
  })
})
