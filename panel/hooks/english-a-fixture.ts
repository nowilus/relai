import { EN as COMMAND_WORDS } from './core/words-commands.mjs'
import { EN as DECISION_WORDS } from './core/words-decisions.mjs'
import { EN as FORM_WORDS } from './core/words-command-form.mjs'
import { EN as ACT_WORDS } from './core/words-pane-acts.mjs'
import { EN as LAUNCH_WORDS } from './core/words-launch.mjs'
import { EN as THEME_WORDS } from './core/words-theme.mjs'
import { EN as SESSION_WORDS } from './core/words-session-title.mjs'
import { FORMS, MOD_FORMS } from './core/commands.mjs'
import { ENGLISH, ENGLISH_PLANLESS, POLISH, POLISH_PLANLESS, STATUS_EN, englishWith } from './english-fixture'
import type { Screen } from './english-fixture'
import { CWD, P, RELAI, STATUS_X, has, open, statusOf } from './tabs-fixture'
import type { Host, Ui } from './tabs-fixture'
import { pressCommand } from './commands-fixture'

// Part A of step 2 (USPRAWNIENIA_PANELU E7): Commands, the forms, the cards and the line about what was sent.
// A screen the panel gains here is added to SCREENS; one that speaks English leaves NOT_YET, which ends empty.
// The pairs of the part's own files go into PAIRS: the guard learns from their Polish sides what is a Polish word.

export const press = (...keys: string[]) => async (ui: Ui) => { for (const key of keys) await ui.press({ key }) }
const isEnglish = (host: Host) => `${CWD}/docs/SETTINGS.md` in host.disk

// The guard plays a screen twice on one engine, English first: the second time a form may still stand open (its tile would
// close it) and the clean list may already be read (its button is then "again")
export async function openForm(ui: Ui, command: string) {
  await pressCommand(ui, command)
  if (!(await ui.find({ key: 'form' }))) await ui.press({ key: `cmd-${command}` })
}
const loadList = async (ui: Ui) => ui.press({ key: (await ui.find({ key: 'clean-load' })) ? 'clean-load' : 'clean-reload' })

// ---------- the projects of the cards ----------
const MODELS = '```\nlist-date: 2026-10-08\nstrong: Opus 5.6 | alias: opus | id: claude-opus-5-6\nbalanced: Sonnet 5.6 | alias: sonnet | id: claude-sonnet-5-6\n```\n'
const MODELS_AT = `${CWD}/.claude/relai/MODELE-claude-code.md`
const stagesPl = (...statuses: string[]) => statuses.map((status, i) => `| E${i + 1} | Etap numer ${i + 1} | ${status} | ${i === 1 ? '[PROMPT_ETAP_2.md](PROMPT_ETAP_2.md)' : '—'} | |`)
const polishWith = (statuses: string[], metric?: string) => ({ ...POLISH, [STATUS_X]: statusOf('PANEL_X', stagesPl(...statuses), metric) })
const stronger = (files: Record<string, string>, label: string) => ({ ...files, [MODELS_AT]: MODELS, [`${CWD}/docs/plany/PANEL_X/PROMPT_ETAP_2.md`]: `# P\n\n${label}: **Fable 5.2**\n` })
export const TASKS_EN = JSON.stringify([
  { id: 'a', title: 'Code', files: ['src/a.js'], dependsOn: [], role: 'coder', runtime: 'claude-code', model: '' },
  { id: 'b', title: 'Tests', files: ['test/a.test.js'], dependsOn: ['a'], role: 'tester', runtime: 'claude-code', model: 'opus' },
])
const TASKS_PL = TASKS_EN.replace('"Code"', '"Kod"').replace('"Tests"', '"Testy"')
export const RUN = '2026-10-09-goal'
const RUN_AT = `${CWD}/.claude/relai/work/CREW/${RUN}/zadania.json`
export const crew = (files: Record<string, string>, tasks: string) => ({ ...files, [RUN_AT]: tasks })

const reportOf = (names: [string, string], reason: string) => JSON.stringify({
  grupy: [{ id: 'work:E1', nazwa: names[0], bajty: 1048576, pozycje: [{}] }, { id: 'temp:relai', nazwa: names[1], bajty: 2097152, pozycje: [{}, {}] }],
  chronione: [{ wzgledna: '.claude/relai/work/PANEL_X/E2', chronione: { powod: reason } }, { wzgledna: '.claude/relai/x' }],
})
export const clean = (ui: Ui, host: Host) => async (report: 'full' | 'empty' | 'broken') => {
  host.clean = report === 'broken' ? 'junk' : report === 'empty' ? '{"grupy":[],"chronione":[]}'
    : isEnglish(host) ? reportOf(['closed stage E1', 'temp'], 'stage under way') : reportOf(['etap zamkniety E1', 'temp'], 'etap trwa')
  await openForm(ui, 'relai-clean')
  await loadList(ui)
}
export const cleanCardOf = async (ui: Ui, host: Host, said: 'confirm-yes' | 'confirm-no' | null) => {
  await clean(ui, host)('full')
  await ui.press({ key: 'clean-pick-work:E1' })
  await ui.press({ key: 'clean-prepare' })
  if (said) await ui.press({ key: said })
}

