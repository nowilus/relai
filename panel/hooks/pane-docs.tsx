// relai-panel: the "Dokumenty" tab (PANEL_CLAUDE E6; in the trail look since USPRAWNIENIA_PANELU E6, part B, DESIGN.md
// 4.1b). From the top: the shelf as a scene, the two switches, then the list they stand for. "Zmienione" holds nothing but
// the documents changed since the last commit or written this turn, the turn's first, the first of them as tiles (U8); "Wszystkie" holds the
// groups, one open at a time. Either as folders too: the changed ones folder by folder, all of them as a way from folder
// to folder. A list goes by pages, so every document can be reached and the drawing never outgrows the pane. An open
// document's window stands right under it; one the list does not show stands above the list. Under a name its short
// folder (U6). No `$` here (P-023 pkt 10).

import type { RenderChildren } from 'claude-code'
import { docWindow, stateWords } from './doc-window'
import type { WindowCtx } from './doc-window'
import { ROOT, byFolder, changedSaid, changedTitle, compact, countOf, fitMiddle, gitWords, isUncounted, noteOf, pageKept, pageOf, pickOf, pressedPick, shownFilter, wayTo } from './docs-words'
import type { DocFilter, DocMode, DocPage } from './docs-words'
import { ARCHIVES } from './core/doc-names.mjs'
import { edited, isEdited, kb } from './core/documents.mjs'
import type { Doc, TreeNode } from './core/documents.mjs'
import { measure as widthOf } from './core/drawntext.mjs'
import { PANEL_ICONS } from './core/icons-panel.mjs'
import { translator } from './core/lang.mjs'
import { sceneDocs } from './core/scene-docs.mjs'
import { THEME } from './core/theme.mjs'
import type { Hue, PanelIcon } from './core/trail.mjs'
import { isPlain } from './core/trailkit.mjs'
import { EN } from './core/words-docs.mjs'
import { EN as GROUP_TITLES } from './core/words-documents.mjs'
import type { DocsData } from './data'
import type { Ctx, Parts, TabView } from './pane-parts'
import { trailDraw } from './trail-draw'
import type { TrailRow, TrailTile } from './trail-draw'

export type DocLayout = 'tiles' | 'tree'

/** What the tab needs beyond its data: what was chosen by hand and the presses (register.tsx holds `$` and does each). */
export type DocsCtx = {
  chosen: DocMode, filter: DocFilter, layout: DocLayout, page: number | DocPage
  list: ListPage
  isWorking: boolean // a turn under way: only then the scene may move
  open: (pick: string) => void // docs-words.ts, pickOf; '' closes
  show: (pick: string, m: DocMode) => void // "Zmiany" or "Podgląd" pressed: for this document and the next ones
  turn: (folds: Record<string, boolean>) => void
  setFilter: (f: DocFilter) => void
  setLayout: (l: DocLayout) => void
  setPage: (p: DocPage) => void
  setList: (l: ListPage) => void
}
/** The list turned to another page, and that page; any other list stands at its first. */
export type ListPage = { key: string, page: number }

// What one drawing of the tab may hold (P-023 pkt 7), measured 2026-12-24 in characters of 280 thousand: the tabs 48, a tile
// 21, a group's heading 10, a list 13 and 5 for each row, a page of an open document up to 50
const TILES = 4
const PAGE = 12
const AFTER_TILES = PAGE - TILES

const ROW = { words: 43, name: 12.5, note: 9.6 } as const // trail.mjs, list: what the icon and the gaps take, the sizes
// trail.mjs, tile: its icon and gaps to a hair, as the words are measured against the very room it gives them
const TILE = { words: 4 + 38 * 1.1 + 9, edge: 4, name: 13, nameMost: 17, note: 9.2, noteMost: 10.5 } as const
const TWO_COLUMNS = 400 // px: trail-draw.tsx, tiles
const EDGE = 4

const tr = translator(EN, GROUP_TITLES)
const documents = (n: number) => tr.count(n, 'dokument', 'dokumenty', 'dokumentów')
const GROUP_ICONS: Readonly<Record<string, string>> = { core: 'core', plan: 'map', plans: 'map', resources: 'palette', archive: 'archive' }
const iconOf = (d: Doc): PanelIcon => PANEL_ICONS[/^html?$/.test(d.ext) ? 'page' : ARCHIVES.some((dir) => d.path.startsWith(dir)) ? 'archive' : 'doc']!
const hueOf = (d: Doc): Hue => (d.isChanged ? 'clay' : d.isNew ? 'green' : isEdited(d) ? 'amber' : 'teal')

