'use strict';

// Formularze komend modow w panelu (plan POPRAWKI_MODOW, E6, Aneks D). Kontrola na realnym
// materiale: kazde wywolanie $.command.register z kodu modow w repo (lista modow z marketplace,
// bez rdzenia relai i bez samego panelu) paruje sie z formularzem jeden do jednego, z opisem
// i argumentHint co do znaku. Aliasy (/cache, /keepwarm, /handoff, ckp-*) rejestruja sie nazwa
// ze zmiennej, wiec parser ich nie bierze — i tak ma byc. Druga strona: podlozona fikcyjna
// komenda, zmieniony opis i formularz bez komendy sa odrzucane.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const c = require('../commands.mjs');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const MARKET = path.join(ROOT, '.claude-plugin', 'marketplace.json');
const NOT_MODS = new Set(['relai', 'relai-panel']);

/** The mods of the marketplace: name and folder. */
function marketMods() {
  const m = JSON.parse(fs.readFileSync(MARKET, 'utf8'));
  return m.plugins.filter((p) => !NOT_MODS.has(p.name)).map((p) => ({ name: p.name, dir: path.join(ROOT, p.source) }));
}

/**
 * Registrations in one hooks module's source: $.command.register({ name, description, argumentHint })
 * with a literal or a const name, and the cache keeper's registerCommand($, name, description, hint).
 * A mod that speaks two languages writes the same Polish sentence as tr`...`: that source is what a
 * form carries, so both spellings are read.
 * @param {string} src
 */
