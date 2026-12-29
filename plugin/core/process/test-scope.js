#!/usr/bin/env node
'use strict';
// RelAI core / narzedzie: zakres testow (TESTY_I_SPOJNOSC E1, plan sekcja 5 punkty 1-2).
//
// Po co: przed uruchomieniem testow sesja ustala, KTORE testy uruchomic, z mapy docs/TESTY.md
// (sekcja -> zrodla -> testy) i z git diff. Narzedzie liczy zakres i zapisuje przebiegi; testow
// NIE uruchamia — robi to komenda projektu. Samowystarczalne (jak crew.js): kopia w projekcie
// (.claude/relai/tools/test-scope.js) nie ma obok reszty rdzenia, wiec zero require na rdzen.
//
//   node .claude/relai/tools/test-scope.js plan   [--base <ref>] [--pelny "<powod>"] [--zamkniecie]
//        zmienione pliki z sekcjami, sekcje zalezne, komendy per rodzaj, sekcje pominiete z powodem,
//        pliki poza mapa, werdykt delegacji, szkic zdania decyzji; dopisuje decyzje do pliku stanu
//   node .claude/relai/tools/test-scope.js record --rodzaj <r> --sekcje <A,B|*> --komenda "<k>" --kod <n> [--czas <ms>]
//        po przebiegu: dopisuje linie z commitem, migawka i odciskami sekcji
//   node .claude/relai/tools/test-scope.js check   pliki testow i zrodel bez sekcji, wzorce bez trafienia
//   node .claude/relai/tools/test-scope.js draft   szkic mapy dla projektu bez niej (na ekran, nie do pliku)
//
// Opcje wspolne: --repo <katalog> (domyslnie biezacy) · --mapa <plik> (domyslnie docs/TESTY.md)
//                --json (pelny wynik jako JSON na stdout; bez niej — tekst na stdout).
// Kody wyjscia — kazdy wynik negatywny to NIE awaria; nie powtarzaj przebiegu, czytaj komunikat:
//   plan   0 = zakres policzony (takze "nic do uruchomienia") · 2 = brak mapy (tryb bez mapy)
//          3 = mapa nieczytelna albo bledne wywolanie (numer linii w komunikacie na stderr)
//          4 = git niedostepny albo katalog nie jest repozytorium — zakresu NIE policzono
//   record 0 = zapisane · 3 = nie zapisano (brak albo zla wartosc pola, mapa nieczytelna, git)
//   check  0 = mapa kompletna · 1 = sa luki (lista na stdout) · 2/3/4 jak w plan
//   draft  0 = szkic na stdout · 2 = nie wykryto plikow testow · 4 = git niedostepny
// Plik stanu: .claude/relai/testy/przebiegi.jsonl (linie JSON dopisywane; typ "decyzja" albo
// "przebieg"). Pisze go wylacznie to narzedzie. Linia nieczytelna = brak zapisu przebiegu, nigdy
// powod do pominiecia sekcji. Tresc mapy nigdy nie trafia do powloki; git wolany tablica argumentow.
// Komunikaty bez polskich znakow diakrytycznych (L-0016).

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const KODY = { OK: 0, LUKI: 1, BRAK_MAPY: 2, MAPA: 3, GIT: 4 };
const MAPA_DOMYSLNA = 'docs/TESTY.md';
const STAN_KATALOG = '.claude/relai/testy';
const STAN_PLIK = 'przebiegi.jsonl';
const POMIJANY_PREFIKS = '.claude/relai/';
const RODZAJE = ['jednostkowe', 'e2e', 'pomiar'];
const NAGLOWKI = {
  komendy: ['Rodzaj', 'Komenda pełna', 'Komenda zakresowa', 'Dotyczy'],
  sekcje: ['Sekcja', 'Źródła', 'Testy jednostkowe', 'Testy e2e', 'Skrypty pomiaru', 'Zależy od'],
  zawsze: ['Wzorzec', 'Rodzaj', 'Powód'],
};
const PIERWSZA_KOLUMNA = { Rodzaj: 'komendy', Sekcja: 'sekcje', Wzorzec: 'zawsze' };
const NAZWY_TABEL = { komendy: 'Komendy', sekcje: 'Mapa sekcji', zawsze: 'Zawsze pełny zestaw' };
const KOLUMNA_TESTOW = { jednostkowe: 2, e2e: 3, pomiar: 4 };
const ROZSZERZENIA_KODU = new Set(['js', 'mjs', 'cjs', 'jsx', 'ts', 'mts', 'cts', 'tsx', 'py', 'go',
  'rs', 'java', 'kt', 'kts', 'rb', 'php', 'cs', 'swift', 'vue', 'svelte']);
const ZNACZNIKI = /\{pliki\}|\{zrodla\}/;
const MAX_BUFOR = 64 * 1024 * 1024;
// Zawieszony git (blokada indeksu) nie moze zawiesic hooka PreToolUse (przeglad kodu E5); po limicie
// r.error = ETIMEDOUT -> BladGit, ktory hook czyta jako "brak decyzji", a plan jako kod 4.
const LIMIT_GITA_MS = 30000;

class BladMapy extends Error { constructor(linia, tresc) { super('linia ' + linia + ': ' + tresc); this.linia = linia; } }
class BladGit extends Error {}
class BladWywolania extends Error {}

const lf = (t) => String(t).replace(/\r\n?/g, '\n');
const skrot = (t) => crypto.createHash('sha256').update(t, 'utf8').digest('hex').slice(0, 16);
const posortowane = (xs) => [...xs].sort();

// --- git: zawsze tablica argumentow, nigdy powloka ------------------------------------------

function git(korzen, args, opcje) {
  const r = spawnSync('git', ['-c', 'core.quotepath=false'].concat(args), {
    cwd: korzen, encoding: 'utf8', maxBuffer: MAX_BUFOR, timeout: LIMIT_GITA_MS,
    env: Object.assign({}, process.env, { GIT_OPTIONAL_LOCKS: '0' }),
  });
  if (r.error) throw new BladGit('git nie uruchomil sie (' + r.error.code + ')');
  if (r.status !== 0 && !(opcje && opcje.cicho)) {
    throw new BladGit('git ' + args[0] + ' zakonczyl sie kodem ' + r.status + ': ' + String(r.stderr).trim().split('\n')[0]);
  }
  return r.status === 0 ? r.stdout : null;
}

const listaZ = (wyjscie) => String(wyjscie || '').split('\0').filter(Boolean);
const wlasne = (rel) => !rel.startsWith(POMIJANY_PREFIKS);

