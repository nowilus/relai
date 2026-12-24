// Test-only: the tile of a command, wherever it stands. "Komendy" keeps one group open at a time, so a test that wants
// a command's form opens the tab and its group first, as the person does.
type Ui = { find: (q: { key: string }) => Promise<unknown>, press: (q: { key: string }) => Promise<unknown> }

/** Shows the command's tile: the tab, then the group it stands in. False: no group has it. */
export async function showCommand(ui: Ui, command: string): Promise<boolean> {
  const isShown = async () => (await ui.find({ key: `cmd-${command}` })) !== undefined
  if (!(await ui.find({ key: 'group-featured' }))) await ui.press({ key: 'tab-commands' })
  for (const group of ['work', 'know', 'care', 'mods']) {
    if (await isShown()) return true
    await ui.press({ key: `fold-cmd:${group}` })
  }
  return isShown()
}

export async function pressCommand(ui: Ui, command: string): Promise<void> {
  if (!(await showCommand(ui, command))) throw new Error(`no tile of /${command}`)
  await ui.press({ key: `cmd-${command}` })
}
