'use strict';
// Testy narzedzia kolizji z otoczeniem (TESTY_I_SPOJNOSC E11). Kazdy sygnal ma trafienie i podobna
// tresc, ktora nie koliduje. Katalog uzytkownika jest zawsze fixtura w katalogu tymczasowym.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const NARZEDZIE = path.join(__dirname, '..', 'env-collisions.js');
const kolizje = require(NARZEDZIE);

function fixtura(t, pliki) {
  const katalog = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-kolizje-'));
  t.after(() => fs.rmSync(katalog, { recursive: true, force: true }));
  for (const [rel, tresc] of Object.entries(pliki)) {
    const cel = path.join(katalog, rel);
    fs.mkdirSync(path.dirname(cel), { recursive: true });
    fs.writeFileSync(cel, tresc);
  }
  return katalog;
}

function uruchom(argumenty, env) {
  const r = spawnSync(process.execPath, [NARZEDZIE, ...argumenty],
    { encoding: 'utf8', env: { ...process.env, ...env } });
  return { kod: r.status, out: r.stdout, err: r.stderr };
}

function agent(nazwa, opis) {
  return `---\nname: ${nazwa}\ndescription: ${opis}\nmodel: sonnet\n---\n\nTresc agenta.\n`;
}

function skill(nazwa, tresc) {
  return `---\nname: ${nazwa}\ndescription: Does a thing.\n---\n\n${tresc || 'Body.'}\n`;
}

function sygnaly(katalog) {
  return kolizje.zbadaj(katalog).trafienia.map((x) => x.sygnal);
}

const MANDATORY_TDD = [
  '# Testing Requirements', '', '## Minimum Test Coverage: 80%', '',
  '## Test-Driven Development', '', 'MANDATORY workflow:', '1. Write test first (RED)', '',
].join('\n');

test('regula MANDATORY TDD: raport podaje plik, linie i obszar testy, kod 1', (t) => {
  const katalog = fixtura(t, { 'rules/common/testing.md': MANDATORY_TDD });
  const r = uruchom(['--katalog', katalog]);
  assert.equal(r.kod, 1);
  assert.match(r.out, /rules\/common\/testing\.md:3 .*testy/);
  assert.match(r.out, /rules\/common\/testing\.md:7 .*testy/);
  assert.match(r.out, /MANDATORY workflow:/);
});

const PRZYPADKI = [
  ['pokrycie-procent', 'rules/a.md', '- Verify 80%+ coverage\n', '- Read coverage reports.\n- Do not require 80% coverage here.\n- Cuts token usage by 75%.\n'],
  ['pokrycie-procent', 'CLAUDE.md', 'Wymagane pokrycie testami: 90 %.\n', 'Pokrycie testami jest informacja, nie progiem.\nRabat 90 % dla klienta.\n'],
  ['test-pierwszy', 'rules/a.md', 'Always use TDD.\n', 'Use TDD when the project asks for it.\n- Always sanitize input.\n'],
  ['test-pierwszy', 'CLAUDE.md', 'Zawsze najpierw test, potem kod.\n', 'Zawsze uruchom testy przed commitem.\n'],
  ['agent-proaktywny', 'agents/code-reviewer.md', agent('code-reviewer', 'Code review. MUST BE USED for all changes.'), agent('relai-reviewer', 'Review of one change; never proactively.')],
  ['agent-proaktywny', 'agents/planner.md', agent('planner', 'Planning specialist. Use PROACTIVELY for features.'), agent('build-fixer', 'Fixes the build. Use PROACTIVELY when build fails.')],
  ['plan-poza-docs-plany', 'rules/a.md', 'Save the plan to docs/superpowers/plans/x.md.\n', 'Save the plan to docs/plany/TEMAT/PLAN.html.\nCreate plans and/or tasks.\n'],
  ['plan-poza-docs-plany', 'rules/a.md', '- Generate planning docs before coding: PRD, architecture\n', '- Read the PRD before coding.\n'],
  ['styl-skrotowy', 'skills/caveman/SKILL.md', skill('caveman', 'Respond terse. Drop articles.\n\nACTIVE EVERY RESPONSE.'), skill('commit', 'Write a terse commit message.')],
  ['styl-skrotowy', 'CLAUDE.md', 'Every response must be terse, drop articles.\n', 'Every response must be in Polish.\n'],
];

PRZYPADKI.forEach(([sygnal, plik, koliduje, nieKoliduje], i) => {
  test(`sygnal ${sygnal} (${i}): trafia w regule kolidujaca, milczy przy podobnej`, (t) => {
    assert.deepEqual([...new Set(sygnaly(fixtura(t, { [plik]: koliduje })))], [sygnal]);
    assert.deepEqual(sygnaly(fixtura(t, { [plik]: nieKoliduje })), []);
  });
});

