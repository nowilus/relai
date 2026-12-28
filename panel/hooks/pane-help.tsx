// relai-panel: "Pomoc" — the session phrases and the cheat sheet in one tab (brief v2 §6.1, AUDYT_MODOW Z2, UX-10), in the
// trail look (USPRAWNIENIA_PANELU E6; DESIGN.md 4.1b). From the top: the scene (the board with the phrases), one search
// over everything below, the phrases as tiles — one that only reads the project is sent by a press as the person's own
// words, any other through a card (E1) — those with a part to fill in, then three folded sections: what each phrase does
// in full, the commands with their forms, the mods and when to use them. A search opens all three (U16).
//
// Words to be read stand in the surface's own text, which wraps: a drawn line would cut them. The words of the mods live
// here, not in a project's docs/KOMENDY.md (POPRAWKI_MODOW E6); their commands are tiles on "Komendy" and are not listed
// again as buttons. No `$` here (P-023 pkt 10).

import type { RenderChildren } from 'claude-code'
import { MOD_ICONS } from './core/icons-mods.mjs'
import { PANEL_ICONS } from './core/icons-panel.mjs'
import { THEME } from './core/theme.mjs'
import { buildPhrase, isReadOnlyPhrase, searchSheet } from './core/phrases.mjs'
import type { Phrase, SheetRow } from './core/phrases.mjs'
import { FORMS, MODS, MOD_FORMS } from './core/commands.mjs'
import type { Mod } from './core/commands.mjs'
import { CRAFT_ABOUT, craftNext, craftWords, isCraftSought } from './core/craft.mjs'
import type { CraftState } from './core/craft.mjs'
import { translator } from './core/lang.mjs'
import { EN as COMMAND_WORDS } from './core/words-commands.mjs'
import { EN as CRAFT_WORDS } from './core/words-craft.mjs'
import { EN } from './core/words-help.mjs'
import { sceneHelp } from './core/scene-help.mjs'
import type { PanelIcon } from './core/trail.mjs'
import type { PaneData } from './data'
import { TABS } from './pane-parts'
import type { Ctx, Parts, TabView } from './pane-parts'
import type { TrailCell } from './trail-draw'

const tr = translator(EN, CRAFT_WORDS, COMMAND_WORDS) // the mods and their forms are named by commands.mjs

const wordsIn = (query: string) => query.toLowerCase().split(/\s+/).filter(Boolean)
const formsOf = (m: Mod) => MOD_FORMS.filter((f) => f.mod === m.id)
// A project's own command ('/relai-release') stands in docs/KOMENDY.md with no form in the panel: a button would lead nowhere
const hasForm = (command: string) => [...FORMS, ...MOD_FORMS].some((f) => f.command === command)

// The mods the search keeps: every word of the query in the mod's words or its commands, as the screen says them
export function searchMods(query: string): readonly Mod[] {
  const words = wordsIn(query)
  if (!words.length) return MODS
  return MODS.filter((m) => {
    const hay = [m.id, tr(m.title), tr(m.what), tr(m.when), ...formsOf(m).flatMap((f) => [`/${f.command}`, tr(f.title), tr(f.purpose)])].join(' ').toLowerCase()
    return words.every((w) => hay.includes(w))
  })
}

const SHEET_WORDS = 160 // the most characters of a command's words in the sheet; the rest is in docs/KOMENDY.md

// The sheet's words come from Markdown: its marks ("**przed**", "`docs/plany/`") read as plain words
// (review 2026-10-15: they stood in the pane literally)
const plainText = (text: string) => text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1')

// A word past the limit is cut with an ellipsis, never in its middle
const cut = (text: string, most: number) => (text.length <= most ? text : text.slice(0, text.lastIndexOf(' ', most)) + ' …')

export type HelpCtx = {
  data: PaneData
  query: string
  fills: Record<string, string>
  craft: CraftState | null // the craft vocabulary in this project (SLOWNIK_RZEMIOSLA E3); null: not read
  prepareCraft: (isOn: boolean) => void // through a card, like every switch
  setQuery: (q: string) => void
  pressPhrase: (phrase: string, text: string, effect: string) => void // a reading phrase goes at once, any other by a card
  setFill: (phrase: string, v: string) => void
  openForm: (command: string) => void
}