function korzenRepo(katalog) {
  if (!fs.existsSync(katalog)) throw new BladGit('katalog ' + katalog + ' nie istnieje');
  return path.resolve(String(git(katalog, ['rev-parse', '--show-toplevel'])).trim());
}

// Wszechswiat plikow: sledzone (takze usuniete z dysku, jeszcze w indeksie) i niesledzone poza
// .gitignore. To samo widza plan i check (co widzi plan, sprawdza check).
function wszechswiat(korzen) {
  return posortowane(new Set(listaZ(git(korzen, ['ls-files', '-z', '--cached', '--others', '--exclude-standard'])).filter(wlasne)));
}

function zmienione(korzen, baza) {
  if (baza.startsWith('-')) throw new BladWywolania('--base nie moze zaczynac sie od "-"');
  git(korzen, ['rev-parse', '--verify', '--quiet', baza + '^{commit}']);
  const roznica = listaZ(git(korzen, ['diff', '--name-only', '-z', baza, '--']));
  const nowe = listaZ(git(korzen, ['ls-files', '-z', '--others', '--exclude-standard']));
  return posortowane(new Set(roznica.concat(nowe).filter(wlasne)));
}

// --- wzorce: ta sama semantyka co release-map.json --------------------------------------------

const wzorceCache = new Map();
function globToRegex(glob) {
  if (wzorceCache.has(glob)) return wzorceCache.get(glob);
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') {
      if (glob[i + 2] === '/') { re += '(?:.*/)?'; i += 2; } else { re += '.*'; i += 1; }
    } else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, (m) => '\\' + m);
  }
  const wynik = new RegExp('^' + re + '$');
  wzorceCache.set(glob, wynik);
  return wynik;
}
const pasuje = (rel, wzorce) => wzorce.some((w) => globToRegex(w).test(rel));

// --- parser mapy: kotwica na naglowkach, zamkniete listy, nierozpoznane = kod 3 ----------------

function komorki(linia) {
  const t = linia.trim().replace(/^\|/, '').replace(/\|$/, '');
  return t.split(/(?<!\\)\|/).map((k) => k.replace(/\\\|/g, '|').trim().replace(/^\*\*(.*)\*\*$/, '$1'));
}
const separator = (linia) => /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(String(linia || '').trim());
const pusta = (k) => k === '' || /^[—–-]+$/.test(k);
const bezBacktickow = (k) => k.replace(/^`(.*)`$/, '$1').trim();

function wzorceZ(komorka, nr) {
  if (pusta(komorka)) return [];
  return komorka.split(',').map((x) => {
    const w = bezBacktickow(x.trim());
    if (!w || /\s/.test(w)) throw new BladMapy(nr, 'nieczytelny wzorzec "' + x.trim() + '"');
    if (w.split('/').includes('..') || w.startsWith('/') || /^[A-Za-z]:/.test(w) || w.includes('\\')) {
      throw new BladMapy(nr, 'wzorzec "' + w + '" wychodzi poza repozytorium (.., sciezka bezwzgledna albo backslash)');
    }
    return w;
  });
}

function nazwyZ(komorka) {
  return pusta(komorka) ? [] : komorka.split(',').map((x) => bezBacktickow(x.trim())).filter(Boolean);
}

function komendaZ(komorka, nr, zakresowa) {
  if (pusta(komorka)) return null;
  const m = /^`([^`]+)`(.*)$/.exec(komorka);
  if (!m) throw new BladMapy(nr, 'komenda musi stac w backtickach na poczatku komorki: "' + komorka + '"');
  if (zakresowa && !ZNACZNIKI.test(m[1])) throw new BladMapy(nr, 'komenda zakresowa bez {pliki} ani {zrodla}: "' + m[1] + '"');
  return { tekst: m[1].trim(), niezmierzone: /niezmierzone/i.test(m[2]), dopisek: m[2].replace(/^[\s—–-]+/, '').trim() };
}

function rodzajZ(komorka, nr) {
  const r = bezBacktickow(komorka);
  if (!RODZAJE.includes(r)) throw new BladMapy(nr, 'nieznany rodzaj "' + r + '" (dozwolone: ' + RODZAJE.join(', ') + ')');
  return r;
}

function wierszKomendy(k, nr) {
  const pelna = komendaZ(k[1], nr, false);
  if (!pelna) throw new BladMapy(nr, 'brak komendy pelnej');
  const dotyczy = k[3].trim() === '*' ? '*' : nazwyZ(k[3]);
  if (dotyczy !== '*' && !dotyczy.length) throw new BladMapy(nr, 'pusta kolumna Dotyczy (sekcje albo *)');
  return { rodzaj: rodzajZ(k[0], nr), pelna, zakresowa: komendaZ(k[2], nr, true), dotyczy, linia: nr };
}

function wierszSekcji(k, nr) {
  const nazwa = bezBacktickow(k[0]);
  if (!nazwa) throw new BladMapy(nr, 'pusta nazwa sekcji');
  const testy = {};
  for (const r of RODZAJE) testy[r] = wzorceZ(k[KOLUMNA_TESTOW[r]], nr);
  return { nazwa, zrodla: wzorceZ(k[1], nr), testy, zalezy: nazwyZ(k[5]), linia: nr };
}

function wierszZawsze(k, nr) {
  const wzorce = wzorceZ(k[0], nr);
  if (!wzorce.length) throw new BladMapy(nr, 'pusty wzorzec');
  return { wzorce, rodzaj: rodzajZ(k[1], nr), powod: k[2], linia: nr };
}

const PARSERY = { komendy: wierszKomendy, sekcje: wierszSekcji, zawsze: wierszZawsze };

function czytajTabele(linie, i, klucz) {
  const naglowek = komorki(linie[i]);
  if (naglowek.length !== NAGLOWKI[klucz].length || naglowek.some((n, j) => n !== NAGLOWKI[klucz][j])) {
    throw new BladMapy(i + 1, 'naglowek tabeli "' + NAZWY_TABEL[klucz] + '" w innym brzmieniu niz | '
      + NAGLOWKI[klucz].join(' | ') + ' |');
  }
  const wiersze = [];
  let j = i + 2;
  for (; j < linie.length && linie[j].trim().startsWith('|'); j++) {
    const k = komorki(linie[j]);
    if (k.length !== naglowek.length) throw new BladMapy(j + 1, 'wiersz ma ' + k.length + ' kolumn, naglowek ' + naglowek.length);
    wiersze.push(PARSERY[klucz](k, j + 1));
  }
  return { wiersze, koniec: j };
}

function parseMap(tekst) {
  const linie = lf(tekst).split('\n');
  const tabele = {};
  let wBloku = false;
  for (let i = 0; i < linie.length; i++) {
    if (/^\s*(```|~~~)/.test(linie[i])) { wBloku = !wBloku; continue; }
    if (wBloku || !linie[i].trim().startsWith('|') || !separator(linie[i + 1])) continue;
    const klucz = PIERWSZA_KOLUMNA[komorki(linie[i])[0]];
    if (!klucz) continue;
    if (tabele[klucz]) throw new BladMapy(i + 1, 'druga tabela "' + NAZWY_TABEL[klucz] + '"');
    const t = czytajTabele(linie, i, klucz);
    tabele[klucz] = t.wiersze;
    i = t.koniec - 1;
  }
  for (const klucz of Object.keys(NAGLOWKI)) {
    if (!tabele[klucz]) throw new BladMapy(1, 'brak tabeli "' + NAZWY_TABEL[klucz] + '" z naglowkiem | ' + NAGLOWKI[klucz].join(' | ') + ' |');
  }
  const mapa = { komendy: tabele.komendy, sekcje: tabele.sekcje, zawsze: tabele.zawsze };
  sprawdzSpojnosc(mapa);
  return mapa;
}

