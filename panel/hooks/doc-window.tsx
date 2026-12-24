// relai-panel: the open document of "Dokumenty" (USPRAWNIENIA_PANELU E6, part B; the diff as code review draws it since
// PANEL_CLAUDE E6). Its card says what it is and holds "Zmiany", "Podgląd" and "Zamknij"; the whole path stands under it as
// text, so it can be selected (WZOR.md); then the diff by pages, or the document. No `$` here (P-023 pkt 10).

import type { RenderChildren } from 'claude-code'
import { KINDS, diffRows, edited, kb } from './core/documents.mjs'
import type { DiffView, Doc } from './core/documents.mjs'
import { translator } from './core/lang.mjs'
import { DIFF, THEME } from './core/theme.mjs'
import { EN } from './core/words-docs.mjs'
import type { OpenDoc } from './data'
import { isJournal, isUncounted, pathRows } from './docs-words'
import type { DocMode } from './docs-words'
import type { Ctx, Parts } from './pane-parts'
import { PX_PER_COLUMN, trailDraw } from './trail-draw'
import type { TrailCard } from './trail-draw'

/** `isBlind`: git said nothing, so whether the document changed is not known. */
export type WindowCtx = { now: number, isBlind: boolean, page: number, setPage: (n: number) => void, show: (m: DocMode) => void, close: () => void }

// Rows of a diff in one drawing: 60 took the scene away when a long one opened, so the tab jumped; and letters of one row: a page of
// HTML keeps its font in a single line of a hundred thousand, which alone would take the pane down
const DIFF_PAGE = 40
const ROW_MOST = 400
const FRAME = 4 // cells the frame and its padding take of the width

const tr = translator(EN)

