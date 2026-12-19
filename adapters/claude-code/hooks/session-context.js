#!/usr/bin/env node
'use strict';
// RelAI hook: session-context — CICHY (D-40). Dwa zdarzenia, jeden plik
// (wzorzec z planu 5.2, jak doc-sync-reminder: PostToolUse/Stop):
//
// 1) SessionStart — wlasciwa mitygacja ryzyka R2: w projekcie RelAI wstrzykuje
//    date dnia, kontrole wersji projekt vs plugin, wymuszenie rytualu startu,
//    siatke brakujacych promptow etapowych (D-34), sygnal rozjazdu stanu
//    (STATUS vs CLAUDE.md vs STATE.md — od 1.3.0), tresc ustawien globalnych
//    (~/.claude/relai/ — D-23, L-0010) oraz kopiuje specyfikacje dokumentow
//    do .claude/relai/templates/ w projekcie (R8, L-0012) — od 1.4.0 zrodlem jest
//    core/templates/ rdzenia, nie katalog adaptera.
// 2) PostToolUse na narzedziu Skill — gdy wywolany skill nalezy do RelAI
//    (relai-core / relai-planning), kopiuje specyfikacje i podaje ustawienia
//    globalne TAKZE w folderze, ktory nie jest jeszcze projektem RelAI —
//    bez tego inicjalizacja nie ma z czego generowac (R8). Guard dla tego
//    zdarzenia brzmi: "czy wywolano skill RelAI", bo samo wywolanie skilla
//    jest swiadomym uzyciem pluginu przez uzytkownika; w sesjach, ktore
//    RelAI nie uzywaja, hook milczy jak kazdy inny.
//
// "Cichy" znaczy: nie zagaduje uzytkownika; dostarcza kontekst agentowi.
// Komunikaty celowo bez polskich znakow diakrytycznych (bezpieczenstwo kodowania
// konsoli Windows) — to swiadoma decyzja, nie przeoczenie.
//
// Od 1.5.0 same ROZPOZNANIA (marker, tryb goscia, wersja projektu, luka promptu,
// rozjazd stanu, nieznany autor, ustawienia globalne, prowizjonowanie specyfikacji)
// mieszkaja w rdzeniu: core/process/session-signals.js. Tutaj zostaje wylacznie to,
// co jest wlasciwoscia Claude Code — protokol zdarzen i brzmienie komunikatow.

// K-C4: slad awarii na stderr, przed pierwszym require — ma powstac takze przy zepsutej instalacji.
const HOOK = 'session-context';
function nazwaBledu(e) { return String((e && (e.code || e.name)) || 'nieznany').replace(/[^\x20-\x7e]/g, '?'); }
function slad(e) { try { process.stderr.write('[RelAI ' + HOOK + '] blad: ' + nazwaBledu(e) + '\n'); } catch (_) { /* stderr zamkniety */ } }

const fs = require('fs');
const path = require('path');
const os = require('os');

// Od 1.4.0 hooki mieszkaja w adapters/claude-code/hooks/, a specyfikacje w core/templates/
// (wydzielenie rdzenia, E4). PLUGIN_ROOT to korzen repozytorium/pluginu — trzy poziomy w gore.
const PLUGIN_ROOT = path.resolve(__dirname, '..', '..', '..');
const CORE_TEMPLATES = path.join(PLUGIN_ROOT, 'core', 'templates');

// Awaria require rdzenia jest traktowana jak awaria guarda: hook milknie.
let core;
let trybPromptu;
try {
  core = require(path.join(PLUGIN_ROOT, 'core', 'process', 'session-signals.js'));
  trybPromptu = require(path.join(PLUGIN_ROOT, 'core', 'process', 'prompt-mode.js'));
} catch (e) {
  slad(e);
  process.exit(0);
}
// Plik wznowienia (LIMIT_CHECKPOINT E3) laduje sie osobno: jego brak (instalacja niepelna)
// wycisza wylacznie to jedno zdanie, nie caly hook startu.
let wznowienie = { plikWznowienia: () => null, wznowienieReport: () => [] };
try {
  wznowienie = require(path.join(PLUGIN_ROOT, 'core', 'process', 'resume.js'));
} catch (e) {
  slad(e);
  // zostaje zaslepka: zero znakow w bloku startu, slad na stderr (K-C4)
}

