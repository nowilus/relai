# WPIS_ETAP_7C — Mapa, Pomoc i pasek planu po angielsku

Plan USPRAWNIENIA_PANELU, etap E7, krok 2, część C. Gałąź `worktree-agent-a905dab969ea0624d`, baza `d085a8a`.
Wspólnych dokumentów i statusu ta część nie ruszała.

> **Uwaga o modelu:** sesja działała na **Sonnet 5.6** (klasa `balanced`), a prompt etapu wymaga klasy `strong`. Kontrola
> modelu nie została wykonana przed pierwszym zapisem. Przed scaleniem warto dać diff do przeglądu modelowi klasy `strong`.

## 1. Linia dziennika wdrożenia (`STATUS.md`)

- 2026-12-24 — E7, krok 2, część C zamknięta na własnej gałęzi: Mapa, Pomoc i pasek planu mówią po angielsku w angielskim projekcie. Mod panel
  1065/1065 na 2.1.355; na 2.1.295 pięć znanych porażek. Niewydane. Wykonane na Sonnet 5.6 zamiast klasy `strong`.

## 2. Wpis do `docs/DZIENNIK.md`

### 2026-12-24 — USPRAWNIENIA_PANELU E7, krok 2, część C: Mapa, Pomoc i pasek planu po angielsku

Autor: RelAI (Sonnet 5.6) + Lukasz

**Zrobione:**

- Po angielsku mówią: Mapa (scena, karty, etapy, odnogi, archiwum, przebiegi załogi), Pomoc (frazy, ściąga, nagłówki), pasek planu nad polem
  (rysowany i tekstowy) z następnym krokiem i szyldem folderu.
- Do czatu z paska idzie angielski: polecenie commita, „Let’s start” i opis naciśnięcia.
- Mapa czyta też `docs/archive/plans/` (stała `PLAN_ARCHIVES` w `doc-names.mjs`, czyta ją `tab-data.ts`).
- Polski status odnogi w angielskim `STATUS.md` albo na karcie jest mówiony po angielsku.
- Pary w nowych plikach `core/panel/words-{map,flow,scene-map,signpost,help,bar}.mjs`.

**Zweryfikowane — jak dokładnie:**

- Polski panel przed i po, drzewo po drzewie: 396 ekranów (Mapa i Pomoc zwinięte, rozwinięte i z zaznaczonymi zadaniami; pasek w spoczynku
  i z kartą; sześć światów; 31, 60 i 100 kolumn; desktop, terminal, VS Code) identycznych. Porównanie po ostatniej poprawce też 396/396.
- Testy na 2.1.355: panel 1065/1065, progress 44/44, cache-keeper 224/224, input-router 101/101, model-router 111/111, effort 89/89,
  Panel rdzenia 402/402, Spójność adapterów 3/3. Przebiegi zapisane przez `test-scope.js record`.
- Testy na 2.1.295, po bieżącej wersji: panel pięć znanych porażek i żadnej nowej, progress jedna znana, pozostałe bez porażek.
  Panel szedł na 2.1.295 po wszystkich poprawkach; pozostałe mody przed ostatnią zmianą jednego zdania w `words-flow.mjs`, którego żaden z nich nie pokazuje.
- `sync-panel-core.js --check` bez różnic, `words-check.js` zgodny, `claude plugin validate` przechodzi z ostrzeżeniami, `mods-parity.test.js` 18/18.
- Podgląd w Edge przy 31, 46, 60 i 94 kolumnach, w obu językach i wyglądach (zrzuty w `strony/`). Obejrzane: rozwinięta angielska Mapa (ciemna),
  angielska Pomoc (jasna), pasek angielski (jasny) i polski (ciemny). Reszty zrzutów nikt nie oglądał. Na zrzucie paska przy 60 kolumnach status
  zachodzi na „Panel” tak samo po polsku i po angielsku; to najpewniej przybliżenie podglądu, do sprawdzenia w aplikacji.

**Świadomie odłożone (słowa innych części):**

- Pomoc, sekcja „Do czego jest który mod”: tytuły i opisy modów (`commands.mjs`, część A). Ekran `Help: the mods` stoi w `NOT_YET`.
- Ściąga w Pomocy przy komendach RelAI: nazwy rysunków z `theme.mjs` (`NAMES`, część A). Ekran `Help: the cheat sheet of RelAI` stoi w `NOT_YET`.
- Stopka Mapy: źródło cennika z `pricing.mjs` (część B). Strażnik podaje projektowi własny cennik, więc ekran jest sprawdzony bez tego zdania.
- Pasek: tytuł karty (`decisions.mjs`), ostrzeżenie o modelu (`beside.ts`), zdanie po otwarciu sesji obok (`launch.ts`) — część A.
- Zdania na pasie po naciśnięciach z Mapy i Pomocy (`pane-acts.ts`, `card-answer.ts`) — część A.
- `drawnWords` w `drawn-fixture.ts` nie czyta liter wewnątrz scen (scena ma apostrofy), więc strażnik ich nie widzi. Plik wspólny.
  Scenę Mapy sprawdza osobny test w `english-c-edges.test.ts`. Propozycja: poprawka w `drawn-fixture.ts` przy domknięciu.

