// The closing set: every command of `test-scope.js plan --zamkniecie` but Strona and Film (D-97), each one recorded.
// The heavy mods one after another, the light suites side by side (P-092).
import { execFileSync, spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const D = process.argv[2]; // the stage's work folder: node zamkniecie.mjs <folder>
if (!D) throw new Error('usage: node zamkniecie.mjs <folder>');
const TOOL = '.claude/relai/tools/test-scope.js';
let plan = '';
try { plan = execFileSync('node', [TOOL, 'plan', '--zamkniecie'], { encoding: 'utf8' }); } catch (e) { plan = e.stdout; }
const all = plan.split('\n').filter((l) => l.startsWith('  [jednostkowe')).map((l) => {
  const [head, sections] = l.replace(/^ {2}\[[^\]]*\] /, '').split(/ {3}# sekcje: /);
  return { command: head, sections: sections.trim() };
}).filter((c) => !['Strona', 'Film'].includes(c.sections));
const run = (c, i) => new Promise((done) => {
  const p = spawn('bash', ['-c', c.command], { env: process.env });
  let out = '';
  p.stdout.on('data', (d) => { out += d; });
  p.stderr.on('data', (d) => { out += d; });
  p.on('close', (code) => {
    writeFileSync(`${D}/z${i}.txt`, out);
    const n = (k) => Number([...out.matchAll(new RegExp(`^(?:ℹ ${k} (\\d+)|\\s*(\\d+) ${k})\\s*$`, 'gm'))].map((m) => m[1] ?? m[2]).pop() ?? NaN);
    done({ ...c, i, code, pass: n('pass'), fail: n('fail') });
  });
});
const isHeavy = (c) => /plugin test (panel|cache-keeper)$/.test(c.command);
const light = all.map((c, i) => [c, i]).filter(([c]) => !isHeavy(c));
const results = [];
for (const [c, i] of all.map((c, i) => [c, i]).filter(([c]) => isHeavy(c))) results.push(await run(c, i));
for (let k = 0; k < light.length; k += 4) results.push(...await Promise.all(light.slice(k, k + 4).map(([c, i]) => run(c, i))));
let [pass, fail] = [0, 0];
for (const r of results) {
  execFileSync('node', [TOOL, 'record', '--rodzaj', 'jednostkowe', '--sekcje', r.sections, '--komenda', r.command, '--kod', String(r.code)]);
  pass += r.pass || 0; fail += r.fail || 0;
  console.log(`${r.code} | ${r.sections} | ${r.pass} / ${r.fail}`);
}
console.log(`komend ${results.length}, testow ${pass}, porazek ${fail}`);
