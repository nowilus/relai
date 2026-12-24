// relai-panel: "Kontekst" on "Koszty" (USPRAWNIENIA_PANELU E6, Łukasz 2026-12-24): how full the conversation is, when Claude
// shortens it by itself, what takes the room and the three heaviest things in it. The cache belongs to relai-cache-keeper
// and is not told here. No `$` here (P-023 pkt 10).

import type { RenderChildren } from 'claude-code'
import { hueOf } from './cost-rows'
import type { CostParts } from './cost-rows'
import type { ContextThing, ContextUse } from './core/context-use.mjs'
import { COMMAND_ICONS } from './core/icons-commands.mjs'
import { pl, translator } from './core/lang.mjs'
import { PANEL_ICONS } from './core/icons-panel.mjs'
import { THEME } from './core/theme.mjs'
import { EN } from './core/words-context.mjs'
import type { PanelIcon } from './core/trail.mjs'
import { pct, tokens } from './fmt'
import type { Ctx, Parts } from './pane-parts'

const tr = translator(EN)

const ROW_ICON: Readonly<Record<string, PanelIcon | undefined>> = {
  messages: COMMAND_ICONS.prompt, system_prompt: PANEL_ICONS.core, system_tools: COMMAND_ICONS.update, mcp_tools: COMMAND_ICONS.branch,
  mcp_instructions: COMMAND_ICONS.branch, custom_agents: COMMAND_ICONS.crew, memory_files: PANEL_ICONS.docs, skills: COMMAND_ICONS.help,
}
const KIND: Readonly<Record<ContextThing['kind'], [string, PanelIcon | undefined]>> = {
  rules: [pl('plik z zasadami'), PANEL_ICONS.doc], tool: [pl('narzędzie: wywołania i wyniki'), COMMAND_ICONS.update], mcp: [pl('narzędzie z dołączonej usługi'), COMMAND_ICONS.branch],
  agent: [pl('opis agenta'), COMMAND_ICONS.crew], skill: [pl('opis umiejętności'), COMMAND_ICONS.help], person: [pl('w tej rozmowie'), COMMAND_ICONS.prompt], claude: [pl('w tej rozmowie'), COMMAND_ICONS.prompt],
}

const compactWords = (u: ContextUse) => (!u.isCompacting ? tr`Samo skracanie rozmowy jest wyłączone.`
  : u.compactAt === null ? '' : u.used >= u.compactAt ? tr`Claude skróci rozmowę przy najbliższej okazji.`
    : tr`Claude sam skróci rozmowę przy około ${tokens(u.compactAt)} (${pct(u.compactAt, u.window)}).`)

export function contextSection(c: Ctx, p: Parts, q: CostParts, u: ContextUse): RenderChildren[] {
  const { Box } = c.el
  const rowOf = (icon: PanelIcon | undefined, name: string, note: string, size: number, most: number, i: number) => ({
    icon: icon ?? PANEL_ICONS.page!, hue: hueOf(i), name, note, share: size / Math.max(1, most),
    end: [{ words: pct(size, u.window), tone: 't' as const }], label: `${name}: ${pct(size, u.window)}`,
  })
  return [
    <Box key="cost-context" flexDirection="column" gap={c.isGui ? 1 : 0}>
      {p.line('ctx-said', [tr`Zajęte około ${tokens(u.used)} z ${tokens(u.window)} tokenów.`, compactWords(u)].filter(Boolean).join(' '))}
      {q.list('ctx-row', u.rows.map((r, i) => rowOf(ROW_ICON[r.id], tr(r.name), tr`około ${tokens(r.tokens)} tokenów`, r.tokens, u.rows[0]!.tokens, i)))}
      {u.heaviest.length ? [
        p.line('ctx-top-h', tr`Najcięższe pozycje w środku`, THEME.title, true),
        // The person's messages and Claude's answers have names of our own; every other one is a file's or a tool's
        q.list('ctx-top', u.heaviest.map((x, i) => rowOf(KIND[x.kind][1], x.kind === 'person' || x.kind === 'claude' ? tr(x.name) : x.name, tr`${tr(KIND[x.kind][0])} · około ${tokens(x.tokens)}`, x.tokens, u.heaviest[0]!.tokens, i))),
      ] : []}
    </Box>,
  ]
}
