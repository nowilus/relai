// relai-panel: the "Koszty" tab (E3, E4, E6 of PANEL_CLAUDE; one tab with the savings, in the trail look, since
// USPRAWNIENIA_PANELU E6). From the top: the scene (the session's cost, the limits, the cache), "Wydane" — the session's
// measured requests at API prices, never the subscription's bill — then "Zaoszczędzone", a measure of its own (R6: no sum
// joins the two), the limits, what fills the conversation, the price list. Each part stands under its milestone with its key
// number and one is open at a time, as the groups of "Komendy": all at once are 505 k characters of a tree, and the app
// draws 280 k. A session that kept the old "Oszczędności" tab opens that part. A gap is said in words and the sum called
// partial, never a zero.
// The sections: cost-calls, cost-limits, cost-pricing, pane-savings, pane-context. No `$` here (P-023 pkt 10).

import type { RenderChildren } from 'claude-code'
import { callsSection } from './cost-calls'
import { LIMIT_NAME, limitsSection } from './cost-limits'
import type { LimitWindow, LimitsCtx } from './cost-limits'
import { pricingNeeds, pricingSection } from './cost-pricing'
import { PART_NAMES, callsAndShare, costParts, foldsFor, hueOf, openOf, restWords, topOf } from './cost-rows'
import type { CostParts } from './cost-rows'
import type { ContextUse } from './core/context-use.mjs'
import { COMMAND_ICONS } from './core/icons-commands.mjs'
import { PANEL_ICONS } from './core/icons-panel.mjs'
import { MAIN_LABEL, gapsInWords, plural } from './core/measure.mjs'
import type { Group } from './core/measure.mjs'
import { sceneCosts } from './core/scene-costs.mjs'
import type { CostObject } from './core/scene-costs.mjs'
import { THEME } from './core/theme.mjs'
import type { PanelIcon } from './core/trail.mjs'
import type { CostData } from './data'
import { clock, pct, tokens, usd } from './fmt'
import { contextSection } from './pane-context'
import type { Ctx, Parts, TabView } from './pane-parts'
import { savingsPart } from './pane-savings'
import type { SavingsCtx, SavingsData } from './pane-savings'
import type { TrailTile } from './trail-draw'

const LATE_MS = 2 * 60_000 // a panel that began this much after the session missed part of it
const [FEW, SOME] = [0.1, 0.3] // of a limit left: red under the first, amber under the second

export type CostsCtx = {
  costs: CostData
  // The engine's counter, and when the session and the panel's measuring began
  session: { costUsd: number | null, startedAt: number, loadedAt: number }
  limits: LimitsCtx
  savings: SavingsData | null // null: the ledger could not be read
  savingsUi: SavingsCtx
  isSavedKept: boolean // the kept tab is the old "Oszczędności" (section 8 of the plan)
  setFolds: (folds: Record<string, boolean>) => void
  context: ContextUse | null // null: this engine does not tell it, and the section is left out
  preparePricing: () => void
}