function sprawdzSpojnosc(mapa) {
  const nazwy = new Set();
  for (const s of mapa.sekcje) {
    if (nazwy.has(s.nazwa)) throw new BladMapy(s.linia, 'powtorzona sekcja "' + s.nazwa + '"');
    nazwy.add(s.nazwa);
  }
  for (const s of mapa.sekcje) {
    for (const z of s.zalezy) if (!nazwy.has(z)) throw new BladMapy(s.linia, 'nieznana sekcja "' + z + '" w kolumnie Zalezy od');
    for (const r of RODZAJE) {
      if (s.testy[r].length && !wierszeKomend(mapa, r, s.nazwa).length) {
        throw new BladMapy(s.linia, 'sekcja "' + s.nazwa + '" ma testy rodzaju ' + r + ', a zadna komenda go nie obsluguje');
      }
    }
  }
  const przypisane = new Map();
  for (const k of mapa.komendy) {
    // Jedna komenda rodzaju na sekcje (i jeden wiersz "*" na rodzaj): druga bylaby cicho pominieta.
    for (const n of k.dotyczy === '*' ? ['*'] : k.dotyczy) {
      if (n !== '*' && !nazwy.has(n)) throw new BladMapy(k.linia, 'nieznana sekcja "' + n + '" w kolumnie Dotyczy');
      const klucz = k.rodzaj + '\0' + n;
      if (przypisane.has(klucz)) throw new BladMapy(k.linia, 'druga komenda rodzaju ' + k.rodzaj + ' dla "' + n + '" (pierwsza w linii ' + przypisane.get(klucz) + ') — podziel sekcje');
      przypisane.set(klucz, k.linia);
    }
  }
  for (const z of mapa.zawsze) {
    if (!mapa.komendy.some((k) => k.rodzaj === z.rodzaj)) throw new BladMapy(z.linia, 'brak komendy rodzaju ' + z.rodzaj);
  }
}

// Wiersz komendy dla sekcji: najpierw wiersz, ktory ja nazywa, potem wiersz z "*".
function wierszeKomend(mapa, rodzaj, nazwa) {
  const wlasne = mapa.komendy.filter((k) => k.rodzaj === rodzaj && k.dotyczy !== '*' && k.dotyczy.includes(nazwa));
  return wlasne.length ? wlasne : mapa.komendy.filter((k) => k.rodzaj === rodzaj && k.dotyczy === '*');
}

function czytajMape(korzen, plikMapy) {
  const p = path.join(korzen, plikMapy);
  if (!fs.existsSync(p)) return null;
  return parseMap(fs.readFileSync(p, 'utf8'));
}

// --- klasyfikacja plikow i odciski ------------------------------------------------------------

const wzorceSekcji = (s) => s.zrodla.concat(...RODZAJE.map((r) => s.testy[r]));

function klasyfikuj(mapa, rel) {
  const sekcje = mapa.sekcje.filter((s) => pasuje(rel, wzorceSekcji(s))).map((s) => s.nazwa);
  const zawsze = [...new Set(mapa.zawsze.filter((z) => pasuje(rel, z.wzorce)).map((z) => z.rodzaj))];
  return { plik: rel, sekcje, zawsze, pozaMapa: !sekcje.length && !zawsze.length };
}

// Odcisk tresci pliku (CRLF = LF, plik usuniety = 'brak'); ta sama funkcja dla plan i test-guard.
function hasher(korzen) {
  const hashe = new Map();
  return (rel) => {
    if (!hashe.has(rel)) {
      let h = 'brak';
      try { h = skrot(lf(fs.readFileSync(path.join(korzen, rel), 'latin1'))); } catch (_) { /* usuniety */ }
      hashe.set(rel, h);
    }
    return hashe.get(rel);
  };
}

function kontekst(korzen, mapa) {
  const pliki = wszechswiat(korzen);
  return { korzen, mapa, pliki, hashPliku: hasher(korzen), odciski: new Map(), wspolne: new Map() };
}

const sekcja = (ctx, nazwa) => ctx.mapa.sekcje.find((s) => s.nazwa === nazwa);
const plikiSekcji = (ctx, s) => ctx.pliki.filter((f) => pasuje(f, wzorceSekcji(s)));
const testySekcji = (ctx, s, r) => ctx.pliki.filter((f) => pasuje(f, s.testy[r]));

// Pliki wspolne rodzaju: trafienia tabeli "Zawsze pelny zestaw" tego rodzaju i wszystkie pliki
// poza mapa. Wchodza do odcisku kazdej sekcji, wiec ich zmiana uniewaznia kazdy zapis przebiegu.
function odciskWspolny(ctx, rodzaj) {
  if (!ctx.wspolne.has(rodzaj)) {
    const czesci = ctx.pliki.filter((f) => {
      const k = klasyfikuj(ctx.mapa, f);
      return k.pozaMapa || k.zawsze.includes(rodzaj);
    }).map((f) => f + ':' + ctx.hashPliku(f));
    ctx.wspolne.set(rodzaj, skrot(czesci.join('\n')));
  }
  return ctx.wspolne.get(rodzaj);
}

