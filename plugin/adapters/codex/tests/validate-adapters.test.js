'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');

// The folders of other branches and of stage work stay out of the copy: whole checkouts and browser profiles (P-097).
// Asked of the path inside this checkout, which may itself lie in .claude/worktrees
const LEFT_OUT = ['.git', '.claude/worktrees', '.claude/relai/work'];
const isCopied = (source) => {
  const inside = path.relative(ROOT, source).split(path.sep).join('/');
  return !LEFT_OUT.some((folder) => inside === folder || inside.startsWith(folder + '/'));
};

test('the repository copy leaves out other checkouts and stage work, and nothing else', () => {
  for (const out of ['.git', '.git/HEAD', '.claude/worktrees/x/README.md', '.claude/relai/work/P/E1/a.js']) assert.equal(isCopied(path.join(ROOT, out)), false, out);
  for (const kept of ['', '.gitignore', 'README.md', '.claude/relai/tools/test-scope.js', 'plugin/core/tools/validate-adapters.js']) assert.equal(isCopied(path.join(ROOT, kept)), true, kept);
});

test('validator rejects a manual duplicate of a core file and a faulty optional skill on a repository copy', (t) => {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-e7-validator-'));
  t.after(() => fs.rmSync(copy, { recursive: true, force: true }));
  fs.cpSync(ROOT, copy, { recursive: true, filter: isCopied });
  const duplicate = path.join(copy, 'plugin', 'adapters', 'codex', 'hooks', 'manual-core-copy.js');
  fs.copyFileSync(path.join(copy, 'plugin', 'core', 'process', 'session-signals.js'), duplicate);
  // LEKKA_INSTALACJA E3 (R5): a require that leaves plugin/ works here and is missing in an installed copy.
  fs.appendFileSync(path.join(copy, 'plugin', 'core', 'process', 'resume.js'), "\nconst outside = () => require('../../../site/package.json');\n");
  const market = path.join(copy, '.claude-plugin', 'marketplace.json');
  fs.writeFileSync(market, fs.readFileSync(market, 'utf8').replace('"source": "./plugin"', '"source": "./"'));
  // LEKKA_INSTALACJA E4: with "./" Codex reports success, copies the whole repository and finds no skill in it.
  const codexMarket = path.join(copy, '.agents', 'plugins', 'marketplace.json');
  fs.writeFileSync(codexMarket, fs.readFileSync(codexMarket, 'utf8').replace('"path": "./plugin"', '"path": "./"'));
  // SLOWNIK_RZEMIOSLA E2: an optional skill outside the manifest, with a description over the limit.
  const faulty = path.join(copy, 'plugin', 'core', 'optional-skills', 'faulty-skill');
  fs.mkdirSync(faulty);
  fs.writeFileSync(path.join(faulty, 'SKILL.md'), '---\nname: faulty-skill\ndescription: ' + 'x'.repeat(1025) + '\n---\nText.\n');

  const result = spawnSync(process.execPath, [path.join(copy, 'plugin', 'core', 'tools', 'validate-adapters.js')], {
    cwd: copy,
    encoding: 'utf8',
    windowsHide: true,
  });
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /manual-core-copy\.js/);
  assert.match(result.stderr, /MANIFEST rdzenia nie wymienia skilla opcjonalnego "faulty-skill"/);
  assert.match(result.stderr, /optional-skills\/faulty-skill\/SKILL\.md": description ma 1025 znakow/);
  assert.doesNotMatch(result.stderr, /craft-anchors/);
  assert.match(result.stderr, /sciezka poza pluginem: core\/process\/resume\.js: "\.\.\/\.\.\/\.\.\/site\/package\.json" wychodzi poza plugin/);
  assert.equal(result.stderr.match(/wychodzi poza plugin/g).length, 1, result.stderr);
  assert.match(result.stderr, /marketplace\.json \(relai\): zrodlo "\.\/" zamiast "\.\/plugin"/);
  assert.match(result.stderr, /marketplace Codeksa: zrodlo local "\.\/" zamiast local "\.\/plugin"/);
});

test('both marketplaces of this repository point at the plugin folder', () => {
  const read = (...parts) => JSON.parse(fs.readFileSync(path.join(ROOT, ...parts), 'utf8')).plugins.find((item) => item.name === 'relai').source;
  assert.equal(read('.claude-plugin', 'marketplace.json'), './plugin');
  assert.deepEqual(read('.agents', 'plugins', 'marketplace.json'), { source: 'local', path: './plugin' });
  assert.ok(fs.existsSync(path.join(ROOT, 'plugin', '.codex-plugin', 'plugin.json')));
});

test('validator rejects a version drift in the README banner or in STATE "Gdzie jesteśmy"', (t) => {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-e1-version-'));
  t.after(() => fs.rmSync(copy, { recursive: true, force: true }));
  fs.cpSync(ROOT, copy, { recursive: true, filter: isCopied });
  const run = () => spawnSync(process.execPath, [path.join(copy, 'plugin', 'core', 'tools', 'validate-adapters.js')], {
    cwd: copy,
    encoding: 'utf8',
    windowsHide: true,
  });

  const readme = path.join(copy, 'README.md');
  const readmeTxt = fs.readFileSync(readme, 'utf8');
  fs.writeFileSync(readme, readmeTxt.replace(/<em>Wersja \d+\.\d+\.\d+/, '<em>Wersja 9.9.9'));
  let result = run();
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /README\.md = 9\.9\.9/);
  fs.writeFileSync(readme, readmeTxt);

  const state = path.join(copy, 'docs', 'STATE.md');
  const stateTxt = fs.readFileSync(state, 'utf8');
  fs.writeFileSync(state, stateTxt.replace(/(## Gdzie jesteśmy[\s\S]*?)\b\d+\.\d+\.\d+\b/, '$19.9.8'));
  result = run();
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /docs\/STATE\.md = 9\.9\.8/);

  // Brak banera to blad, nie cisza (kontrola, ktora nie znalazla, czego pilnuje, nie sprawdza).
  fs.writeFileSync(readme, readmeTxt.replace(/<em>Wersja \d+\.\d+\.\d+/, '<em>Wydanie'));
  result = run();
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /README\.md: nie znaleziono numeru wersji/);
});