const openCrew = async (ui: Ui) => {
  if (!(await ui.find({ key: `crew-open-${RUN}` })) && !(await ui.find({ key: `crew-ok-${RUN}` }))) await ui.press({ key: 'fold-map:crew' })
  if (await ui.find({ key: `crew-open-${RUN}` })) await ui.press({ key: `crew-open-${RUN}` })
  await ui.press({ key: `crew-ok-${RUN}` })
}

// ---------- the forms ----------
const forms: Screen[] = [...FORMS, ...MOD_FORMS].map((f) => ({ name: `Form: /${f.command}`, tab: 'commands', reach: (ui: Ui) => openForm(ui, f.command) }))
/** A form with a choice made, so the fields that hang on it show. */
const moded = (command: string, field: string, value: string, more?: (ui: Ui) => Promise<unknown>): Screen => ({
  name: `Form: /${command} ${field}=${value}`, tab: 'commands', surfaces: ['desktop', 'terminal'],
  reach: async (ui: Ui) => { await openForm(ui, command); await ui.select({ key: `f-${field}`, value }); await more?.(ui) },
})
const typed = (command: string, key: string, text: string, field?: [string, string]): Screen => ({
  name: `Form: /${command} with a wrong ${key}`, tab: 'commands', surfaces: ['terminal'],
  reach: async (ui: Ui) => { await openForm(ui, command); if (field) await ui.select({ key: `f-${field[0]}`, value: field[1] }); await ui.input({ key: `f-${key}`, text }) },
})

