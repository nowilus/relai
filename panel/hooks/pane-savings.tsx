// relai-panel: "Zaoszczędzone" on "Koszty" — what the enabled RelAI token-saving mods saved (plan MODY_OSZCZEDZANIA, E2;
// spec, section 4; one tab with the costs since USPRAWNIENIA_PANELU E6). A different measure from "Wydane": that part prices
// the session's work, this one counts what the mods kept Claude from reading, and no sum joins the two. Inside it two kinds
// stay apart (R6): measured — the helpers' cost from their own usage; estimated — the tokens saved, priced once at the main
// model's input price, always called an estimate. Sums in ./core/savings-view.mjs; limits.ts reads the ledger files.
// No `$` here (P-023 pkt 10).

import type { RenderChildren } from 'claude-code'
import { CARDS, hueOf, topOf } from './cost-rows'
import type { CostParts } from './cost-rows'
import { MOD_FORMS } from './core/commands.mjs'
import { MOD_ICONS } from './core/icons-mods.mjs'
import { PANEL_ICONS } from './core/icons-panel.mjs'
import { plural } from './core/measure.mjs'
import { FILTERS, savingsView } from './core/savings-view.mjs'
import { MOD_ICON_NAMES, THEME } from './core/theme.mjs'
import { usd } from './fmt'
import type { Ctx, Parts } from './pane-parts'
import type { TrailRow, TrailTile } from './trail-draw'

export type SavingsFilter = 'chat' | 'today' | 'all'

export type SavingsData = {
  records: object[]
  bad: number
  files: number
  error: string
  session: string
  mainModel: string | null
  lists: object[]
  isToday: (ts: string) => boolean
}

export type SavingsCtx = {
  filter: SavingsFilter
  setFilter: (f: SavingsFilter) => void
}

type View = ReturnType<typeof savingsView>

const FILTER_LABEL: Readonly<Record<SavingsFilter, string>> = { chat: 'Ta sesja', today: 'Dziś', all: 'Wszystko' }
const FILTER_WORDS: Readonly<Record<SavingsFilter, string>> = { chat: 'w tej sesji', today: 'dziś, we wszystkich sesjach', all: 'w całym rejestrze (14 dni)' }
// The milestone stands beside "Wydane" of this session, so another range is said with the figure
const COUNT_RANGE: Readonly<Record<SavingsFilter, string>> = { chat: '', today: ' · dziś', all: ' · 14 dni' }
const ACTION_WORDS: Readonly<Record<string, string>> = {
  shrink: 'zmniejszone obrazy', describe: 'obrazy opisane słowami', trim: 'odpowiedzi usług bez pustych pól', cut: 'skrócone odpowiedzi usług',
  notes: 'notatki zamiast długich tekstów', 'notes-memory': 'notatki użyte ponownie', 'route-changed': 'zmieniony model agenta', 'route-kept': 'model agenta bez zmiany',
  'route-failed': 'nieudany wybór modelu', effort: 'dobrany poziom wysiłku', 'research-plan': 'plan badania', 'research-quick': 'szybkie badanie', 'research-relevance': 'wybór źródeł', 'research-merge': 'połączone wyniki badania', 'research-auto': 'krótszy wynik badania', 'research-deep-part': 'część badania', 'research-deep-part-failed': 'nieudana część badania',
}

/** Every digit shown: the part's sum is checked against the ledger to the token (R6). */
export const exact = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
const signed = (n: number) => (n < 0 ? `−${usd(-n)}` : usd(n))
const nTokens = (n: number) => `${exact(n)} ${plural(n, 'token', 'tokeny', 'tokenów')}`
const nRecords = (n: number) => `${n} ${plural(n, 'zapis', 'zapisy', 'zapisów')}`
const nChanges = (n: number) => `${n} ${plural(n, 'zmiana', 'zmiany', 'zmian')}`

function tilesOf(v: View): TrailTile[] {
  const { helper, router } = v
  const tile = (key: string, icon: string, hue: TrailTile['hue'], label: string, value: string, note: string): TrailTile => ({ key, icon: PANEL_ICONS[icon]!, hue, label, value, note, go: '' })
  return [
    tile('sv-estimated', 'savings', 'green', 'Tyle Claude nie czytał', nTokens(v.saved), v.estimatedUsd === null ? 'szacunek, brak ceny' : `szacunek: ~${signed(v.estimatedUsd)}`),
    tile('sv-measured', 'working', 'amber', 'Koszt pomocników', helper.unpriced > 0 ? 'brak ceny' : usd(helper.calls === 0 ? 0 : helper.usd),
      helper.calls === 0 ? 'zmierzone, żaden nie pracował' : `zmierzone, ${helper.calls} ${plural(helper.calls, 'wywołanie', 'wywołania', 'wywołań')}`),
    ...(router.calls ? [tile('sv-router', 'calls', 'blue', 'Tańszy model agenta', router.unpriced > 0 ? 'brak ceny' : `~${signed(router.usd)}`, `zmierzone, ${nChanges(router.calls)}`)] : []),
    tile('sv-net', 'today', 'teal', 'Bilans', v.netUsd === null ? 'brak' : `~${signed(v.netUsd)}`, `szacunek: oszczędność ${router.calls ? 'i tańszy model ' : ''}minus pomocnicy`),
  ]
}

