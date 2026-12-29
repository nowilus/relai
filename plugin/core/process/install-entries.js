#!/usr/bin/env node
'use strict';
// RelAI core / proces: install-entries — porzadek we wpisach instalacji pluginow @relai
// (plan LEKKA_INSTALACJA E2, Aneks B).
//
// Claude Code trzyma w <profil>/plugins/installed_plugins.json wpis na kazdy folder, w ktorym
// plugin zainstalowano lokalnie. Wpis skasowanego folderu zostaje i trzyma stara wersje w cache.
// Narzedzie pokazuje, kto trzyma ktora wersje, i po zgodzie czlowieka usuwa wpisy folderow,
// ktorych juz nie ma. Katalogow w cache nie kasuje: porzucone wersje kasuje sam Claude Code.
//
//   node install-entries.js raport [--json] [--bez-wag]    podglad, zero zapisow
//   node install-entries.js usun <klucz> [klucz...] [--json]   klucze folderow z raportu
//
// Opcje: --profil <dir> (domyslnie CLAUDE_CONFIG_DIR albo ~/.claude), --cli <polecenie>
// (domyslnie CLAUDE_CODE_EXECPATH albo claude; plik .js uruchamiany biezacym Node).
// Kody wyjscia: 0 ok, 1 blad albo niepelne wykonanie, 2 zle uzycie.
//
// Samo narzedzie pisze tylko kopie zapasowa. Wpis usuwa CLI (P-052):
// `plugin uninstall --scope` nie ma opcji folderu, dziala na katalogu, z ktorego je wolamy, wiec
// na czas wywolania powstaje pusty folder pod stara sciezka (pomiar 2026-12-28, CLI 2.1.355 i 2.1.358).
//
// Kopia u uzytkownika: .claude/relai/tools/install-entries.js — zero require na inne pliki rdzenia.

const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const MARKETPLACE = '@relai';
const ZAKRESY_FOLDERU = ['local', 'project'];
const WERSJA_PLIKU = 2;
const LIMIT_CLI_MS = 60000;
// Po tym czasie narzedzie nie zaczyna kolejnego folderu: zabite z zewnatrz (kokpit czeka 300 s)
// zostawiloby pusty folder, a jego wpis wygladalby na zywy.
const LIMIT_CALOSCI_MS = 200000;
const DLUGOSC_KLUCZA = 8;
const BOM = 0xfeff;
// Punkty montowania, pod ktorymi brak folderu moze znaczyc odlaczony dysk (Linux, macOS).
const MONTOWANIA = [/^\/Volumes\/[^/]+/, /^\/(?:run\/)?media\/[^/]+\/[^/]+/, /^\/mnt\/[^/]+/];

const STAN = { ZYWY: 'zywy', MARTWY: 'martwy', NIEDOSTEPNY: 'niedostepny', UZYTKOWNIK: 'uzytkownik' };

const jestObiektem = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const mb = (bajty) => (bajty / 1e6).toFixed(1);
const plikWpisow = (profil) => path.join(profil, 'plugins', 'installed_plugins.json');

// --- odczyt ----------------------------------------------------------------------------

// Zwraca { wpisy, obce } albo { blad }. Nieznany ksztalt = blad, nigdy pusta lista.
function rozbierz(tekst) {
  let dane;
  try { dane = JSON.parse(tekst.charCodeAt(0) === BOM ? tekst.slice(1) : tekst); } catch (_) {
    return { blad: 'installed_plugins.json nie jest poprawnym JSON-em' };
  }
  if (!jestObiektem(dane) || dane.version !== WERSJA_PLIKU || !jestObiektem(dane.plugins)) {
    return { blad: 'nieznany ksztalt installed_plugins.json (oczekiwana wersja ' + WERSJA_PLIKU + ' z obiektem "plugins")' };
  }
  const wpisy = [];
  const obce = [];
  for (const [id, lista] of Object.entries(dane.plugins)) {
    if (!Array.isArray(lista) || !lista.every((e) => jestObiektem(e) && typeof e.scope === 'string')) {
      return { blad: 'nieznany ksztalt wpisu ' + id + ' w installed_plugins.json' };
    }
    for (const e of lista) {
      if (!id.endsWith(MARKETPLACE)) { obce.push({ id, surowy: e }); continue; }
      if (ZAKRESY_FOLDERU.includes(e.scope) && (typeof e.projectPath !== 'string' || !e.projectPath)) {
        return { blad: 'wpis ' + id + ' w zakresie ' + e.scope + ' nie ma folderu projektu' };
      }
      wpisy.push({
        id,
        zakres: e.scope,
        folder: ZAKRESY_FOLDERU.includes(e.scope) ? e.projectPath : '',
        wersja: typeof e.version === 'string' ? e.version : '',
        katalog: typeof e.installPath === 'string' ? e.installPath : '',
        surowy: e,
      });
    }
  }
  return { wpisy, obce };
}