**Do zrobienia przez człowieka:**

- Obejrzeć w aplikacji listę z sekcji 5.

## 3. Wybory rozstrzygnięte bez Łukasza (D-100)

- „Zaczynamy” po angielsku to „Let’s start”, na przycisku i w czacie.
- Liczba niezapisanych plików gita to „uncommitted files”, bo „unsaved” znaczy co innego.
- Angielski status odnogi stoi tak, jak go napisano w dokumencie; tłumaczony jest tylko polski.
- Archiwum angielskie to `docs/archive/plans/`, w parze z `docs/archiwum/plany/`.

## 4. Weryfikacja

- [ ] Model sesji ma klasę `strong` — **nie**: Sonnet 5.6. Krok 1 jest scalony (`d085a8a`).
- [x] Odczyt dokumentów: ta część nie zmienia odczytu planów poza dodanym katalogiem archiwum; testy odczytu przechodzą.
- [x] Polski panel bez zmian: 396 drzew identycznych, żadne oczekiwane słowo w dawnych testach nie zmienione.
- [x] Strażnik nie znajduje polskiego słowa na ekranach części C poza dwoma w `NOT_YET`; podłożony przypadek pada (nazwa etapu „Próbny most”).
- [x] 31 kolumn: start etapu nad 480 px; bez wybranej pracy nagłówek pierwszej sekcji stoi na 659 px tak samo jak po polsku.
- [x] Podgląd w Edge (zakres wyżej).
- [x] Testy z `test-scope.js plan`, 2.1.295 po bieżącej wersji.
- [x] `sync-panel-core.js --check`, `claude plugin validate`, `mods-parity.test.js`.
- [x] Raport testera i recenzenta: sekcja 6.
- [x] Dowód negatywny: poza plikami części C i kopiami są tylko `doc-names.mjs` (stała) i `tab-data.ts` (katalog archiwum). `progress/`
      i `cache-keeper/` mają wyłącznie kopie rdzenia.
- [x] Wzorzec klucza na diffie: zero trafień. Zależności bez zmian.
- [x] Katalog roboczy `.claude/relai/work/USPRAWNIENIA_PANELU/E7/C/`: 88 MB, ok. 1200 plików; bez kasowania po zakończeniu.

## 5. Co sprawdzić w aplikacji

- Angielski projekt: Mapa z rozwiniętymi sekcjami, przebieg załogi, Pomoc; pasek planu przy wąskim i szerokim oknie.
- Pasek w oknie na 31 i 46 kolumn bez wybranego planu: przyciski wychodzą za okno albo na „Panel” (sekcja 6a, starsza usterka).
- Ten projekt: Mapa, Pomoc i pasek wyglądają jak przed zmianą.

## 6. Tester i recenzent

| Znalezisko | Co z nim |
|---|---|
| Recenzent, średnie: polski status odnogi wielkimi literami na angielskiej Mapie | poprawione; test |
| Recenzent, średnie: status z karty odnogi zostawał po polsku na pasku i na Mapie | poprawione; cztery ekrany w strażniku |
| Recenzent, niskie: „unsaved” i dziewięć sztywnych zdań | poprawione |
| Recenzent, niskie: liczba pojedyncza „of 1” | poprawione w przeglądzie na Opusie (6a) |
| Tester, średnie: strażnik nie czyta słów w scenach | test sceny Mapy dodany; poprawka fixtury odłożona |
| Tester, średnie: po naciśnięciu na Mapie i w Pomocy pas odpowiada po polsku | część A |
| Tester, niskie: brak testów naciśnięć paska, commita, karty z ostrzeżeniem, archiwum | dodane: `english-c-edges.test.ts` (57 testów) |

Z 35 podłożonych defektów 16 łapały testy przed testerem, 12 kolejnych łapią jego testy. Trzy zostają niezłapane: `tr` przy „Otwieram E…”, para
zdania o naciśnięciu (silnik testów nie pokazuje `consent`) i zapasowe „aplikacja odmówiła”. Cztery nic nie zmieniają na ekranie.

## 6a. Przegląd na Opusie

