// Osadza pismo i rysunki w gotowym pliku planu HTML.
//
// Dlaczego to jest skrypt, a nie instrukcja „wklej base64": pismo Nunito to ok. 50 KB
// po zakodowaniu, a rysunki drugie tyle. Model języka nie przepisze tego z pliku
// do pliku — musi to zrobić proces.
//
// Uruchomienie (Node 14+, zero zależności):
//   node zbuduj.js <plik-planu.html> [<katalog-z-fontami>]
//
// Domyślnie pismo bierze z katalogu ./fonty obok tego skryptu, a rysunki z ./rysunki.html.
// Znacznik /*{{FONTY}}*/ zamienia na regułę @font-face z data: URI, a <!--{{RYSUNKI}}-->
// na te rysunki, do których plan się odwołuje (<use href="#r-mapa"/>).
// Można go uruchomić ponownie: gotowy plan się nie zmienia, chyba że doszło odwołanie
// do nowego rysunku (np. w aneksie) — wtedy dokłada tylko ten rysunek.
//
// Kody wyjścia: 0 gotowe, 1 plan ma lukę (znacznik, nazwa rysunku, zajęte id, odnośnik donikąd),
// 2 złe wywołanie albo niepełna kopia szablonu (brak pisma lub rysunków).

const fs = require('fs');
const path = require('path');

const ZNACZNIK_PISMA = '/*{{FONTY}}*/';
const ZNACZNIK_RYSUNKOW = '<!--{{RYSUNKI}}-->';
const RYSUNKI = path.join(__dirname, 'rysunki.html');
const RAMA = '<svg id="rysunki" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">';

// rodzina, zakres grubości, format, plik
const KROJE = [
  ['Nunito', '400 800', 'woff2', 'nunito.woff2'],
];

// Bloki opcjonalne: nietknięty znacznik znaczy „tego bloku tu nie ma". Usuwamy go po cichu,
// żeby w gotowym pliku nie została ani linia martwego kodu, ani fałszywy błąd.
const OPCJONALNE = [
  [/[ \t]*\/\*\{\{SKRYPT_SYMULATORA\}\}\*\/[ \t]*\r?\n?/, 'Plan bez symulatora — znacznik skryptu usuniety.\n'],
  [/[ \t]*<!--\{\{SZLAK_ETAPOW\}\}-->[ \t]*\r?\n?/, 'Plan bez szlaku etapow — znacznik szlaku usuniety.\n'],
];

function przerwij(komunikat){
  process.stderr.write(komunikat + '\n');
  process.exit(2);
}

function regula([rodzina, waga, format, plik], katalog){
  const dane = fs.readFileSync(path.join(katalog, plik)).toString('base64');
  return "@font-face{font-family:'" + rodzina + "';font-style:normal;font-weight:" + waga + ";" +
         "font-display:swap;src:url(data:font/woff2;base64," + dane + ") format('" + format + "');}";
}

// Podmiana funkcją: w zwykłym tekście zastępczym znak dolara miałby znaczenie specjalne
const podmien = (txt, wzorzec, tresc) => txt.replace(wzorzec, () => tresc);

function usunOpcjonalne(txt){
  return OPCJONALNE.reduce((stan, [wzorzec, komunikat]) => (wzorzec.test(stan.txt)
    ? { txt: podmien(stan.txt, wzorzec, ''), raport: stan.raport + komunikat }
    : stan), { txt, raport: '' });
}

const nazwy = (txt, wzorzec) => new Set([...txt.matchAll(wzorzec)].map((m) => m[1]));
const uzyteRysunki = (txt) => [...nazwy(txt, /<use\b[^>]*?\shref=["']#([^"']+)["']/g)];
const osadzone = (txt) => nazwy(txt, /<symbol\b[^>]*?\sid=["']([^"']+)["']/g);
// Identyfikatory zwykłych elementów planu: wiersza tabeli, znacznika strzałki, własnego <g>
const inneId = (txt) => nazwy(txt, /<(?!symbol\b)[a-z][\w-]*\b[^>]*?\sid=["']([^"']+)["']/gi);

// Odnośniki do miejsc w planie, których w nim nie ma, np. przystanek szlaku bez wiersza tabeli
const donikad = (txt) => {
  const cele = inneId(txt);
  return [...nazwy(txt, /<a\b[^>]*?\shref=["']#([^"']+)["']/g)].filter((n) => !cele.has(n));
};