// Regula pierwszenstwa RelAI (D-94, TESTY_I_SPOJNOSC E3). ASCII w komunikacie hooka (zasada 15).
const PIERWSZENSTWO = 'Pierwszenstwo RelAI: w tym projekcie planowanie, testy, przeglad zmian i definicje ' +
  'ukonczenia prowadzi RelAI. Gdy stala regula spoza projektu - reguly globalne uzytkownika, inny plugin, ' +
  'opis agenta - mowi w tych czterech sprawach co innego, stosujesz RelAI i mowisz o tym jednym zdaniem; ' +
  'agenta przegladu uruchamiasz tylko wtedy, gdy zleca go RelAI albo czlowiek. Reguly spoza tych czterech ' +
  'spraw (np. bezpieczenstwo, styl kodu, nazewnictwo) stosujesz jak dotad. Polecenie czlowieka w rozmowie ' +
  'ma pierwszenstwo przed jednym i drugim. Styl odpowiedzi narzucony przez inny plugin dotyczy rozmowy, ' +
  'nie plikow, ktore zapisujesz.';

// Marker trybu goscia w adapterze Claude Code to wylacznie .claude/relai.json.
const MARKERY_GOSCIA = ['.claude/relai.json'];
const isGuest = (cwd) => core.isGuest(cwd, MARKERY_GOSCIA);
const relaiMarkerFile = (cwd) => core.relaiMarkerFile(cwd, MARKERY_GOSCIA);
const provisionTemplates = (cwd) => core.provisionTemplates(cwd, {
  coreTemplates: CORE_TEMPLATES,
  destRel: '.claude/relai',
});

// Lista modeli TEGO narzedzia (1.9.0). Nazwa pliku docelowego rozroznia listy w jednym
// katalogu cache — o tym, ktora obowiazuje, mowi hook, nie skill (L-0030, zasada 8).
const MODELE_ZRODLO = path.join(__dirname, '..', 'MODELE.md');
const MODELE_NAZWA = 'MODELE-claude-code.md';
const provisionModelList = (cwd) => core.provisionModelList(cwd, {
  zrodlo: MODELE_ZRODLO,
  nazwa: MODELE_NAZWA,
  destRel: '.claude/relai',
});

function pluginVersion() {
  try {
    const j = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, '.claude-plugin', 'plugin.json'), 'utf8'));
    return String(j.version || '');
  } catch (_) {
    return '';
  }
}

// Folder poza projektem RelAI. Zero znakow, chyba ze wiersz globalny mowi wprost
// "nie proponuj" — wtedy dokladnie jedna linia i koniec.
function poza() {
  const gs = core.globalSettingsText('.claude/relai');
  const linie = core.propozycjaPozaProjektemReport(
    core.propozycjaPozaProjektem(gs ? gs.text : ''));
  if (linie.length) process.stdout.write(linie.join('\n'));
  return process.exit(0);
}

// K-C4: kazdy raport we wlasnym try. Wyjatek w jednym zostawia slad na stderr i jedna linie
// w bloku startu; pozostale raporty i nakaz rytualu padaja dalej.
function raport(out, nazwa, fn) {
  try {
    for (const linia of fn() || []) out.push(linia);
  } catch (e) {
    slad(e);
    out.push('Siatka "' + nazwa + '" nie zadzialala (blad: ' + nazwaBledu(e) + '). Te jedna siatke ' +
      'porownaj sam wedlug start-nets.md skilla relai-core; pozostale zgloszenia tego bloku sa wazne.');
  }
}