function wczytaj(profil) {
  let tekst;
  try { tekst = fs.readFileSync(plikWpisow(profil), 'utf8'); } catch (e) {
    return { blad: e.code === 'ENOENT' ? 'brak pliku ' + plikWpisow(profil) : 'nie da sie odczytac ' + plikWpisow(profil) + ' (' + e.code + ')' };
  }
  return { tekst, ...rozbierz(tekst) };
}

// --- stan folderu ------------------------------------------------------------------------

const BRAK = new Set(['ENOENT', 'ENOTDIR']);

function kodStat(fn, p) {
  try { return { s: fn(p), kod: null }; } catch (e) { return { s: null, kod: e.code || 'BLAD' }; }
}

const jestPusty = (p, fsx) => { try { return fsx.readdirSync(p).length === 0; } catch (_) { return true; } };

// Dysk, ktory mozna odlaczyc: pod ta sama litera albo punktem montowania moze dzis byc inny nosnik.
function naDyskuWymiennym(folder, korzen, platforma, dyskSystemu) {
  if (platforma === 'win32') return korzen.slice(0, 2).toLowerCase() !== dyskSystemu.toLowerCase();
  return MONTOWANIA.some((w) => w.test(folder));
}

// "martwy" tylko wtedy, gdy miejsce, w ktorym folder stal, na pewno jest dostepne. Kazda
// watpliwosc (dysk, zasob sieciowy, dowiazanie donikad, brak uprawnien) to "niedostepny".
// fsx i platforma wstrzykiwane przez testy: odlaczonego dysku nie da sie zrobic na zawolanie.
function stanFolderu(folder, opcje) {
  const { fsx = fs, platforma = process.platform, dyskSystemu = process.env.SystemDrive || 'C:' } = opcje || {};
  const p = platforma === 'win32' ? path.win32 : path.posix;
  const niedostepny = (powod) => ({ stan: STAN.NIEDOSTEPNY, powod });
  if (!p.isAbsolute(folder)) return niedostepny('sciezka nie jest bezwzgledna');

  const cel = kodStat(fsx.statSync, folder);
  if (cel.s) return cel.s.isDirectory() ? { stan: STAN.ZYWY, powod: '' } : niedostepny('pod ta sciezka lezy plik');
  if (!BRAK.has(cel.kod)) return niedostepny('odczyt zwrocil ' + cel.kod);

  const korzen = p.parse(folder).root;
  if (platforma === 'win32' && !/^[a-z]:[\\/]$/i.test(korzen)) return niedostepny('zasob sieciowy');
  if (!kodStat(fsx.statSync, korzen).s) return niedostepny('dysk ' + korzen + ' jest odlaczony');
  // Folder nadrzedny swiadczy, ze to ten sam nosnik; sam korzen dysku ma kazdy pendrive.
  const nadrzedny = p.dirname(folder);
  if (naDyskuWymiennym(folder, korzen, platforma, dyskSystemu) && (nadrzedny === korzen || !kodStat(fsx.statSync, nadrzedny).s)) {
    return niedostepny('nie wiadomo, czy to ten sam dysk');
  }
  // Najblizszy element, ktory istnieje: gdy sam jest dowiazaniem donikad, folder lezy gdzie indziej.
  for (let k = folder; k !== korzen && k !== p.dirname(k); k = p.dirname(k)) {
    const l = kodStat(fsx.lstatSync, k);
    if (!l.s) {
      if (BRAK.has(l.kod)) continue;
      return niedostepny('odczyt ' + k + ' zwrocil ' + l.kod);
    }
    const s = kodStat(fsx.statSync, k);
    if (!s.s) return niedostepny('dowiazanie ' + k + ' prowadzi donikad');
    // Pusty katalog na Linuksie i macOS moze byc punktem montowania odlaczonego dysku, w dowolnym miejscu.
    if (platforma !== 'win32' && jestPusty(k, fsx)) return niedostepny(k + ' jest pusty, moze to odlaczony dysk');
    break;
  }
  return { stan: STAN.MARTWY, powod: '' };
}

