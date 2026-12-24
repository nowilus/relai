import { describe } from 'claude-code/testing'
import { guard } from './english-fixture'
import type { Screen } from './english-fixture'
import type { Ui } from './tabs-fixture'

// Part B of step 2 (USPRAWNIENIA_PANELU E7): Costs with what was saved, the limits and the price list, and Documents.
// A screen the panel gains here is added to SCREENS; one that speaks English leaves NOT_YET, which ends empty.
// The pairs of the part's own files go into PAIRS: the guard learns from their Polish sides what is a Polish word.

const press = (...keys: string[]) => async (ui: Ui) => { for (const key of keys) await ui.press({ key }) }

const SCREENS: Screen[] = [
  { name: 'Costs', tab: 'costs' },
  { name: 'Costs: the narrowest pane', tab: 'costs', columns: 31 },
  { name: 'Costs: what was spent', tab: 'costs', reach: press('fold-costs:spent') },
  { name: 'Costs: what was saved', tab: 'costs', reach: press('fold-costs:saved') },
  { name: 'Documents', tab: 'docs' },
  { name: 'Documents: all of them', tab: 'docs', reach: press('docs-f-all') },
  { name: 'Documents: the narrowest pane', tab: 'docs', columns: 31 },
]

const NOT_YET: string[] = SCREENS.map((s) => s.name)
const PAIRS: Readonly<Record<string, string>>[] = []

describe('Costs and Documents', () => guard(SCREENS, NOT_YET, PAIRS))
