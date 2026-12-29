#!/usr/bin/env node
'use strict';
// RelAI / narzedzia: mod-test — wybrane pliki testow jednego modu, do pracy nad zmiana.
//
//   node plugin/core/tools/mod-test.js panel clicks band-draw
//   node plugin/core/tools/mod-test.js progress hooks/register.test.ts
//
// `claude plugin test <mod>` zawsze uruchamia wszystkie pliki testow (nieopisany `--file` przy
// porazce daje kod 0, P-069), a caly panel trwa ponad minute. Narzedzie kopiuje mod do katalogu
// tymczasowego bez pozostalych plikow testow i wola te sama komende na kopii. Etap zamyka nadal
// pelny zestaw: ten wynik go nie zastepuje.
// Nazwa: caly plik wzgledem modu albo sam poczatek nazwy (`clicks` = clicks.test.ts).
// Kody wyjscia: kod `claude plugin test`; 2 = zle wywolanie albo brak binarki.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const { REPO_ROOT } = require('./plugin-root.js');

const TEST = /\.test\.tsx?$/;

function plikiTestow(mod) {
  return fs.readdirSync(mod, { recursive: true }).map((p) => p.split(path.sep).join('/'))
    .filter((p) => TEST.test(p) && !p.split('/').includes('node_modules')).sort();
}

// Kazda nazwa musi trafic: literowka nie moze skonczyc sie zielonym przebiegiem bez testu.
function wybierz(pliki, nazwy) {
  const wybrane = new Set();
  for (const n of nazwy) {
    const cel = n.split('\\').join('/');
    const trafione = pliki.filter((p) => p === cel || path.posix.basename(p) === cel || path.posix.basename(p).replace(TEST, '') === cel);
    if (!trafione.length) throw new Error('nie ma pliku testu "' + n + '"');
    trafione.forEach((p) => wybrane.add(p));
  }
  return [...wybrane].sort();
}

function skopiuj(mod, wybrane, cel) {
  const zostaja = new Set(wybrane.map((p) => path.join(mod, p)));
  fs.cpSync(mod, cel, { recursive: true, filter: (p) => !TEST.test(p) || zostaja.has(p) });
}

function main(argv) {
  const [nazwa, ...nazwy] = argv;
  const mod = nazwa ? path.resolve(REPO_ROOT, nazwa) : '';
  if (!nazwy.length || !fs.existsSync(path.join(mod, '.claude-plugin', 'plugin.json'))) {
    process.stderr.write('Uzycie: node plugin/core/tools/mod-test.js <mod> <plik testu> [kolejne]\n');
    return 2;
  }
  let wybrane;
  try {
    wybrane = wybierz(plikiTestow(mod), nazwy);
  } catch (e) {
    process.stderr.write('mod-test: ' + e.message + ' w ' + nazwa + '\n');
    return 2;
  }
  // Bez zapasu z PATH: starszy claude pomija czesc plikow testow i daje falszywa zielen (P-024).
  const binarka = process.env.CLAUDE_CODE_EXECPATH;
  if (!binarka) {
    process.stderr.write('mod-test: brak binarki aplikacji ($CLAUDE_CODE_EXECPATH, P-024)\n');
    return 2;
  }
  const katalog = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-mod-test-'));
  try {
    const cel = path.join(katalog, path.basename(mod));
    skopiuj(mod, wybrane, cel);
    process.stdout.write('mod-test: ' + wybrane.join(', ') + ' (bez pozostalych plikow testow)\n');
    const r = spawnSync(binarka, ['plugin', 'test', cel], { stdio: ['ignore', 'inherit', 'inherit'] });
    if (r.error) {
      process.stderr.write('mod-test: nie uruchomiono ' + binarka + ': ' + r.error.message + '\n');
      return 2;
    }
    return r.status === null ? 1 : r.status;
  } finally {
    fs.rmSync(katalog, { recursive: true, force: true });
  }
}

module.exports = { plikiTestow, wybierz, skopiuj };

if (require.main === module) process.exitCode = main(process.argv.slice(2));