// --- klasyfikacja ------------------------------------------------------------------------

function prawdziwaSciezka(folder) {
  try { return fs.realpathSync.native(folder); } catch (_) { return path.resolve(folder); }
}

// Ten sam zywy folder zapisany kilka razy (inna wielkosc liter): wpis z prawdziwym zapisem
// sciezki jest glowny, reszta dostaje `powtorzony`. Takich wpisow narzedzie nie usuwa
// (decyzja Lukasza 2026-12-28): CLI skasowaloby przy okazji wlaczenie pluginu w zywym projekcie.
function oznaczPowtorzone(wpisy) {
  const grupy = new Map();
  for (const w of wpisy) {
    if (w.stan !== STAN.ZYWY) continue;
    const prawdziwa = prawdziwaSciezka(w.folder);
    const klucz = [w.id, w.zakres, prawdziwa].join('\n');
    grupy.set(klucz, (grupy.get(klucz) || []).concat({ w, prawdziwa }));
  }
  const powtorzone = new Set();
  for (const g of grupy.values()) {
    const glowny = g.find((x) => x.w.folder === x.prawdziwa) || g[0];
    for (const x of g) if (x !== glowny) powtorzone.add(x.w);
  }
  return wpisy.map((w) => ({ ...w, powtorzony: powtorzone.has(w) }));
}

function klasyfikuj(wpisy, opcje) {
  const pamiec = new Map();
  const stan = (folder) => {
    if (!pamiec.has(folder)) pamiec.set(folder, stanFolderu(folder, opcje));
    return pamiec.get(folder);
  };
  return oznaczPowtorzone(wpisy.map((w) => (w.folder ? { ...w, ...stan(w.folder) } : { ...w, stan: STAN.UZYTKOWNIK, powod: '' })));
}

// Klucz folderu z raportu: sciezka i jego wpisy. Zmiana ktoregokolwiek uniewaznia klucz, wiec
// `usun` nie dotknie niczego, czego czlowiek nie widzial. Bez backslasha w wierszu polecen.
function kluczFolderu(folder, wpisy) {
  const tresc = JSON.stringify([folder, wpisy.map((w) => [w.id, w.zakres, w.wersja]).sort()]);
  return crypto.createHash('sha256').update(tresc).digest('hex').slice(0, DLUGOSC_KLUCZA);
}

function wedlugFolderu(wpisy) {
  const mapa = new Map();
  for (const w of wpisy) mapa.set(w.folder, (mapa.get(w.folder) || []).concat(w));
  return [...mapa].map(([folder, lista]) => ({ klucz: kluczFolderu(folder, lista), folder, powod: lista[0].powod, wpisy: lista }));
}

// --- raport ------------------------------------------------------------------------------

const czlony = (wersja) => wersja.split(/[.+-]/).map((x) => (/^\d+$/.test(x) ? Number(x) : -1));

function porownajWersje(a, b) {
  const x = czlony(a);
  const y = czlony(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const r = (x[i] ?? 0) - (y[i] ?? 0);
    if (r) return r;
  }
  return 0;
}

function waga(katalog) {
  let suma = 0;
  let lista;
  try { lista = fs.readdirSync(katalog, { withFileTypes: true }); } catch (_) { return 0; }
  for (const d of lista) {
    const p = path.join(katalog, d.name);
    if (d.isDirectory()) suma += waga(p);
    else if (d.isFile()) try { suma += fs.statSync(p).size; } catch (_) { /* plik zniknal w trakcie */ }
  }
  return suma;
}