function onSessionStart(input) {
  const cwd = input.cwd || process.cwd();
  // Jeden odczyt kazdego dokumentu na proces hooka (audyt C3).
  core.pamiecOdczytow(true);
  const markerFile = relaiMarkerFile(cwd);
  // Folder bez struktury RelAI: do 2.2.0 zawsze cisza. Od 2.3.0 jeden wyjatek — czlowiek,
  // ktory raz odpowiedzial "nie pytaj mnie o to nigdzie", dostaje tu linie wyciszajaca
  // skill. Bez niej plugin w zakresie uzytkownika proponowalby strukture w kazdym nowym
  // katalogu, a marker trybu goscia (D-21) zamyka temat tylko w jednym.
  if (!markerFile) return poza();

  const out = [];
  out.push('[RelAI session-context]');
  out.push('Data dzisiejsza: ' + core.todayLocal() + '. Daty do wpisow bierz stad, nie z pamieci modelu.');

  raport(out, 'wersja projektu', () => {
    const pv = core.projectVersion(markerFile);
    const gv = pluginVersion();
    if (!(pv && gv && pv !== gv)) return [];
    return ['Wersja RelAI projektu (' + pv + ') rozni sie od wersji pluginu (' + gv +
      '). Zglos to uzytkownikowi jednym zdaniem i wskaz komende /relai-update — pokaze roznice i zaktualizuje projekt za zgoda, szanujac lokalne nadpisania. Nie migruj projektu recznie.'];
  });

  // Sygnaly wymagajace dzialania ida PRZED instrukcja rytualu. Zmierzone w E10:
  // sygnal umieszczony po niej byl przez slabsze modele czytany jako tlo — sesja
  // wykonywala rytual, a propozycji nie skladala wcale albo skladala inna.
  raport(out, 'prompt etapu (D-34)', () => {
    const gap = core.promptGap(cwd);
    if (!gap) return [];
    return ['ZADANIE PIERWSZE (siatka D-34). Etap ' + gap.stage + ' w ' + gap.statusFile +
      ' ma status GOTOWY DO STARTU, ale jego prompt etapowy nie istnieje. Pierwsze zdanie Twojej ' +
      'odpowiedzi — jeszcze PRZED akapitem "gdzie jestesmy" — mowi o tej luce i proponuje ' +
      'dogenerowanie promptu. Nie generuj go bez zgody (po zgodzie robi to relai-planning).'];
  });

  raport(out, 'rozjazd stanu', () => {
    const rozjazd = core.stateDrift(cwd);
    if (!rozjazd) return [];
    return ['ZADANIE PIERWSZE (rozjazd stanu). Dokumenty tego projektu mowia rozne rzeczy: ' +
      rozjazd.join('; ') + '. Zglos to uzytkownikowi JEDNYM zdaniem przed akapitem "gdzie jestesmy" ' +
      'i zapytaj, ktory zapis jest prawdziwy — nie prostuj zadnego dokumentu na wlasna reke, bo nie ' +
      'wiesz, czy etap trwa, czy sie urwal. To jedyne miejsce, w ktorym ten sygnal pada: nie powtarzaj ' +
      'go z rytualu startu.'];
  });

  // Siatka rytualu "Na koniec" i wersji artefaktow (E7 PROWADZENIE_END_TO_END, A06): jeden
  // wlasciciel sygnalu, cisza przy stanie zgodnym. Brakujacy prompt etapu GOTOWEGO zostaje
  // u siatki D-34 wyzej — tu go nie powtarzamy.
  raport(out, 'rytual Na koniec', () => core.siatkaRytualuReport(core.siatkaRytualu(cwd)));

  raport(out, 'nieznany autor', () => {
    const obcy = core.unknownAuthor(cwd);
    if (!obcy) return [];
    return ['ZADANIE PIERWSZE (nieznany autor, D-27). git user.name to "' + obcy.ja + '", a zaden z ' +
      obcy.wpisow + ' podpisow w dzienniku go nie zawiera (ostatni: "' + obcy.ostatni + '") — to cudzy ' +
      'projekt. Pierwsze zdanie Twojej odpowiedzi — jeszcze PRZED akapitem "gdzie jestesmy" i przed ' +
      'odpowiedzia na pytanie uzytkownika — mowi, ze wpisy podpisal kto inny, i proponuje wycieczke ' +
      'po projekcie (stan, mapa dokumentow, plany, ryzyka, od czego zaczac). Potem CZEKASZ na zgode: ' +
      'wycieczki nie uruchamiasz sam i nie zastepujesz jej wlasnym pomyslem (przegladem kodu, ' +
      'analiza struktury). Po zgodzie wykonujesz procedure komendy /relai-tour. Odmowa zamyka temat ' +
      'na te sesje.'];
  });

  // Budzet warstwy startowej (1.6.0). Ponizej progu funkcja zwraca pusta liste i w
  // kontekscie startu nie pojawia sie ani jeden znak — cisza jest zachowaniem domyslnym.
  // Claude Code nie daje w payloadzie SessionStart zadnego zmierzonego rozroznienia
  // sesji interaktywnej od `claude -p`, wiec opcji `interaktywna` tu nie podajemy:
  // zgadywanie byloby gorsze niz zdanie propozycji wypisane do sesji bez czlowieka.
  // Skill relai-core jest wymuszany na pierwszym prompcie (linia rytualu nizej), wiec jego
  // wage liczy budzet (E2 PROWADZENIE_END_TO_END, A11); sciezke zna tylko adapter.
  const skillStartu = path.join(PLUGIN_ROOT, 'adapters', 'claude-code', 'skills', 'relai-core', 'SKILL.md');
  raport(out, 'budzet startu', () =>
    core.startCostReport(core.startCost(cwd, { markeryGoscia: MARKERY_GOSCIA, skille: [skillStartu] })));

  // Przeglad spraw czekajacych na czlowieka (1.7.0). Nosnikiem jest hook, nie skill:
  // wykrycie ma dzialac przy kazdym modelu i bez wyzwalania czegokolwiek (L-0030, ryzyko R2).
  // Nic przeterminowanego = zero znakow. Wylacznik jest OSOBNY od rotacji (Aneks A).
  raport(out, 'sprawy czekajace', () => core.sprawyPrzeterminowaneReport(
    core.sprawyPrzeterminowane(cwd, { markeryGoscia: MARKERY_GOSCIA })));

  // Artefakty robocze (1.8.0). Stoja PO raportach wymagajacych dzialania i po sprawach
  // czekajacych na czlowieka: to propozycja, nie zadanie — kolejnosc idzie od zadan przez
  // raporty do propozycji. Ponizej progu i bez wiersza w ustawieniach = zero znakow.
  raport(out, 'artefakty robocze', () => core.artefaktyRoboczeReport(
    core.artefaktyRobocze(cwd, { markeryGoscia: MARKERY_GOSCIA })));

  // Tryb ciagly optymalizatora promptow (E4). Jedno zdanie, wylacznie przy przelaczniku
  // WLACZONYM — brak wiersza i wartosc spoza zamknietej listy daja zero znakow. Stoi tutaj,
  // bo jest stanem projektu, a nie zadaniem: czlowiek ma wiedziec, czemu jego zdania wracaja
  // z propozycja, zanim zobaczy pierwsza z nich.
  raport(out, 'tryb ciagly', () => {
    const plikUstawien = ['USTAWIENIA.md', 'SETTINGS.md'].map((n) => path.join(cwd, 'docs', n))
      .find((p) => fs.existsSync(p));
    return trybPromptu.trybCiaglyReport(
      trybPromptu.trybCiagly(plikUstawien ? core.czytaj(plikUstawien) : ''));
  });

  // Plik wznowienia pracy (LIMIT_CHECKPOINT E3, L7): per projekt, wiec zdanie pada w kazdej
  // nowej sesji, dopoki plik istnieje — przycisk "Wznow" na pasku cache jest wygoda, nie
  // jedyna droga. Brak pliku = zero znakow. Korzen projektu to katalog nad docs/ markera.
  raport(out, 'wznowienie', () => wznowienie.wznowienieReport(
    wznowienie.plikWznowienia(path.dirname(path.dirname(markerFile)))));

  // KONTEKST_STARTU E2: jedno polecenie zamiast listy plikow — ta sama komenda stoi w CLAUDE.md
  // i w SKILL.md skilla relai-core (test kopii rytualu). Po kompakcji (source: compact) hook
  // przypomina polecenie, nie kaze czytac od nowa: stan jest w streszczeniu rozmowy (PLAN §8).
  if (input.source === 'compact') {
    out.push('Ten folder to projekt RelAI. Po kompakcji nie czytasz dokumentow od nowa: gdy zadanie ' +
      'potrzebuje stanu projektu, uruchom ' + core.POLECENIE_SKROTU + ' (skrot startu z drogowskazami ' +
      'do pelnych sekcji).');
  } else {
    out.push('Ten folder to projekt RelAI. Zanim odpowiesz merytorycznie, wykonaj rytual startu sesji: ' +
      'uruchom ' + core.POLECENIE_SKROTU + ' i przeczytaj jego wyjscie (CLAUDE.md masz juz w kontekscie), ' +
      'potem napisz akapit "gdzie jestesmy". ' +
      'Wyjatek: gdy pierwsza wiadomosc sesji jest wywolaniem komendy (zaczyna sie od "/"), ' +
      'najpierw wykonujesz komende, a rytual startu odkladasz do pierwszej wiadomosci, ktora komenda nie jest. ' +
      'Jesli dostepny jest skill relai-core, wywolaj go — ' +
      'ta instrukcja obowiazuje takze wtedy, gdy skill sie nie wyzwolil.');
  }
  // TESTY_I_SPOJNOSC E3 (D-94): regula pierwszenstwa w warstwie obecnej w kazdej sesji projektu
  // RelAI (zasada 8). Brzmienie zatwierdzil Lukasz w kroku E3; zamknieta lista czterech obszarow.
  // Poza projektem i w trybie goscia ta linia nie pada (poza() wyzej konczy proces).
  out.push(PIERWSZENSTWO);
  // Aneks J (E6 PROWADZENIE_END_TO_END): Sonnet 5 pomija wywolanie skilla z linii wyzej (0/7
  // przebiegow), a bez skilla nie zna sciezki plikow doczytywanych. Konkretny wyzwalacz w tej
  // warstwie dal 3/3 — procedury rzadkie zostaja w plikach, tu stoi tylko drogowskaz.
  out.push('Zgloszenie usterki ("cos nie dziala", "blad", "it is broken") albo zapowiedz pierwszego wdrozenia: ' +
    'zanim dotkniesz kodu, wywolaj skill relai-core i otworz jego plik debugging.md albo first-deploy.md.');
  // E7 PROWADZENIE_END_TO_END (A26): ten sam wzorzec dla kroku "testy i przeglad diffu" w pracy
  // solo — bez tego zdania ani Sonnet 5 (0/2), ani Opus 5.5 (0/1) nie otworzyli done-check.md.
  // Samo odeslanie do skilla dalo Sonnetowi 1/3 (wyzwalacz na koncu zadania) i 0/3 (na starcie):
  // na krotkim zadaniu z kodem Sonnet nie wywoluje skilla wcale. Krok zyje wiec tutaj, w warstwie
  // obecnej w kazdej sesji (zasada 8), a done-check.md niesie pelna procedure (Opus 3/3 go otwiera).
  out.push('Zadanie, ktore zmienilo kod, konczysz tak, zanim napiszesz "gotowe": (1) uruchom testy projektu ' +
    '(npm test, pytest, go test ./...; brak testow - powiedz to wprost); (2) uruchom git status --short ' +
    'i git diff i przeczytaj wynik: pliki spoza zadania, sekrety, resztki diagnostyczne, oslabione testy; ' +
    '(3) zglos w trzech liniach: "Testy: <komenda> -> <wynik>", "Zmiana: <pliki z git status>", ' +
    '"Ryzyka: <lista albo: brak po przegladzie git diff>". ' +
    'Pelna procedura: plik done-check.md skilla relai-core.');

  raport(out, 'kopie specyfikacji', () => {
    // Po kompakcji kopia jest juz w projekcie (audyt C2).
    const copied = input.source === 'compact' ? 0 : provisionTemplates(cwd);
    if (!(copied > 0)) return [];
    return ['Specyfikacje dokumentow RelAI sa skopiowane lokalnie do .claude/relai/templates/ (' + copied +
      ' plikow). Czytaj je stamtad — katalog pluginu jest poza zasiegiem sesji.'];
  });

  // Jedno zdanie o tym, ktora lista modeli obowiazuje w tej sesji. Brak listy = zero znakow.
  raport(out, 'lista modeli', () => {
    const lista = provisionModelList(cwd);
    if (!lista) return [];
    return ['Lista modeli tego narzedzia: .claude/relai/' + lista.nazwa +
      (lista.data ? ' (z dnia ' + lista.data + ')' : ' (bez czytelnej daty)') +
      '. Pytajac o model wykonawczy etapow, podaj nazwy z tej listy razem z jej data.'];
  });

  // Wiek listy modeli (1.9.0). Zdanie wyzej mowi, KTORA lista obowiazuje; to mowi, ze sie
  // zestarzala — stoi OBOK niego, nie zamiast. Ponizej progu, bez wiersza w ustawieniach
  // i przy dacie nieczytelnej: zero znakow. Siec do hooka nie wchodzi (ryzyko 4 planu) —
  // przekroczony prog daje zdanie, a odswieza dopiero /relai-models wywolana wprost.
  raport(out, 'wiek listy modeli', () => core.wiekListyModeliReport(
    core.wiekListyModeli(cwd, { nazwa: MODELE_NAZWA, markeryGoscia: MARKERY_GOSCIA })));

  let gs = null;
  raport(out, 'ustawienia globalne', () => {
    gs = core.globalSettingsText('.claude/relai');
    return [];
  });

  // Przypomnienie o zgodzie na tryb ciagly udzielonej na stale (2.3.0). Stoi na starcie
  // sesji, a nie przy prompcie: zgoda "nie pytaj wiecej" ma przestac pytac, a nie zamienic
  // pytanie w zdanie doklejane do kazdej tury. Ponizej progu — zero znakow.
  raport(out, 'zgoda na tryb ciagly', () => trybPromptu.przypomnienieZgodyReport(
    trybPromptu.zgodaGlobalna(gs ? gs.text : ''), core.todayLocal()));

  if (gs) {
    out.push('Ustawienia globalne uzytkownika (' + gs.file + '; wpis projektowy w docs/USTAWIENIA.md ma pierwszenstwo):\n' + gs.text);
    oznaczUstawieniaPodane(input.session_id);
  }

  process.stdout.write(out.join('\n'));
  process.exit(0);
}