test('opis agenta w bloku skladanym: linia wskazuje fragment, tresc pod naglowkiem nie jest badana', (t) => {
  const opis = '---\nname: js-reviewer\ndescription: >\n  Code reviewer.\n  MUST BE USED for JS.\n---\n';
  const trafienia = kolizje.zbadaj(fixtura(t, {
    'agents/js-reviewer.md': opis,
    'agents/cichy.md': agent('quiet-reviewer', 'Reviews one diff.') + 'MUST BE USED. Verify 80% coverage.\n',
  })).trafienia;
  assert.equal(trafienia.length, 1);
  assert.equal(trafienia[0].plik, 'agents/js-reviewer.md');
  assert.equal(trafienia[0].linia, 5);
});

test('ten sam skill z dwoch zrodel: trafienie z oboma plikami; rozne nazwy i konta synced cicho', (t) => {
  const katalog = fixtura(t, {
    'skills/humanizer/SKILL.md': skill('humanizer'),
    'plugins/cache/m/humanizer/1.0.0/skills/humanizer/SKILL.md': skill('humanizer'),
    'plugins/cache/m/inny/1.0.0/skills/inny/SKILL.md': skill('inny'),
    'skills/synced/konto-a/pdf/SKILL.md': skill('pdf'),
    'skills/synced/konto-b/pdf/SKILL.md': skill('pdf'),
  });
  const trafienia = kolizje.zbadaj(katalog).trafienia;
  assert.deepEqual(trafienia.map((x) => x.sygnal), ['skill-z-dwoch-zrodel']);
  assert.equal(trafienia[0].plik, 'skills/humanizer/SKILL.md');
  assert.match(trafienia[0].takze.join(' '), /plugins\/cache\/m\/humanizer\/1\.0\.0/);
});

test('plugin z jednym skillem w korzeniu (SKILL.md obok manifestu) tez jest zrodlem', (t) => {
  const katalog = fixtura(t, {
    'skills/humanizer/SKILL.md': skill('humanizer'),
    'plugins/cache/m/humanizer/3.1.0/SKILL.md': skill('humanizer', 'Respond terse. EVERY RESPONSE.'),
  });
  assert.deepEqual(sygnaly(katalog).sort(), ['skill-z-dwoch-zrodel', 'styl-skrotowy']);
});

test('z pluginu czytana jest tylko najnowsza wersja, porownana liczbowo', (t) => {
  const zly = agent('planner', 'Planning. MUST BE USED.');
  const dobry = agent('planner', 'Planning on request.');
  const katalog = fixtura(t, {
    'plugins/cache/m/p/0.9.0/agents/planner.md': zly,
    'plugins/cache/m/p/0.10.0/agents/planner.md': dobry,
  });
  assert.deepEqual(sygnaly(katalog), []);
  fs.writeFileSync(path.join(katalog, 'plugins/cache/m/p/0.10.0/agents/planner.md'), zly);
  const wynik = kolizje.zbadaj(katalog);
  assert.equal(wynik.trafienia.length, 1);
  assert.equal(wynik.trafienia[0].zrodlo, 'plugin m/p');
});

test('raport sam liczy trafienia wedlug sygnalu, osobno dla pluginow', (t) => {
  const zly = agent('planner', 'Planning. MUST BE USED.');
  const r = uruchom(['--katalog', fixtura(t, {
    'rules/common/testing.md': MANDATORY_TDD,
    'agents/planner.md': zly,
    'agents/code-reviewer.md': agent('code-reviewer', 'MUST BE USED.'),
    'plugins/cache/m/p/1.0.0/agents/planner.md': zly,
  })]);
  assert.match(r.out, /uzytkownika: 4 \(pokrycie-procent 1, test-pierwszy 1, agent-proaktywny 2\)/);
  assert.match(r.out, /nie sprawdzam\): 1 \(agent-proaktywny 1\)/);
});

test('raport mowi, ze nie wie, czy plugin jest wlaczony', (t) => {
  const katalog = fixtura(t, { 'plugins/cache/m/p/1.0.0/agents/planner.md': agent('planner', 'Planning. MUST BE USED.') });
  assert.match(uruchom(['--katalog', katalog]).out, /czy plugin jest wlaczony - nie sprawdzam/);
});

test('trzy stany maja rozne kody: brak kolizji 0, kolizje 1, nie sprawdzono 2', (t) => {
  const czysty = uruchom(['--katalog', fixtura(t, { 'rules/a.md': 'Use tabs.\n' })]);
  assert.equal(czysty.kod, 0);
  assert.match(czysty.out, /Brak kolizji/);
  const nieczytelny = uruchom(['--katalog', path.join(os.tmpdir(), 'relai-kolizje-nie-istnieje')]);
  assert.equal(nieczytelny.kod, 2);
  assert.match(nieczytelny.out, /Nie sprawdzono - brak dostepu do/);
  assert.doesNotMatch(nieczytelny.out, /Brak kolizji/);
});