// How each figure was reckoned, in sentences: the exact tokens, the price taken, what is missing
function detailsOf(v: View, filter: SavingsFilter): { key: string, text: string, isBad?: boolean }[] {
  const { helper, router } = v
  const said = [
    { key: 'sv-count', text: `${nRecords(v.records)}, ${nTokens(v.saved)} mniej (szacunek) ${FILTER_WORDS[filter]}.` },
    { key: 'sv-how', text: `Szacunek: tokeny, których Claude nie musiał czytać, razy cena wejścia ${v.mainModel ?? 'modelu sesji'}, bez zniżki za pamięć podręczną.` },
    ...(helper.calls === 0 ? [] : [{ key: 'sv-helper', text: `Zmierzone: modele pomocnicze przeczytały ${nTokens(helper.in)} i napisały ${nTokens(helper.out)}${helper.unpriced > 0 ? `. Bez ceny w cenniku: ${helper.unpriced}` : ''}.` }]),
  ]
  if (router.calls === 0) return [...said, ...netOf(v)]
  const missing = [
    ...(router.noPrice > 0 ? [`Bez ceny modelu w cenniku: ${nRecords(router.noPrice)}.`] : []),
    ...(router.noCache > 0 ? [`Bez podziału na pamięć podręczną (starszy zapis): ${nRecords(router.noCache)}.`] : []),
  ]
  return [...said, router.unpriced > 0
    ? { key: 'sv-router-said', text: [`Model Router: ${nChanges(router.calls)} modelu agenta, różnicy nie liczę.`, ...missing].join(' ') }
    : { key: 'sv-router-said', text: `Model Router (zmierzone): ${nChanges(router.calls)} modelu agenta, te same tokeny na dwóch modelach: ~${signed(router.usd)}.`, isBad: router.usd < 0 },
  ...netOf(v)]
}
const netOf = (v: View) => (v.netUsd === null ? [{ key: 'sv-net-said', text: 'Bilansu nie ma: bez ceny któregoś modelu nie liczę, żeby nie zawyżyć.' }]
  : v.netUsd < 0 ? [{ key: 'sv-net-said', text: `Bilans jest ujemny: ~${signed(v.netUsd)}. W sumie mody więcej dołożyły, niż oszczędziły.`, isBad: true }]
  : v.router.calls > 0 ? [{ key: 'sv-net-said', text: 'Bilans to szacunek razem z różnicą z Model Routera, minus koszt pomocników.' }] : [])

/** The part: the number its milestone shows, and what it holds. */
export function savingsPart(c: Ctx, p: Parts, q: CostParts, d: SavingsData | null, s: SavingsCtx): { count: string, content: () => RenderChildren[] } {
  if (!d) return { count: 'nie wiadomo', content: () => [p.line('sv-unread', 'Nie udało się odczytać rejestru oszczędności. Otwórz zakładkę ponownie.', THEME.accentText)] }
  const v = savingsView(d.records, { filter: s.filter, session: d.session, isToday: d.isToday, mainModel: d.mainModel, lists: d.lists })
  const isEmpty = v.records === 0 && v.leftOut.count === 0 && v.helper.calls === 0
  return {
    count: isEmpty ? 'jeszcze nic' : v.estimatedUsd === null ? 'brak ceny' : `~${signed(v.estimatedUsd)}${COUNT_RANGE[s.filter]}`,
    content: () => savedContent(c, p, q, d, s, v, isEmpty),
  }
}

function savedContent(c: Ctx, p: Parts, q: CostParts, d: SavingsData, s: SavingsCtx, v: View, isEmpty: boolean): RenderChildren[] {
  const most = Math.max(1, ...v.byMod.map((r) => r.saved))
  const { shown, rest } = topOf(v.byMod, (r) => r.saved)
  const rows = shown.map((r, i): TrailRow => {
    const name = MOD_FORMS.find((f) => f.command === r.mod)?.title ?? r.mod
    return {
      icon: MOD_ICONS[MOD_ICON_NAMES[r.mod as keyof typeof MOD_ICON_NAMES] ?? ''] ?? PANEL_ICONS.savings!, hue: hueOf(i), name,
      note: `${ACTION_WORDS[r.action] ?? r.action} · ${nRecords(r.count)}`, end: [{ words: nTokens(r.saved), tone: 't' }], share: Math.max(0, r.saved) / most, label: `${name}: ${nTokens(r.saved)}`,
    }
  })
  const warnings = [
    ...(v.leftOut.count > 0 ? [`Odrzucone jako nieprawdopodobne: ${nRecords(v.leftOut.count)}, ${nTokens(v.leftOut.saved)}. Nie ma ich w sumie.`] : []),
    ...(d.bad > 0 ? [`Pominięte uszkodzone linie rejestru: ${d.bad}.`] : []),
    ...(d.error ? [d.error] : []),
  ]
  return [
    p.line('sv-about', 'Szacunek: tyle kosztowałby tekst, którego dzięki modom Claude nie musiał czytać. To inna miara niż „Wydane”.'),
    q.choice('sv-f', (FILTERS as readonly SavingsFilter[]).map((id) => ({ id, label: FILTER_LABEL[id] })), s.filter, s.setFilter),
    ...(isEmpty ? [p.line('sv-empty', d.files === 0 ? 'Rejestr jest pusty: żaden mod oszczędzania jeszcze nic nie zapisał.' : `Nic ${FILTER_WORDS[s.filter]}. Wybierz inny zakres.`)] : [q.tiles('sv-tiles', tilesOf(v))]),
    ...(rows.length ? [q.list('sv-row', rows)] : []),
    ...(rest.length ? [p.line('sv-more', `… jeszcze ${rest.length} razem ${nTokens(rest.reduce((all, r) => all + r.saved, 0))}. Lista pokazuje ${CARDS} największych.`)] : []),
    ...(isEmpty ? [] : detailsOf(v, s.filter).map((x) => p.line(x.key, x.text, x.isBad ? THEME.accentText : THEME.body))),
    ...warnings.map((w, i) => p.line(`sv-warn-${i}`, w, THEME.accentText)),
  ]
}