function odcisk(ctx, nazwa, rodzaj, wToku) {
  const klucz = nazwa + '\0' + rodzaj;
  if (ctx.odciski.has(klucz)) return ctx.odciski.get(klucz);
  const stos = wToku || new Set();
  if (stos.has(nazwa)) return 'cykl:' + nazwa;
  stos.add(nazwa);
  const s = sekcja(ctx, nazwa);
  const czesci = ['S:' + nazwa, 'W:' + odciskWspolny(ctx, rodzaj)]
    .concat(plikiSekcji(ctx, s).map((f) => f + ':' + ctx.hashPliku(f)))
    .concat(posortowane(s.zalezy).map((z) => 'Z:' + odcisk(ctx, z, rodzaj, stos)));
  stos.delete(nazwa);
  const wynik = skrot(czesci.join('\n'));
  ctx.odciski.set(klucz, wynik);
  return wynik;
}

// Zalezne: B "Zalezy od" A, wiec zmiana w A obejmuje B (domkniecie przechodnie).
function zalezne(mapa, dotkniete) {
  const wynik = new Set(dotkniete);
  let zmiana = true;
  while (zmiana) {
    zmiana = false;
    for (const s of mapa.sekcje) {
      if (!wynik.has(s.nazwa) && s.zalezy.some((z) => wynik.has(z))) { wynik.add(s.nazwa); zmiana = true; }
    }
  }
  return mapa.sekcje.map((s) => s.nazwa).filter((n) => wynik.has(n) && !dotkniete.has(n));
}

function domkniecieZaleznosci(ctx, nazwa, wynik) {
  const w = wynik || new Set();
  if (w.has(nazwa)) return w;
  w.add(nazwa);
  for (const z of sekcja(ctx, nazwa).zalezy) domkniecieZaleznosci(ctx, z, w);
  return w;
}

// --- ustawienia: wiersze "Zakres testow" i "Mapa testow" (SPEC_USTAWIENIA.md, od 3.11.0) ---------
// Nazwa = cala komorka "Czego dotyczy"; wartosc czytana od poczatku komorki "Decyzja", zamkniete
// listy brzmien (zasada 7); ostatni pasujacy wiersz wygrywa. Brak pliku, wiersza albo wartosc spoza
// listy = domyslne: wlaczony, delegacja od 2 sekcji, mapa z MAPA_DOMYSLNA.

const PLIKI_USTAWIEN = ['docs/USTAWIENIA.md', 'docs/SETTINGS.md'];
const NAZWA_ZAKRESU = /^(?:zakres test[oó]w|test scope)$/i;
const NAZWA_MAPY = /^(?:mapa test[oó]w|test map)$/i;
const ZAKRES_WYLACZONY = /^(?:wy[lł][aą]czon[ya]|off)(?=$|[\s·])/i;
const DELEGACJA_OD = /(?:^|·)\s*(?:delegacja|delegation)\s*:\s*(?:od|from)\s+(\d+)\s+(?:sekcj|section)/i;
const DELEGACJA_ZAWSZE = /(?:^|·)\s*(?:delegacja|delegation)\s*:\s*(?:zawsze|always)\b/i;
const DELEGACJA_NIGDY = /(?:^|·)\s*(?:delegacja|delegation)\s*:\s*(?:nigdy|never)\b/i;
const MAPA_BRAK = /^(?:brak|none)$/i;
const PROG_DOMYSLNY = 2;

function czytajUstawieniaZakresu(korzen) {
  const wynik = { wylaczony: false, delegacja: { tryb: 'od', prog: PROG_DOMYSLNY }, mapa: null };
  let tekst = null;
  for (const rel of PLIKI_USTAWIEN) {
    try { tekst = fs.readFileSync(path.join(korzen, rel), 'utf8'); break; } catch (_) { /* nastepny */ }
  }
  if (tekst === null) return wynik;
  let zakres = null;
  for (const linia of lf(tekst).split('\n')) {
    if (!linia.trim().startsWith('|')) continue;
    const k = komorki(linia);
    if (k.length < 3) continue;
    if (NAZWA_ZAKRESU.test(k[1])) zakres = k[2];
    else if (NAZWA_MAPY.test(k[1])) wynik.mapa = bezBacktickow(k[2]) || null;
  }
  if (zakres === null) return wynik;
  if (ZAKRES_WYLACZONY.test(zakres)) wynik.wylaczony = true;
  const od = DELEGACJA_OD.exec(zakres);
  if (od && Number(od[1]) >= 1) wynik.delegacja = { tryb: 'od', prog: Number(od[1]) };
  else if (DELEGACJA_ZAWSZE.test(zakres)) wynik.delegacja = { tryb: 'zawsze', prog: null };
  else if (DELEGACJA_NIGDY.test(zakres)) wynik.delegacja = { tryb: 'nigdy', prog: null };
  return wynik;
}

// Mapa z wiersza "Mapa testow" (sciezka wzgledna .md w repozytorium), inaczej MAPA_DOMYSLNA;
// "brak" -> null (czlowiek odmowil mapy).
function plikMapyZUstawien(ustawienia) {
  const m = ustawienia.mapa;
  if (m && MAPA_BRAK.test(m)) return null;
  if (m && /\.md$/i.test(m) && !m.split('/').includes('..') && !path.isAbsolute(m) && !m.includes('\\')) return m;
  return MAPA_DOMYSLNA;
}

// --- plik stanu -------------------------------------------------------------------------------

function sciezkaStanu(korzen) {
  const katalog = path.resolve(korzen, STAN_KATALOG);
  const plik = path.resolve(katalog, STAN_PLIK);
  if (!plik.startsWith(path.resolve(korzen) + path.sep)) throw new BladWywolania('plik stanu poza repozytorium');
  return { katalog, plik };
}

function czytajStan(korzen) {
  let tekst = '';
  try { tekst = fs.readFileSync(sciezkaStanu(korzen).plik, 'utf8'); } catch (_) { return []; }
  const wynik = [];
  for (const l of lf(tekst).split('\n')) {
    if (!l.trim()) continue;
    try { const o = JSON.parse(l); if (o && typeof o === 'object') wynik.push(o); } catch (_) { /* linia nieczytelna = brak zapisu */ }
  }
  return wynik;
}

function dopiszStan(korzen, obiekt) {
  const { katalog, plik } = sciezkaStanu(korzen);
  fs.mkdirSync(katalog, { recursive: true });
  fs.appendFileSync(plik, JSON.stringify(obiekt) + '\n');
}