const FIRST: Screen[] = [
  { name: 'Commands', tab: 'commands' },
  { name: 'Commands: the narrowest pane', tab: 'commands', columns: 31 },
  ...['work', 'know', 'care', 'mods'].map((g): Screen => ({ name: `Commands: group ${g}`, tab: 'commands', reach: async (ui) => { if (g !== 'work') await ui.press({ key: `fold-cmd:${g}` }) } })),
  { name: 'Commands: mods that are missing', tab: 'commands', commands: RELAI, reach: press('fold-cmd:mods') },
  { name: 'Commands: no command of RelAI', tab: 'commands', commands: ['relai-panel'] },
  { name: 'Commands: the narrowest pane with a group of mods', tab: 'commands', columns: 31, commands: RELAI, reach: press('fold-cmd:mods') },
  ...forms,
  { name: 'Form: the narrowest pane', tab: 'commands', columns: 31, reach: (ui) => openForm(ui, 'relai-stage') },
  { name: 'Form: a mod that is missing', tab: 'commands', commands: RELAI, reach: (ui) => openForm(ui, 'relai-cache-keeper') },
  { name: 'Form: a mod that is missing, its line copied', tab: 'commands', commands: RELAI, reach: async (ui) => { await openForm(ui, 'relai-browser'); await ui.press({ key: 'copy-install' }) } },
  { name: 'Form: a command the session lacks', tab: 'commands', commands: ['relai-panel'], reach: async (ui) => { await ui.press({ key: 'cmd-relai-prompt' }) } },
  { name: 'Form: a command sent', tab: 'commands', reach: async (ui) => { await openForm(ui, 'relai-tour'); await ui.press({ key: 'send' }) } },
  { name: 'Form: the prompt copied', tab: 'commands', reach: async (ui) => { await openForm(ui, 'relai-stage'); await ui.press({ key: 'copy' }) } },
  moded('relai-prompt', 'mode', 'on'), moded('relai-humanize', 'mode', 'ustawienia'), moded('relai-crew', 'mode', 'review'), moded('relai-crew', 'mode', 'rescue'),
  moded('relai-changelog', 'range', 'date'), moded('relai-changelog', 'range', 'version'), moded('relai-changelog', 'range', 'last'),
  ...['ttl', 'straznik', 'prog', 'alerty', 'progi', 'limit-warn', 'zwrot'].map((v) => moded('relai-cache-keeper', 'setting', v)),
  moded('relai-cache-keeper-keepwarm', 'mode', 'off'), moded('relai-cache-keeper-handoff', 'mode', 'dalej'),
  moded('relai-browser', 'action', 'describe'), moded('relai-browser', 'action', 'scale'), moded('relai-browser', 'action', 'min'),
  moded('relai-input-router', 'action', 'model'), moded('relai-effort', 'action', 'threshold'), moded('relai-effort', 'action', 'timeout'),
  moded('relai-research', 'action', 'deep'), moded('relai-research', 'action', 'model'),
  typed('relai-stage', 'topic', 'small letters'), typed('relai-stage', 'stage', '5'), typed('relai-changelog', 'date', 'yesterday', ['range', 'date']),
  typed('relai-cache-keeper', 'big', 'much', ['setting', 'prog']), typed('relai-prompt', 'text', 'off'), typed('relai-research', 'question', 'stats'),
  { name: 'Form: a text with a line break', tab: 'commands', surfaces: ['terminal'], reach: async (ui) => { await openForm(ui, 'relai-help'); await ui.input({ key: 'f-filter', text: 'a\nb' }) } },

  // Clean-up: the list, its failures and its card
  { name: 'Clean: the list', tab: 'commands', reach: (ui, host) => clean(ui, host)('full') },
  { name: 'Clean: a group picked', tab: 'commands', reach: async (ui, host) => { await clean(ui, host)('full'); await ui.press({ key: 'clean-pick-temp:relai' }) } },
  { name: 'Clean: nothing to clean', tab: 'commands', reach: (ui, host) => clean(ui, host)('empty') },
  { name: 'Clean: the report cannot be read', tab: 'commands', reach: (ui, host) => clean(ui, host)('broken') },
  { name: 'Card: clean-up', tab: 'commands', reach: (ui, host) => cleanCardOf(ui, host, null) },
  { name: 'Card: clean-up sent', tab: 'commands', reach: (ui, host) => cleanCardOf(ui, host, 'confirm-yes') },
  { name: 'Card: clean-up in a narrow pane', tab: 'commands', columns: 31, reach: (ui, host) => cleanCardOf(ui, host, null) },

  // The stage
  { name: 'Card: the start of a stage', tab: 'now', reach: press('now-start') },
  { name: 'Card: the start of a stage, narrow', tab: 'now', columns: 31, reach: press('now-start') },
  { name: 'Card: the stage sent', tab: 'now', reach: press('now-start', 'confirm-yes') },
  { name: 'Card: the stage refused', tab: 'now', reach: press('now-start', 'confirm-no') },
  { name: 'Card: a stage waiting, in progress', tab: 'now', reach: press('now-start') },
  { name: 'Card: a stage for a stronger model', tab: 'now', english: stronger(ENGLISH, 'Executor'), polish: stronger(POLISH, 'Wykonawca'), reach: press('now-start') },
  { name: 'Card: a list of models that is too old', tab: 'now', english: { ...ENGLISH, [MODELS_AT]: 'strong: Fable 5.2\n' }, polish: { ...POLISH, [MODELS_AT]: 'strong: Fable 5.2\n' }, reach: press('now-start') },
  { name: 'Card: no prompt of the stage', tab: 'now', english: englishWith(['COMPLETED 2026-12-20', 'COMPLETED 2026-12-21', 'READY TO START']), polish: polishWith(['ZREALIZOWANY 2026-12-20', 'ZREALIZOWANY 2026-12-21', 'GOTOWY DO STARTU']), reach: press('now-start') },
  { name: 'Card: a stage closed while it waited', tab: 'now', reach: async (ui, host) => {
    await ui.press({ key: 'now-start' })
    const at = isEnglish(host) ? STATUS_EN : STATUS_X
    host.disk[at] = host.disk[at]!.replace(/\*\*IN PROGRESS\*\*|W TOKU/, isEnglish(host) ? 'SKIPPED' : 'POMINIĘTY')
    await ui.press({ key: 'confirm-yes' })
  } },
  { name: 'Card: another plan active while it waited', tab: 'now', reach: async (ui, host) => {
    await ui.press({ key: 'now-start' })
    host.disk[`${CWD}/CLAUDE.md`] = isEnglish(host) ? '**Active plan:** none\n' : 'Aktywny plan: brak\n'
    await ui.press({ key: 'confirm-yes' })
  } },
  { name: 'Card: a stage from the form, a new session', tab: 'commands', reach: async (ui) => { await openForm(ui, 'relai-stage'); await ui.press({ key: 'prepare' }) } },
  { name: 'Card: a stage from the form, this session', tab: 'commands', reach: async (ui) => { await openForm(ui, 'relai-stage'); await ui.select({ key: 'f-chat', value: 'current' }); await ui.press({ key: 'prepare' }) } },
  { name: 'Card: a stage that is not there', tab: 'commands', reach: async (ui) => { await openForm(ui, 'relai-stage'); await ui.input({ key: 'f-stage', text: 'E9' }); await ui.press({ key: 'prepare' }) } },
  { name: 'Card: a plan that is not there', tab: 'commands', reach: async (ui) => { await openForm(ui, 'relai-stage'); await ui.input({ key: 'f-topic', text: 'NOWHERE' }); await ui.press({ key: 'prepare' }) } },

  // Plan, update, models
  { name: 'Card: a new plan', tab: 'now', english: ENGLISH_PLANLESS, polish: POLISH_PLANLESS, reach: press('plan-go') },
  { name: 'Card: a new plan sent', tab: 'now', english: ENGLISH_PLANLESS, polish: POLISH_PLANLESS, reach: press('plan-go', 'confirm-yes') },
  { name: 'Card: a new plan refused', tab: 'now', english: ENGLISH_PLANLESS, polish: POLISH_PLANLESS, reach: press('plan-go', 'confirm-no') },
  { name: 'Card: update', tab: 'commands', reach: async (ui) => { await openForm(ui, 'relai-update'); await ui.press({ key: 'prepare' }) } },
  { name: 'Card: update sent', tab: 'commands', reach: async (ui) => { await openForm(ui, 'relai-update'); await ui.press({ key: 'prepare' }); await ui.press({ key: 'confirm-yes' }) } },
  { name: 'Card: models', tab: 'commands', english: { ...ENGLISH, [MODELS_AT]: MODELS }, polish: { ...POLISH, [MODELS_AT]: MODELS }, reach: async (ui) => { await openForm(ui, 'relai-models'); await ui.press({ key: 'prepare' }) } },
  { name: 'Card: models without a list', tab: 'commands', reach: async (ui) => { await openForm(ui, 'relai-models'); await ui.press({ key: 'prepare' }) } },

  // The crew: reached on the Map, whose own words are part C's; the card is read above "Now"
  { name: 'Card: the crew', tab: 'map', surfaces: ['terminal'], english: crew(ENGLISH, TASKS_EN), polish: crew(POLISH, TASKS_PL), reach: async (ui) => { await openCrew(ui); await press('tab-now')(ui) } },
  { name: 'Card: the crew saved', tab: 'map', surfaces: ['terminal'], english: crew(ENGLISH, TASKS_EN), polish: crew(POLISH, TASKS_PL), reach: async (ui) => { await openCrew(ui); await press('confirm-yes', 'tab-now')(ui) } },
  { name: 'Card: the crew that started meanwhile', tab: 'map', surfaces: ['terminal'], english: crew(ENGLISH, TASKS_EN), polish: crew(POLISH, TASKS_PL), reach: async (ui, host) => {
    await openCrew(ui)
    host.disk[`${CWD}/.claude/relai/work/CREW/${RUN}/manifest.json`] = '{"tasks":[]}'
    await press('confirm-yes', 'tab-now')(ui)
  } },
]

