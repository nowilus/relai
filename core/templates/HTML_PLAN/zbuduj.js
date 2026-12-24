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
// Kody wyjścia: 0 gotowe, 1 plan ma lukę (znacznik albo nazwa rysunku), 2 złe wywołanie.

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

// Nazwy rysunków, do których tekst się odwołuje, a których sam nie zawiera
function brakujace(txt){
  const id = new Set([...txt.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]));
  const uzyte = [...txt.matchAll(/<use\b[^>]*?\bhref=["']#([^"']+)["']/g)].map((m) => m[1]);
  return [...new Set(uzyte)].filter((nazwa) => !id.has(nazwa));
}

// Dokłada do planu rysunki, których mu brakuje; nieznane nazwy zostają w brakujace()
function osadzRysunki(txt){
  if (!fs.existsSync(RYSUNKI)) return { txt, ile: 0 };
  const potrzebne = new Set(brakujace(txt));
  const wybrane = [...fs.readFileSync(RYSUNKI, 'utf8').matchAll(/<symbol id="([^"]+)"[\s\S]*?<\/symbol>/g)]
    .filter((m) => potrzebne.has(m[1])).map((m) => m[0]);
  if (!wybrane.length) return { txt: podmien(txt, ZNACZNIK_RYSUNKOW, ''), ile: 0 };
  const tresc = RAMA + '\n' + wybrane.join('\n');
  const nowy = txt.indexOf(ZNACZNIK_RYSUNKOW) !== -1
    ? podmien(txt, ZNACZNIK_RYSUNKOW, tresc + '\n</svg>')
    : podmien(txt, RAMA, tresc);
  return { txt: nowy, ile: nowy === txt ? 0 : wybrane.length };
}

function main(){
  const plik = process.argv[2];
  const katalog = process.argv[3] || path.join(__dirname, 'fonty');

  if (!plik) przerwij('Uzycie: node zbuduj.js <plik-planu.html> [<katalog-z-fontami>]');
  if (!fs.existsSync(plik)) przerwij('Nie ma takiego pliku: ' + plik);
  if (!fs.existsSync(katalog)) przerwij('Nie ma katalogu z fontami: ' + katalog);

  const przed = fs.readFileSync(plik, 'utf8');
  const { txt: bezOpcji, raport } = usunOpcjonalne(przed);
  const { txt: zRysunkami, ile } = osadzRysunki(bezOpcji);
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
  const nieznane = brakujace(txt);
  if (zostale.length) process.stdout.write('UWAGA: w pliku zostaly niewypelnione znaczniki: ' + zostale.join(' ') + '\n');
  if (nieznane.length) process.stdout.write('UWAGA: nie ma rysunkow o nazwach: ' + nieznane.join(' ') + '\n');
  if (zostale.length || nieznane.length) process.exit(1);
}

main();
