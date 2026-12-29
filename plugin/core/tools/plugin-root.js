'use strict';
// RelAI core / narzedzie: korzen pluginu w repozytorium (plan LEKKA_INSTALACJA, E3).
//
// Jedyne miejsce, ktore wie, ze warstwa wykonawcza lezy w podkatalogu plugin/. Narzedzia repozytorium
// biora stad oba korzenie i sciezki, zamiast skladac je po swojemu. Kod pluginu dzialajacy u uzytkownika
// tego modulu nie wola: w cache nad katalogiem pluginu nie ma repozytorium.

const path = require('path');

const PLUGIN_DIR = 'plugin';
const PLUGIN_ROOT = path.resolve(__dirname, '..', '..');
const REPO_ROOT = path.resolve(PLUGIN_ROOT, '..');

// Sciezka od korzenia repozytorium dla pliku pluginu: 'core/x.js' -> 'plugin/core/x.js'.
const wPluginie = (rel) => PLUGIN_DIR + '/' + rel;

module.exports = { PLUGIN_DIR, PLUGIN_ROOT, REPO_ROOT, wPluginie };
