'use strict';
// RelAI core / narzedzie: diff wydania przez zmiane ukladu repozytorium (plan LEKKA_INSTALACJA, E3).
//
// Do 4.2.x warstwa wykonawcza lezala w korzeniu, potem w plugin/. Pierwszy raport po przenosinach ma
// baze w starym ukladzie. Samo "git diff -M" tu nie wystarcza: skille Codeksa sa kopiami skilli Claude
// Code bajt w bajt, wiec git paruje je na krzyz, a sparowana pomylka chowa skasowany plik. Ten modul
// przeklada sciezki bazy na nowy uklad i porownuje sumy blobow, plik ze swoim odpowiednikiem:
//   P = przeniesiony bez zmiany tresci, M = zmieniony (takze przeniesiony i zmieniony),
//   A = nowy, D = usuniety (sciezka w nowym ukladzie), R = przemianowany poza przenosinami.
// Tylko czyta. Komunikaty bez polskich znakow diakrytycznych (L-0016).

const { wPluginie } = require('./plugin-root.js');

const MANIFEST = '.claude-plugin/plugin.json';
const WARSTWA = ['adapters/', 'core/', 'hooks/', '.codex-plugin/'];

const linie = (t) => (t || '').split('\n').filter(Boolean);
const nowaSciezka = (rel) => (rel === MANIFEST || WARSTWA.some((k) => rel.startsWith(k)) ? wPluginie(rel) : rel);

// 'nowy' | 'stary' | null (rewizja bez manifestu pluginu).
function uklad(git, repo, ref) {
  const jest = (rel) => git(repo, ['cat-file', '-e', ref + ':' + rel], true) !== null;
  if (jest(wPluginie(MANIFEST))) return 'nowy';
  return jest(MANIFEST) ? 'stary' : null;
}

// Manifest pluginu w ukladzie tej rewizji.
const manifestRewizji = (git, repo, ref) => (uklad(git, repo, ref) === 'stary' ? MANIFEST : wPluginie(MANIFEST));

// Mapa sciezka -> suma bloba drzewa rewizji. "-z": nazwy spoza ASCII bez cudzyslowow gita.
function drzewo(git, repo, ref) {
  return new Map(git(repo, ['ls-tree', '-r', '-z', ref]).split('\0').filter(Boolean).map((l) => {
    const [opis, plik] = l.split('\t');
    return [plik, opis.split(' ')[2]];
  }));
}

// To samo dla drzewa roboczego: indeks, a dla plikow zmienionych poza indeksem suma z dysku
// (hash-object liczy ja z filtrami gita, wiec CRLF na dysku nie udaje zmiany).
function drzewoRobocze(git, repo) {
  const sumy = new Map(git(repo, ['ls-files', '-s', '-z']).split('\0').filter(Boolean).map((l) => {
    const [opis, plik] = l.split('\t');
    return [plik, opis.split(' ')[1]];
  }));
  for (const p of git(repo, ['ls-files', '-d', '-z']).split('\0').filter(Boolean)) sumy.delete(p);
  for (const p of git(repo, ['diff', '--name-only', '--diff-filter=d', '-z']).split('\0').filter(Boolean)) {
    sumy.set(p, git(repo, ['hash-object', '--', p]).trim());
  }
  return sumy;
}

function zmianyPrzezUklad(git, repo, baza, rev) {
  const przed = new Map();
  for (const [stary, suma] of drzewo(git, repo, baza)) przed.set(nowaSciezka(stary), { stary, suma });
  const po = rev ? drzewo(git, repo, rev) : drzewoRobocze(git, repo);

  // Prawdziwe zmiany nazwy podpowiada git; para liczy sie tylko, gdy oba konce zostaly bez odpowiednika.
  const nowe = new Set([...po.keys()].filter((p) => !przed.has(p)));
  const usuniete = new Set([...przed.keys()].filter((p) => !po.has(p)));
  const pary = new Map();
  for (const l of linie(git(repo, ['diff', '--name-status', '-M', baza].concat(rev ? [rev] : [])))) {
    const [status, stary, nowy] = l.split('\t');
    if (status[0] !== 'R' || !nowe.has(nowy) || !usuniete.has(nowaSciezka(stary))) continue;
    pary.set(nowy, stary);
    usuniete.delete(nowaSciezka(stary));
  }

  const out = [];
  for (const [plik, suma] of po) {
    const dawny = przed.get(plik);
    if (!dawny) { out.push(pary.has(plik) ? { status: 'R', plik, stary: pary.get(plik) } : { status: 'A', plik }); continue; }
    const przeniesiony = dawny.stary !== plik;
    if (dawny.suma !== suma) out.push(przeniesiony ? { status: 'M', plik, stary: dawny.stary } : { status: 'M', plik });
    else if (przeniesiony) out.push({ status: 'P', plik, stary: dawny.stary });
  }
  for (const plik of usuniete) out.push({ status: 'D', plik });
  return out;
}

module.exports = { uklad, manifestRewizji, nowaSciezka, zmianyPrzezUklad };
