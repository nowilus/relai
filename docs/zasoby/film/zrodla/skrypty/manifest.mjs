// RelAI film: the facts about RelAI the film's own words use (src/teksty.ts) and the release report holds the film to
// (core/tools/release-checks.js, kontrole film-*). Each is counted from its source and stands as { wartosc, zrodlo }.
// The figures of the sample project are not here: src/dane/dzien.mjs. Run by skrypty/kotwica.mjs in the anchor's worktree.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../../../../..');
export const OUT = join(HERE, '../src/dane/manifest.json');

/** The tools RelAI has an adapter for, by the adapter's folder; an unknown folder stops the script. */
const TOOL_NAMES = Object.freeze({ 'claude-code': 'Claude Code', codex: 'Codex', cursor: 'Cursor' });

const fact = (/** @type {unknown} */ wartosc, /** @type {string} */ zrodlo) => ({ wartosc, zrodlo });

/**
 * The manifest from the texts and folders of the repository. Pure: the test of facts feeds changed copies through it.
 * @param {{ plugin: string, commands: string[], shown: string[], adapters: string[], bars: string[] }} input
 */
export function manifest({ plugin, commands, shown, adapters, bars }) {
  const { version } = JSON.parse(plugin);
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`plugin.json has no version: ${version}`);
  const missing = commands.filter((c) => !shown.includes(c));
  const foreign = shown.filter((c) => !commands.includes(c));
  if (missing.length || foreign.length) throw new Error(`the tab "Komendy" and the commands differ: missing ${missing.join(', ') || '-'}; foreign ${foreign.join(', ') || '-'}`);
  const unknown = adapters.filter((a) => !Object.hasOwn(TOOL_NAMES, a));
  if (unknown.length > 0) throw new Error(`adapters without a tool name: ${unknown.join(', ')}`);
  return {
    wersja: fact(version, '.claude-plugin/plugin.json, pole version'),
    komendy: fact(commands.length, 'adapters/claude-code/commands/*.md, liczba plików (te same co w zakładce „Komendy”: FEATURED i GROUPS w core/panel/theme.mjs)'),
    narzedzia: fact(adapters.length, 'adapters/*/, liczba adapterów'),
    narzedziaNazwy: fact(adapters.map((a) => TOOL_NAMES[/** @type {keyof typeof TOOL_NAMES} */ (a)]), 'adapters/*/, nazwy narzędzi adapterów'),
    paski: fact(bars.length, 'core/panel/theme.mjs, liczba pasm BAND'),
  };
}

const names = (/** @type {string} */ path, dirs = false) => readdirSync(path, { withFileTypes: true }).filter((e) => (dirs ? e.isDirectory() : e.isFile())).map((e) => e.name).sort();

/** What the manifest is made of, read from a repository. */
export async function wejscie(root = REPO) {
  const { BAND, FEATURED, GROUPS } = await import(pathToFileURL(join(root, 'core', 'panel', 'theme.mjs')).href);
  return {
    plugin: readFileSync(join(root, '.claude-plugin', 'plugin.json'), 'utf8'),
    commands: names(join(root, 'adapters', 'claude-code', 'commands')).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)),
    shown: [...new Set([...FEATURED, ...GROUPS.flatMap((/** @type {{ commands: string[] }} */ g) => g.commands)])],
    adapters: names(join(root, 'adapters'), true),
    bars: Object.keys(BAND),
  };
}

export const fromRepo = async (root = REPO) => manifest(await wejscie(root));