function ostatniPrzebieg(stan, nazwa, rodzaj) {
  let wynik = null;
  for (const l of stan) {
    if (l.typ === 'przebieg' && l.rodzaj === rodzaj && l.odciski && typeof l.odciski[nazwa] === 'string') wynik = l;
  }
  return wynik;
}

function migawka(korzen) {
  const head = git(korzen, ['rev-parse', 'HEAD'], { cicho: true });
  const stash = git(korzen, ['stash', 'create'], { cicho: true });
  const commit = head ? head.trim() : null;
  return { commit, migawka: (stash && stash.trim()) || commit };
}

// --- plan -------------------------------------------------------------------------------------

const cytuj = (p) => (/^[\w./@+-]+$/.test(p) ? p : '"' + p + '"');
const pathspec = (w) => ':(glob)' + w;

function dowodPominiecia(ctx, nazwa, przebieg) {
  const wzorce = [...domkniecieZaleznosci(ctx, nazwa)].flatMap((n) => wzorceSekcji(sekcja(ctx, n)));
  const args = ['diff', '--stat', przebieg.migawka, '--'].concat(posortowane(new Set(wzorce)).map(pathspec));
  return { dowod: 'git ' + args.map((a) => (a.startsWith(':(') ? "'" + a + "'" : a)).join(' '), dowodArgs: args };
}

// Jeden rodzaj testow: ktore sekcje uruchomic, ktore pominac (zapis zielonego przebiegu z tym
// samym odciskiem), jaka komenda. Tryb pelny pomija zapisy tylko przy wspolnym pliku.
function zakresRodzaju(ctx, rodzaj, objete, opcje) {
  const { stan, wspolneRodzaje } = opcje;
  const wymuszony = Boolean(opcje.pelny) || (opcje.zamkniecie && rodzaj === 'jednostkowe');
  const pelny = wymuszony || wspolneRodzaje.has(rodzaj);
  const zTestami = ctx.mapa.sekcje.filter((s) => s.testy[rodzaj].length).map((s) => s.nazwa);
  const kandydaci = pelny ? zTestami : zTestami.filter((n) => objete.has(n));
  const uruchom = [];
  const pominiete = [];
  for (const nazwa of kandydaci) {
    const p = wymuszony ? null : ostatniPrzebieg(stan, nazwa, rodzaj);
    if (p && p.kod === 0 && p.odciski[nazwa] === odcisk(ctx, nazwa, rodzaj)) {
      pominiete.push(Object.assign({ sekcja: nazwa, rodzaj, powod: 'bez zmian od przebiegu ' + String(p.commit || '').slice(0, 12) + ' (' + p.czas + ')' },
        dowodPominiecia(ctx, nazwa, p)));
    } else uruchom.push(nazwa);
  }
  return { rodzaj, pelny, uruchom, pominiete, komendy: uruchom.length ? komendyRodzaju(ctx, rodzaj, uruchom, pelny, opcje.zmienione) : [] };
}

function komendyRodzaju(ctx, rodzaj, uruchom, pelny, zmienionePliki) {
  if (pelny) {
    return ctx.mapa.komendy.filter((k) => k.rodzaj === rodzaj).map((k) => ({
      rodzaj, komenda: k.pelna.tekst, sekcje: uruchom.filter((n) => wierszeKomend(ctx.mapa, rodzaj, n).includes(k)),
      pelna: true, niezmierzone: k.pelna.niezmierzone,
    })).filter((k) => k.sekcje.length);
  }
  const grupy = new Map();
  for (const n of uruchom) {
    const w = wierszeKomend(ctx.mapa, rodzaj, n)[0];
    if (!grupy.has(w)) grupy.set(w, []);
    grupy.get(w).push(n);
  }
  return [...grupy].map(([w, sekcje]) => {
    const testy = posortowane(new Set(sekcje.flatMap((n) => testySekcji(ctx, sekcja(ctx, n), rodzaj))));
    const zrodla = zmienionePliki.filter((f) => sekcje.some((n) => pasuje(f, sekcja(ctx, n).zrodla)));
    if (!w.zakresowa || !testy.length) return { rodzaj, komenda: w.pelna.tekst, sekcje, pelna: true, niezmierzone: w.pelna.niezmierzone };
    const komenda = w.zakresowa.tekst.replace('{pliki}', testy.map(cytuj).join(' '))
      .replace('{zrodla}', (zrodla.length ? zrodla : testy).map(cytuj).join(' '));
    return { rodzaj, komenda, sekcje, pelna: false, niezmierzone: w.zakresowa.niezmierzone };
  });
}

const BAZA_DANYCH = /(^|\/)(migrations?|supabase)\/|\.sql$|(^|\/)schema\.prisma$/i;

// Werdykt delegacji oceny wpływu (Aneks B planu TESTY_I_SPOJNOSC): wiersz "Zakres testow" daje
// prog; "nigdy" wygrywa z wyzwalaczami (zostaja w linii jako informacja), "zawsze" — subagent.
function werdyktDelegacji(liczba, wyzwalacze, ustawienia) {
  const d = ustawienia.delegacja;
  if (ustawienia.wylaczony) return { werdykt: 'sesja', powod: 'zakres testow wylaczony w ustawieniach' };
  if (d.tryb === 'nigdy') return { werdykt: 'sesja', powod: 'delegacja: nigdy' };
  if (d.tryb === 'zawsze') return { werdykt: 'subagent', powod: 'delegacja: zawsze' };
  if (liczba >= d.prog) return { werdykt: 'subagent', powod: 'prog od ' + d.prog + ' sekcji, dotknietych ' + liczba };
  if (wyzwalacze.length) return { werdykt: 'subagent', powod: 'wyzwalacz: ' + wyzwalacze[0] };
  return { werdykt: 'sesja', powod: 'ponizej progu od ' + d.prog + ' sekcji (dotknietych ' + liczba + '), bez wyzwalaczy' };
}

function delegacja(klasy, dotkniete, komendy, ustawienia) {
  const wyzwalacze = [];
  const wspolne = klasy.filter((k) => k.zawsze.length || k.pozaMapa).map((k) => k.plik);
  if (wspolne.length) wyzwalacze.push('plik wspolny: ' + wspolne.slice(0, 5).join(', ') + (wspolne.length > 5 ? ' (+' + (wspolne.length - 5) + ')' : ''));
  if (klasy.some((k) => BAZA_DANYCH.test(k.plik))) wyzwalacze.push('zmiana bazy danych');
  if (komendy.some((k) => k.rodzaj !== 'jednostkowe')) wyzwalacze.push('przebieg e2e albo pomiaru do uruchomienia');
  const w = werdyktDelegacji(dotkniete.size, wyzwalacze, ustawienia);
  return { sekcjeDotkniete: dotkniete.size, wyzwalacze, wymagana: w.werdykt === 'subagent', werdykt: w.werdykt, powod: w.powod };
}