Opus 5.6, 2026-12-24, cały diff `d085a8a...bd15644`. Znalezisk wysokich nie ma.

- **Poprawione, średnie:** testy nie łapały odwróconego sensu w przebiegu załogi („t2 waits for t1”, „failed”, „in parallel”). Doszedł test, który
  czyta te same zdania po polsku i po angielsku.
- **Poprawione, niskie:** „0 of 1 check” i „0 of 1 packet done” mają liczbę pojedynczą; polskie zdania bez zmian. Około dwudziestu angielskich
  zdań jest prostszych, w tym polecenie commita w czacie („Make a commit.”). Dwa zdania o sesji obok mówią tak samo jak część A.
- **Polski bez zmian:** porównanie z sekcji 2 nie miało między innymi przebiegów z błędem, uszkodzonych scaleń, długiego archiwum, sesji na odnodze
  i większości kroków paska. Dołożone: 5747 drzew sprzed zmiany i po niej, wszystkie identyczne.
- **Status zachodzący na „Panel” przy 60 kolumnach to błąd podglądu.** Pasek rysowano dla 110 kolumn w ramce na 60, więc przycisk jednego paska
  wchodził na sąsiedni. Przy zgodnej szerokości, od 60 do 180 kolumn, na 2640 paskach w każdym języku nie ma ani jednego zachodzenia.
- **Prawdziwa usterka, starsza niż ta część, w obu językach:** przy 31 kolumnach przyciski kroku wychodzą za okno, gdy sesja nie ma planu albo jest poza
  nim (najgorzej „Otwórz E3 obok” z „Commit i push”: 77,5 px po polsku, 91,5 px po angielsku). Przy 46 kolumnach „Otwórz E3 obok” zachodzi na „Panel”,
  gdy praca nie jest wybrana. Na odnodze przy 31 kolumnach wychodzi też linia tytułu z „Panel”.
  Propozycja: w `drawStep` (`plan-bar.tsx`) dać ramce kroku szerokość `maxPx`, żeby przyciski się zawijały, a w wąskim oknie bez planu postawić słowa pod
  drogowskazem, jak pod drogą. Zmienia to polski wygląd, więc czeka na osobną decyzję.
- **Niskie, zostaje:** dwa zadania o tym samym `id` w przebiegu i „Edytuj skład” dają zakładkę, której aplikacja nie rysuje (dwa pola o jednym kluczu);
  tak było przed zmianą. `docs/archive/plans/` nie ma wzoru w żadnym szablonie; odczyt nie szkodzi, gdy katalogu nie ma.
- **Testy:** panel 1068/1068 na 2.1.355, testy rdzenia panelu bez porażek, `sync-panel-core.js --check` i `words-check.js` zgodne. Wersji 2.1.295 i pozostałych
  modów po tym przeglądzie nie puszczano; w modach zmieniło się jedno zdanie w kopii `words-flow.mjs`.

## 7. Scalanie

- Stan z 2026-12-24 wieczorem: próbne scalenie z każdą z części A, B i D z osobna przechodzi bez konfliktów, a wspólne polskie zdania mają to samo angielskie.
- **Po części A:** w `pane-help.tsx` dopisać do `translator(EN)` pary tytułów i opisów modów (wywołania `tr(m.title)`, `tr(m.what)`,
  `tr(m.when)` już stoją), te same pary do `PAIRS` w `english-c.test.ts`, i opróżnić `NOT_YET`. Test „waits for its English words” sam upadnie,
  gdy słowa się pojawią. Jeśli część A tłumaczy wewnątrz `commands.mjs`, `tr` w `pane-help` przepuści gotowy angielski.
- `words-check.js` po scaleniu: te same polskie zdania mogą mieć pary w plikach A i B (słowa zadań załogi, „poza etapem — …”, cztery części kosztu).
- `tab-data.ts` i `doc-names.mjs` mogą też zmieniać części B albo A; zmiany tutaj to po kilka linii.
- `.claude/relai/` w tym worktree to kopia narzędzi, nieśledzona.

## 8. Lekcje i pułapki (propozycje)

- Lekcja: strażnik czyta angielski i polski ekran w jednej sesji, a sekcje pamiętają, czy są otwarte. Krok `reach` otwiera sekcję tylko wtedy,
  gdy jest zamknięta.
- Pułapka: `words-check` bierze `tr` w funkcji z typem zwracanym z przecinkiem (`Omit<Step, 'kind' | 'tone'>`) za wywołanie przy ładowaniu
  modułu; typ trzeba nazwać.
- Ryzyko UP1: bez zmian; na 2.1.295 nie ma nowej porażki.
