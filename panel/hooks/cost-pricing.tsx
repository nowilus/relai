// relai-panel: the price list on "Koszty" (E6 of PANEL_CLAUDE, R6, Aneks D; the trail look, USPRAWNIENIA_PANELU E6): its
// date and source, the warning of an old list, each model measured without a price, and one button to the card.
// No `$` here (P-023 pkt 10).

import type { RenderChildren } from 'claude-code'
import type { CostParts } from './cost-rows'
import { hueOf, restWords, topOf } from './cost-rows'
import { COMMAND_ICONS } from './core/icons-commands.mjs'
import { translator } from './core/lang.mjs'
import { PRICE_FILE, modelSaid, sourceSaid, unpricedWords } from './core/pricing.mjs'
import { THEME } from './core/theme.mjs'
import { EN } from './core/words-costs.mjs'
import type { CostData } from './data'
import type { Ctx, Parts } from './pane-parts'

const tr = translator(EN)
const models = (n: number) => tr.noun(n, 'model', 'modele', 'modeli')

/** What the list needs of the person: models without a price they did not turn down under this list, an old or a broken list. */
export function pricingNeeds(cd: CostData) {
  const { prices } = cd
  const unpriced = cd.unpriced.filter((u) => cd.muted[u.model] !== prices.date)
  const words = [
    ...(prices.error ? [tr`${prices.error} — liczę cennikiem wbudowanym`] : []),
    ...(prices.warning ? [prices.warning] : []),
    ...unpriced.map(unpricedWords),
  ]
  const short = unpriced.length ? tr`${unpriced.length} ${models(unpriced.length)} bez ceny` : prices.warning ? tr`stary` : prices.error ? tr`nieodczytany` : ''
  return { unpriced, quiet: cd.unpriced.length - unpriced.length, words, short, isNeeded: unpriced.length > 0 || prices.warning !== '' }
}

export function pricingSection(c: Ctx, p: Parts, q: CostParts, cd: CostData, prepare: () => void): RenderChildren[] {
  const { Box, Text } = c.el
  const { line } = p
  const pr = cd.prices
  const needs = pricingNeeds(cd)
  const most = Math.max(0.01, ...cd.models.map((m) => m.usd ?? 0))
  const { shown, rest } = topOf(cd.models, (m) => m.usd)
  return [
    <Box key="cost-pricing" flexDirection="column" gap={c.isGui ? 1 : 0}>
      {line('pr-date', tr`Cennik z ${pr.date} · ${sourceSaid(pr.source)}`, THEME.title, true)}
      {line('pr-how', pr.saved.length
        ? tr`Każde wywołanie liczone cennikiem obowiązującym w chwili pomiaru (${pr.lists.length} ${tr.noun(pr.lists.length, 'wersja', 'wersje', 'wersji')}). Nowa stawka nie zmienia kwot policzonych wcześniej.`
        : tr`Cennik wbudowany w panel. Aktualizacja zapisze datowaną wersję w pliku:`)}
      {/* A path has no place to wrap: in a narrow pane it is cut in the middle, as the documents' paths */}
      {pr.saved.length ? [] : [<Text key="pr-file" color={THEME.body} wrap="truncate-middle">{PRICE_FILE}</Text>]}
      {needs.words.map((w, i) => line(`pr-need-${i}`, `⚠ ${w}`, THEME.accentText))}
      {needs.quiet ? [line('pr-quiet', tr`${needs.quiet} ${models(needs.quiet)} bez ceny wyciszone do zmiany daty cennika`)] : []}
      <Box key="pr-act" flexDirection="row" flexWrap="wrap" gap={1}>
        {p.act('pr-update', needs.unpriced.length ? tr`Zaktualizuj cennik` : tr`Odśwież cennik`, 'again', needs.isNeeded ? 'main' : 'calm', prepare)}
      </Box>
      {line('pr-net', tr`Panel łączy się z siecią tylko tutaj: czyta stronę cennika Anthropic po „Tak” na karcie i zapisuje cennik po drugim „Tak”.`)}
      {/* The measured models of the whole project: where a saved price shows (live 2026-10-09: the session alone did not hold the model's records) */}
      {cd.models.length ? [
        line('pr-models-h', tr`Modele zmierzone w całym projekcie`, THEME.title, true),
        q.list('pr-m', shown.map((m, i) => ({
          icon: COMMAND_ICONS.models!, hue: hueOf(i), name: modelSaid(m.model), share: m.usd === null ? null : m.usd / most,
          note: `${tr.count(m.records, 'pomiar', 'pomiary', 'pomiarów')}${m.isPartial && m.usd !== null ? tr` · częściowo` : ''}`,
          end: [{ words: p.money(m.usd), tone: m.usd === null ? 'bad' as const : 't' as const }], label: `${modelSaid(m.model)}: ${p.money(m.usd)}`,
        }))),
        ...(rest.length ? [line('pr-m-more', restWords(rest))] : []),
      ] : []}
    </Box>,
  ]
}
