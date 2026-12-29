'use strict';
// RelAI core: test-guard (TESTY_I_SPOJNOSC E5, plan sekcja 5 punkt 5) — werdykt dla piatego nawyku
// hooka bash-guard: czy polecenie Bash to komenda pelnego zestawu testow (albo e2e/pomiaru) puszczona
// bez decyzji zakresu (`test-scope.js plan`) dla biezacego zbioru zmienionych plikow.
//
// Kolejnosc (koszt na poleceniu nierozpoznanym = odczyt dwoch plikow, bez gita):
//   1. ustawienia: "Zakres testow | wylaczony" -> cisza;
//   2. rozpoznanie: segment polecenia (po zdjeciu tresci heredokow) rowny DOSLOWNIE, po normalizacji
//      bialych znakow i zdjeciu przekierowan z konca (E9), komendzie pelnej z tabeli "Komendy" mapy
//      (alias "npm test" bez argumentow — takze przez tresc scripts.test, E9); bez mapy — komendzie z listy
//      domyslnej done-check.md (przy "Mapa testow | brak" cisza); mapa nieczytelna -> cisza;
//   3. dopiero przy trafieniu: odcisk biezacego zbioru (eksport test-scope.js, nie kopia) i linie
//      "decyzja" pliku stanu. Jednostkowe: decyzja musi niesc pelny zestaw tego rodzaju (--pelny,
//      --zamkniecie, plik wspolny). e2e/pomiar: wystarcza dowolna decyzja z tym samym odciskiem.
// Wynik bez efektow ubocznych poza odczytem: { ostrzez, powod, tekst }. Tekst ASCII (L-0016).
// Wyjatek z rdzenia lapie hook (jedna linia sladu, kod 0) — tu bledy odczytu znacza "brak decyzji".

const fs = require('fs');
const path = require('path');
const ts = require('./test-scope.js');

// Lista domyslna z done-check.md (Krok 1, tabela "Skad | Komenda"); test pilnuje zgodnosci z tabela.
const DOMYSLNE_KOMENDY = [
  'npm test', 'pnpm test', 'yarn test', 'pytest', 'go test ./...', 'cargo test',
  'mvn test', './gradlew test', 'dotnet test', 'bundle exec rspec', 'composer test',
];

const SEGMENT = /\|\||&&|[;|\n]/;
const HEREDOC = /(?<!<)<<(?!<)-?\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\1/;
const NARZEDZIE = 'node .claude/relai/tools/test-scope.js';
const CISZA = Object.freeze({ ostrzez: false, powod: 'nierozpoznane', tekst: '' });

const normalizuj = (s) => String(s).trim().replace(/\s+/g, ' ');

// Tresc heredoku (linie po znaczniku do linii z samym ogranicznikiem) nie jest poleceniem (L-0359).
// "<<" bez linii ogranicznika nizej (cudzyslow, przesuniecie bitowe) heredokiem nie jest.
function bezHeredokow(cmd) {
  const linie = String(cmd).split('\n');
  const wynik = [];
  let ogranicznik = null;
  linie.forEach((linia, i) => {
    if (ogranicznik !== null) {
      if (linia.trim() === ogranicznik) ogranicznik = null;
      return;
    }
    wynik.push(linia);
    const m = HEREDOC.exec(linia);
    if (m && linie.slice(i + 1).some((l) => l.trim() === m[2])) ogranicznik = m[2];
  });
  return wynik.join('\n');
}

// E9 (krok ⚑ a): przekierowania na KONCU segmentu ("2>&1", "> plik", "2>/dev/null", "&> plik") nie
// zmieniaja tego, co biegnie; flaga przed nimi dalej rozni komende (porownanie zostaje doslowne).
const PRZEKIEROWANIE_NA_KONCU = /\s+(?:\d*>>?|&>>?)\s*(?:&\d+|[^\s&|;<>]+)$/;
function bezPrzekierowan(seg) {
  let s = seg;
  for (let poprzedni = null; poprzedni !== s;) { poprzedni = s; s = s.replace(PRZEKIEROWANIE_NA_KONCU, ''); }
  return s;
}

const segmenty = (cmd) => bezHeredokow(cmd).split(SEGMENT).map(normalizuj).map(bezPrzekierowan).filter(Boolean);

// E9 (krok ⚑ a): alias skryptu testow bez argumentow -> tresc scripts.test z package.json korzenia.
const ALIASY_TESTU = ['npm test', 'npm run test', 'pnpm test', 'yarn test'];
function skryptTestu(korzen) {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(korzen, 'package.json'), 'utf8'));
    const s = pkg && pkg.scripts && pkg.scripts.test;
    return typeof s === 'string' && s.trim() ? normalizuj(s) : null;
  } catch (_) { return null; } // brak albo nieczytelny package.json = bez rozwiniecia
}

// Komendy pelne z mapy: [{ tekst, rodzaj }]; null = mapy nie ma; wyjatek = mapa nieczytelna.
function komendyMapy(korzen, plikMapy) {
  const p = path.join(korzen, plikMapy);
  if (!fs.existsSync(p)) return null;
  const mapa = ts.parseMap(fs.readFileSync(p, 'utf8'));
  return mapa.komendy.map((k) => ({ tekst: normalizuj(k.pelna.tekst), rodzaj: k.rodzaj }));
}