const day = (at: number) => { const d = new Date(at); return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}` }
const nTurns = (n: number) => `${n} ${plural(n, 'tura', 'tury', 'tur')}`
const agentName = (label: string) => (label === MAIN_LABEL ? 'Główna rozmowa' : label.replace(/^subagent /, 'Agent '))

const engineOf = (s: CostsCtx) => (Number.isFinite(s.session.costUsd) ? s.session.costUsd : null)
/** The session's cost: the engine's counter, else what the panel measured. */
const costOf = (s: CostsCtx) => engineOf(s) ?? (s.costs.report.records ? s.costs.report.total.usd : null)

function objectsOf(s: CostsCtx): CostObject[] {
  const cost = costOf(s)
  const { report, effect, prices } = s.costs
  const limit = (w: LimitWindow, label: string): CostObject[] => {
    const { used, resets } = s.limits.now[w]
    if (used === null) return []
    const left = Math.max(0, 100 - used) / 100
    const isPast = s.limits.rows !== null && used >= s.limits.rows[w].value
    return [{ key: w, left, tone: isPast || left < FEW ? 'bad' : left < SOME ? 'mid' : 'ok', value: `${Math.round(left * 100)} %`, label, title: `${LIMIT_NAME[w]}: zostało ${Math.round(left * 100)} %${resets ? `, ${resets}` : ''}` }]
  }
  const cached = pct(effect.fromCache, 1)
  return [
    ...(cost === null ? [] : [{ key: 'cost' as const, left: 1, tone: 'ok' as const, value: usd(cost), label: 'ta sesja', title: `Koszt tej sesji: ${usd(cost)}, ${engineOf(s) === null ? `zmierzony przez panel według cennika API z ${prices.date}` : 'kwota z Claude Code'}` }]),
    ...limit('five', 'limit 5 h'),
    ...limit('week', 'tydzień'),
    ...(report.records && effect.inputTokens ? [{ key: 'cache' as const, left: effect.fromCache, tone: effect.fromCache < SOME ? 'mid' as const : 'ok' as const, value: cached, label: 'z cache', title: `Z pamięci podręcznej (cache): ${cached} tekstu wysłanego do Claude` }] : []),
  ]
}

// The engine's counter beside the panel's measure: why the two differ, in one sentence
function engineWords(s: CostsCtx): string {
  const { report: rep, records } = s.costs
  const { startedAt, loadedAt } = s.session
  const engine = engineOf(s)
  if (engine === null) return rep.records ? 'Claude Code nie podał kosztu tej sesji, więc to suma zmierzona przez panel.' : 'Claude Code nie podał kosztu tej sesji, a panel jeszcze nic nie zmierzył.'
  if (rep.records === 0) return 'Kwota z Claude Code. Panel jeszcze nic nie zmierzył, więc nie pokaże, na co poszła.'
  const apart = engine - (rep.total.usd ?? 0)
  const close = Math.max(0.01, engine * 0.01)
  if (apart <= -close) return `Kwota z Claude Code. Panel zmierzył o ${usd(-apart)} więcej.`
  const rest = Math.max(0, apart)
  if (rest < close) return 'Kwota z Claude Code zgadza się z pomiarem panelu.'
  // Late only when measuring really began after the session (a mod loaded mid-session): a panel there from
  // the start explains the rest by requests outside the conversation
  const since = records.reduce((least, r) => Math.min(least, r.at), Infinity)
  const isLate = startedAt > 0 && loadedAt - startedAt > LATE_MS && since - startedAt > LATE_MS
  return isLate ? `Kwota z Claude Code. Panel mierzy od ${clock(since)}, więc ${usd(rest)} z wcześniejszych tur jest bez rozbicia.`
    : `Kwota z Claude Code. ${usd(rest)} to wywołania poza rozmową (tytuł sesji, inne dodatki), bez rozbicia.`
}

function tilesOf(p: Parts, cd: CostData): TrailTile[] {
  const { report: rep, effect: fx, project: pr, series } = cd
  const tile = (key: string, icon: string, hue: TrailTile['hue'], label: string, value: string, note: string): TrailTile => ({ key, icon: PANEL_ICONS[icon]!, hue, label, value, note, go: '' })
  return [
    ...(rep.records ? [
      tile('cost-total', 'calls', 'amber', 'Zmierzone przez panel', p.money(rep.total.usd), `${rep.total.isPartial ? 'suma częściowa, ' : ''}${p.nCalls(rep.total.records)}, ${nTurns(series.length)}`),
    ] : []),
    // Without one priced request there is nothing to say of the cache: no zero in its place
    ...(rep.records && fx.inputTokens ? [tile('cost-cache', 'cachehit', 'teal', 'Z pamięci podręcznej', pct(fx.fromCache, 1), `oszczędność ${usd(Math.max(0, fx.noCacheUsd - fx.paidUsd))}`)] : []),
    tile('cost-project', 'project', 'blue', 'Cały projekt', pr.sessions ? p.money(pr.usd) : 'nic', pr.sessions ? `${pr.sessions} ${plural(pr.sessions, 'sesja', 'sesje', 'sesji')} z pomiarem${pr.since ? ` od ${day(pr.since)}` : ''}` : 'brak pomiarów w tym projekcie'),
    ...(pr.sessions ? [tile('cost-today', 'today', 'green', 'Dzisiaj', pr.todaySessions ? p.money(pr.todayUsd) : 'nic', 'sesje zaczęte dziś')] : []),
  ]
}

type Ranked = { key: string, name: string, g: Group }

// Groups as a list: the dearest first, a press opens what one is made of
function ranked(c: Ctx, p: Parts, q: CostParts, key: string, icon: PanelIcon, all: readonly Ranked[], total: number, opens: string | null): RenderChildren[] {
  const { shown, rest } = topOf(all, (r) => r.g.usd)
  const most = Math.max(0.01, ...shown.map((r) => r.g.usd ?? 0))
  const isOpen = (r: Ranked) => opens !== null && c.isUnfolded(`costs:${opens}:${r.key}`, false)
  return [
    q.list(key, shown.map((r, i) => {
      const note = callsAndShare(r.g.usd === null ? null : pct(r.g.usd, total), r.g, p.nCalls(r.g.records))
      return {
        icon, hue: hueOf(i), name: r.name, note, share: r.g.usd === null ? null : r.g.usd / most, end: [{ words: p.money(r.g.usd), tone: r.g.usd === null ? 'bad' as const : 't' as const }],
        label: `${r.name}: ${p.money(r.g.usd)}, ${note}. ${isOpen(r) ? 'Zwiń' : 'Z czego'}`,
        ...(opens === null ? {} : { isOpen: isOpen(r), press: () => c.fold(`costs:${opens}:${r.key}`, false) }),
      }
    })),
    ...shown.flatMap((r, i) => (isOpen(r) ? [q.partWords(`${key}-${i}-parts`, { ...r.g, label: r.name })] : [])),
    ...(rest.length ? [p.line(`${key}-more`, restWords(rest.map((r) => r.g)))] : []),
  ]
}

const stagesOf = ({ stages: sc }: CostData): Ranked[] => [
  ...sc.rows.map((r) => ({ key: r.tag, name: r.tag.replace('/', ' · '), g: r.group })),
  ...(sc.outside.group.records > 0 ? [{ key: 'outside', name: 'Praca poza etapem', g: sc.outside.group }] : []),
  ...(sc.untagged.group.records > 0 ? [{ key: 'untagged', name: 'Bez zapisanego etapu', g: sc.untagged.group }] : []),
]

function stagesSection(c: Ctx, p: Parts, q: CostParts, cd: CostData): RenderChildren[] {
  const rows = stagesOf(cd)
  const sum = rows.reduce((all, r) => all + (r.g.usd ?? 0), 0) // every row, the drawn and the rest
  const total = cd.stages.total.usd ?? 0
  const { isWhole } = cd.stages
  return [
    ...ranked(c, p, q, 'cost-stages', COMMAND_ICONS.stage!, rows, total, null),
    p.line('cost-stages-check', cd.stages.total.usd === null ? 'Żaden etap nie ma ceny w cenniku, więc nie ma czego zsumować.' : isWhole ? `Razem ${usd(sum)}, tyle samo co suma sesji.` : `Razem ${usd(sum)}, a suma sesji to ${usd(total)}: błąd przypisania do etapów.`, isWhole ? THEME.body : THEME.accentText),
  ]
}

// "Wydane" split one way at a time; the folds of 0.26.1 ("costs:stages" and the rest) say which
const SPLIT = 'costs:'
const SPLITS = [{ id: 'stages', label: 'Etapy' }, { id: 'models', label: 'Modele' }, { id: 'agents', label: 'Agenci' }, { id: 'parts', label: 'Rodzaj tekstu' }, { id: 'turns', label: 'W czasie' }] as const
type Split = (typeof SPLITS)[number]['id']
const SPLIT_IDS = SPLITS.map((x) => x.id)

function splitOf(c: Ctx, p: Parts, q: CostParts, cd: CostData, split: Split): RenderChildren[] {
  const { report: rep, series, calls } = cd
  const total = rep.total.usd ?? 0
  const most = Math.max(0.01, ...PART_NAMES.map(([k]) => rep.total.parts[k]))
  const partUsd = (k: (typeof PART_NAMES)[number][0]) => p.money(rep.total.usd === null ? null : rep.total.parts[k])
  if (split === 'stages') return stagesSection(c, p, q, cd)
  if (split === 'models') return ranked(c, p, q, 'cost-models', COMMAND_ICONS.models!, rep.byModel.map((g) => ({ key: g.label, name: g.label, g })), total, 'models')
  if (split === 'agents') return ranked(c, p, q, 'cost-agents', COMMAND_ICONS.crew!, rep.byAgent.map((g) => ({ key: g.label, name: agentName(g.label), g })), total, 'agents')
  if (split === 'turns') return callsSection(c, p, series, calls)
  return [q.list('cost-parts', PART_NAMES.map(([k, name, short], i) => ({
    icon: PANEL_ICONS.costs!, hue: hueOf(i), name, note: `${short} · ${tokens(rep.total[k])} tokenów`, share: rep.total.usd === null ? null : rep.total.parts[k] / most,
    end: [{ words: partUsd(k), tone: rep.total.usd === null ? 'bad' as const : 't' as const }], label: `${name}: ${partUsd(k)}`,
  })))]
}

function spentPart(c: Ctx, p: Parts, q: CostParts, s: CostsCtx): RenderChildren[] {
  const { costs: cd } = s
  const { effect: fx, prices } = cd
  const hasRecords = cd.report.records > 0
  const split = openOf(c, SPLIT, SPLIT_IDS, 'stages') ?? 'stages'
  return [
    p.line('cost-engine', engineWords(s)),
    q.tiles('cost-tiles', tilesOf(p, cd)),
    p.line('cost-said', `Kwoty według cennika API z ${prices.date}. To nie jest rachunek z abonamentu.${hasRecords && fx.inputTokens ? ` Za tekst wysłany do Claude wyszło ${usd(fx.paidUsd)} zamiast ${usd(fx.noCacheUsd)} bez pamięci podręcznej.` : ''}`),
    ...(hasRecords ? [
      p.line('cost-split-h', 'Na co poszło w tej sesji', THEME.title, true),
      q.choice('cost-split', SPLITS, split, (id) => s.setFolds(foldsFor(SPLIT, SPLIT_IDS, id))),
      ...splitOf(c, p, q, cd, split),
    ] : []),
  ]
}

// What is wrong with the figures stands above every part, whichever is open
function notesOf(c: Ctx, s: CostsCtx): RenderChildren[] {
  const { costs: cd } = s
  const { Box, Text } = c.el
  const needs = pricingNeeds(cd)
  const { unpriced } = cd.report
  const report = unpriced.length > 2 ? { ...cd.report, unpriced: [unpriced.join(', ')] } : cd.report // many models: one line, not one each
  const notes = [
    ...(cd.writeError ? [['write-error', `Nie zapisano pomiarów do ${cd.writeError}. Kolejna próba przy następnym zapisie, kwoty tej sesji są w pamięci panelu.`] as const] : []),
    ...gapsInWords(report).map((w, i) => [`gap-${i}`, w] as const),
    ...(cd.stages.isWhole ? [] : [['stages-off', 'Suma etapów nie zgadza się z sumą sesji: błąd przypisania.'] as const]),
    ...(needs.isNeeded ? [['pricing-needs', `Cennik wymaga uwagi: ${needs.short}. Otwórz „Cennik” na dole.`] as const] : []),
  ]
  return notes.length ? [<Box key="cost-notes" flexDirection="column">{notes.map(([key, w]) => <Box key={key}><Text color={THEME.accentText}>{`⚠ ${w}`}</Text></Box>)}</Box>] : []
}

const PART = 'costs:part:'
const PART_IDS = ['spent', 'saved', 'limits', 'context', 'pricing'] as const
type PartId = (typeof PART_IDS)[number]

/** The use of both windows for the milestone of "Limity planu"; a narrow pane keeps the first. */
const limitCount = ({ now }: LimitsCtx) => ([['five', 'zostało'], ['week', 'w tygodniu']] as const)
  .flatMap(([w, short]) => { const { used } = now[w]; return used === null ? [] : [`${short} ${Math.max(0, 100 - used)} %`] }).join(' · ')

export function costsTab(c: Ctx, p: Parts, s: CostsCtx): TabView {
  const q = costParts(c, p)
  const { costs: cd, context } = s
  const { rows } = s.limits
  const objects = objectsOf(s)
  const cost = costOf(s)
  const saved = savingsPart(c, p, q, s.savings, s.savingsUi)
  const open = s.isSavedKept ? 'saved' : openOf(c, PART, PART_IDS, 'spent')
  const part = (id: PartId, icon: PanelIcon, title: string, count: string, content: () => RenderChildren[]) =>
    q.part(id, icon, title, count, id === open, () => s.setFolds(foldsFor(PART, PART_IDS, id === open ? null : id)), content)
  return {
    scene: (most) => p.draw.scene(sceneCosts({ px: p.px, objects, most }), objects.length ? `${objects.map((x) => x.title).join('. ')}.` : 'Nie ma jeszcze czego pokazać.', true),
    body: [
      ...notesOf(c, s),
      part('spent', PANEL_ICONS.costs!, 'Wydane', cost === null ? 'nie wiadomo' : usd(cost), () => spentPart(c, p, q, s)),
      part('saved', PANEL_ICONS.savings!, 'Zaoszczędzone', saved.count, saved.content),
      ...(rows ? [part('limits', PANEL_ICONS.now!, 'Limity planu', limitCount(s.limits), () => limitsSection(c, p, s.limits, rows))] : []),
      ...(context ? [part('context', PANEL_ICONS.page!, 'Kontekst', `zajęte ${pct(context.used, context.window)}`, () => contextSection(c, p, q, context))] : []),
      part('pricing', PANEL_ICONS.doc!, 'Cennik', pricingNeeds(cd).short || `z ${cd.prices.date}`, () => pricingSection(c, p, q, cd, s.preparePricing)),
    ],
  }
}
