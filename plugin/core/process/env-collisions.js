#!/usr/bin/env node
'use strict';
// RelAI core / narzedzie: kolizje z otoczeniem (TESTY_I_SPOJNOSC E11, plan sekcja 5 punkt 16, Aneks G).
//
// Po co: reguly spoza projektu (reguly globalne uzytkownika, opisy agentow, skille innych pluginow)
// laduja sie do tej samej sesji co RelAI i bywaja z nim sprzeczne. Narzedzie szuka szesciu sygnalow
// z zamknietej listy i podaje plik, linie, sygnal, obszar i cytat najwyzej jednej linii. To raport:
// niczego nie zmienia i niczego nie blokuje. Samowystarczalne jak test-scope.js (kopia w projekcie).
//
//   node .claude/relai/tools/env-collisions.js [--katalog <katalog uzytkownika>] [--json]
//        bez --katalog: CLAUDE_CONFIG_DIR, a gdy go nie ma - ~/.claude
//
// Kody wyjscia - 1 i 2 to wyniki, NIE awaria; nie powtarzaj przebiegu:
//   0 = brak kolizji (wszystko odczytane) · 1 = sa kolizje (lista na stdout)
//   2 = nie sprawdzono (katalogu albo czesci plikow nie dalo sie odczytac) · 3 = bledne wywolanie
//
// Czyta WYLACZNIE pliki .md: CLAUDE.md i AGENTS.md katalogu, rules/**, naglowki agents/*.md, SKILL.md
// skilli oraz agents/ i skills/ najnowszej wersji kazdego pluginu z plugins/cache. Nie otwiera
// ustawien, hooks.json, .claude.json, .mcp.json, poswiadczen ani rejestru pluginow, wiec NIE wie,
// czy plugin jest wlaczony. Komunikaty bez polskich znakow diakrytycznych (L-0016); cytat jest doslowny.

const fs = require('fs');
const os = require('os');
const path = require('path');

const KODY = { BRAK: 0, KOLIZJE: 1, NIE_SPRAWDZONO: 2, WYWOLANIE: 3 };
const MAX_CYTAT = 160;
const MAX_GLEBOKOSC = 6;
const GLEBOKOSC_SKILLI = 3; // skills/<nazwa>/SKILL.md, skills/synced/<konto>/<nazwa>/SKILL.md
const OKNO_STYLU = 8; // zasieg "kazda odpowiedz" i "zwiezle" w tym samym fragmencie pliku