function rozpoznaj(cmd, korzen, ustawienia) {
  const plikMapy = ts.plikMapyZUstawien(ustawienia);
  let komendy = null;
  if (plikMapy) {
    try { komendy = komendyMapy(korzen, plikMapy); } catch (_) { return null; } // mapa nieczytelna = cisza
  }
  const segs = segmenty(cmd);
  if (komendy) {
    for (const s of segs) {
      const k = komendy.find((x) => x.tekst === s);
      if (k) return { komenda: s, rodzaj: k.rodzaj, bezMapy: false };
    }
    const alias = segs.find((s) => ALIASY_TESTU.includes(s));
    const skrypt = alias ? skryptTestu(korzen) : null;
    if (skrypt) {
      for (const s of [skrypt].concat(segmenty(skrypt))) {
        const k = komendy.find((x) => x.tekst === s);
        if (k) return { komenda: alias, rodzaj: k.rodzaj, bezMapy: false };
      }
    }
    return null;
  }
  if (!plikMapy) return null; // "Mapa testow | brak": czlowiek odmowil mapy
  const s = segs.find((x) => DOMYSLNE_KOMENDY.includes(x));
  return s ? { komenda: s, rodzaj: 'jednostkowe', bezMapy: true } : null;
}

// Decyzje z tym samym odciskiem zbioru, liczonym dla bazy kazdej decyzji (domyslnie HEAD).
function decyzjeBiezace(korzen) {
  let repo;
  try { repo = ts.korzenRepo(korzen); } catch (_) { return []; }
  const decyzje = ts.czytajStan(repo).filter((d) => d && d.typ === 'decyzja' && typeof d.odciskZbioru === 'string');
  const odciski = new Map();
  const odciskDla = (baza) => {
    if (!odciski.has(baza)) {
      let o = null;
      try { o = ts.odciskZbioruBiezacego(repo, baza); } catch (_) { /* baza nieczytelna albo git */ }
      odciski.set(baza, o);
    }
    return odciski.get(baza);
  };
  return decyzje.filter((d) => {
    const baza = typeof d.baza === 'string' && d.baza ? d.baza : 'HEAD';
    const o = odciskDla(baza);
    return o !== null && o === d.odciskZbioru;
  });
}

const dopuszczaPelny = (d, rodzaj) => Boolean(d.pelny)
  || (d.zamkniecie === true && rodzaj === 'jednostkowe')
  || (Array.isArray(d.komendy) && d.komendy.some((k) => k && k.rodzaj === rodzaj && k.pelna === true));

function tekstPelny(r) {
  return 'Komenda pelnego zestawu testow (' + r.rodzaj + ': ' + r.komenda + ') bez decyzji zakresu dla biezacych zmian. '
    + 'Najpierw ' + NARZEDZIE + ' plan i komendy z jego wyniku; pelny zestaw tylko z powodem: '
    + NARZEDZIE + ' plan --pelny "<powod>" (relai-core/test-scope.md).';
}

function tekstE2e(r) {
  return 'Komenda ' + r.rodzaj + ' (' + r.komenda + ') bez zadnej decyzji zakresu dla biezacych zmian. '
    + 'Najpierw ' + NARZEDZIE + ' plan (relai-core/test-scope.md).';
}

function tekstBezMapy(r) {
  return 'Komenda pelnego zestawu testow (' + r.komenda + '), a projekt nie ma mapy testow (docs/TESTY.md). '
    + 'Pelny zestaw jest dozwolony ze zdaniem "brak mapy - uruchamiam pelny zestaw"; szkic mapy: '
    + NARZEDZIE + ' draft (relai-core/test-scope.md, tryb bez mapy).';
}

/**
 * @param {string} polecenie polecenie Bash z payloadu hooka
 * @param {string} korzen katalog projektu (cwd sesji z markerem RelAI)
 * @returns {{ostrzez: boolean, powod: string, tekst: string}}
 */
function werdykt(polecenie, korzen) {
  if (typeof polecenie !== 'string' || !polecenie.trim()) return CISZA;
  const ustawienia = ts.czytajUstawieniaZakresu(korzen);
  if (ustawienia.wylaczony) return { ostrzez: false, powod: 'wylaczony', tekst: '' };
  const r = rozpoznaj(polecenie, korzen, ustawienia);
  if (!r) return CISZA;
  if (r.bezMapy) return { ostrzez: true, powod: 'brak-mapy', tekst: tekstBezMapy(r) };
  const decyzje = decyzjeBiezace(korzen);
  if (r.rodzaj === 'jednostkowe') {
    if (decyzje.some((d) => dopuszczaPelny(d, r.rodzaj))) return { ostrzez: false, powod: 'decyzja-pelny', tekst: '' };
    return { ostrzez: true, powod: 'pelny-bez-decyzji', tekst: tekstPelny(r) };
  }
  if (decyzje.length) return { ostrzez: false, powod: 'decyzja', tekst: '' };
  return { ostrzez: true, powod: r.rodzaj + '-bez-decyzji', tekst: tekstE2e(r) };
}

module.exports = { DOMYSLNE_KOMENDY, werdykt, segmenty };