function zdanieDecyzji(w) {
  const pomin = w.pominiete.map((p) => p.sekcja + (p.rodzaj ? ' (' + p.rodzaj + ')' : '') + ' — ' + p.powod.replace(/ \(.*\)$/, ''));
  const ogon = pomin.length ? '; pomijam ' + pomin.join('; ') : '';
  if (!w.komendy.length) {
    if (!w.zmienione.length) return 'Zakres testow: nie uruchamiam nic — brak zmienionych plikow od ' + w.baza + '.';
    const powod = w.pominiete.some((p) => p.rodzaj) ? 'sekcje dotkniete bez zmian od zielonego przebiegu' : 'zmiana nie dotyka zadnej sekcji z testami';
    return 'Zakres testow: nie uruchamiam nic — ' + powod + ogon + '.';
  }
  const uruchom = w.komendy.map((k) => k.rodzaj + ' ' + (k.pelna ? 'pelny zestaw' : k.sekcje.join(', ')));
  const bo = [];
  if (w.dotkniete.length) bo.push('zmiana w ' + w.dotkniete.join(', '));
  if (w.zalezne.length) bo.push('zalezne ' + w.zalezne.join(', '));
  if (w.pozaMapa.length) bo.push('pliki poza mapa: ' + w.pozaMapa.length);
  if (w.decyzja.pelny) bo.push('prosba czlowieka: ' + w.decyzja.pelny.powod);
  if (w.decyzja.zamkniecie) bo.push('zamkniecie etapu');
  if (w.wspolneRodzaje.length) bo.push('plik wspolny (' + w.wspolneRodzaje.join(', ') + ')');
  return 'Zakres testow: uruchamiam ' + uruchom.join('; ') + ' — bo ' + bo.join(', ') + ogon + '.';
}

function policzPlan(korzen, mapa, opcje) {
  const ctx = kontekst(korzen, mapa);
  const zm = zmienione(korzen, opcje.baza);
  const klasy = zm.map((f) => klasyfikuj(mapa, f));
  const dotkniete = new Set(klasy.flatMap((k) => k.sekcje));
  const zal = zalezne(mapa, dotkniete);
  const objete = new Set([...dotkniete, ...zal]);
  const wspolneRodzaje = new Set(klasy.flatMap((k) => k.zawsze));
  if (klasy.some((k) => k.pozaMapa)) for (const k of mapa.komendy) wspolneRodzaje.add(k.rodzaj);
  const stan = czytajStan(korzen);
  const rodzaje = RODZAJE.filter((r) => mapa.komendy.some((k) => k.rodzaj === r));
  const zakresy = rodzaje.map((r) => zakresRodzaju(ctx, r, objete, { stan, wspolneRodzaje, zmienione: zm, pelny: opcje.pelny, zamkniecie: opcje.zamkniecie }));
  const komendy = zakresy.flatMap((z) => z.komendy);
  const pominiete = zakresy.flatMap((z) => z.pominiete);
  const wpelnym = new Set(zakresy.filter((z) => z.pelny).flatMap((z) => z.uruchom.concat(z.pominiete.map((p) => p.sekcja))));
  for (const s of mapa.sekcje) {
    if (!objete.has(s.nazwa) && !wpelnym.has(s.nazwa) && RODZAJE.some((r) => s.testy[r].length)) {
      pominiete.push({ sekcja: s.nazwa, rodzaj: null, powod: 'zmiana nie dotyka sekcji' });
    }
  }
  const decyzja = { pelny: opcje.pelny ? { powod: opcje.pelny } : null, zamkniecie: Boolean(opcje.zamkniecie) };
  const wynik = {
    baza: opcje.baza, zmienione: klasy, dotkniete: [...dotkniete], zalezne: zal, komendy, pominiete,
    pozaMapa: klasy.filter((k) => k.pozaMapa).map((k) => k.plik), wspolneRodzaje: [...wspolneRodzaje],
    delegacja: delegacja(klasy, dotkniete, komendy, czytajUstawieniaZakresu(korzen)), decyzja,
  };
  wynik.zdanie = zdanieDecyzji(wynik);
  return { wynik, ctx };
}

function odciskZbioru(ctx, zbior) {
  return skrot(zbior.map((f) => f + ':' + ctx.hashPliku(f)).join('\n'));
}

// Odcisk biezacego zbioru zmienionych plikow wobec bazy — ta sama droga co linia "decyzja" w plan
// (zmienione + odciskZbioru); czyta go test-guard (E5), zeby nie liczyc wlasnej kopii.
function odciskZbioruBiezacego(korzen, baza) {
  return odciskZbioru({ hashPliku: hasher(korzen) }, zmienione(korzen, baza));
}

function plan(korzen, mapa, opcje) {
  const { wynik, ctx } = policzPlan(korzen, mapa, opcje);
  const zbior = wynik.zmienione.map((k) => k.plik);
  dopiszStan(korzen, {
    typ: 'decyzja', czas: new Date().toISOString(), baza: opcje.baza, zbior, odciskZbioru: odciskZbioru(ctx, zbior),
    pelny: wynik.decyzja.pelny, zamkniecie: wynik.decyzja.zamkniecie,
    komendy: wynik.komendy.map((k) => ({ rodzaj: k.rodzaj, komenda: k.komenda, pelna: k.pelna })),
  });
  return wynik;
}

// --- record -----------------------------------------------------------------------------------

