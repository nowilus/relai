// relai-panel: "Pomoc" — the cheat sheet and the session phrases in one tab (brief v2 §6.1,
// AUDYT_MODOW Z2, UX-10). One search over docs/KOMENDY.md narrows both: the phrases first — one
// that only reads the project sent by a click as the person's own words, any other through a card
// (USPRAWNIENIA_PANELU E1; a template completed first) — then the commands with
// their aliases and what they do, each opening its form in the commands tab. Reckoned in
// ./core/phrases.mjs; register.tsx does the send. No `$` here (P-023 pkt 10).

import { THEME } from './core/theme.mjs'
import { buildPhrase, isReadOnlyPhrase, searchSheet } from './core/phrases.mjs'
import { MODS, MOD_FORMS } from './core/commands.mjs'
import type { Mod } from './core/commands.mjs'
import type { Phrase } from './core/phrases.mjs'
import type { PaneData } from './data'
import type { Ctx, Parts } from './pane-parts'
import { plural } from './core/measure.mjs'

// The mods the search keeps: every word of the query in the mod's words or its commands
export function searchMods(query: string): readonly Mod[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return MODS
  return MODS.filter((m) => {
    const hay = [m.id, m.title, m.what, m.when, ...MOD_FORMS.filter((f) => f.mod === m.id).flatMap((f) => [f.command, f.title, f.purpose])].join(' ').toLowerCase()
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
  setQuery: (q: string) => void
  pressPhrase: (phrase: string, text: string, effect: string) => void // a reading phrase goes at once, any other by a card
  setFill: (phrase: string, v: string) => void
  openForm: (command: string) => void
}

export function helpView(c: Ctx, parts: Parts, s: HelpCtx) {
  const { el, isGui } = c
  const { Box, Text, Input } = el
  const { icon, mark, btn, isStacked, textAndAct, flashBorder, section, ruled, frame, well } = parts
  const { data: d, query: q, fills: filled } = s

  // One click: the phrase is the button; its effect under it, the bubble at the top of the row
  // (WYGLAD_PANELU E3, review 2026-10-15: centred, the bubble floated between the button and the words)
  const readyCard = (p: Phrase, i: number) => {
    const canSend = buildPhrase(p, '').isOk && d.hasRelai
    return (
      <Box key={`ph-${i}`} flexDirection="row" alignItems="flex-start" gap={isGui && !isStacked ? 2 : 1} paddingX={1}
        {...frame(false)} borderColor={flashBorder(`phrase-${i}`, THEME.line)}>
        {mark('phrases', THEME.mark, 32, 'fraza')}
        <Box key={`ph-body-${i}`} flexDirection="column" gap={isGui ? 1 : 0} flexGrow={1} flexShrink={1} alignItems="flex-start">
          {canSend
            ? btn(`phrase-${i}`, p.phrase, 'secondary', () => s.pressPhrase(p.phrase, p.phrase, plainText(p.effect)), isReadOnlyPhrase(p.phrase) ? '✓ ' + p.phrase : undefined, true)
            : <Text key={`phrase-text-${i}`} bold color={THEME.title}>{`„${p.phrase}”`}</Text>}
          <Text color={THEME.body}>{plainText(p.effect)}</Text>
        </Box>
      </Box>
    )
  }
  // To complete: the same order as a command form — what it does, the field, the exact text, send;
  // the field and what goes out stand in the column of the words. Nothing is said in the accent of
  // an error before a word is typed (review 2026-10-15: "uzupełnij miejsce" at rest, three times)
  const fillCard = (p: Phrase, i: number) => {
    const value = filled[p.phrase] ?? ''
    const built = buildPhrase(p, value)
    const canSend = built.isOk && d.hasRelai
    return (
      <Box key={`ph-${i}`} flexDirection="row" alignItems="flex-start" gap={isGui && !isStacked ? 2 : 1} paddingX={1}
        {...frame(false)} borderColor={flashBorder(`phrase-${i}`, THEME.line)}>
        {mark('fill', THEME.accentText, 32, 'fraza do uzupełnienia')}
        <Box key={`ph-title-${i}`} flexDirection="column" gap={isGui ? 1 : 0} flexGrow={1} flexShrink={1}>
          <Box key={`ph-words-${i}`} flexDirection="column">
            <Text bold color={THEME.title}>{`„${p.phrase}”`}</Text>
            <Text color={THEME.body}>{plainText(p.effect)}</Text>
          </Box>
          <Input key={`fill-${i}`} label="Uzupełnij: " value={value} placeholder="w miejsce „…”"
            onInput={(v) => s.setFill(p.phrase, v)}
            onSubmit={(v) => s.setFill(p.phrase, v)} />
          {value ? [<Box key={`ph-prev-${i}`} flexDirection="column">{well(`ph-well-${i}`, built.isOk ? built.text : (built.error ?? ''), built.isOk)}</Box>] : []}
          {canSend ? [<Box key={`ph-act-${i}`} flexDirection="row">{btn(`phrase-${i}`, 'Przygotuj', 'primary', () => s.pressPhrase(p.phrase, built.text, plainText(p.effect)), undefined, true)}</Box>] : []}
        </Box>
      </Box>
    )
  }
  // A command of the sheet: its first form bold, the other forms and what it does dimmer under it,
  // the words cut at SHEET_WORDS (review 2026-10-15: "te teksty się tak zlewają")
  const commandRow = (r: { command: string, forms: string[], what: string }) => (
    <Box key={`sheet-${r.command}`} flexDirection="row" alignItems="flex-start" gap={isGui ? 2 : 1}
      paddingX={1} {...frame(false)} borderColor={THEME.line}>
      {icon(r.command, 32)}
      {textAndAct(`sheet-main-${r.command}`,
        <Box key={`sheet-text-${r.command}`} flexDirection="column" flexGrow={1} flexShrink={1}>
          <Text bold color={THEME.title}>{r.forms[0] ?? r.command}</Text>
          {r.forms.length > 1 ? [<Text key={`sheet-forms-${r.command}`} color={THEME.body} dimColor>{'także: ' + r.forms.slice(1).join(' · ')}</Text>] : []}
          <Text color={THEME.body}>{cut(plainText(r.what), SHEET_WORDS)}</Text>
        </Box>,
        btn(`open-${r.command}`, 'Formularz', 'secondary', () => s.openForm(r.command)))}
    </Box>
  )

  // POPRAWKI_MODOW E6 (Aneks D): one row per mod — what it does, when to use it, its commands, and
  // "Formularz" for each command the session lists; a mod the session lacks is grey with its
  // install line and no button. The words live here, not in docs/KOMENDY.md of a project.
  const modRow = (m: Mod) => {
    const forms = MOD_FORMS.filter((f) => f.mod === m.id)
    const isOff = forms.every((f) => (d.names[f.command] ?? null) === null)
    return (
      <Box key={`mod-${m.id}`} flexDirection="row" alignItems="flex-start" gap={isGui ? 2 : 1}
        paddingX={1} {...frame(false)} borderColor={THEME.line}>
        {icon(m.id, 32)}
        <Box key={`mod-text-${m.id}`} flexDirection="column" gap={isGui ? 1 : 0} flexGrow={1} flexShrink={1}>
          <Text bold color={THEME.title} dimColor={isOff}>{isOff ? `${m.title} · niedostępny w tej sesji` : m.title}</Text>
          <Text color={THEME.body} dimColor={isOff}>{m.what}</Text>
          <Text color={THEME.body} dimColor={isOff}>{'Kiedy: ' + m.when}</Text>
          {isOff
            ? [<Text key={`mod-install-${m.id}`} color={THEME.body} dimColor>{'Instalacja: ' + m.install}</Text>]
            : forms.map((f) => (
                <Box key={`mod-cmd-${f.command}`} flexDirection="row" flexWrap="wrap" alignItems="center" columnGap={1}>
                  <Text color={THEME.body}>{`/${f.command} · ${f.purpose}`}</Text>
                  {(d.names[f.command] ?? null) !== null ? btn(`open-${f.command}`, 'Formularz', 'secondary', () => s.openForm(f.command)) : []}
                </Box>
              ))}
        </Box>
      </Box>
    )
  }
  const mods = searchMods(q)
  const modsSection = mods.length
    ? [section('mods-mod', 'mods-mod', 'Komendy modów — „Formularz” otwiera formularz na górze zakładki Komendy.', [
        <Box key="mod-rows" flexDirection="column" gap={isGui ? 1 : 0}>{mods.map(modRow)}</Box>])]
    : []

  if (d.sheet.reason) return [<Box key="sheet-reason"><Text color={THEME.body}>{d.sheet.reason}</Text></Box>, ...modsSection]
  const hit = searchSheet(d.sheet, q)
  // A phrase keeps its place in the sheet as its key, whatever the search leaves
  const indexed = hit.phrases.map((p) => [p, d.sheet.phrases.indexOf(p)] as const)
  const ready = indexed.filter(([p]) => !p.isTemplate).map(([p, i]) => readyCard(p, i))
  const toFill = indexed.filter(([p]) => p.isTemplate).map(([p, i]) => fillCard(p, i))
  const none = hit.commands.length + hit.phrases.length + mods.length === 0 ? [<Box key="sheet-none"><Text color={THEME.body}>Nic nie pasuje.</Text></Box>] : []
  // Sections of the tab's sheet with a rule between each two (variant 3, Aneks F)
  return ruled('help', [
    <Box key="help-search" flexDirection="column">
      <Input key="search" label="Szukaj: " value={q} placeholder="np. backup albo status"
        onInput={(v) => s.setQuery(v)} onSubmit={(v) => s.setQuery(v)} />
      <Text key="help-keys" color={THEME.body}>{'Klawisze 1–6 przełączają zakładki, gdy wcześniej klikniesz w panel.'}</Text>
    </Box>,
    ...(ready.length ? [section('phrases-ready', 'phrases-ready', 'Fraza, która tylko czyta projekt, idzie do czatu od razu. Każda inna czeka na „Tak” na karcie.', ready)] : []),
    ...(toFill.length ? [section('phrases-fill', 'phrases-fill', 'Wpisz brakującą część, sprawdź podgląd i przygotuj kartę.', toFill)] : []),
    // The sheet folded by default (Łukasz 2026-10-15: "Zwinięta domyślnie"): the commands are the
    // commands tab's; a search unfolds it by itself
    ...(hit.commands.length ? [parts.folded('help', 'sheet', `${hit.commands.length} ${plural(hit.commands.length, 'komenda', 'komendy', 'komend')} z docs/KOMENDY.md — „Formularz” otwiera formularz na górze zakładki Komendy`,
      () => [<Box key="sheet-rows" flexDirection="column" gap={isGui ? 1 : 0}>{hit.commands.map(commandRow)}</Box>], false, 'sheet', q !== '')] : []),
    ...modsSection,
    ...none,
  ])
}