function registrationsIn(src) {
  const consts = new Map([...src.matchAll(/const ([A-Z_]+) = '([^']+)'/g)].map((m) => [m[1], m[2]]));
  const text = "(?:'([^']*)'|tr`([^`]*)`)";
  const single = new RegExp(`\\$\\.command\\.register\\(\\{ name: (?:'([^']+)'|([A-Z_]+)), description: ${text}(?:, argumentHint: ${text})?`, 'g');
  const keeper = new RegExp(`registerCommand\\(\\$, '([^']+)', ${text}, ${text}\\)`, 'g');
  const out = [];
  for (const m of src.matchAll(single)) {
    const name = m[1] ?? consts.get(m[2] ?? '');
    if (name) out.push({ command: name, description: m[3] ?? m[4] ?? '', argumentHint: m[5] ?? m[6] ?? '' });
  }
  for (const m of src.matchAll(keeper)) {
    out.push({ command: m[1] ?? '', description: m[2] ?? m[3] ?? '', argumentHint: m[4] ?? m[5] ?? '' });
  }
  return out;
}

function hookFiles(dir) {
  const hooks = path.join(dir, 'hooks');
  return fs.readdirSync(hooks).filter((n) => /\.tsx?$/.test(n) && !/\.test\./.test(n)).map((n) => path.join(hooks, n));
}

function repoRegistrations() {
  return marketMods().flatMap((m) => hookFiles(m.dir).flatMap((f) => registrationsIn(fs.readFileSync(f, 'utf8')).map((r) => ({ ...r, mod: m.name }))));
}

test('every command a mod registers has its form, and every form its registration', () => {
  const regs = repoRegistrations();
  const r = c.checkModForms(regs);
  assert.deepEqual(r.rejected, [], `rejected ${r.rejected.length}`);
  assert.equal(r.paired, regs.length, `paired ${r.paired} of ${regs.length} registrations`);
  assert.equal(c.MOD_FORMS.length, regs.length, `forms ${c.MOD_FORMS.length}, registrations ${regs.length}`);
  assert.ok(regs.length >= 10, `only ${regs.length} registrations found: the parser missed some`);
  // Each form names the mod whose code registers its command
  for (const reg of regs) assert.equal(c.MOD_FORMS.find((f) => f.command === reg.command)?.mod, reg.mod, reg.command);
});

test('the mod list is the marketplace without relai and relai-panel, each mod with a form', () => {
  assert.deepEqual(c.MODS.map((m) => m.id).sort(), marketMods().map((m) => m.name).sort());
  for (const m of c.MODS) assert.ok(c.MOD_FORMS.some((f) => f.mod === m.id), `${m.id} has no form`);
});

test('a planted command without a form, a changed description and a form without a command are rejected', () => {
  const real = repoRegistrations();
  const planted = registrationsIn("await $.command.register({ name: 'relai-fikcja', description: 'Fikcja' })");
  assert.equal(planted.length, 1, 'the planted source must parse');
  const extra = c.checkModForms([...real, ...planted]);
  assert.deepEqual(extra.rejected, [{ command: 'relai-fikcja', reason: 'komenda bez formularza' }]);
  const changed = c.checkModForms(real.map((r) => (r.command === 'relai-effort' ? { ...r, description: r.description + ' x' } : r)));
  assert.deepEqual(changed.rejected, [{ command: 'relai-effort', reason: 'opis inny niż w rejestracji komendy' }]);
  const hint = c.checkModForms(real.map((r) => (r.command === 'relai-cache-keeper-handoff' ? { ...r, argumentHint: '[dalej|stop]' } : r)));
  assert.deepEqual(hint.rejected, [{ command: 'relai-cache-keeper-handoff', reason: 'argumentHint inny niż w rejestracji komendy' }]);
  const missing = c.checkModForms(real.filter((r) => r.command !== 'relai-mods'));
  assert.deepEqual(missing.rejected, [{ command: 'relai-mods', reason: 'formularz bez komendy' }]);
});

test('each install line stands verbatim in the mod README or, without one there, in the main README', () => {
  const main = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  for (const m of marketMods()) {
    const mod = c.MODS.find((x) => x.id === m.name);
    const own = path.join(m.dir, 'README.md');
    const text = fs.existsSync(own) && fs.readFileSync(own, 'utf8').includes('plugin install') ? fs.readFileSync(own, 'utf8') : main;
    assert.ok(mod && text.includes(mod.install), `${m.name}: "${mod?.install}" not in its README`);
  }
});

test('mod forms build the exact text the mod parser takes', () => {
  const f = (cmd) => /** @type {any} */ (c.formOf(cmd));
  assert.equal(c.buildCommand(f('relai-browser'), { action: 'describe', model: 'claude-haiku-5-5' }).text, '/relai-browser describe claude-haiku-5-5');
  assert.equal(c.buildCommand(f('relai-browser'), { action: 'scale', scale: '0.5' }).text, '/relai-browser scale 0.5');
  assert.equal(c.buildCommand(f('relai-input-router'), { action: 'off connector' }).text, '/relai-input-router off connector');
  assert.equal(c.buildCommand(f('relai-input-router'), { action: 'model', model: 'claude-haiku-5-5' }).text, '/relai-input-router model claude-haiku-5-5');
  assert.equal(c.buildCommand(f('relai-research'), { action: 'deep', deepQuestion: 'jak działa X' }).text, '/relai-research deep jak działa X');
  assert.equal(c.buildCommand(f('relai-research'), {}).text, '/relai-research');
  assert.equal(c.buildCommand(f('relai-cache-keeper'), { setting: 'ttl', ttl: '60' }).text, '/relai-cache-keeper ttl 60');
  assert.equal(c.buildCommand(f('relai-cache-keeper'), { setting: 'limit-warn-week' }).text, '/relai-cache-keeper limit-warn-week');
  assert.equal(c.buildCommand(f('relai-cache-keeper-keepwarm'), { hours: '3' }).text, '/relai-cache-keeper-keepwarm 3');
  assert.equal(c.buildCommand(f('relai-agents'), {}, 'relai-progress:relai-agents').text, '/relai-progress:relai-agents');
  // Values the parser refuses are refused here first
  assert.equal(c.buildCommand(f('relai-cache-keeper'), { setting: 'limit-warn', limit: '100' }).isOk, false);
  assert.equal(c.buildCommand(f('relai-research'), { action: 'deep' }).isOk, false);
  assert.equal(c.buildCommand(f('relai-browser'), { action: 'scale', scale: 'pół' }).isOk, false);
  // Review 2026-12-03: values the keeper's applySetting refuses, a question the research parser reads as a setting
  assert.equal(c.buildCommand(f('relai-cache-keeper'), { setting: 'prog', big: '0k' }).isOk, false);
  assert.equal(c.buildCommand(f('relai-cache-keeper'), { setting: 'prog', big: '150k' }).text, '/relai-cache-keeper prog 150k');
  assert.equal(c.buildCommand(f('relai-cache-keeper'), { setting: 'progi', warn: '99' }).isOk, false);
  assert.equal(c.buildCommand(f('relai-cache-keeper'), { setting: 'progi', warn: '10,5' }).text, '/relai-cache-keeper progi 10,5');
  for (const q of ['off', 'stats', 'model x', 'deep x']) assert.equal(c.buildCommand(f('relai-research'), { question: q }).isOk, false, q);
  assert.equal(c.buildCommand(f('relai-research'), { question: 'offline maps' }).text, '/relai-research offline maps');
  assert.equal(c.buildCommand(f('relai-research'), { action: 'deep', deepQuestion: 'model x' }).isOk, false);
});

test('the relai-effort form offers every action of its parser, with the values settings.ts allows', () => {
  const form = /** @type {any} */ (c.formOf('relai-effort'));
  const settings = fs.readFileSync(path.join(ROOT, 'effort', 'hooks', 'settings.ts'), 'utf8');
  const allowed = (name) => {
    const list = settings.match(new RegExp('export const ' + name + ' = \\[([^\\]]+)\\]'));
    assert.ok(list, `${name} not found in settings.ts`);
    return (list[1] ?? '').split(',').map((v) => v.trim());
  };
  const optionsOf = (key) => form.fields.find((x) => x.key === key)?.options.map((o) => o.value);
  assert.deepEqual(optionsOf('action'), ['', 'on', 'off', 'ask', 'auto', 'mute', 'unmute', 'back', 'threshold', 'timeout', 'pane']);
  assert.deepEqual([...(optionsOf('threshold') ?? [])].sort(), allowed('THRESHOLDS').sort());
  assert.deepEqual([...(optionsOf('timeout') ?? [])].sort(), allowed('TIMEOUTS').sort());
  for (const action of ['mute', 'unmute', 'back']) assert.equal(c.buildCommand(form, { action }).text, `/relai-effort ${action}`);
  assert.equal(c.buildCommand(form, {}).text, '/relai-effort');
  assert.equal(c.buildCommand(form, { action: 'threshold', threshold: '1000' }).text, '/relai-effort threshold 1000');
  assert.equal(c.buildCommand(form, { action: 'timeout', timeout: '0' }).text, '/relai-effort timeout 0');
  // The first option of each list is the mod's default, so an untouched list changes nothing
  assert.equal(c.buildCommand(form, { action: 'threshold' }).text, '/relai-effort threshold 600');
  assert.equal(c.buildCommand(form, { action: 'timeout' }).text, '/relai-effort timeout 3');
  assert.equal(c.buildCommand(form, { action: 'threshold', threshold: '599' }).isOk, false);
});

test('a RelAI form and a mod form never share a command name', () => {
  for (const m of c.MOD_FORMS) assert.equal(c.FORMS.some((f) => f.command === m.command), false, m.command);
  assert.equal(c.modOf('relai-cache-keeper-handoff')?.id, 'relai-cache-keeper');
  assert.equal(c.modOf('relai-tour'), undefined);
});
