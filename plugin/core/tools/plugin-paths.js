'use strict';
// RelAI core / narzedzie: sciezki czytane w czasie dzialania nie wychodza poza plugin (LEKKA_INSTALACJA, E3).
//
// Po co (ryzyko R5 planu): instaluje sie tylko katalog plugin/. Hook, ktory siega po plik obok niego,
// dziala w repozytorium, a u uzytkownika milknie, bo tego pliku w cache nie ma. Kontrola czyta kod i mowi
// o tym przed wydaniem. Sprawdza trzy ksztalty:
//   1) require / import / new URL ze sciezka wzgledna,
//   2) path.join / path.resolve od __dirname albo od stalej z niego policzonej,
//   3) ${CLAUDE_PLUGIN_ROOT}/... w kodzie, konfiguracji i tekstach dla modelu.
// Sciezka ma zostac w pluginie i istniec. Sciezki skladanej ze zmiennych kontrola nie policzy: sprawdza
// jej staly poczatek, a sklejania "__dirname + ..." nie przepuszcza. Czysta logika; walidator decyduje o kodzie wyjscia. Komunikaty ASCII (L-0016).

const fs = require('fs');
const path = require('path');

const KOD = /\.(c?js|mjs)$/;
const TEKST = /\.(c?js|mjs|json|md|mdc|sh|cmd)$/;
const KOMENTARZ = /^\s*(\/\/|\/\*|\*)/;
const LITERALY = String.raw`(?:\s*,\s*(?:'[^'\n]*'|"[^"\n]*"))*`;
const WYRAZENIE = String.raw`path\.(?:join|resolve)\(\s*([A-Za-z_]\w*)(${LITERALY})\s*([,)])`;
const STALA = new RegExp(String.raw`\b(?:const|let)\s+(\w+)\s*=\s*(?:process\.env\.\w+\s*\|\|\s*)?(?:__dirname\s*;|${WYRAZENIE})`, 'g');
const ZLOZENIE = new RegExp(WYRAZENIE, 'g');
const MODUL = /\brequire\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)|\bfrom\s*['"](\.{1,2}\/[^'"]+)['"]|\bimport\(?\s*['"](\.{1,2}\/[^'"]+)['"]|\bnew URL\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*,\s*import\.meta\.url/g;
const SKLEJANIE = /\b__dirname\s*\+/;
const KORZEN_ENV = /\$\{CLAUDE_PLUGIN_ROOT\}\/([\w./-]*)/g;

const zUkosnikiem = (p) => p.split(path.sep).join('/');

function pliki(root, wylaczone, rel = '') {
  return fs.readdirSync(path.join(root, rel), { withFileTypes: true }).flatMap((w) => {
    const r = rel ? rel + '/' + w.name : w.name;
    if (wylaczone.some((re) => re.test(r))) return [];
    if (w.isDirectory()) return pliki(root, wylaczone, r);
    return TEKST.test(w.name) ? [r] : [];
  });
}

const segmenty = (literaly) => [...literaly.matchAll(/'([^'\n]*)'|"([^"\n]*)"/g)].map((m) => m[1] ?? m[2]);

// Stale liczone od __dirname, w kolejnosci zapisu: ROOT = path.resolve(__dirname, '..'), CORE = path.join(ROOT, 'core').
function stale(kod, katalog) {
  const znane = new Map([['__dirname', katalog]]);
  for (const [, nazwa, baza, literaly, koniec] of kod.matchAll(STALA)) {
    if (baza === undefined) znane.set(nazwa, katalog);
    else if (koniec === ')' && znane.has(baza)) znane.set(nazwa, path.resolve(znane.get(baza), ...segmenty(literaly)));
  }
  return znane;
}

// Wszystkie sciezki bezwzgledne, ktore ten plik sklada: { zapis, cel, modul }.
function sciezkiKodu(tekst, katalog) {
  const kod = tekst.split('\n').filter((l) => !KOMENTARZ.test(l)).join('\n');
  const znane = stale(kod, katalog);
  const zlozone = [...kod.matchAll(ZLOZENIE)].filter((m) => znane.has(m[1]))
    .map((m) => ({ zapis: m[0], cel: path.resolve(znane.get(m[1]), ...segmenty(m[2])), modul: false }));
  const moduly = [...kod.matchAll(MODUL)].map((m) => m.slice(1).find(Boolean))
    .map((s) => ({ zapis: s, cel: path.resolve(katalog, s), modul: true }));
  return zlozone.concat(moduly);
}

const istnieje = (cel, modul) => fs.existsSync(cel) || (modul && ['.js', '.json', '/index.js'].some((k) => fs.existsSync(cel + k)));

function bladSciezki(root, { zapis, cel, modul }) {
  const wzgledna = zUkosnikiem(path.relative(root, cel));
  if (wzgledna === '..' || wzgledna.startsWith('../') || path.isAbsolute(wzgledna)) return '"' + zapis + '" wychodzi poza plugin';
  return istnieje(cel, modul) ? null : '"' + zapis + '" wskazuje "' + wzgledna + '", a tego nie ma w pluginie';
}

// wylaczone: wzorce sciezek poza kontrola. narzedziaRepo: pliki, ktorym wolno wolac plugin-root.js, czyli
// siegac do repozytorium; pozycja, ktora go nie wola, jest bledem (lista ma byc prawda o dzisiejszym kodzie).
// bezPliku: sciezki, ktorych w pluginie ma nie byc (nazwy po skopiowaniu do .git/hooks).
function sprawdz(root, { wylaczone = [], narzedziaRepo = [], bezPliku = [] } = {}) {
  const bledy = [];
  let sciezek = 0;
  const lista = pliki(root, wylaczone);
  const zRepo = new Set();
  for (const rel of lista) {
    const tekst = fs.readFileSync(path.join(root, rel), 'utf8').replace(/\r\n/g, '\n');
    const zEnv = [...tekst.matchAll(KORZEN_ENV)].filter((m) => m[1] && m[1] !== '...')
      .map((m) => ({ zapis: m[0], cel: path.resolve(root, m[1]), modul: false }));
    const zKodu = KOD.test(rel) ? sciezkiKodu(tekst, path.dirname(path.join(root, rel))) : [];
    if (zKodu.some((s) => path.basename(s.cel) === 'plugin-root.js') || path.basename(rel) === 'plugin-root.js') zRepo.add(rel);
    if (narzedziaRepo.includes(rel)) continue;
    if (zRepo.has(rel)) bledy.push(rel + ': bierze korzen repozytorium z plugin-root.js, a nie jest na liscie narzedzi repozytorium');
    if (KOD.test(rel) && tekst.split('\n').some((l) => !KOMENTARZ.test(l) && SKLEJANIE.test(l))) bledy.push(rel + ': sciezka sklejana z __dirname znakiem plus - uzyj path.join, tego ksztaltu kontrola nie liczy');
    for (const s of zEnv.concat(zKodu)) {
      sciezek++;
      if (bezPliku.includes(zUkosnikiem(path.relative(root, s.cel)))) continue;
      const blad = bladSciezki(root, s);
      if (blad) bledy.push(rel + ': ' + blad);
    }
  }
  for (const n of narzedziaRepo) {
    if (!zRepo.has(n)) bledy.push(n + ': pozycja listy narzedzi repozytorium nie wola plugin-root.js albo jej nie ma - usun ja z listy');
  }
  return { bledy, plikow: lista.length, sciezek, narzedzi: zRepo.size };
}

module.exports = { sprawdz, sciezkiKodu };