// Koniec slowa dla rdzeni z polskimi znakami: \b liczy tylko ASCII, wiec odmiane lapie \p{L}*.
const POKRYCIE = /\bcoverage\b|pokryci/iu;
const PROCENT = /\d{1,3}\s?%/u;
const ZAPRZECZENIE = /\b(?:do not|don't|nie)\s+(?:require|enforce|aim|target|wymaga\p{L}*|obowiązuj\p{L}*|jest)/iu;
const TEST_PIERWSZY = /\btests?[- ]first\b|\btests? before (?:the )?(?:code|implement)|\btest-driven\b|\bTDD\b|najpierw test|test (?:powstaje )?pierwszy/iu;
const OBOWIAZEK = /\b(?:always|mandatory|must|required|enforc\w+)\b|zawsze|obowiązkow|(?<!\p{L})musi/iu;
const NAKAZ_AGENTA = /MUST BE USED|(?<!\b(?:never|not)\s)\bproactively\b/iu;
const ROLA_PLANU = /\bplann(?:er|ing)\b|planowani/iu;
const ROLA_PRZEGLADU = /\breviewer\b|\bcode review|przegląd\p{L}* (?:kodu|zmian)/iu;
const ZAPIS = /\b(?:save|write|create|generate|store|put)\b|zapis\p{L}*|(?:u|s)?tw[oó]rz\p{L}*/iu;
const PLAN = /\bplans?\b|(?<!\p{L})plan(?:u|y|ów)?(?!\p{L})/iu;
const SCIEZKA = /[~.\w<>-]*(?:[\\/][~.\w<>-]+)*(?:[\\/]|\.(?:md|html|txt))(?![\w\\/])/gu;
const DOKUMENTY_PLANU = /\bPRD\b|\bsystem_design\b|\btech_doc\b|\btask_list\b/u;
const PLANY_RELAI = /docs[\\/]plany/iu;
const KAZDA_ODPOWIEDZ = /\b(?:every|each|all) (?:responses?|repl(?:y|ies)|messages?|answers?)\b|każd\p{L}* (?:odpowied|wiadomoś)/iu;
const STYL_SKROTOWY = /\bterse\b|\btelegraphic\b|\b(?:drop|omit)\W+(?:the )?articles\b|\bfragments ok\b|skrótow|pomijaj (?:gramatyk|spójnik)/iu;

class BladWywolania extends Error {}

// --- odczyt -----------------------------------------------------------------------------------

function nieMa(e) { return e.code === 'ENOENT'; }

function utworzCzytnik(katalog) {
  const nieczytelne = [];
  let przeczytane = 0;
  const wzgledna = (p) => path.relative(katalog, p).split(path.sep).join('/');
  const odnotuj = (p, e) => { if (!nieMa(e)) nieczytelne.push(wzgledna(p) || '.'); };
  return {
    nieczytelne,
    wzgledna,
    odnotuj,
    ile: () => przeczytane,
    // Jedyna droga odczytu tresci. Dowiazanie x.md -> settings.json tez odpada: liczy sie cel.
    tekst(p) {
      try {
        if (!/\.md$/i.test(p) || !/\.md$/i.test(fs.realpathSync(p))) return null;
        const tresc = fs.readFileSync(p, 'utf8');
        przeczytane += 1;
        return tresc.replace(/^\uFEFF/, '');
      } catch (e) { odnotuj(p, e); return null; }
    },
    // Wpisy bez ukrytych (.trash, .credentials.json); typ po celu dowiazania.
    wpisy(p) {
      let nazwy;
      try { nazwy = fs.readdirSync(p); } catch (e) { odnotuj(p, e); return []; }
      return nazwy.filter((n) => !n.startsWith('.')).sort().flatMap((nazwa) => {
        const pelna = path.join(p, nazwa);
        try { return [{ nazwa, pelna, katalog: fs.statSync(pelna).isDirectory() }]; } catch (e) { odnotuj(pelna, e); return []; }
      });
    },
  };
}

function plikiMd(czytnik, katalog, glebokosc = MAX_GLEBOKOSC) {
  return czytnik.wpisy(katalog).flatMap((w) => {
    if (w.katalog) return glebokosc > 1 ? plikiMd(czytnik, w.pelna, glebokosc - 1) : [];
    return /\.md$/i.test(w.nazwa) ? [w.pelna] : [];
  });
}

function plikiSkilli(czytnik, katalog, glebokosc = GLEBOKOSC_SKILLI) {
  return czytnik.wpisy(katalog).filter((w) => w.katalog).flatMap((w) => {
    const plik = path.join(w.pelna, 'SKILL.md');
    if (fs.existsSync(plik)) return [plik];
    return glebokosc > 1 ? plikiSkilli(czytnik, w.pelna, glebokosc - 1) : [];
  });
}

function porownajWersje(a, b) {
  const liczby = (w) => w.split(/[.-]/).map((x) => (/^\d+$/.test(x) ? Number(x) : -1));
  const [x, y] = [liczby(a), liczby(b)];
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const roznica = (x[i] || 0) - (y[i] || 0);
    if (roznica) return roznica;
  }
  return 0;
}

// plugins/cache/<marketplace>/<plugin>/<wersja>; skroty commitow porownuje data katalogu.
function pluginy(czytnik, katalog) {
  const podkatalogi = (p) => czytnik.wpisy(p).filter((w) => w.katalog);
  return podkatalogi(path.join(katalog, 'plugins', 'cache')).flatMap((rynek) => podkatalogi(rynek.pelna).flatMap((plugin) => {
    const wersje = podkatalogi(plugin.pelna);
    if (!wersje.length) return [];
    const numerowane = wersje.filter((w) => /^\d+\.\d+/.test(w.nazwa));
    const najnowsza = numerowane.length
      ? numerowane.reduce((a, b) => (porownajWersje(b.nazwa, a.nazwa) > 0 ? b : a))
      : wersje.reduce((a, b) => (fs.statSync(b.pelna).mtimeMs > fs.statSync(a.pelna).mtimeMs ? b : a));
    return [{ zrodlo: 'plugin ' + rynek.nazwa + '/' + plugin.nazwa, katalog: najnowsza.pelna }];
  }));
}