function record(korzen, mapa, opcje) {
  const brak = ['rodzaj', 'sekcje', 'komenda', 'kod'].filter((p) => opcje[p] === undefined || opcje[p] === '');
  if (brak.length) throw new BladWywolania('brak wymaganego pola: ' + brak.map((p) => '--' + p).join(', '));
  if (!RODZAJE.includes(opcje.rodzaj)) throw new BladWywolania('nieznany rodzaj "' + opcje.rodzaj + '" (dozwolone: ' + RODZAJE.join(', ') + ')');
  if (!/^-?\d+$/.test(String(opcje.kod))) throw new BladWywolania('--kod musi byc liczba calkowita, jest "' + opcje.kod + '"');
  const ctx = kontekst(korzen, mapa);
  const nazwy = opcje.sekcje === '*'
    ? mapa.sekcje.filter((s) => s.testy[opcje.rodzaj].length).map((s) => s.nazwa)
    : opcje.sekcje.split(',').map((x) => x.trim()).filter(Boolean);
  for (const n of nazwy) if (!sekcja(ctx, n)) throw new BladWywolania('nieznana sekcja "' + n + '"');
  if (!nazwy.length) throw new BladWywolania('pusta lista --sekcje');
  const odciski = {};
  for (const n of nazwy) odciski[n] = odcisk(ctx, n, opcje.rodzaj);
  const linia = Object.assign({ typ: 'przebieg', czas: new Date().toISOString(), rodzaj: opcje.rodzaj, sekcje: nazwy,
    komenda: opcje.komenda, kod: Number(opcje.kod), czasMs: opcje.czas ? Number(opcje.czas) : null }, migawka(korzen), { odciski });
  dopiszStan(korzen, linia);
  return linia;
}

// --- check ------------------------------------------------------------------------------------

const plikTestu = (rel) => /\.(test|spec)\.[^/]+$/.test(rel) || /(^|\/)test_[^/]+\.py$/.test(rel) || /_test\.(py|go)$/.test(rel);
const plikKodu = (rel) => ROZSZERZENIA_KODU.has((/\.([^./]+)$/.exec(rel) || [])[1]);

function check(korzen, mapa) {
  const pliki = wszechswiat(korzen);
  const wzorceTestow = mapa.sekcje.flatMap((s) => RODZAJE.flatMap((r) => s.testy[r]));
  const testyPoza = pliki.filter((f) => plikTestu(f) && !pasuje(f, wzorceTestow));
  const zrodlaPoza = pliki.filter((f) => plikKodu(f) && !plikTestu(f) && klasyfikuj(mapa, f).pozaMapa);
  const wszystkie = mapa.sekcje.flatMap((s) => wzorceSekcji(s).map((w) => ({ wzorzec: w, gdzie: 'sekcja ' + s.nazwa })))
    .concat(mapa.zawsze.flatMap((z) => z.wzorce.map((w) => ({ wzorzec: w, gdzie: 'zawsze pelny zestaw' }))));
  const wzorceBez = wszystkie.filter((w) => !pliki.some((f) => globToRegex(w.wzorzec).test(f)));
  const objeteTesty = pliki.filter((f) => plikTestu(f) && pasuje(f, wzorceTestow)).length;
  return { testyPoza, zrodlaPoza, wzorceBez, plikowTestow: pliki.filter(plikTestu).length, objeteTesty,
    kompletna: !testyPoza.length && !zrodlaPoza.length && !wzorceBez.length };
}

// --- draft ------------------------------------------------------------------------------------

function czytajJson(p) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { return null; } }