const wczytajRysunki = () => new Map(
  [...fs.readFileSync(RYSUNKI, 'utf8').matchAll(/<symbol id="([^"]+)"[\s\S]*?<\/symbol>/g)].map((m) => [m[1], m[0]]));

// Nazwy, do których plan się odwołuje, a których nie ma ani w nim, ani na liście rysunków
function nieznane(txt, rysunki){
  const wPlanie = osadzone(txt);
  const wlasne = inneId(txt);
  return uzyteRysunki(txt).filter((n) => !wPlanie.has(n) && (rysunki.has(n) || !wlasne.has(n)));
}

// Dokłada do planu rysunki, których mu brakuje. Rama zostaje także pusta: po poprawieniu nazwy
// albo w aneksie jest gdzie dołożyć rysunek.
function osadzRysunki(txt, rysunki){
  const wPlanie = osadzone(txt);
  const wybrane = uzyteRysunki(txt).filter((n) => rysunki.has(n) && !wPlanie.has(n)).map((n) => rysunki.get(n));
  const zRama = podmien(txt, ZNACZNIK_RYSUNKOW, RAMA + '\n</svg>');
  if (!wybrane.length || zRama.indexOf(RAMA) === -1) return { txt: zRama, ile: 0 };
  return { txt: podmien(zRama, RAMA, RAMA + '\n' + wybrane.join('\n')), ile: wybrane.length };
}

function main(){
  const plik = process.argv[2];
  const katalog = process.argv[3] || path.join(__dirname, 'fonty');

  if (!plik) przerwij('Uzycie: node zbuduj.js <plik-planu.html> [<katalog-z-fontami>]');
  if (!fs.existsSync(plik)) przerwij('Nie ma takiego pliku: ' + plik);
  if (!fs.existsSync(katalog)) przerwij('Nie ma katalogu z fontami: ' + katalog);
  const brak = [RYSUNKI, ...KROJE.map((k) => path.join(katalog, k[3]))].filter((p) => !fs.existsSync(p));
  if (brak.length) przerwij('Niepelna kopia szablonu, brakuje: ' + brak.join(', '));

  const przed = fs.readFileSync(plik, 'utf8');
  const rysunki = wczytajRysunki();
  const { txt: bezOpcji, raport } = usunOpcjonalne(przed);
  const { txt: zRysunkami, ile } = osadzRysunki(bezOpcji, rysunki);
  const txt = zRysunkami.indexOf(ZNACZNIK_PISMA) === -1
    ? zRysunkami
    : podmien(zRysunkami, ZNACZNIK_PISMA, KROJE.map((k) => regula(k, katalog)).join('\n'));

  if (txt === przed){
    process.stdout.write('Plan jest juz zbudowany — nic nie zmieniam.\n');
  } else {
    fs.writeFileSync(plik, txt);
    const kb = (Buffer.byteLength(txt) / 1024).toFixed(0);
    process.stdout.write('Osadzono pismo i rysunki (nowych: ' + ile + '). Plik ma ' + kb + ' KB.\n' + raport);
  }

  const zostale = [...new Set(txt.match(/\{\{[A-Z_0-9]+\}\}/g) || [])];
  const braki = nieznane(txt, rysunki);
  const zajete = [...inneId(txt)].filter((n) => rysunki.has(n));
  if (zostale.length) process.stdout.write('UWAGA: w pliku zostaly niewypelnione znaczniki: ' + zostale.join(' ') + '\n');
  if (braki.length) process.stdout.write('UWAGA: nie ma rysunkow o nazwach: ' + braki.join(' ') + '\n');
  if (zajete.length) process.stdout.write('UWAGA: id zajete przez rysunek, zmien je w swoim elemencie: ' + zajete.join(' ') + '\n');
  const puste = donikad(txt);
  if (puste.length) process.stdout.write('UWAGA: odnosniki donikad: #' + puste.join(' #') + '\n');
  if (zostale.length || braki.length || zajete.length || puste.length) process.exit(1);
}

try { main(); } catch (e) { przerwij('Nie udalo sie zbudowac planu: ' + e.message); }