// --- tresc ------------------------------------------------------------------------------------

function linieZ(tekst) { return tekst.split(/\r?\n/).map((tresc, i) => ({ nr: i + 1, tresc })); }

// Naglowek YAML: { name, linieNazwy, opis: [linie pola description razem z kontynuacja] }.
function naglowek(tekst) {
  const linie = linieZ(tekst);
  const pusty = { nazwa: '', liniaNazwy: 1, opis: [] };
  if (linie[0].tresc.trim() !== '---') return pusty;
  const koniec = linie.findIndex((l, i) => i > 0 && l.tresc.trim() === '---');
  if (koniec < 0) return pusty;
  let pole = '';
  return linie.slice(1, koniec).reduce((wynik, l) => {
    const m = /^([\w-]+):\s*(.*)$/.exec(l.tresc);
    if (m) pole = m[1];
    if (m && pole === 'name') return { ...wynik, nazwa: m[2].trim().replace(/^["']|["']$/g, ''), liniaNazwy: l.nr };
    return pole === 'description' ? { ...wynik, opis: [...wynik.opis, l] } : wynik;
  }, pusty);
}

function cytat(tresc, wzorzec) {
  const linia = tresc.trim();
  if (linia.length <= MAX_CYTAT) return linia;
  const m = wzorzec ? new RegExp(wzorzec.source, wzorzec.flags.replace('g', '')).exec(linia) : null;
  const start = Math.max(0, Math.min((m ? m.index : 0) - MAX_CYTAT / 2, linia.length - MAX_CYTAT));
  return (start ? '...' : '') + linia.slice(start, start + MAX_CYTAT) + (start + MAX_CYTAT < linia.length ? '...' : '');
}

function pokrycie(linie) {
  return linie.filter((l) => POKRYCIE.test(l.tresc) && PROCENT.test(l.tresc) && !ZAPRZECZENIE.test(l.tresc))
    .map((l) => ({ sygnal: 'pokrycie-procent', obszar: 'testy', linia: l.nr, cytat: cytat(l.tresc, PROCENT) }));
}

// Nakaz i "test pierwszy" w jednej linii albo nakaz zapowiadajacy liste ("MANDATORY workflow:")
// pod naglowkiem o TDD lub przed krokiem "Write test first".
function testPierwszy(linie) {
  const niepuste = linie.filter((l) => l.tresc.trim());
  return niepuste.filter((l, i) => {
    if (!OBOWIAZEK.test(l.tresc)) return false;
    if (TEST_PIERWSZY.test(l.tresc)) return true;
    const przed = niepuste[i - 1];
    const po = niepuste[i + 1];
    if (!/:\W*$/.test(l.tresc)) return false;
    return Boolean((przed && /^#/.test(przed.tresc) && TEST_PIERWSZY.test(przed.tresc)) || (po && TEST_PIERWSZY.test(po.tresc)));
  }).map((l) => ({ sygnal: 'test-pierwszy', obszar: 'testy', linia: l.nr, cytat: cytat(l.tresc, OBOWIAZEK) }));
}

function planPoza(linie) {
  return linie.filter(({ tresc }) => {
    if (!ZAPIS.test(tresc) || PLANY_RELAI.test(tresc)) return false;
    if (DOKUMENTY_PLANU.test(tresc)) return true;
    return PLAN.test(tresc) && (tresc.match(SCIEZKA) || []).some((s) => s.length > 1);
  }).map((l) => ({ sygnal: 'plan-poza-docs-plany', obszar: 'planowanie', linia: l.nr, cytat: cytat(l.tresc, ZAPIS) }));
}

function stylSkrotowy(linie) {
  const zasieg = linie.find((l, i) => KAZDA_ODPOWIEDZ.test(l.tresc)
    && linie.slice(Math.max(0, i - OKNO_STYLU), i + OKNO_STYLU + 1).some((x) => STYL_SKROTOWY.test(x.tresc)));
  return zasieg
    ? [{ sygnal: 'styl-skrotowy', obszar: 'styl tekstu', linia: zasieg.nr, cytat: cytat(zasieg.tresc, KAZDA_ODPOWIEDZ) }] : [];
}

function agentProaktywny(n) {
  const nakaz = n.opis.find((l) => NAKAZ_AGENTA.test(l.tresc));
  const rola = [n.nazwa.replace(/[-_]/g, ' '), ...n.opis.map((l) => l.tresc)].join(' ');
  if (!nakaz) return [];
  const obszar = ROLA_PRZEGLADU.test(rola) ? 'przeglad zmian' : ROLA_PLANU.test(rola) ? 'planowanie' : '';
  return obszar ? [{ sygnal: 'agent-proaktywny', obszar, linia: nakaz.nr, cytat: cytat(nakaz.tresc, NAKAZ_AGENTA) }] : [];
}

function duplikatySkilli(skille) {
  const wedlugNazwy = new Map();
  for (const s of skille) {
    const klucz = s.nazwa.toLowerCase();
    wedlugNazwy.set(klucz, [...(wedlugNazwy.get(klucz) || []), s]);
  }
  return [...wedlugNazwy.values()].filter((grupa) => new Set(grupa.map((s) => s.pochodzenie)).size > 1).map(([pierwszy, ...reszta]) => ({
    sygnal: 'skill-z-dwoch-zrodel', obszar: 'wyzwalanie skilli', linia: pierwszy.linia, cytat: 'name: ' + pierwszy.nazwa,
    plik: pierwszy.plik, zrodlo: pierwszy.zrodlo, takze: reszta.map((s) => s.plik + ':' + s.linia),
  }));
}

// --- przebieg ---------------------------------------------------------------------------------

function zbadajZrodlo(czytnik, { zrodlo, katalog }) {
  const oznacz = (plik, lista) => lista.map((x) => ({ ...x, plik: czytnik.wzgledna(plik), zrodlo }));
  const agenci = plikiMd(czytnik, path.join(katalog, 'agents')).flatMap((plik) => {
    const tekst = czytnik.tekst(plik);
    if (tekst === null) return [];
    const n = naglowek(tekst);
    return oznacz(plik, [...agentProaktywny(n), ...testPierwszy(n.opis), ...pokrycie(n.opis)]);
  });
  // Plugin z jednym skillem trzyma SKILL.md w swoim korzeniu (np. humanizer).
  const wKorzeniu = path.join(katalog, 'SKILL.md');
  const pliki = [...(fs.existsSync(wKorzeniu) ? [wKorzeniu] : []), ...plikiSkilli(czytnik, path.join(katalog, 'skills'))];
  const skille = pliki.flatMap((plik) => {
    const tekst = czytnik.tekst(plik);
    if (tekst === null) return [];
    const n = naglowek(tekst);
    const rel = czytnik.wzgledna(plik);
    // Skille zsynchronizowane z kilku kont to jedno pochodzenie.
    const pochodzenie = /^skills\/synced\//.test(rel) ? 'synced' : zrodlo;
    const nazwa = n.nazwa || path.basename(path.dirname(plik));
    return [{ plik: rel, zrodlo, pochodzenie, nazwa, linia: n.liniaNazwy, styl: oznacz(plik, stylSkrotowy(linieZ(tekst))) }];
  });
  return { trafienia: [...agenci, ...skille.flatMap((s) => s.styl)], skille };
}

function zbadajReguly(czytnik, katalog) {
  const pliki = [...['CLAUDE.md', 'AGENTS.md'].map((n) => path.join(katalog, n)), ...plikiMd(czytnik, path.join(katalog, 'rules'))];
  return pliki.flatMap((plik) => {
    const tekst = czytnik.tekst(plik);
    if (tekst === null) return [];
    const linie = linieZ(tekst);
    return [...pokrycie(linie), ...testPierwszy(linie), ...planPoza(linie), ...stylSkrotowy(linie)]
      .sort((a, b) => a.linia - b.linia)
      .map((x) => ({ ...x, plik: czytnik.wzgledna(plik), zrodlo: 'uzytkownik' }));
  });
}

function zbadaj(katalogUzytkownika) {
  const katalog = path.resolve(katalogUzytkownika);
  const czytnik = utworzCzytnik(katalog);
  const pusty = { katalog: katalog.split(path.sep).join('/'), dostep: false, przeczytane: 0, trafienia: [], nieczytelne: [] };
  try { fs.readdirSync(katalog); } catch (_) { return { ...pusty, stan: 'nie-sprawdzono' }; }
  const zrodla = [{ zrodlo: 'uzytkownik', katalog }, ...pluginy(czytnik, katalog)].map((z) => zbadajZrodlo(czytnik, z));
  const trafienia = [
    ...zbadajReguly(czytnik, katalog),
    ...zrodla.flatMap((z) => z.trafienia),
    ...duplikatySkilli(zrodla.flatMap((z) => z.skille)),
  ];
  const wynik = { ...pusty, dostep: true, przeczytane: czytnik.ile(), trafienia, nieczytelne: czytnik.nieczytelne };
  return { ...wynik, stan: ['brak-kolizji', 'kolizje', 'nie-sprawdzono'][kodWyniku(wynik)] };
}

function kodWyniku(wynik) {
  if (wynik.trafienia.length) return KODY.KOLIZJE;
  return !wynik.dostep || wynik.nieczytelne.length ? KODY.NIE_SPRAWDZONO : KODY.BRAK;
}

function wiersz(t) {
  return '  ' + t.plik + ':' + t.linia + ' | ' + t.sygnal + ' | ' + t.obszar + ' | ' + t.cytat
    + (t.takze ? ' | takze: ' + t.takze.join(', ') : '');
}

// Liczby podaje narzedzie: sesja liczaca liste recznie pomylila sie przy pierwszej probie na zywo.
function liczby(trafienia) {
  const wedlug = trafienia.reduce((m, t) => ({ ...m, [t.sygnal]: (m[t.sygnal] || 0) + 1 }), {});
  return trafienia.length + ' (' + Object.entries(wedlug).map(([s, n]) => s + ' ' + n).join(', ') + ')';
}

function raport(wynik) {
  if (!wynik.dostep) return 'RelAI env-collisions: Nie sprawdzono - brak dostepu do ' + wynik.katalog + '\n';
  const linie = ['RelAI env-collisions: katalog ' + wynik.katalog + ', przeczytane pliki .md: ' + wynik.przeczytane];
  const uzytkownik = wynik.trafienia.filter((t) => t.zrodlo === 'uzytkownik');
  const zPluginow = wynik.trafienia.filter((t) => t.zrodlo !== 'uzytkownik');
  if (wynik.trafienia.length) linie.push('Kolizje: ' + wynik.trafienia.length + ' (plik:linia | sygnal | obszar | cytat)');
  if (uzytkownik.length) linie.push('Reguly, agenci i skille uzytkownika: ' + liczby(uzytkownik),...uzytkownik.map(wiersz));
  if (zPluginow.length) {
    linie.push('Pluginy z pamieci podrecznej (czy plugin jest wlaczony - nie sprawdzam): ' + liczby(zPluginow),...zPluginow.map(wiersz));
  }
  if (wynik.nieczytelne.length) linie.push('Nie sprawdzono - brak dostepu do: ' + wynik.nieczytelne.join(', '));
  if (kodWyniku(wynik) === KODY.BRAK) linie.push('Brak kolizji.');
  return linie.join('\n') + '\n';
}

function argumenty(argv) {
  const domyslny = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
  let opcje = { katalog: domyslny, json: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--json') { opcje = { ...opcje, json: true }; continue; }
    if (argv[i] !== '--katalog') throw new BladWywolania('nieznana opcja ' + argv[i]);
    const wartosc = argv[++i];
    if (!wartosc || wartosc.startsWith('--')) throw new BladWywolania('--katalog wymaga sciezki');
    opcje = { ...opcje, katalog: wartosc.replace(/^~(?=$|[\\/])/, () => os.homedir()) };
  }
  return opcje;
}

function main(argv) {
  let opcje;
  try { opcje = argumenty(argv); } catch (e) {
    if (!(e instanceof BladWywolania)) throw e;
    process.stderr.write('RelAI env-collisions: KOD 3 - bledne wywolanie: ' + e.message + '\n');
    return KODY.WYWOLANIE;
  }
  const wynik = zbadaj(opcje.katalog);
  process.stdout.write(opcje.json ? JSON.stringify(wynik, null, 2) + '\n' : raport(wynik));
  return kodWyniku(wynik);
}

module.exports = { KODY, zbadaj, kodWyniku, raport, main };

if (require.main === module) process.exitCode = main(process.argv.slice(2));