// Kto trzyma ktora wersje. `tylkoMartwe`: po usunieciu wpisow Claude Code moze ja skasowac.
function wersje(wpisy, zWagami) {
  const mapa = new Map();
  for (const w of wpisy) {
    const klucz = w.id + '\n' + w.wersja;
    mapa.set(klucz, (mapa.get(klucz) || []).concat(w));
  }
  return [...mapa.values()].map((lista) => ({
    id: lista[0].id,
    wersja: lista[0].wersja,
    trzymaja: lista.map((w) => ({ folder: w.folder, zakres: w.zakres, stan: w.stan, powtorzony: w.powtorzony })),
    tylkoMartwe: lista.every((w) => w.stan === STAN.MARTWY),
    bajty: zWagami ? waga(lista[0].katalog) : null,
  })).sort((a, b) => a.id.localeCompare(b.id) || porownajWersje(a.wersja, b.wersja));
}

// Sciezka w pojedynczym cudzyslowie: PowerShell i sh nie rozwijaja w nim niczego.
function cytuj(tekst, platforma) {
  const zamiennik = platforma === 'win32' ? "''" : "'\\''";
  return "'" + tekst.split("'").join(zamiennik) + "'";
}

// Zywe projekty na wersji nizszej niz najwyzsza na tej maszynie. Aktualizacja bierze zakres
// i folder, z ktorego jest wolana (P-062), wiec kazdy projekt dostaje wlasne polecenia, po jednym
// w wierszu: PowerShell 5.1 nie zna && (L-0434).
function doAktualizacji(wpisy, platforma) {
  const najwyzsza = new Map();
  for (const w of wpisy) {
    if (!najwyzsza.has(w.id) || porownajWersje(w.wersja, najwyzsza.get(w.id)) > 0) najwyzsza.set(w.id, w.wersja);
  }
  const stare = wpisy.filter((w) => w.stan === STAN.ZYWY && !w.powtorzony && porownajWersje(w.wersja, najwyzsza.get(w.id)) < 0);
  return wedlugFolderu(stare).map(({ folder, wpisy: lista }) => ({
    folder,
    pluginy: lista.map((w) => ({ id: w.id, zakres: w.zakres, wersja: w.wersja, najwyzsza: najwyzsza.get(w.id) })),
    polecenia: ['cd ' + cytuj(folder, platforma)].concat(lista.map((w) => 'claude plugin update ' + w.id + ' --scope ' + w.zakres)),
  }));
}

const zewnetrzny = ({ id, zakres, wersja }) => ({ id, zakres, wersja });
const folderyRaportu = (wpisy) => wedlugFolderu(wpisy).map((f) => ({ ...f, wpisy: f.wpisy.map(zewnetrzny) }));

function raport(profil, opcje) {
  const { zWagami = true, platforma = process.platform } = opcje || {};
  const dane = wczytaj(profil);
  if (dane.blad) return { ok: false, blad: dane.blad };
  const wpisy = klasyfikuj(dane.wpisy, opcje);
  const wStanie = (stan) => wpisy.filter((w) => w.stan === stan);
  return {
    ok: true,
    plik: plikWpisow(profil),
    liczby: {
      wpisy: wpisy.length,
      martwe: wStanie(STAN.MARTWY).length,
      zywe: wStanie(STAN.ZYWY).length,
      niedostepne: wStanie(STAN.NIEDOSTEPNY).length,
      uzytkownik: wStanie(STAN.UZYTKOWNIK).length,
      powtorzone: wpisy.filter((w) => w.powtorzony).length,
      obce: dane.obce.length,
    },
    martwe: folderyRaportu(wStanie(STAN.MARTWY)),
    niedostepne: folderyRaportu(wStanie(STAN.NIEDOSTEPNY)),
    powtorzone: folderyRaportu(wpisy.filter((w) => w.powtorzony)),
    wersje: wersje(wpisy, zWagami),
    aktualizacje: doAktualizacji(wpisy, platforma),
  };
}

// --- usuniecie ---------------------------------------------------------------------------

function kanon(v) {
  if (Array.isArray(v)) return v.map(kanon);
  if (!jestObiektem(v)) return v;
  return Object.fromEntries(Object.keys(v).sort().map((k) => [k, kanon(v[k])]));
}

// CLI przepisuje caly plik i zmienia kolejnosc pol (P-107), wiec porownanie idzie po
// posortowanych kluczach (L-0447).
const podpisWpisu = (w) => w.id + ' ' + JSON.stringify(kanon(w.surowy));