/** The tab with its list drawn, and the same tab with the list in words for when the drawing has no room (pane-frame.tsx). */
export function docsView(c: Ctx, p: Parts, dd: DocsData, s: DocsCtx): TabView {
  return { ...shelfView(c, p, dd, s, c.isDrawn), lean: () => shelfView(c, p, dd, s, false).body }
}

function shelfView(c: Ctx, p: Parts, dd: DocsData, s: DocsCtx, isListDrawn: boolean): TabView {
  const { Box, Text, Button } = c.el
  const { px } = p
  const open = dd.open
  // An open document needs the room of the light under the pointer; nothing moves by it
  const draw = open ? trailDraw(c.el, { px, isDrawn: c.isDrawn, isLit: false }) : p.draw
  const all = dd.groups.reduce((n, g) => n + g.docs.length, 0)
  const filter = shownFilter(s.filter, dd.edited.length, dd.from)
  // The root's name is kept Polish in the data, like the titles of the groups
  const folderOf = (d: Doc) => { const folder = dd.folders.get(d.path) ?? ROOT; return folder === ROOT ? tr(ROOT) : folder }
  const isOpen = (d: Doc) => open?.doc.path === d.path
  const press = (d: Doc) => () => s.open(isOpen(d) ? '' : pressedPick(s.chosen, d, filter))
  const labelOf = (d: Doc) => `${isOpen(d) ? tr`Zamknij` : tr`Otwórz`}: ${d.name} (${d.path}). ${[stateWords(d), edited(d.mtimeMs, dd.now), kb(d.bytes)].filter(Boolean).join(' · ')}`

  const windowOf = (): RenderChildren[] => {
    if (!open) return []
    const w: WindowCtx = {
      now: dd.now, isBlind: dd.gitError !== '', page: pageKept(s.page, open.mode), setPage: (page) => s.setPage({ of: open.mode, page }),
      show: (m) => s.show(pickOf({ mode: m, from: dd.from, path: open.doc.path }), m), close: () => s.open(''),
    }
    return [docWindow(c, p, open, { icon: iconOf(open.doc), hue: hueOf(open.doc) }, w)]
  }

  // ---------- one document: a row of the trail, a tile, or words with a button ----------
  const ends = (d: Doc): TrailRow['end'] => (d.isNew ? [{ words: tr`nowy`, tone: 'ok' }]
    : d.added === null ? [] : isUncounted(d) ? [{ words: tr`zmieniony`, tone: 'm' }] : [{ words: `+${d.added}`, tone: 'ok' }, { words: `–${d.removed ?? 0}`, tone: 'bad' }])
  const rowOf = (d: Doc, hasFolder: boolean): TrailRow => {
    const end = ends(d)
    const room = px - EDGE - ROW.words - end.reduce((n, e) => n + widthOf(e.words, ROW.name) + 7, 0)
    return {
      icon: iconOf(d), hue: hueOf(d), name: fitMiddle(d.name, ROW.name, room), end, isOpen: isOpen(d), label: labelOf(d), press: press(d),
      note: noteOf([hasFolder ? folderOf(d) : '', d.isChanged ? tr`w tej turze` : '', edited(d.mtimeMs, dd.now), kb(d.bytes)], ROW.note, room),
      share: null, // no way gone here, so no flag for a long folder to run into (trail.mjs, `gone`)
    }
  }
  const tileOf = (d: Doc): TrailTile => {
    const room = (px >= TWO_COLUMNS ? Math.floor((px - 10) / 2) : px) - TILE.edge - TILE.words
    return {
      key: `doc-${d.path}`, icon: iconOf(d), hue: hueOf(d), label: stateWords(d), value: fitMiddle(d.name, TILE.name, room, TILE.nameMost),
      note: noteOf([folderOf(d), edited(d.mtimeMs, dd.now), kb(d.bytes)], TILE.note, room, TILE.noteMost), go: isOpen(d) ? tr`Zamknij` : tr`Otwórz`, press: press(d),
    }
  }
  // The terminal, VS Code, an older app, or a name with a letter the face lacks: the same facts beside a button
  const wordsOf = (d: Doc, hasFolder: boolean): RenderChildren => (
    <Box key={`doc-${d.path}-row`} flexDirection="row" flexWrap="wrap" columnGap={1}>
      <Button key={`doc-${d.path}`} onPress={press(d)}>{`${isOpen(d) ? '▾ ' : ''}${d.name}`}</Button>
      {[...(hasFolder ? [folderOf(d)] : []), ...(d.isChanged ? [tr`w tej turze`] : []), edited(d.mtimeMs, dd.now), kb(d.bytes)]
        .map((part, i) => <Text key={`doc-${i}-${d.path}`} color={THEME.body} wrap="truncate-middle">{part}</Text>)}
      {ends(d).map((e, i) => <Text key={`doc-e${i}-${d.path}`} color={e.tone === 'ok' ? THEME.ok : e.tone === 'bad' ? THEME.accentText : THEME.body}>{e.words}</Text>)}
    </Box>
  )
  const isDrawn = (d: Doc) => isListDrawn && isPlain([d.name, folderOf(d)])

  // ---------- a list with the window of the open document inside it ----------
  let hasWindow = false
  const claimWindow = (): RenderChildren[] => { hasWindow = true; return windowOf() }
  type Item = { row: TrailRow | null, words: RenderChildren, doc: Doc | null }
  /** Put together only for the page that shows it: a group may hold hundreds. */
  const itemOf = (hasFolder: boolean) => (d: Doc) => (): Item => (isDrawn(d) ? { row: rowOf(d, hasFolder), words: [], doc: d } : { row: null, words: wordsOf(d, hasFolder), doc: d })
  /** Rows one after another: the drawn ones joined by one way, broken where something stands between them. */
  const rowsOf = (key: string, items: readonly Item[]): RenderChildren[] => {
    const isEnd = (it: Item) => !it.row || (it.doc !== null && isOpen(it.doc))
    const runs = items.reduce<Item[][]>((all, it) => {
      const last = all.at(-1)
      return last && it.row && !isEnd(last.at(-1)!) ? [...all.slice(0, -1), [...last, it]] : [...all, [it]]
    }, [])
    return runs.flatMap((run, i) => {
      const last = run.at(-1)!
      return [last.row ? draw.list(`${key}-${i}`, run.flatMap((it) => (it.row ? [it.row] : []))) : last.words, ...(last.doc && isOpen(last.doc) ? claimWindow() : [])]
    })
  }
  /** A list by pages; `before` stands over every page of it (the way to a folder). */
  const listOf = (key: string, all: readonly (() => Item)[], most: number, before: readonly Item[] = []): RenderChildren[] => {
    const at = pageOf(all.length, most, s.list.key === key ? s.list.page : 0)
    const to = (page: number) => () => s.setList({ key, page })
    return [
      <Box key={`list-${key}`} flexDirection="column">{rowsOf(`l-${key}`, [...before, ...all.slice(at.from, at.to).map((make) => make())])}</Box>,
      ...(at.pages > 1 ? [<Box key="docs-pages" flexDirection="row" flexWrap="wrap" alignItems="center" columnGap={2} rowGap={c.isGui ? 1 : 0}>
        {at.page + 1 < at.pages ? [p.act('docs-next', tr`Następne (${all.length - at.to})`, 'down', 'calm', to(at.page + 1))] : []}
        {at.page > 0 ? [p.act('docs-prev', tr`Poprzednie`, 'up', 'calm', to(at.page - 1))] : []}
        <Text color={THEME.body}>{tr`${at.from + 1}–${at.to} z ${all.length}`}</Text>
      </Box>] : []),
    ]
  }

  // ---------- "Zmienione" ----------
  const tilesOf = (docs: readonly Doc[]): RenderChildren[] => {
    const cols = px >= TWO_COLUMNS ? 2 : 1
    const plain = docs.filter(isDrawn)
    const at = plain.findIndex(isOpen)
    const cut = at < 0 ? plain.length : (Math.floor(at / cols) + 1) * cols
    const field = (key: string, some: readonly Doc[]) => (some.length ? [draw.tiles(key, some.map(tileOf))] : [])
    return [
      ...field('docs-tiles', plain.slice(0, cut)), ...(at < 0 ? [] : claimWindow()), ...field('docs-tiles-rest', plain.slice(cut)),
      ...docs.filter((d) => !isDrawn(d)).flatMap((d) => [wordsOf(d, true), ...(isOpen(d) ? claimWindow() : [])]),
    ]
  }
  const changedList = (): RenderChildren[] => [
    <Box key="docs-tiles-box" flexDirection="column" rowGap={c.isDrawn ? 1 : 0}>{tilesOf(dd.edited.slice(0, TILES))}</Box>,
    ...(dd.edited.length > TILES ? listOf('changed', dd.edited.slice(TILES).map(itemOf(true)), AFTER_TILES) : []),
  ]

  // ---------- "Wszystkie" ----------
  const groupKey = (key: string) => `docs:all:${key}`
  // One open at a time: the first the person left open, the core until any was turned (0.26.1 kept several)
  const isKept = dd.groups.some((g) => c.isUnfolded(groupKey(g.key), true) === c.isUnfolded(groupKey(g.key), false))
  const opened = isKept ? dd.groups.find((g) => c.isUnfolded(groupKey(g.key), false)) : dd.groups[0]
  const turnGroup = (key: string) => () => s.turn(Object.fromEntries(dd.groups.map((g) => [groupKey(g.key), g.key === key && opened?.key !== key])))
  const groups = (): RenderChildren[] => dd.groups.map((g) => {
    const isShown = g.key === opened?.key
    const nEdited = g.docs.filter(isEdited).length
    return (
      <Box key={`group-${g.key}`} flexDirection="column" rowGap={c.isGui ? 1 : 0}>
        {draw.heading(`fold-${groupKey(g.key)}`, { icon: PANEL_ICONS[GROUP_ICONS[g.key] ?? 'doc']!, title: tr(g.title), count: `${g.docs.length}${nEdited ? ` · ${tr`${nEdited} ze zmianami`}` : ''}`, isOpen: isShown }, turnGroup(g.key))}
        {isShown ? listOf(g.key, g.docs.map(itemOf(true)), PAGE) : []}
      </Box>
    )
  })

  // ---------- by folders ----------
  const folderItem = (dir: string, name: string, inside: string, isAmber: boolean, act: { isShown: boolean, press: () => void } | null): Item => {
    const verb = !act ? '' : act.isShown ? tr`Zwiń` : tr`Rozwiń`
    const room = px - EDGE - ROW.words - (verb ? widthOf(verb, ROW.name) + 7 : 0)
    const label = `${verb ? `${verb}: ` : ''}${tr`folder ${dir || tr(ROOT)}, ${inside}`}`
    if (isListDrawn && isPlain([name])) {
      return { words: [], doc: null, row: {
        icon: PANEL_ICONS.folder!, hue: isAmber ? 'amber' : 'stone', name: fitMiddle(name, ROW.name, room), note: noteOf(inside.split(' · '), ROW.note, room),
        end: verb ? [{ words: verb, tone: 'run' }] : [], share: null, label, ...(act ? { press: act.press } : {}),
      } }
    }
    return { row: null, doc: null, words: (
      <Box key={`dir-${dir}-row`} flexDirection="row" flexWrap="wrap" columnGap={1}>
        {act ? [<Button key={`dir-${dir}`} onPress={act.press}>{`${act.isShown ? '▾' : '▸'} ${name}/`}</Button>] : [<Text key={`dir-${dir}`} bold>{`${name}/`}</Text>]}
        <Text color={THEME.body}>{inside}</Text>
      </Box>
    ) }
  }
  const changedByFolder = () => listOf('dirs', byFolder(dd.edited).flatMap((f) =>
    [() => folderItem(f.dir, f.dir || tr(ROOT), tr`${documents(f.docs.length)} ze zmianami`, true, null), ...f.docs.map(itemOf(true))]), PAGE)
  /** All of them: the open folders one under another, then what the last one holds. */
  const folderKey = (dir: string) => `docs:all:dir:${dir}`
  const insideOf = (n: TreeNode) => `${documents(countOf(n))}${n.edited ? ` · ${tr`${n.edited} ze zmianami`}` : ''}`
  const treeList = (): RenderChildren[] => {
    const way = wayTo(dd.tree, (dir) => c.isUnfolded(folderKey(dir), false))
    const here = way.at(-1)?.node ?? dd.tree
    const rowOfFolder = (n: TreeNode, siblings: readonly TreeNode[], isShown: boolean) => folderItem(n.dir, n.name, insideOf(n), n.edited > 0, {
      isShown, press: () => s.turn(Object.fromEntries(siblings.map((x) => [folderKey(x.dir), !isShown && x.dir === n.dir]))),
    })
    const inside = here.folders.map(compact)
    return listOf(`dir:${here.dir}`, [...inside.map((n) => () => rowOfFolder(n, inside, false)), ...here.docs.map(itemOf(false))], PAGE,
      way.map((step) => rowOfFolder(step.node, step.siblings, true)))
  }

  // ---------- what the list is, and what to do when it is empty ----------
  const isEmpty = filter === 'changed' && !dd.edited.length
  const tree = () => <Box key="docs-tree" flexDirection="column" rowGap={c.isGui ? 1 : 0}>{filter === 'changed' ? changedByFolder() : treeList()}</Box>
  const word = (key: string, words: string) => <Box key={key}><Text color={THEME.body}>{words}</Text></Box>
  const list = !all ? [word('docs-none', tr`Nie ma tu jeszcze dokumentów. Panel szuka ich w folderze docs/, a obok niego bierze CLAUDE.md i AGENTS.md.`)]
    : isEmpty ? [word('docs-empty', dd.gitError ? tr`Wybierz „Wszystkie”, żeby zobaczyć dokumenty bez liczby zmian.` : tr`Żaden dokument nie zmienił się od ostatniego commita. Wybierz „Wszystkie”, żeby je przejrzeć.`)]
      : s.layout === 'tree' ? [tree()] : filter === 'changed' ? changedList() : groups()
  // Opened, and then folded away, filtered out or past the last row: the window still stands, above the list
  const lost = open && !hasWindow ? windowOf() : []

  const nTurn = dd.changed.length
  const choice = (key: string, words: string, isOn: boolean, icon: 'list' | 'pane', go: () => void) =>
    p.act(key, !c.isDrawn && isOn ? `● ${words}` : words, isOn ? 'yes' : icon, 'calm', go)
  const top = (
    <Box key="docs-turn" flexDirection="column" rowGap={c.isGui ? 1 : 0}>
      <Box key="docs-controls" flexDirection="row" flexWrap="wrap" columnGap={2} rowGap={c.isGui ? 1 : 0}>
        {choice('docs-f-changed', tr`Zmienione: ${dd.edited.length}`, filter === 'changed', 'list', () => s.setFilter('changed'))}
        {choice('docs-f-all', tr`Wszystkie: ${all}`, filter === 'all', 'list', () => s.setFilter('all'))}
        {choice('docs-l-tiles', tr`Lista`, s.layout === 'tiles', 'pane', () => s.setLayout('tiles'))}
        {choice('docs-l-tree', tr`Foldery`, s.layout === 'tree', 'pane', () => s.setLayout('tree'))}
      </Box>
      {dd.gitError ? [<Box key="docs-git" flexDirection="column">
        <Text color={THEME.accentText}>{`⚠ ${gitWords(dd.gitError, dd.edited.length > 0)}`}</Text>
        <Text color={THEME.body}>{dd.gitError}</Text>
      </Box>] : []}
      {filter === 'changed' && !isEmpty ? [draw.heading('docs-head', { icon: PANEL_ICONS.docs!, title: changedTitle(dd.edited, dd.gitError), count: nTurn ? tr`${nTurn} w tej turze` : '', isOpen: null })] : []}
    </Box>
  )
  const legend = dd.edited.length ? [<Box key="docs-legend"><Text color={THEME.body}>
    {tr`Plus i minus to wiersze dodane i usunięte od ostatniego commita. „W tej turze” to dokumenty zapisane przez Claude narzędziami Edit i Write; zapisu poleceniem powłoki panel nie widzi.`}
  </Text></Box>] : []

  const said = `${documents(all)}, ${changedSaid(dd.edited, dd.gitError)}.`
  return {
    scene: (most) => draw.scene(sceneDocs({
      px, most, isMoving: s.isWorking,
      groups: dd.groups.map((g) => ({ key: g.key, docs: g.docs.map((d) => ({ path: d.path, name: d.name, isEdited: isEdited(d), isHot: d.isChanged, isNew: d.isNew })) })),
    }), said),
    body: [top, ...lost, <Box key="docs-body" flexDirection="column" rowGap={1}>{list}</Box>, ...legend],
  }
}