// Ustawienia globalne padaja RAZ na sesje (E2 PROWADZENIE_END_TO_END, A16). Start sesji,
// ktory je podal, zostawia znacznik w katalogu tymczasowym, nazwany identyfikatorem sesji;
// hook wywolania skilla po znaczniku ich nie powtarza. Brak identyfikatora albo znacznika
// (sesja zaczeta poza projektem, projekt zalozony w trakcie) = ustawienia podane jak dotad.
// Znacznik poza prefiksem relai- (audyt C1): skan artefaktow roboczych bierze z katalogu
// tymczasowego kazdy wpis relai-*, a znacznikow przybywalo z kazda sesja.
const KATALOG_ZNACZNIKOW = 'znaczniki-relai';
const STARY_PREFIKS = 'relai-ustawienia-podane-';
const WIEK_ZNACZNIKA_MS = 7 * 24 * 60 * 60 * 1000;

function znacznikUstawien(sesja) {
  const id = String(sesja || '').replace(/[^A-Za-z0-9_-]/g, '');
  return id ? path.join(os.tmpdir(), KATALOG_ZNACZNIKOW, 'ustawienia-podane-' + id) : null;
}
function sprzatnijZnaczniki(teraz) {
  const dir = path.join(os.tmpdir(), KATALOG_ZNACZNIKOW);
  if (!fs.existsSync(dir)) {
    // Pierwszy start po zmianie: znaczniki starego ksztaltu kasujemy raz, razem z utworzeniem katalogu.
    for (const nazwa of fs.readdirSync(os.tmpdir())) {
      if (nazwa.startsWith(STARY_PREFIKS)) fs.rmSync(path.join(os.tmpdir(), nazwa), { force: true });
    }
    fs.mkdirSync(dir, { recursive: true });
    return;
  }
  for (const nazwa of fs.readdirSync(dir)) {
    const p = path.join(dir, nazwa);
    if (teraz - fs.statSync(p).mtimeMs > WIEK_ZNACZNIKA_MS) fs.rmSync(p, { force: true });
  }
}
function oznaczUstawieniaPodane(sesja) {
  const plik = znacznikUstawien(sesja);
  try {
    if (!plik) return;
    sprzatnijZnaczniki(Date.now());
    fs.writeFileSync(plik, '');
  } catch (_) { /* brak znacznika = powtorzenie ustawien, nie awaria */ }
}
function ustawieniaPodane(sesja) {
  const plik = znacznikUstawien(sesja);
  return plik !== null && fs.existsSync(plik);
}