export function docWindow(c: Ctx, p: Parts, o: OpenDoc, look: Pick<TrailCard, 'icon' | 'hue'>, w: WindowCtx): RenderChildren {
  const { Box, Text, Code, Markdown } = c.el
  const { line } = p
  const d = o.doc
  const kind = KINDS[d.ext]
  const room = Math.floor(c.width) - FRAME

  const paging = (next: string): RenderChildren[] => (next || w.page > 0 ? [
    <Box key="dw-paging" flexDirection="row" flexWrap="wrap" columnGap={2} rowGap={c.isGui ? 1 : 0}>
      {next ? [p.act('dw-more', next, 'down', 'calm', () => w.setPage(w.page + 1))] : []}
      {w.page > 0 ? [p.act('dw-first', tr`Od początku`, 'up', 'calm', () => w.setPage(0))] : []}
    </Box>,
  ] : [])
  const cutRow = (text: string) => (text.length > ROW_MOST ? `${text.slice(0, ROW_MOST)}${tr`… (jeszcze ${text.length - ROW_MOST} znaków w tym wierszu)`}` : text === '' ? ' ' : text)
  const diffBlock = (v: DiffView): RenderChildren[] => {
    const from = w.page * DIFF_PAGE
    const r = diffRows(v.source, from + DIFF_PAGE)
    const rows = r.rows.slice(from)
    const num = (n: number | null) => (n === null ? '' : String(n)).padStart(4, ' ')
    return [
      <Box key="dw-diff" flexDirection="column">
        {rows.map((x, j) => {
          const i = from + j
          if (x.kind === 'hunk') return <Box key={`dr-${i}`} paddingX={1} marginTop={j ? 1 : 0}><Text color={DIFF.hunk} wrap="truncate">{cutRow(x.text)}</Text></Box>
          const [ground, ink, sign] = x.kind === 'add' ? [DIFF.addBg, DIFF.addText, '+'] : x.kind === 'del' ? [DIFF.delBg, DIFF.delText, '−'] : [null, DIFF.gutter, ' ']
          return (
            <Box key={`dr-${i}`} flexDirection="row" columnGap={1} paddingX={1} {...(ground ? { backgroundColor: ground } : {})}>
              <Box key={`dr-g-${i}`} flexShrink={0}><Text color={DIFF.gutter}>{`${num(x.old)} ${num(x.new)}`}</Text></Box>
              <Box key={`dr-m-${i}`} flexShrink={0}><Text bold color={ink}>{sign}</Text></Box>
              <Box key={`dr-t-${i}`} flexGrow={1} flexShrink={1}><Text color={x.kind === 'ctx' ? DIFF.ctxText : ink}>{cutRow(x.text)}</Text></Box>
            </Box>
          )
        })}
      </Box>,
      ...(r.hidden || w.page > 0 || v.shown < v.hunks ? [line('dw-cut', tr`Pokazano ${rows.length ? tr`wiersze ${from + 1}–${from + rows.length}` : tr`pustą stronę`} — całość: git diff HEAD -- ${/[^\w./-]/.test(d.path) ? `"${d.path}"` : d.path}`, THEME.mark)] : []),
      ...paging(r.hidden > 0 ? tr`Pokaż dalej (${Math.min(DIFF_PAGE, r.hidden)} z ${r.hidden} pozostałych)` : ''),
    ]
  }

  // Markdown drawn, text as code in its language, a binary file in words
  const previewBlock = (): RenderChildren[] => {
    if (kind?.show === 'none') return [line('dw-bin', tr`Plik ${kind.label} — panel nie rysuje go w środku; otwórz ${d.path} poza panelem.`)]
    if (o.preview === null) return [line('dw-nofile', tr`⚠ Nie można odczytać ${d.path}`, THEME.accentText)]
    const pages = o.preview.length
    const at = Math.min(w.page, Math.max(0, pages - 1))
    const text = o.preview[at] ?? ''
    const cut = pages > 1 ? [line('dw-pcut', tr`Część ${at + 1} z ${pages}${isJournal(d.path) ? tr`, od najnowszych wpisów` : ''}.`, THEME.mark), ...paging(at + 1 < pages ? tr`Pokaż dalej` : '')] : []
    if (!text.trim()) return pages > 1 ? [line('dw-void', tr`W tej części są same puste wiersze.`), ...cut] : [line('dw-void', tr`Ten plik jest pusty.`)]
    if (kind?.show === 'markdown') return [<Markdown key="dw-md" text={text} />, ...cut]
    return [
      // A desktop draws a link only to https (2.1.293): an HTML page shows as its source
      ...(kind?.language === 'html' ? [line('dw-html', tr`Źródło HTML; pełny widok: otwórz ${d.path} w przeglądarce.`)] : []),
      <Code key="dw-src" source={text} {...(kind?.language ? { language: kind.language } : {})} wrap="wrap" />, ...cut,
    ]
  }

  const nothing = d.isNew ? tr`Nowy plik, jeszcze poza gitem: nie ma wcześniejszej wersji do porównania. Treść pokaże „Podgląd”.`
    : d.added !== null ? tr`Git widzi zmianę, ale nie ma wierszy do pokazania: to plik binarny albo zmieniły się same prawa do pliku.`
      : d.isChanged ? tr`Bez różnicy wobec ostatniego commita: zmiana jest już zacommitowana albo git pomija ten plik.`
        : tr`Bez zmian od ostatniego commita.`
  const body = o.mode === 'preview' ? previewBlock()
    : o.diffError ? [line('dw-err', `⚠ ${o.diffError}`, THEME.accentText)]
      : !o.diff || o.diff.isEmpty ? [line('dw-none', nothing)]
        : diffBlock(o.diff)

  const isOn = (m: DocMode) => o.mode === m
  const mark = (m: DocMode, words: string) => (!c.isDrawn && isOn(m) ? `● ${words}` : words)
  const state = stateWords(d)
  const { card } = trailDraw(c.el, { px: Math.floor(room * PX_PER_COLUMN), isDrawn: c.isDrawn, isLit: false })
  return (
    <Box key="doc-window" flexDirection="column" gap={c.isGui ? 1 : 0} paddingX={1} paddingY={c.isGui ? 1 : 0} borderStyle="round" borderColor={THEME.accent}>
      {card('dw-head', {
        ...look, eyebrow: isOn('diff') ? tr`Zmiany w dokumencie` : tr`Treść dokumentu`, title: d.name, tone: 'm',
        note: [state || (w.isBlind ? '' : tr`bez zmian od ostatniego commita`), kb(d.bytes), tr`edytowany ${edited(d.mtimeMs, w.now)}`].filter(Boolean).join(' · '),
        acts: [
          { key: 'dw-diff-btn', label: mark('diff', tr`Zmiany`), icon: isOn('diff') ? 'yes' : 'list', role: 'calm', press: () => w.show('diff') },
          { key: 'dw-preview-btn', label: mark('preview', tr`Podgląd`), icon: isOn('preview') ? 'yes' : 'eye', role: 'calm', press: () => w.show('preview') },
          { key: 'dw-close', label: tr`Zamknij`, icon: 'no', role: 'calm', press: w.close },
        ],
      })}
      <Box key="dw-path" flexDirection="column">{pathRows(d.path, room).map((row, i) => <Text key={`dw-path-${i}`} color={THEME.body}>{row}</Text>)}</Box>
      <Box key="dw-body" flexDirection="column">{body}</Box>
    </Box>
  )
}

/** What happened to a document, in words; '' when nothing did. */
export function stateWords(d: Doc): string {
  const count = d.isNew ? tr`nowy` : d.added === null ? '' : isUncounted(d) ? tr`zmieniony` : `+${d.added} −${d.removed ?? 0}`
  return [d.isChanged ? tr`w tej turze` : '', count].filter(Boolean).join(' · ')
}