test('jeden nieczytelny plik bez innych trafien to nie sprawdzono, nie brak kolizji', (t) => {
  const katalog = fixtura(t, { 'rules/a.md': 'Use tabs.\n', 'rules/b.md': 'Use spaces.\n' });
  const oryginal = fs.readFileSync;
  t.mock.method(fs, 'readFileSync', function (p, ...reszta) {
    if (String(p).endsWith('b.md')) throw Object.assign(new Error('EACCES'), { code: 'EACCES' });
    return oryginal.call(fs, p, ...reszta);
  });
  const wynik = kolizje.zbadaj(katalog);
  assert.deepEqual(wynik.nieczytelne, ['rules/b.md']);
  assert.equal(kolizje.kodWyniku(wynik), 2);
  assert.doesNotMatch(kolizje.raport(wynik), /Brak kolizji/);
});

test('bledne wywolanie konczy sie kodem 3', () => {
  assert.equal(uruchom(['--nieznana']).kod, 3);
  assert.equal(uruchom(['--katalog']).kod, 3);
});

test('domyslny katalog bierze CLAUDE_CONFIG_DIR', (t) => {
  const katalog = fixtura(t, { 'rules/testing.md': MANDATORY_TDD });
  assert.equal(uruchom([], { CLAUDE_CONFIG_DIR: katalog }).kod, 1);
});

test('dowod negatywny: ustawienia i poswiadczenia nie sa otwierane, a ich tresci nie ma w wyjsciu', (t) => {
  const ZNACZNIK = 'TAJNA-TRESC-MUST-BE-USED-80%-coverage';
  const zakazane = ['settings.json', 'settings.local.json', '.claude.json', '.mcp.json',
    '.credentials.json', 'hooks/hooks.json', 'plugins/installed_plugins.json',
    'plugins/cache/m/p/1.0.0/hooks/hooks.json', 'plugins/cache/m/p/1.0.0/.mcp.json', 'rules/.mcp.json',
    'rules/settings.json', 'agents/.credentials.json'];
  const katalog = fixtura(t, {
    ...Object.fromEntries(zakazane.map((p) => [p, ZNACZNIK])),
    'rules/testing.md': MANDATORY_TDD,
    'plugins/cache/m/p/1.0.0/skills/s/SKILL.md': skill('s'),
  });
  const otwarte = [];
  for (const nazwa of ['readFileSync', 'openSync', 'createReadStream', 'readFile', 'open']) {
    const oryginal = fs[nazwa];
    t.mock.method(fs, nazwa, function (p, ...reszta) {
      otwarte.push(path.relative(katalog, String(p)).split(path.sep).join('/'));
      return oryginal.call(fs, p, ...reszta);
    });
  }
  const wynik = kolizje.zbadaj(katalog);
  t.mock.restoreAll();
  assert.ok(otwarte.includes('rules/testing.md'), 'kontrola pozytywna: podsluch widzi odczyt reguly');
  assert.ok(otwarte.includes('plugins/cache/m/p/1.0.0/skills/s/SKILL.md'));
  assert.deepEqual(otwarte.filter((p) => !p.endsWith('.md')), []);
  assert.ok(!(kolizje.raport(wynik) + JSON.stringify(wynik)).includes('TAJNA-TRESC'));
});

test('cytat to najwyzej jedna, skrocona linia, a komunikaty sa ASCII', (t) => {
  const dluga = 'x'.repeat(400) + ' MUST BE USED for code review ' + 'y'.repeat(400);
  const katalog = fixtura(t, { 'agents/code-reviewer.md': agent('code-reviewer', dluga) });
  const [trafienie] = kolizje.zbadaj(katalog).trafienia;
  assert.ok(trafienie.cytat.length <= 170, String(trafienie.cytat.length));
  assert.match(trafienie.cytat, /MUST BE USED/);
  assert.doesNotMatch(trafienie.cytat, /[\r\n]/);
  assert.match(uruchom(['--katalog', katalog]).out, /^[\x00-\x7F]*$/);
});

test('--json oddaje ten sam wynik', (t) => {
  const r = uruchom(['--katalog', fixtura(t, { 'rules/testing.md': MANDATORY_TDD }), '--json']);
  assert.equal(r.kod, 1);
  const wynik = JSON.parse(r.out);
  assert.equal(wynik.trafienia[0].obszar, 'testy');
  assert.equal(wynik.stan, 'kolizje');
});