function komendyStosu(korzen, testy) {
  const wynik = [];
  const pkg = czytajJson(path.join(korzen, 'package.json'));
  const zal = pkg ? Object.assign({}, pkg.dependencies, pkg.devDependencies) : {};
  if (pkg && pkg.scripts && pkg.scripts.test) wynik.push('npm test');
  if (zal.vitest) wynik.push('npx vitest run {pliki}');
  if (zal.jest) wynik.push('npx jest {pliki}');
  if (zal['@playwright/test']) wynik.push('npx playwright test {pliki}');
  const katalogiNode = new Set();
  for (const t of testy) {
    let tekst = '';
    try { tekst = fs.readFileSync(path.join(korzen, t), 'utf8'); } catch (_) { continue; }
    if (/['"]node:test['"]/.test(tekst)) katalogiNode.add(path.posix.dirname(t));
  }
  for (const k of posortowane(katalogiNode)) wynik.push('node --test "' + k + '/*.test.*"');
  if (testy.some((t) => t.endsWith('.py'))) wynik.push('pytest {pliki}');
  if (testy.some((t) => t.endsWith('_test.go'))) wynik.push('go test ./...');
  return wynik;
}

function draft(korzen) {
  const testy = wszechswiat(korzen).filter(plikTestu);
  if (!testy.length) return null;
  const grupy = new Map();
  for (const t of testy) {
    const k = path.posix.dirname(t);
    if (!grupy.has(k)) grupy.set(k, []);
    grupy.get(k).push(t);
  }
  const katalogi = posortowane(grupy.keys()).map((k) => ({ katalog: k, pliki: posortowane(grupy.get(k)) }));
  return { katalogi, komendy: komendyStosu(korzen, testy), plikowTestow: testy.length };
}

// --- wyjscie tekstowe -------------------------------------------------------------------------

function tekstPlanu(w) {
  const l = ['RelAI test-scope plan (baza ' + w.baza + ')', 'Zmienione pliki: ' + w.zmienione.length];
  for (const k of w.zmienione) l.push('  ' + k.plik + ' -> ' + (k.sekcje.join(', ') || (k.zawsze.length ? 'zawsze pelny: ' + k.zawsze.join(', ') : 'POZA MAPA')));
  l.push('Sekcje dotkniete: ' + (w.dotkniete.join(', ') || '-'), 'Sekcje zalezne: ' + (w.zalezne.join(', ') || '-'));
  l.push('Komendy do uruchomienia: ' + w.komendy.length + (w.komendy.length ? ' (dopiero po zdaniu do czlowieka z ostatniej linii)' : ''));
  for (const k of w.komendy) l.push('  [' + k.rodzaj + (k.pelna ? ', pelny zestaw' : '') + (k.niezmierzone ? ', NIEZMIERZONE' : '') + '] ' + k.komenda + '   # sekcje: ' + (k.sekcje.join(', ') || '-'));
  l.push('Pominiete: ' + w.pominiete.length);
  for (const p of w.pominiete) l.push('  ' + p.sekcja + (p.rodzaj ? ' [' + p.rodzaj + ']' : '') + ': ' + p.powod + (p.dowod ? '   # dowod: ' + p.dowod : ''));
  l.push('Poza mapa (licza sie jak wspolne): ' + (w.pozaMapa.join(', ') || '-'));
  l.push('Delegacja: sekcji dotknietych ' + w.delegacja.sekcjeDotkniete + '; wyzwalacze: ' + (w.delegacja.wyzwalacze.join('; ') || 'brak')
    + '; werdykt: ' + w.delegacja.werdykt + ' (' + w.delegacja.powod + ')');
  // E14: bez powodu i bez rozroznienia od raportu sesje na Opus 5.6 i Sonnet 5.6 pomijaly zdanie
  // w 1-2 przebiegach na 3 (POMIAR_E14.md).
  l.push('Szkic zdania (napisz je teraz czlowiekowi w tekscie, przed pierwsza komenda: czlowiek moze wtedy '
    + 'poprawic zakres, zanim testy rusza; linia "Zakres" w raporcie go nie zastepuje): ' + w.zdanie);
  return l.join('\n') + '\n';
}

function tekstCheck(w) {
  const l = ['RelAI test-scope check: plikow testow ' + w.plikowTestow + ', objetych mapa ' + w.objeteTesty];
  for (const [tytul, lista] of [['Testy bez sekcji', w.testyPoza], ['Zrodla bez sekcji', w.zrodlaPoza]]) {
    l.push(tytul + ': ' + lista.length);
    for (const f of lista) l.push('  ' + f);
  }
  l.push('Wzorce bez trafienia: ' + w.wzorceBez.length);
  for (const x of w.wzorceBez) l.push('  ' + x.wzorzec + '   (' + x.gdzie + ')');
  l.push(w.kompletna ? 'Mapa kompletna.' : 'Sa luki — popraw docs/TESTY.md w tej samej zmianie (D-44).');
  return l.join('\n') + '\n';
}

function tekstDraft(w) {
  const l = ['RelAI test-scope draft — szkic mapy dla czlowieka, nie do pliku. Plikow testow: ' + w.plikowTestow];
  for (const k of w.katalogi) l.push('  ' + k.katalog + '/ (' + k.pliki.length + ')');
  l.push('Wykryte komendy stosu (kazda uruchom raz, zanim wpiszesz ja do mapy):');
  for (const k of w.komendy) l.push('  ' + k);
  return l.join('\n') + '\n';
}

// --- CLI --------------------------------------------------------------------------------------

const FLAGI = new Set(['json', 'zamkniecie']);
const Z_WARTOSCIA = new Set(['repo', 'mapa', 'base', 'pelny', 'rodzaj', 'sekcje', 'komenda', 'kod', 'czas']);

function argumenty(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { o._.push(a); continue; }
    const nazwa = a.slice(2);
    if (FLAGI.has(nazwa)) { o[nazwa] = true; continue; }
    if (!Z_WARTOSCIA.has(nazwa)) throw new BladWywolania('nieznana opcja ' + a);
    if (i + 1 >= argv.length) throw new BladWywolania('opcja ' + a + ' wymaga wartosci');
    o[nazwa] = argv[++i];
  }
  return o;
}

function wypisz(o, wynik, tekst) {
  process.stdout.write(o.json ? JSON.stringify(wynik, null, 2) + '\n' : tekst);
}

function brakMapy(plikMapy) {
  process.stderr.write('RelAI test-scope: KOD 2 - brak mapy ' + plikMapy + '. Tryb bez mapy: mechanizm wbudowany stosu albo pelny '
    + 'zestaw ze zdaniem "brak mapy"; szkic mapy: node .claude/relai/tools/test-scope.js draft\n');
  return KODY.BRAK_MAPY;
}

function wykonaj(polecenie, o) {
  const korzen = korzenRepo(path.resolve(o.repo || process.cwd()));
  const plikMapy = o.mapa || MAPA_DOMYSLNA;
  if (polecenie === 'draft') {
    const w = draft(korzen);
    if (!w) { process.stderr.write('RelAI test-scope: KOD 2 - nie wykryto plikow testow.\n'); return KODY.BRAK_MAPY; }
    wypisz(o, w, tekstDraft(w));
    return KODY.OK;
  }
  const mapa = czytajMape(korzen, plikMapy);
  if (!mapa) return polecenie === 'record' ? bladRecord('brak mapy ' + plikMapy) : brakMapy(plikMapy);
  if (polecenie === 'check') {
    const w = check(korzen, mapa);
    wypisz(o, w, tekstCheck(w));
    return w.kompletna ? KODY.OK : KODY.LUKI;
  }
  if (polecenie === 'record') {
    const w = record(korzen, mapa, o);
    wypisz(o, w, 'RelAI test-scope record: zapisano ' + w.rodzaj + ' [' + w.sekcje.join(', ') + '] kod ' + w.kod + '\n');
    return KODY.OK;
  }
  const w = plan(korzen, mapa, { baza: o.base || 'HEAD', pelny: o.pelny, zamkniecie: o.zamkniecie });
  wypisz(o, w, tekstPlanu(w));
  return KODY.OK;
}

function bladRecord(tresc) {
  process.stderr.write('RelAI test-scope record: KOD 3 - nie zapisano: ' + tresc + '\n');
  return KODY.MAPA;
}

function main(argv) {
  let o;
  let polecenie;
  try {
    o = argumenty(argv);
    polecenie = o._[0];
    if (!['plan', 'record', 'check', 'draft'].includes(polecenie)) throw new BladWywolania('podkomenda: plan | record | check | draft');
    return wykonaj(polecenie, o);
  } catch (e) {
    if (polecenie === 'record' && (e instanceof BladWywolania || e instanceof BladMapy || e instanceof BladGit)) return bladRecord(e.message);
    if (e instanceof BladMapy) { process.stderr.write('RelAI test-scope: KOD 3 - mapa nieczytelna, ' + e.message + '\n'); return KODY.MAPA; }
    if (e instanceof BladWywolania) { process.stderr.write('RelAI test-scope: KOD 3 - bledne wywolanie: ' + e.message + '\n'); return KODY.MAPA; }
    if (e instanceof BladGit) {
      process.stderr.write('RelAI test-scope: KOD 4 - git niedostepny albo katalog nie jest repozytorium: ' + e.message
        + '. Zakresu NIE policzono - uruchom pelny zestaw ze zdaniem "git niedostepny" albo napraw git.\n');
      return KODY.GIT;
    }
    throw e;
  }
}

module.exports = {
  KODY, RODZAJE, NAGLOWKI, MAPA_DOMYSLNA, globToRegex, parseMap, BladMapy, BladGit, check, draft, main,
  // E5: dla core/process/test-guard.js — ten sam stan, ten sam odcisk, te same ustawienia.
  korzenRepo, czytajStan, odciskZbioruBiezacego, czytajUstawieniaZakresu, plikMapyZUstawien,
};

if (require.main === module) process.exitCode = main(process.argv.slice(2));