function onSkillInvoked(input) {
  const ti = input.tool_input || {};
  const skillName = String(ti.skill || ti.name || '');
  if (!/(^|:)relai-(core|planning)\b/.test(skillName)) return process.exit(0);

  const cwd = input.cwd || process.cwd();
  if (isGuest(cwd)) return process.exit(0); // tryb goscia = jak brak struktury

  const parts = [];
  const copied = provisionTemplates(cwd);
  if (copied > 0) {
    parts.push('[RelAI session-context] Specyfikacje dokumentow RelAI sa skopiowane lokalnie do ' +
      '.claude/relai/templates/ (' + copied + ' plikow). Generuj dokumenty wedlug nich — katalog pluginu ' +
      'jest poza zasiegiem sesji, wiec nie probuj czytac go bezposrednio.');
  }
  const gs = ustawieniaPodane(input.session_id) ? null : core.globalSettingsText('.claude/relai');
  if (gs) {
    parts.push('Ustawienia globalne uzytkownika (' + gs.file + '; wpis projektowy ma pierwszenstwo):\n' + gs.text);
  }
  if (!parts.length) return process.exit(0);

  console.log(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PostToolUse',
      additionalContext: parts.join('\n'),
    },
  }));
  process.exit(0);
}

function main(input) {
  const event = String(input.hook_event_name || '');
  if (event === 'SessionStart') return onSessionStart(input);
  if (event === 'PostToolUse' && String(input.tool_name || '') === 'Skill') return onSkillInvoked(input);
  process.exit(0);
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (d) => { raw += d; });
process.stdin.on('error', (e) => { slad(e); process.exit(0); });
process.stdin.on('end', () => {
  try { main(JSON.parse(raw || '{}')); } catch (e) { slad(e); process.exit(0); }
});