const more: Screen[] = [
  { name: 'Card: a crew whose file moved while it waited', tab: 'map', surfaces: ['terminal'], english: crew(ENGLISH, TASKS_EN), polish: crew(POLISH, TASKS_PL), reach: async (ui, host) => {
    await openCrew(ui)
    host.disk[RUN_AT] = '[]'
    await press('confirm-yes', 'tab-now')(ui)
  } },
  { name: 'Card: a crew whose run has started', tab: 'map', surfaces: ['terminal'], english: { ...crew(ENGLISH, TASKS_EN), [`${CWD}/.claude/relai/work/CREW/${RUN}/manifest.json`]: '{"tasks":[]}' }, polish: { ...crew(POLISH, TASKS_PL), [`${CWD}/.claude/relai/work/CREW/${RUN}/manifest.json`]: '{"tasks":[]}' }, reach: async (ui) => {
    if (!(await ui.find({ key: `crew-open-${RUN}` }))) await ui.press({ key: 'fold-map:crew' })
    await press(`crew-open-${RUN}`, 'tab-now')(ui)
  } },
]

export const SCREENS: Screen[] = [...FIRST, ...more]
export const NOT_YET: string[] = []
// Said the same in both languages: the kind of a step, the words a command takes, the install line of a mod, and the
// names the fixtures write in both (a group of the clean-up report, a plan typed into the form)
const SAME_HERE = { _: 'newSession ttl straznik prog alerty progi zwrot install local temp nowhere MB coder tester b implementation submit' }
export const PAIRS: Readonly<Record<string, string>>[] = [COMMAND_WORDS, DECISION_WORDS, FORM_WORDS, ACT_WORDS, LAUNCH_WORDS, THEME_WORDS, SESSION_WORDS, SAME_HERE]
