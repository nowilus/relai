import { describe, expect, test } from 'claude-code/testing'
import { textPages } from './docs-words'
import { DOCS, docButtons, docPaths, docsWorld, heavy, openDocs, pressDoc } from './documents-fixture'
import { wordsOf } from './drawn-fixture'
import { CWD, P, has, isDrawingEngine, step, walk } from './tabs-fixture'
import type { Ui } from './tabs-fixture'

// "Dokumenty" at its edges (USPRAWNIENIA_PANELU E6, part B): names as long as a sentence, a card waiting over an open
// document, a commit under the reader, parts cut in odd places. Each was a fault the tester found.

const words = async (ui: Ui, key: string): Promise<string> => wordsOf(await ui.find({ key }))
const SENTENCE = 'Notatka ze spotkania z zespołem projektowym w sprawie nowego wyglądu panelu, ustalenia i pytania do klienta na kolejny tydzień'
/** Forty notes with whole sentences for names, all changed, and a difference of long lines. */
const NOTES = Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`${CWD}/docs/notatki/Zespół projektowy/2026-12-24 ${i} ${SENTENCE.slice(0, 75)}.md`, `# ${i}`]))
const NUMSTAT = Object.keys(NOTES).map((p, i) => `${100 + i}\t${90 + i}\t${p.slice(CWD.length + 1)}`).join('\n')
const DIFF = ['@@ -1,1 +1,101 @@', ...Array.from({ length: 100 }, (_, i) => `+${`Akapit ${i} z "cytatem" i ścieżką docs/plany/X. `.repeat(10)}`)].join('\n')

describe('names as long as a sentence', () => {
  for (const columns of [120, 200]) test(`a difference opened among them leaves the tab standing (${columns} columns)`, async ($, on) => {
    docsWorld(on, { ...DOCS, ...NOTES }, { numstat: () => NUMSTAT, diff: DIFF })
    if (!(await isDrawingEngine($))) return
    const ui = await openDocs($, columns)
    await ui.press({ key: String(P((await docButtons(ui))[0]).key) })
    expect(await has(ui, 'pane-heavy')).toBe(false)
    expect(await has(ui, 'doc-window')).toBe(true)
    await ui.unmount()
  })

  test('"Zwiń wszystko", the one button left on a tab too heavy to draw, brings the tab back', async ($, on) => {
    docsWorld(on, { ...DOCS, ...NOTES }, { numstat: () => NUMSTAT, diff: DIFF })
    if (!(await isDrawingEngine($))) return
    const ui = await openDocs($, 200)
    await ui.press({ key: String(P((await docButtons(ui))[0]).key) })
    if (await has(ui, 'pane-heavy')) await ui.press({ key: 'fold-all' })
    expect(await has(ui, 'pane-heavy')).toBe(false)
    expect(await has(ui, 'docs-controls')).toBe(true)
    await ui.unmount()
  })
})

describe('a card waiting for an answer', () => {
  test('over the heaviest project of documents.test.ts, a difference open: the tab stands (94 columns)', async ($, on) => {
    const h = heavy()
    const row = '<a class="row" href="docs/plany/X.html" style="color:#123456" data-id="1">tekst</a>'.repeat(6)
    docsWorld(on, h.files, { numstat: () => h.numstat, diff: ['@@ -1,1 +1,101 @@', ...Array.from({ length: 100 }, () => `+${row}`)].join('\n') })
    if (!(await isDrawingEngine($))) return
    const ui = await openDocs($, 94)
    await ui.press({ key: String(P((await docButtons(ui))[0]).key) })
    expect(await has(ui, 'pane-heavy')).toBe(false) // without the card it stands
    const before = await docPaths(ui)
    await ui.press({ key: 'tab-now' })
    await ui.press({ key: 'now-start' })
    await ui.press({ key: 'tab-docs' })
    expect(await has(ui, 'pane-heavy')).toBe(false)
    expect(await has(ui, 'docs-controls')).toBe(true)
    // The list in words then: the same documents, each a button of its own, and the window with its way out
    expect((await docPaths(ui)).sort()).toEqual(before.sort())
    expect(await has(ui, 'dw-close')).toBe(true)
    await ui.unmount()
  })
})

describe('the list under a reader', () => {
  test('the open document committed while others still differ: the changed ones stay the list', async ($, on) => {
    let isCommitted = false
    docsWorld(on, DOCS, {
      numstat: () => (isCommitted ? '94\t2\tdocs/DZIENNIK.md\n' : '12\t3\tdocs/STATE.md\n94\t2\tdocs/DZIENNIK.md\n'),
      uses: { 't1:main': [{ name: 'Edit', input: { file_path: `${CWD}/docs/LEKCJE.md` } }] },
    })
    const ui = await openDocs($)
    await pressDoc(ui, 'docs/STATE.md')
    isCommitted = true
    await step($, 't1')
    expect(await has(ui, 'group-core')).toBe(false)
    expect((await docPaths(ui)).sort()).toEqual(['docs/DZIENNIK.md', 'docs/LEKCJE.md'])
    await ui.unmount()
  })
})

describe('the open document by parts', () => {
  test('a part with nothing but blank lines is not called an empty file, and the next part can be reached', async ($, on) => {
    docsWorld(on, { ...DOCS, [`${CWD}/docs/LEKCJE.md`]: `${'\n'.repeat(24_000)}# Lekcje na końcu\n` })
    const ui = await openDocs($)
    await ui.press({ key: 'docs-f-all' })
    await ui.press({ key: 'fold-docs:all:knowledge' })
    await pressDoc(ui, 'docs/LEKCJE.md')
    expect(await words(ui, 'dw-body')).not.toContain('Ten plik jest pusty')
    expect(await has(ui, 'dw-more')).toBe(true)
    await ui.unmount()
  })

  test('a cut never splits a letter of two code units', () => {
    const text = `${'x'.repeat(23_999)}${'🚀'.repeat(50)}`
    const parts = textPages('docs/a.txt', text)
    expect(parts.join('')).toBe(text)
    expect(parts.filter((p) => /[\ud800-\udbff]$/.test(p)).length).toBe(0)
  })

  test('a difference read on its third page and then committed: the content opens at its start', async ($, on) => {
    const long = Array.from({ length: 1800 }, (_, i) => `## Punkt ${i}\n\nTreść punktu numer ${i}, dość długa, żeby zająć miejsce.\n`).join('\n')
    let isCommitted = false
    docsWorld(on, { ...DOCS, [`${CWD}/docs/STATE.md`]: long }, { diff: DIFF, numstat: () => (isCommitted ? '' : '100\t0\tdocs/STATE.md\n'), uses: { 't1:main': [{ name: 'Edit', input: { file_path: `${CWD}/docs/LEKCJE.md` } }] } })
    const ui = await openDocs($)
    await pressDoc(ui, 'docs/STATE.md')
    await ui.press({ key: 'dw-more' })
    await ui.press({ key: 'dw-more' })
    isCommitted = true
    await step($, 't1')
    const md = [...walk(await ui.find({ key: 'doc-window' }))].find((n) => n.type === 'Markdown')
    expect(String(P(md).text).startsWith('## Punkt 0\n')).toBe(true)
    await ui.unmount()
  })
})