export function helpTab(c: Ctx, p: Parts, s: HelpCtx): TabView {
  const { Box, Text, Input } = c.el
  const { draw, act, btn, icon, textAndAct, well } = p
  const { data: d, query: q, fills: filled } = s
  const gap = c.isGui ? 1 : 0
  const isSearching = wordsIn(q).length > 0

  // A section folded to its heading; while a search narrows it, it stands open and cannot be folded away
  const folded = (id: string, art: PanelIcon, title: string, count: string, content: () => RenderChildren[]) => {
    const key = `help:${id}`
    const isOpen = isSearching || c.isUnfolded(key, false)
    return (
      <Box key={`help-${id}`} flexDirection="column" gap={gap}>
        {draw.heading(`fold-${key}`, { icon: art, title, count, isOpen: isSearching ? null : isOpen }, isSearching ? undefined : () => c.fold(key, false))}
        {isOpen ? content() : []}
      </Box>
    )
  }
  const titled = (id: string, art: PanelIcon, title: string, about: string, items: RenderChildren[]) => (
    <Box key={id} flexDirection="column" gap={gap}>
      {draw.heading(`${id}-head`, { icon: art, title, count: '', isOpen: null })}
      {about ? [<Text key={`${id}-about`} color={THEME.body}>{about}</Text>] : []}
      {items}
    </Box>
  )

  // ---------- the phrases ----------
  type Placed = readonly [Phrase, number] // a phrase keeps its place in the sheet as its key, whatever the search leaves
  const phraseCell = ([ph, i]: Placed): TrailCell => {
    const isReading = isReadOnlyPhrase(ph.phrase)
    const isSent = isReading && p.isFlash(`phrase-${i}`)
    const effect = cut(plainText(ph.effect), SHEET_WORDS)
    return {
      key: `phrase-${i}`, label: `${isReading ? tr`Wyślij` : tr`Przygotuj`}: ${ph.phrase}. ${effect}`, icon: isSent ? PANEL_ICONS.done! : isReading ? PANEL_ICONS.search! : PANEL_ICONS.question!,
      hue: isReading ? 'green' : 'amber', name: ph.phrase, note: isSent ? tr`✓ Wysłano do czatu` : `${isReading ? tr`od razu` : tr`po „Tak”`} · ${effect}`,
      press: () => { s.pressPhrase(ph.phrase, ph.phrase, plainText(ph.effect)); c.flash(`phrase-${i}`) },
    }
  }
  // Without the plugin in the session nothing is sent: the phrases stay to be read
  const unsent = ([ph, i]: Placed) => (
    <Box key={`ph-${i}`} flexDirection="column" paddingX={1}>
      <Text bold color={THEME.title}>{tr`„${ph.phrase}”`}</Text>
      <Text color={THEME.body}>{cut(plainText(ph.effect), SHEET_WORDS)}</Text>
    </Box>
  )
  // To complete: what it does, the field, the exact text, the button. Nothing is said in the accent of an error before a
  // word is typed (review 2026-10-15: "uzupełnij miejsce" at rest, three times)
  const fillForm = ([ph, i]: Placed) => {
    const value = filled[ph.phrase] ?? ''
    const built = buildPhrase(ph, value)
    return (
      <Box key={`ph-${i}`} flexDirection="column" gap={gap} paddingX={1}>
        <Box key={`ph-words-${i}`} flexDirection="column">
          <Text bold color={THEME.title}>{tr`„${ph.phrase}”`}</Text>
          <Text color={THEME.body}>{cut(plainText(ph.effect), SHEET_WORDS)}</Text>
        </Box>
        <Input key={`fill-${i}`} label={tr`Uzupełnij: `} value={value} placeholder={tr`w miejsce „…”`}
          onInput={(v) => s.setFill(ph.phrase, v)}
          onSubmit={(v) => s.setFill(ph.phrase, v)} />
        {value ? [<Box key={`ph-prev-${i}`} flexDirection="column">{well(`ph-well-${i}`, built.isOk ? built.text : (built.error ?? ''), built.isOk)}</Box>] : []}
        {built.isOk && d.hasRelai ? [<Box key={`ph-act-${i}`} flexDirection="row">{act(`phrase-${i}`, tr`Przygotuj…`, 'play', 'main', () => s.pressPhrase(ph.phrase, built.text, plainText(ph.effect)))}</Box>] : []}
      </Box>
    )
  }
  const effectRow = ([ph, i]: Placed) => (
    <Box key={`effect-${i}`} flexDirection="column" paddingX={1}>
      <Text bold color={THEME.title}>{ph.phrases.map((x) => tr`„${x}”`).join(tr(' albo '))}</Text>
      <Text color={THEME.body}>{plainText(ph.effect)}</Text>
    </Box>
  )

  // ---------- the commands and the mods ----------
  // Their buttons are the surface's own: a drawn one costs 4.5 thousand characters, and a search of one letter opens all 25
  // rows at once, with the field the person types in on the same tab
  const reading = (key: string, art: string, words: RenderChildren[], button: RenderChildren) => (
    <Box key={key} flexDirection="row" alignItems="flex-start" gap={c.isGui ? 2 : 1} paddingX={1}>
      {icon(art, 32)}
      {textAndAct(`${key}-main`, <Box key={`${key}-text`} flexDirection="column" flexGrow={1} flexShrink={1}>{words}</Box>, button)}
    </Box>
  )
  // docs/KOMENDY.md may give a command two rows ("/relai-stage" alone and with a stage): the place in the sheet tells them apart
  const commandRow = (r: SheetRow) => {
    const isFirst = d.sheet.commands.findIndex((x) => x.command === r.command) === d.sheet.commands.indexOf(r)
    const id = isFirst ? r.command : `${r.command}-${d.sheet.commands.indexOf(r)}`
    return reading(`sheet-${id}`, r.command, [
      <Text key="name" bold color={THEME.title}>{r.forms[0] ?? r.command}</Text>,
      ...(r.forms.length > 1 ? [<Text key="forms" color={THEME.body}>{tr`także: ${r.forms.slice(1).join(' · ')}`}</Text>] : []),
      ...(r.what ? [<Text key="what" color={THEME.body}>{cut(plainText(r.what), SHEET_WORDS)}</Text>] : []),
    ], hasForm(r.command) ? btn(`open-${id}`, tr`Otwórz`, 'secondary', () => s.openForm(r.command)) : <Text key={`typed-${id}`} color={THEME.body}>{tr`wpisujesz w czacie`}</Text>)
  }
  // What a mod is for and when: the form of its command stands on "Komendy", where a missing mod says how to get it
  const modRow = (m: Mod) => {
    const forms = formsOf(m)
    const isOff = forms.every((f) => (d.names[f.command] ?? null) === null)
    const asked = wordsIn(q)
    const first = forms.find((f) => asked.length > 0 && asked.every((w) => `${f.command} ${tr(f.title)} ${tr(f.purpose)}`.toLowerCase().includes(w))) ?? forms[0]
    return reading(`mod-${m.id}`, first?.command ?? m.id, [
      <Text key="name" bold color={THEME.title}>{isOff ? tr`${tr(m.title)} · nie masz go w tej sesji` : tr(m.title)}</Text>,
      <Text key="what" color={THEME.body}>{tr(m.what)}</Text>,
      <Text key="when" color={THEME.body}>{tr`Kiedy: ${tr(m.when)}`}</Text>,
      <Text key="commands" color={THEME.body}>{`${tr.noun(forms.length, 'Komenda', 'Komendy', 'Komendy')}: ${forms.map((f) => `/${f.command}`).join(' · ')}`}</Text>,
    ], first ? btn(`open-mod-${m.id}`, isOff ? tr`Jak go dodać` : tr`Otwórz`, 'secondary', () => s.openForm(first.command)) : [])
  }

  // ---------- the craft vocabulary ----------
  // The state in words and one button that turns it the other way; no tool in the project: the words alone
  const craftSection = (state: CraftState) => {
    const isOn = craftNext(state)
    return titled('craft', PANEL_ICONS.palette!, tr`Słownik rzemiosła`, tr(CRAFT_ABOUT), [
      <Box key="craft-state"><Text bold color={THEME.title}>{craftWords(state)}</Text></Box>,
      ...(isOn === null ? [] : [<Box key="craft-act" flexDirection="row">{act('craft-switch', isOn ? tr`Włącz…` : tr`Wyłącz…`, 'play', 'main', () => s.prepareCraft(isOn))}</Box>]),
    ])
  }

  // ---------- the tab ----------
  const hit = d.sheet.reason ? { commands: [], phrases: [] } : searchSheet(d.sheet, q)
  const placed: Placed[] = hit.phrases.map((ph) => [ph, d.sheet.phrases.indexOf(ph)] as const)
  const ready = placed.filter(([ph]) => !ph.isTemplate)
  const isSendable = ([ph]: Placed) => d.hasRelai && buildPhrase(ph, '').isOk
  const [cells, words] = [ready.filter(isSendable), ready.filter((x) => !isSendable(x))]
  const toFill = placed.filter(([ph]) => ph.isTemplate)
  const mods = searchMods(q)
  const craft = s.craft && isCraftSought(q) ? s.craft : null
  const isNothing = hit.commands.length + placed.length + mods.length === 0 && !craft

  const all = d.sheet.phrases
  const nReading = all.filter((ph) => isReadOnlyPhrase(ph.phrase)).length
  const scene = (most: number) => draw.scene(sceneHelp({ px: p.px, most, phrases: all.map((ph) => ({ phrase: ph.phrase, isReading: isReadOnlyPhrase(ph.phrase) })) }),
    all.length ? tr`Frazy sesji: ${all.length}. Kółko: fraza tylko czyta projekt (${nReading}). Romb: fraza idzie przez kartę (${all.length - nReading}).` : '')

  return {
    scene,
    body: [
      <Box key="help-search" flexDirection="column">
        {d.sheet.reason ? [<Box key="sheet-reason"><Text color={THEME.body}>{d.sheet.reason}</Text></Box>] : []}
        <Input key="search" label={tr`Szukaj: `} value={q} placeholder={tr`np. backup albo status`}
          onInput={(v) => s.setQuery(v)} onSubmit={(v) => s.setQuery(v)} />
      </Box>,
      ...(ready.length ? [titled('phrases-ready', PANEL_ICONS.calls!, tr`Gotowe frazy`, '', // each tile says whether it goes at once or after "Tak"
        [...(cells.length ? [<Box key="phrases-cells" flexDirection="column">{draw.grid('phrases-grid', cells.map(phraseCell))}</Box>] : []), ...words.map(unsent)])] : []),
      ...(toFill.length ? [titled('phrases-fill', PANEL_ICONS.doc!, tr`Do uzupełnienia`, tr`Wpisz brakującą część, sprawdź podgląd i przygotuj kartę.`, toFill.map(fillForm))] : []),
      ...(craft ? [craftSection(craft)] : []),
      ...(placed.length ? [folded('effects', PANEL_ICONS.lifebuoy!, tr`Co robi każda fraza`, String(placed.length), () => placed.map(effectRow))] : []),
      ...(hit.commands.length ? [folded('sheet', PANEL_ICONS.commands!, tr`Ściąga komend`, `${hit.commands.length} · ${tr`docs/KOMENDY.md`}`, () => [
        <Text key="sheet-about" color={THEME.body}>{tr`„Otwórz” pokazuje formularz na górze zakładki Komendy.`}</Text>, ...hit.commands.map(commandRow)])] : []),
      ...(mods.length ? [folded('mods', MOD_ICONS.mods!, tr`Do czego jest który mod`, String(mods.length), () => mods.map(modRow))] : []),
      ...(isNothing ? [<Box key="sheet-none"><Text color={THEME.body}>{tr`Nic nie pasuje. Skróć szukane słowo albo wyczyść pole.`}</Text></Box>] : []),
      <Box key="help-keys"><Text color={THEME.body}>{tr`Klawisze 1–${TABS.length} przełączają zakładki, gdy wcześniej klikniesz w panel.`}</Text></Box>,
    ],
  }
}