// Wpisy z `przed`, ktorych nie ma w `po`, i odwrotnie; powtorzenia licza sie osobno.
function roznica(przed, po) {
  const zostalo = po.map(podpisWpisu);
  const zniknely = [];
  for (const w of przed) {
    const i = zostalo.indexOf(podpisWpisu(w));
    if (i < 0) zniknely.push(podpisWpisu(w)); else zostalo.splice(i, 1);
  }
  return { zniknely, doszly: zostalo };
}

function kopiaZapasowa(profil, tekst, teraz) {
  const katalog = path.join(profil, 'relai', 'kopie');
  fs.mkdirSync(katalog, { recursive: true });
  const cel = path.join(katalog, 'installed_plugins-' + teraz.toISOString().replace(/[:.]/g, '-') + '.json');
  fs.writeFileSync(cel, tekst, { flag: 'wx' });
  if (fs.readFileSync(cel, 'utf8') !== tekst) throw new Error('kopia ' + cel + ' rozni sie od oryginalu');
  return cel;
}

// Zaklada pusty folder pod stara sciezka i zwraca, co powstalo (od najglebszego). Ostatni
// czlon bez `recursive`: gdy ktos odtworzyl folder przed nami, mkdir pada z EEXIST i wpis zostaje.
function zalozFolder(folder) {
  const powstale = [];
  const brakujace = [];
  for (let k = path.dirname(folder); !fs.existsSync(k); k = path.dirname(k)) brakujace.unshift(k);
  try {
    for (const k of brakujace.concat(folder)) { fs.mkdirSync(k); powstale.unshift(k); }
  } catch (e) {
    sprzatnij(powstale);
    throw e;
  }
  return powstale;
}

// rmdir bez `recursive`: kasuje tylko puste, wiec cudzy plik w srodku zatrzymuje sprzatanie.
function sprzatnij(powstale) {
  for (const k of powstale) {
    try { fs.rmdirSync(k); } catch (e) { if (e.code !== 'ENOENT') return k; }
  }
  return null;
}

function bladCli(r) {
  if (r.error) return r.error.code || String(r.error.message || r.error);
  const linia = String(r.stderr || r.stdout || '').split(/\r?\n/).map((s) => s.trim()).find(Boolean);
  return 'kod ' + r.status + (linia ? ': ' + linia : '');
}

// Jeden folder: ponowne sprawdzenie, pusty folder, uninstall na kazdy wpis, sprzatniecie.
function usunFolder(f, { uruchom, opcje }) {
  const teraz = stanFolderu(f.folder, opcje);
  if (teraz.stan !== STAN.MARTWY) return { pominiety: 'folder nie jest juz nieistniejacy (' + teraz.stan + ')' };
  let powstale;
  try { powstale = zalozFolder(f.folder); } catch (e) {
    return e.code === 'EEXIST' ? { pominiety: 'folder wlasnie powstal' } : { bledy: ['nie da sie odtworzyc ' + f.folder + ' (' + e.code + ')'] };
  }
  const bledy = [];
  let zostal = null;
  try {
    for (const w of f.wpisy) {
      const r = uruchom(['plugin', 'uninstall', w.id, '--scope', w.zakres, '--keep-data'], f.folder);
      if (r.error || r.status !== 0) bledy.push(w.id + ' (' + w.zakres + '): ' + bladCli(r));
    }
  } finally {
    zostal = sprzatnij(powstale);
  }
  if (zostal) bledy.push('folder ' + zostal + ' zostal na dysku, bo nie jest pusty');
  return { bledy };
}

// Po wszystkim plik czytany od nowa: znikaja tylko wpisy wskazanych folderow, reszta bez zmian.
function sprawdzWynik(profil, przed, wykonane) {
  const po = wczytaj(profil);
  if (po.blad) return { bledy: ['odczyt po usunieciu: ' + po.blad], usuniete: 0 };
  const cele = wykonane.flatMap((f) => f.wpisy);
  const podpisyCelow = new Set(cele.map(podpisWpisu));
  const wszystkiePo = po.wpisy.concat(po.obce);
  const zostalyCele = wszystkiePo.filter((w) => podpisyCelow.has(podpisWpisu(w)));
  const reszta = (lista) => lista.filter((w) => !podpisyCelow.has(podpisWpisu(w)));
  const { zniknely, doszly } = roznica(reszta(przed.wpisy.concat(przed.obce)), reszta(wszystkiePo));
  return {
    usuniete: cele.length - zostalyCele.length,
    bledy: zostalyCele.map((w) => 'wpis zostal: ' + w.id + ' ' + w.folder)
      .concat(zniknely.map((x) => 'zniknal albo zmienil sie inny wpis: ' + x))
      .concat(doszly.map((x) => 'doszedl inny wpis: ' + x)),
  };
}

function usun(profil, klucze, opcje) {
  const { uruchom, teraz = new Date(), limitCalosci = LIMIT_CALOSCI_MS } = opcje;
  const pusty = { usuniete: 0, foldery: [], pominiete: [], kopia: null };
  const przed = wczytaj(profil);
  if (przed.blad) return { ok: false, ...pusty, bledy: [przed.blad + ' — nic nie zmieniono'] };
  const martwe = wedlugFolderu(klasyfikuj(przed.wpisy, opcje).filter((w) => w.stan === STAN.MARTWY));
  const wybrane = martwe.filter((f) => klucze.includes(f.klucz));
  const nieznane = [...new Set(klucze)].filter((k) => !wybrane.some((f) => f.klucz === k))
    .map((k) => ({ klucz: k, powod: 'od raportu zmienil sie folder albo jego wpisy' }));
  if (!wybrane.length) return { ok: nieznane.length === 0, ...pusty, pominiete: nieznane, bledy: [] };

  const wersja = uruchom(['--version'], profil);
  if (wersja.error || wersja.status !== 0) {
    return { ok: false, ...pusty, pominiete: nieznane, bledy: ['nie dziala polecenie claude (' + bladCli(wersja) + ') — nic nie zmieniono'] };
  }
  let kopia;
  try { kopia = kopiaZapasowa(profil, przed.tekst, teraz); } catch (e) {
    return { ok: false, ...pusty, pominiete: nieznane, bledy: ['kopia zapasowa: ' + e.message + ' — nic nie zmieniono'] };
  }

  const wykonane = [];
  const pominiete = [...nieznane];
  const bledy = [];
  const start = Date.now();
  for (const f of wybrane) {
    if (Date.now() - start > limitCalosci) {
      pominiete.push({ klucz: f.klucz, folder: f.folder, powod: 'zabraklo czasu, uruchom ponownie' });
      continue;
    }
    const w = usunFolder(f, { uruchom, opcje });
    if (w.pominiety) { pominiete.push({ klucz: f.klucz, folder: f.folder, powod: w.pominiety }); continue; }
    bledy.push(...w.bledy);
    wykonane.push(f);
  }
  const wynik = sprawdzWynik(profil, przed, wykonane);
  bledy.push(...wynik.bledy);
  return {
    ok: bledy.length === 0 && pominiete.length === 0,
    usuniete: wynik.usuniete,
    foldery: wykonane.map((f) => f.folder),
    pominiete,
    bledy,
    kopia,
  };
}

// --- CLI ---------------------------------------------------------------------------------

function raportTekst(r) {
  const l = r.liczby;
  const krotko = (id) => id.slice(0, -MARKETPLACE.length);
  const lista = (f) => f.wpisy.map((w) => krotko(w.id) + ' ' + w.wersja).join(', ');
  const out = ['Wpisy instalacji pluginow @relai: ' + l.wpisy + ' (' + r.plik + ')'];
  out.push('  zywe ' + l.zywe + ', martwe ' + l.martwe + ', niedostepne ' + l.niedostepne + ', uzytkownika ' + l.uzytkownik + '; inne marketplace: ' + l.obce + ' (nietykane)');
  if (r.martwe.length) {
    out.push('', 'Foldery, ktorych juz nie ma (do usuniecia po zgodzie, klucz na poczatku):');
    for (const f of r.martwe) out.push('  ' + f.klucz + '  ' + f.folder, '            ' + lista(f));
  }
  if (r.niedostepne.length) {
    out.push('', 'Foldery niedostepne (wpisy zostaja):');
    for (const f of r.niedostepne) out.push('  ' + f.folder + ' — ' + f.powod);
  }
  if (r.powtorzone.length) {
    out.push('', 'Ten sam folder zapisany inaczej (tylko informacja, wpisy zostaja):');
    for (const f of r.powtorzone) out.push('  ' + f.folder + ' — ' + lista(f));
  }
  out.push('', 'Wersje i kto je trzyma:');
  for (const w of r.wersje) {
    const ile = (stan) => w.trzymaja.filter((t) => t.stan === stan).length;
    const kto = [['uzytkownik', ile(STAN.UZYTKOWNIK)], ['zywe', ile(STAN.ZYWY)], ['martwe', ile(STAN.MARTWY)], ['niedostepne', ile(STAN.NIEDOSTEPNY)]]
      .filter(([, n]) => n).map(([s, n]) => s + ' ' + n).join(', ');
    out.push('  ' + krotko(w.id) + ' ' + w.wersja + (w.bajty === null ? '' : ' · ' + mb(w.bajty) + ' MB') + ' · ' + kto + (w.tylkoMartwe ? ' · TYLKO MARTWE' : ''));
  }
  if (r.aktualizacje.length) {
    out.push('', 'Istniejace projekty na starszej wersji — polecenia aktualizacji:');
    for (const a of r.aktualizacje) out.push(...a.polecenia.map((p) => '  ' + p), '');
  }
  return out.join('\n').trimEnd();
}

function wynikTekst(w) {
  const out = ['Usuniete wpisy: ' + w.usuniete + ', foldery: ' + w.foldery.length];
  for (const f of w.foldery) out.push('  OK        ' + f);
  for (const p of w.pominiete) out.push('  POMINIETE ' + (p.folder || p.klucz) + ' (' + p.powod + ')');
  for (const b of w.bledy) out.push('  BLAD      ' + b);
  if (w.kopia) out.push('Kopia sprzed zmiany: ' + w.kopia);
  return out.join('\n');
}

function uruchamiacz(cli, profil) {
  const [plik, ...pre] = /\.(c|m)?js$/i.test(cli) ? [process.execPath, cli] : [cli];
  const env = profil ? { ...process.env, CLAUDE_CONFIG_DIR: profil } : process.env;
  return (args, cwd) => spawnSync(plik, pre.concat(args), { cwd, env, encoding: 'utf8', timeout: LIMIT_CLI_MS, windowsHide: true });
}

const UZYCIE = 'Uzycie: node install-entries.js raport [--json] [--bez-wag] | usun <klucz> [klucz...] [--json]   (opcje: --profil <dir>, --cli <polecenie>)';

function argumenty(argv) {
  const o = { json: false, wagi: true, profil: null, cli: process.env.CLAUDE_CODE_EXECPATH || 'claude', reszta: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') o.json = true;
    else if (a === '--bez-wag') o.wagi = false;
    else if (a === '--profil' || a === '--cli') {
      if (i + 1 >= argv.length) return null;
      o[a.slice(2)] = argv[++i];
    } else if (a.startsWith('--')) return null;
    else o.reszta.push(a);
  }
  return o;
}

function glowna(argv) {
  const o = argumenty(argv);
  const [polecenie, ...klucze] = o ? o.reszta : [];
  const dobre = (polecenie === 'raport' && !klucze.length) || (polecenie === 'usun' && klucze.length);
  if (!dobre) return { kod: 2, tekst: UZYCIE };
  const wskazany = o.profil ? path.resolve(o.profil) : null;
  const profil = wskazany || process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
  if (polecenie === 'raport') {
    const r = raport(profil, { zWagami: o.wagi });
    if (o.json) return { kod: r.ok ? 0 : 1, tekst: JSON.stringify(r, null, 2) };
    return r.ok ? { kod: 0, tekst: raportTekst(r) } : { kod: 1, tekst: 'Blad: ' + r.blad };
  }
  const w = usun(profil, klucze, { uruchom: uruchamiacz(o.cli, wskazany) });
  return { kod: w.ok ? 0 : 1, tekst: o.json ? JSON.stringify(w, null, 2) : wynikTekst(w) };
}

module.exports = { STAN, rozbierz, stanFolderu, klasyfikuj, porownajWersje, cytuj, raport, roznica, usun, glowna };

if (require.main === module) {
  const { kod, tekst } = glowna(process.argv.slice(2));
  (kod === 2 ? process.stderr : process.stdout).write(tekst + '\n');
  process.exitCode = kod;
}
