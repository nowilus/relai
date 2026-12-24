# WPIS_ETAP_7_1 — komplet dla sesji prowadzącej i dla części A, B, C

Plan USPRAWNIENIA_PANELU, etap E7, krok 1 „odczyt i słownik”. Gałąź `worktree-agent-a200de212ea2a3c81`, baza `468be9d`.
Wspólnych dokumentów i statusu ten krok nie ruszał. Części A, B i C zaczynają od sekcji 3–5.

## 1. Linia dziennika wdrożenia (`STATUS.md`)

- 2026-12-24 — E7, krok 1 zamknięty na własnej gałęzi: panel czyta dokumenty angielskiego projektu, słownik w `core/panel/`, strażnik polskich
  słów, rama i „Teraz” po angielsku. Mod panel 916/916 na 2.1.355; na 2.1.295 pięć znanych porażek i żadnej nowej. Niewydane.

## 2. Wpis do `docs/DZIENNIK.md`

### 2026-12-24 — USPRAWNIENIA_PANELU E7, krok 1: panel rozumie angielski projekt

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Panel czyta dokumenty projektu prowadzonego po angielsku: linię „Active plan” (też pogrubioną i z listy, jak „**Aktywny plan:**”), tabelę
  etapów, statusy etapów, planów i odnóg, punkty weryfikacji, model wykonawcy, katalog roboczy, ściągę `docs/COMMANDS.md`, ustawienia
  `docs/SETTINGS.md` i nazwy dokumentów rdzenia. Odczyt zawsze oddaje polskie wartości, więc logika porównuje jeden zestaw słów.
- Pliku, którego tabeli nie da się rozpoznać, panel nie bierze za brak planu. Mówi „nie rozpoznaję tabeli etapów w …” albo „nie rozpoznaję
  statusów etapów w …”.
- Język idzie z projektu: „Wersja RelAI” to polski, „RelAI version” angielski. Folder bez RelAI dostaje jedno zdanie w obu językach.
- Słownik: `core/panel/lang.mjs` i pary w osobnych plikach `core/panel/words-*.mjs`. Każdy mod niesie tylko pary, których używa.
- Po angielsku mówią: zakładki, pas, wspólne części karty („Yes”, „No”, nagłówki), „Teraz”, praca sesji i kafle. Komplet słów
  z liczbami (`fmt.ts`) idzie za językiem w trzech modach.
- Dwa strażniki: `core/tools/words-check.js` czyta kod, a testy `panel/hooks/english*.test.ts` czytają ekran.
- Próg limitu w projekcie angielskim jest czytany i zapisywany w `SETTINGS.md`, w panelu, w cache-keeperze i w hooku procesu
  (`core/process/threshold.js`; test parytetu wymaga tego samego odczytu po obu stronach).

**Zweryfikowane — jak dokładnie:**

- Odczyt przed i po, na wszystkich dokumentach repo: 3103 odczyty (30 plików STATUS, 199 etapów, 200 promptów, 21 kart odnóg, 245 wersji
  `CLAUDE.md`, 84 ściągi, 86 ustawień). Wszystkie obecne dokumenty czytają się identycznie. Trzy różnice to dawne wersje `CLAUDE.md`
  (`d614c96`, `8479212`, `4b601ef`) z pogrubionym „brak”: było „nie da się odczytać”, jest „brak planu”, czyli to, czego chce punkt 2 zakresu.
  Porównanie z podłożoną zmianą jednego statusu pokazało 13 różnic i kod 1.
- Polski panel przed i po, drzewo po drzewie: 117 ekranów (sześć zakładek i karta startu, z planem i bez, 31, 46 i 94 kolumny, desktop,
  terminal, VS Code) identycznych co do znaku, poza losowym numerem uchwytu przycisku, który różni się też między dwoma przebiegami tej samej wersji.
- Testy na 2.1.355: panel 916/916 (przed zmianą 809), progress 44/44, cache-keeper 224/224, mods 112/112, input-router 101/101,
  model-router 111/111, effort 89/89, browser 39/39, research 71/71 i 7/7 w `node:test`. Panel rdzenia 402/402, Rdzeń procesu 642/642,
  Spójność adapterów 3/3. Każdy końcowy przebieg zapisany przez `test-scope.js record`.
- Testy na 2.1.295, po bieżącej wersji: panel 911 z 916, pada pięć znanych. progress 43 z 44, browser 29 z 39, research 39 z 71: te same
  testy padają na tej wersji w stanie sprzed zmiany (`468be9d`), sprawdzone osobnym przebiegiem. Pozostałe mody bez porażek.
- `sync-panel-core.js --check` bez różnic (59 plików), `words-check.js` zgodny, `claude plugin validate` dziewięciu modów przechodzi z ostrzeżeniami.
- Podgląd prawdziwych drzew w Edge bez okna: „Teraz”, wybór pracy i projekt bez planu, po polsku i po angielsku, przy 31, 46, 60 i 94
  kolumnach. Zrzuty powstały w ciemnym i jasnym wyglądzie. Obejrzane: angielskie „Teraz” w obu, angielski wybór pracy w ciemnym, angielski brak
  planu w jasnym i polskie „Teraz” w ciemnym. Pozostałych zrzutów nikt nie oglądał. Nic nie jest ucięte tam, gdzie polskie się mieściło.
- Tester (osobny subagent): 0 wysokich, 2 średnie, 5 niskich; 23 podłożone defekty, 19 złapanych. Sekcja 7.
- Recenzent (osobny subagent, tylko odczyt): 0 wysokich, 1 średni, 5 niskich. Sekcja 7.

**Świadomie odłożone:**

- Zostawiony obok `docs/SETTINGS.md` plik `docs/USTAWIENIA.md` bez znacznika zasłania angielskie ustawienia i progi: język jest wtedy dobry,
  a próg domyślny. Dotyczy panelu, cache-keepera i `core/process/threshold.js` naraz. Propozycja: osobna poprawka, która w trzech miejscach bierze plik ze znacznikiem.
- Próg zapisany globalnie z angielskiego projektu zmienia nazwę istniejącego polskiego wiersza na „Limit threshold”. Obie nazwy są czytane. Propozycja: zostawić.
- `**RelAI version**: 3.13.1` (dwukropek za pogrubieniem) daje język, ale nie numer wersji; po polsku jest tak samo od dawna. Propozycja: przy następnej zmianie `projectVersion`.
- Szablony (`SPEC_STATUS.md` i pozostałe) nie mają urzędowej listy angielskich statusów i nagłówków. Panel czyta te z `core/process/` oraz
  kilka oczywistych (sekcja 6). Propozycja: dopisać listę do szablonów; to zmiana artefaktu, więc poza etapem.
- Start etapu komendą `/relai-stage` może wpisać do angielskiego `STATUS.md` polski status. Panel czyta oba języki w jednej tabeli.
- Linia metryki planu nadal wymaga odnośnika do `PLAN.html`, a archiwum `docs/archive/` jest rozpoznawane tylko w Dokumentach, nie na Mapie.
- Pozostałe sześć modów czyta ustawienia tylko z `docs/USTAWIENIA.md` i mówi po polsku. Tak stanowi granica etapu.

**Do zrobienia przez człowieka:**

- Obejrzeć panel w prawdziwym angielskim projekcie (sekcja 10). Zanim skończy się krok 2, Komendy, Koszty, Dokumenty, Mapa, Pomoc i karty są tam jeszcze po polsku.

## 3. Jak przetłumaczyć zakładkę

Wzór to `panel/hooks/pane-now.tsx` i `core/panel/words-now.mjs`.

1. **Plik par.** Każdy moduł albo zakładka ma własny: `core/panel/words-<nazwa>.mjs`, np. `words-costs.mjs`. Zawiera tylko
   `export const EN = Object.freeze({ 'polskie zdanie': 'English sentence' })`. Dwie części nigdy nie piszą w tym samym pliku.
2. **Funkcja w pliku z kodem:**

   ```ts
   import { translator } from './core/lang.mjs'      // w core/panel/: './lang.mjs'; w cache-keeper/: './relai/lang.mjs'
   import { EN } from './core/words-costs.mjs'
   const tr = translator(EN)                         // kilka plików par: translator(EN_A, EN_B)
   ```

3. **Słowa.** Polskie zdanie zostaje w kodzie i jest kluczem:

   | W kodzie | Klucz pary |
   |---|---|
   | ``tr`Zwiń` `` | `'Zwiń': 'Close'` |
   | ``tr`${done} z ${all} etapów` `` | `'{1} z {2} etapów': '{1} of {2} stages'` (kolejność w angielskim dowolna) |
   | `tr.count(n, 'etap', 'etapy', 'etapów')` → „3 etapy” | `'etap\|etapy\|etapów': 'stage\|stages'` |
   | `tr.noun(n, …)` → samo słowo | jak wyżej |
   | stała: `const T = pl('Koszty')`, przy rysowaniu `tr(T)` | `'Koszty': 'Costs'` |
   | ułamek: `decimal('12.4')` | „12,4” albo „12.4” |

4. **Nigdy `tr` przy ładowaniu modułu.** Języka jeszcze wtedy nie ma. Stałą trzymasz w `pl('…')`, a `tr()` wołasz tam, gdzie się rysuje.
5. **Nigdy porównania z przetłumaczonym słowem.** Kluczem, stanem i wartością w logice jest polska albo techniczna wartość.
6. Słowa, które kod tylko czyta (nagłówki, wzorce), dostają komentarz `// pl:read` w tej linii, a cały blok `/* pl:read-start */ … /* pl:read-end */`.
7. Potem kopie i oba strażniki:

   ```
   node core/tools/sync-panel-core.js            # nowy plik par trafia do modów sam, generatora się nie zmienia
   node core/tools/words-check.js                # cały zestaw; kod 1 przy znalezisku
   node core/tools/words-check.js <plik…>        # wskazane pliki na ostro, także te, które nie wołają jeszcze tr
   node core/tools/words-check.js --todo         # które pliki mają jeszcze polskie słowa i ile
   claude plugin test panel                      # całego katalogu; jednego pliku nie da się wskazać
   ```

8. W swoim pliku strażnika (`panel/hooks/english-a.test.ts`, `-b`, `-c`):
   - swoje pliki par dopisujesz do `PAIRS`; z nich strażnik wie, co jest polskim słowem,
   - ekran, który już mówi po angielsku, zdejmujesz z `NOT_YET`; gdy tego nie zrobisz, test sam padnie,
   - dopisujesz do `SCREENS` stany swojej części: rozwinięte sekcje, karty, błędy, puste i najcięższe dane. `english:` i `polish:` to
     pliki tego samego stanu w obu językach, `reach:` naciska drogę do niego, `surfaces:` ogranicza powierzchnie,
   - na końcu `NOT_YET` jest pustą listą.

**Skąd wziąć język.** Zwykle nie trzeba: `tr` wie sam. Gdy zależy od niego coś poza słowem (format daty, nazwa pliku), jest `language()` z
`lang.mjs`, w każdym z trzech miejsc:

| Miejsce | Kto ustawia język |
|---|---|
| `core/panel/*.mjs` | nikt; moduł importuje `./lang.mjs` i mówi językiem moda, który go woła. W hookach procesu zostaje polski |
| `panel/hooks/*.tsx` | `relaiRoot()` w `pane-io.ts`, przy każdym otwarciu panelu |
| pasek agentów (`progress/hooks/register.tsx`) i pasek cache (`cache-keeper/hooks/register.tsx`) | ich własne `relaiRoot()`; już ustawiają język i słowa `fmt.ts` |

**Dokument czytasz po rodzaju, nie po nazwie:** `readKind` w panelu, `readDoc` i `filesOf` z `doc-names.mjs`. Rodzaje: `settings`, `sheet`,
`journal`, `lessons`, `decisions`, `pitfalls`, `artifacts`.

**Czego strażniki nie widzą.** `words-check` nie zna polskiego słowa bez ogonka poza `tr` („Koszty”, „Tak”); łapie je tylko test ekranu, więc
stan, którego nie ma w `SCREENS`, nie jest sprawdzony. Stałej w `pl()` `words-check` szuka we wszystkich plikach par, a `tr` tylko w podanych do
`translator`; brak w tym drugim też wychodzi dopiero na ekranie.

## 4. Na co uważa która część

**Wszystkie:**

- `register.tsx` ma 798 linii z 800. Nie dokładasz linii; słowa stamtąd są już przetłumaczone. Tak samo `pane-parts`, `pane-frame`, `pane-strip` i `headings.mjs`.
- To samo polskie zdanie ma wszędzie to samo angielskie; `words-check` porównuje pliki par między sobą. Po scaleniu trzech części puść go jeszcze raz.
- `trail-draw.tsx` i `fmt.ts` są gotowe i mają identyczne kopie w modach. Nie zmieniasz ich.
- Angielskie zdanie, które przy 31 kolumnach zajmie linię więcej niż polskie, spycha przycisk o 20 px. Tak wpadła linia pasa: 72 litery
  dały trzy linie i przycisk na 500 px. W dwóch liniach mieści się około 63 liter.
- W projekcie angielskim cudzysłów to “…”, data `RRRR-MM-DD`, kropka dziesiętna, `$` przed kwotą, procent bez spacji („38%”; `pct()` z `fmt.ts` robi to samo).

**Część A** (Komendy, formularze, karty):

- `PLAN_CARD` w `register.tsx` porównuje się z tytułem karty (`card.title === PLAN_CARD`). Tytuł w stanie zostaje polski, tłumaczysz go przy rysowaniu.
- `pane-acts.ts` wysyła do czatu „Przygotuj plan: …”. W projekcie angielskim ma iść fraza angielska („make a plan …”).
- `NAMES` i `GROUPS` w `theme.mjs` potrzebują `pl()`, a `tr()` przy rysowaniu. `titleOf` w `session-title.mjs` („Odnoga X”) jest wspólne z hookami.
- Komenda startu etapu ma dopisek `--zgoda-panelu …`. To wartość dla maszyny, zostaje.
- Przecinek dziesiętny piszą na sztywno formaty rozmiarów (`mb()`); podmień na `decimal`.

**Część B** (Koszty, Dokumenty):

- `iconOf` w `pane-docs.tsx` zna tylko `docs/archiwum/`; `ARCHIVES` z `doc-names.mjs` ma oba katalogi. `kb()` pisze przecinek na sztywno.
- `CATS` w `pane-parts.tsx` są już przetłumaczone. Tytuły grup dokumentów stoją w `documents.mjs`.
- Panelowe `usd(null)` mówi „price unknown”, ale żaden test panelu tego jeszcze nie sprawdza (znalezisko testera). Dopisz ekran z modelem bez ceny.
- Szkielet strażnika ma tylko puste dane. Rozliczenia, rejestr i różnice daje `costs-fixture.ts` i `documents-fixture.ts`.

**Część C** (Mapa, Pomoc, paski):

- `progress/` i `cache-keeper/` nie mają jeszcze strażnika ekranu. Test moda importuje `polishIn` i `lexicon` z `core/polish.mjs` (kopia zrobi się sama), a słowa z drzewa
  zbiera jak `heardIn` w `panel/hooks/english-fixture.ts`. Jest po jednym teście, że mod ustawia język; na nich można oprzeć świat angielski.
- Linie czytane przez maszynę zostają: `kontynuujemy pracę — plik wznowienia:` i „Zgoda na skasowanie…” parsują `session-title.js` i `resume.js`.
- Wartości komend strażnika (`straznik`, `prog`, `zwrot`) i klucze źródeł progu zostają; tłumaczysz ich słowa na ekranie (`SOURCE_WORDS`).
- Jednostka pracy (`etapów`, `paczek`) jest kluczem; mówi ją `unitWords` z `focus.ts`.

## 5. Słowniczek

| Polski | Angielski | Polski | Angielski |
|---|---|---|---|
| etap | stage | plan | plan |
| odnoga | branch | paczka | packet |
| punkt weryfikacji | check | zadanie | task |
| załoga | crew | przebieg załogi | crew run |
| zgoda | consent | karta | card |
| ściąga | cheat sheet | fraza | phrase |
| dziennik | journal | lekcje | lessons |
| drogowskaz | signpost | pasek | bar |
| zakładka | tab | próg | threshold |
| cennik | price list | Strażnik cache | Cache keeper |
| przekazanie projektu | handover | przekazanie sesji | hand-off |
| zamknięty (etap) | done | zamknięta (odnoga) | closed |
| gotowy do startu | ready to start | w toku | in progress |
| czeka | waiting | pominięty | skipped |
| do akceptacji | awaiting approval | zaakceptowany | accepted |
| wstrzymany | on hold | aktywny plan | active plan |
| Teraz, Komendy, Koszty | Now, Commands, Costs | Dokumenty, Mapa, Pomoc | Documents, Map, Help |
| Tak, Nie | Yes, No | Zwiń, Rozwiń | Close, Open |
| Zmień | Change | ta sesja | this session |

Zdania krótkie, zwykłe słowa, zwracamy się wprost do osoby. Nazwy modów, komend i plików zostają.

## 6. Angielskie zapisy, które panel czyta

Z kodu i testów `core/process/`: `READY TO START`, `IN PROGRESS`, `DONE`, `COMPLETED`, `SKIPPED`, `AWAITING APPROVAL`, `ACCEPTED`, `ON HOLD`, `Active plan`, `none`.

Dołożone bez wzoru w hookach, bo żaden szablon ich nie podaje: `PENDING` i `WAITING`, `PARTIALLY DONE` i `PARTIALLY COMPLETED`; `OPEN`,
`CLOSED` i `MOVED` dla odnogi; kolumny `Stage`, `Name`, `Status`, `Prompt`, `Branch`; sekcje `Verification`, `Commands`, `Phrases …`, `Branches`;
`Executor` i `Executing model`; `Working folder` albo `Working directory of this stage`. Wielkość liter jest obojętna, a zapis musi stać na początku komórki.

## 7. Tester i recenzent

| Znalezisko | Co z nim |
|---|---|
| Tester, średnie: przy 31 kolumnach, bez planu albo po skończonym planie, „Prepare a plan…” kończy się na 500 px | poprawione: krótsze zdanie pasa; testy w `english-edges.test.ts` |
| Tester, średnie: nic nie pilnuje, że `progress/` i `cache-keeper/` ustawiają język | poprawione: po jednym teście w obu modach |
| Recenzent, średnie: „- Aktywny plan: brak oznacza…” w liście wygrywało z prawdziwą linią niżej | poprawione: zwykła linia rozstrzyga przed pogrubioną i tą z listy; test |
| Recenzent, niskie: proste cudzysłowy zaczęły działać też w polskiej ściądze | poprawione; test |
| Recenzent, niskie: `words-check` nie widział `tr` w środku stałej z kilku linii ani w `tr(x ? 'a' : 'b')` | poprawione; test na obu |
| Recenzent, niskie: słowa rozdzielone ukośnikiem („Koszty/plan”) omijały strażnika | poprawione; test |
| Recenzent, niskie: brak strażnika ekranu w `progress/` i `cache-keeper/` | przekazane części C |
| Recenzent i tester, niskie: kolejność plików ustawień, nazwa wiersza globalnego | odłożone, sekcja 2 |
| Tester, niskie: „Active plan: no” albo „n/a”, „model executing stages” | zostaje: takich zapisów nie ma w szablonach |
| Tester, niskie: karta etapu o nazwie na sto liter kończy się przy 31 kolumnach na 516 px | zostaje: po polsku tyle samo |
| Tester, niskie: pasek cache miesza języki do końca kroku 2 | część C |

Z 23 podłożonych defektów cztery przeszły niezauważone. Dwa (język w `progress/` i `cache-keeper/`) mają już test. Trzeci, słowa `fmt.ts` w panelu, dostaje część B.
Czwarty jest nieszkodliwy, bo zdanie poza RelAI jest w obu językach. Tester pracował na kopii; jego testy to `english-edges.test.js` i `english-edges.test.ts`.

## 8. Weryfikacja kroku 1

- [x] Model sesji: Opus 5.6, klasa `strong`; E6 ma status `ZREALIZOWANY`.
- [x] Odczyt dokumentów repo przed i po identyczny dla wszystkich obecnych plików; test padł na podłożonej różnicy. Trzy dawne wersje `CLAUDE.md` czytają się lepiej (sekcja 2).
- [x] Polski panel bez zmian: 117 drzew identycznych, żadne oczekiwane słowo w testach nie zmienione. Zmienione linie dawnych testów: dwie
      listy odczytanych plików w `limit.test.ts` (doszedł `SETTINGS.md`, szukany, gdy polskiego pliku nie ma) i trzy linie w `tabs-fixture.ts` (świat nazywa opisy komend w swoim języku; wartość domyślna ta sama).
- [x] Angielski projekt pokazuje plan, etap, punkty, statusy, frazy i komendy; start etapu wysyła `/relai:relai-stage PANEL_X E2` (`english.test.ts`).
- [x] Strażnik nie znajduje polskiego słowa w ramie i w „Teraz”, w 15 stanach, na desktopie, w terminalu i w VS Code; podłożony przypadek pada.
- [x] Przy 31 kolumnach pytanie i pierwszy przycisk nad 480 px, słowa nieucięte (`english.test.ts`, `english-edges.test.ts`). Wyjątek: karta z nazwą na sto liter, tak samo po polsku.
- [x] Podgląd w Edge przy 31, 46, 60 i 94 kolumnach, w obu językach, zrzuty w obu wyglądach. Obejrzana część, wymieniona w sekcji 2.
- [x] Testy z `test-scope.js plan`, przebiegi z `record`; 2.1.295 po bieżącej wersji, bez nowej porażki.
- [x] `sync-panel-core.js --check`, `claude plugin validate` i `mods-parity.test.js`.
- [x] Raport testera i recenzenta: sekcja 7.
- [x] Dowód negatywny: `git diff --stat main...HEAD` pokazuje `core/panel/`, `panel/`, `progress/`, `cache-keeper/`, kopie rdzenia i `trail-draw.tsx` w pozostałych modach,
      `core/tools/words-check.js` oraz `core/process/threshold.js` z fixturą. Hook progu jest w zakresie, bo parytet z cache-keeperem sprawdza test.
- [x] Wzorzec klucza na diffie nic nie zwraca. Treść dokumentów idzie jak dotąd: jako kształty liter albo tekst. Zależności bez zmian.
- [x] Wpis z kompletem; katalog roboczy zmierzony, bez kasowania.

## 9. Lekcje, pułapki, ryzyka, wybory

**Lekcje (propozycje):**

- Test „przed i po” na drzewach całego ekranu dał mocniejszy dowód niezmienionego polskiego panelu niż same testy.
- Strażnik ekranu ma otwierać angielski projekt jako pierwszy. Otwarty po polskim znajdował słowa, które panel zachował z poprzedniego projektu.
- Test wysokości ma objąć stany spoczynku, nie tylko kartę. Zdanie dłuższe o jedenaście liter zepchnęło przycisk w projekcie bez planu, a nie tam, gdzie mierzył pierwszy test.

**Pułapki (propozycje):**

- `isDrawingEngine` z `tabs-fixture.ts` rozpoznaje starą aplikację po pasku planu, więc w projekcie bez planu odpowiada „rysuje” także na 2.1.295. Pytaj go w świecie z planem.
- `claude plugin test` przyjmuje tylko katalog i odrzuca dynamiczny `import()` w pliku testu. Moduł importowany przez test jest osobną kopią, więc nie zobaczy języka ustawionego przez mod.

**Ryzyka:**

- UP1 — bez zmian, zostaje otwarte. Krok nie używa nowego elementu silnika; na 2.1.295 nie ma nowej porażki.
- NW2 — zostaje otwarte. Części mają osobne pliki par i osobne pliki strażnika. Wspólne zostają `theme.mjs` (A) i `progress.mjs`; po scaleniu puszcza się `words-check` i kopie.
- R8 — odczyt bez zmian, dowód wyżej.

**Wybory rozstrzygnięte bez Łukasza (D-100):**

- Kluczem pary jest polskie zdanie, nie identyfikator. Kod czyta się jak dotąd, a polski panel nie przechodzi przez słownik.
- Zdanie bez pary zostaje po polsku, nie znika i nie zgłasza błędu na ekranie. Pilnują tego oba strażniki.
- Gdy w folderze są oba pliki ustawień ze znacznikiem, wygrywa polski, jak w hooku startu.
- Język zmienia się przy otwarciu panelu albo nowej sesji, nie w środku otwartego ekranu.

## 10. Co sprawdzić w aplikacji (propozycje bramek manualnych)

- Projekt z `docs/SETTINGS.md` i linią „RelAI version”: zakładki i „Now” po angielsku, plan i etap widoczne, „Back to stage …” otwiera kartę.
- Ten projekt: panel wygląda jak przed zmianą.
- Folder bez RelAI: zdanie w dwóch językach.
- Przejście w jednej aplikacji z sesji angielskiej do polskiej: każda mówi swoim językiem.

## 11. Scalanie i katalog roboczy

Gałąź stoi na `468be9d` i scala się przewinięciem, jeśli `main` się nie ruszył. Po scaleniu: `node core/tools/sync-panel-core.js --check` i `node core/tools/words-check.js`.

`.claude/relai/work/USPRAWNIENIA_PANELU/E7/1/`: ok. 2500 plików, 180 MB. Są w nim dwa profile Edge, strony i zrzuty (`strony/`), kopie moda do porównań
(`before/`, `after/`, `old/`, `nowy/`, `kopia-podglad/`), odczyty `reading-*.json`, drzewa `dpl-*`, wyniki testów `t-*.txt`, skrypty i `tester/`. Częściom A–C mogą się przydać
`podglad.sh` z `podglad-gen.mjs` i `html.mjs` (podgląd w Edge) oraz `read-all.mjs` z `compare.mjs`. Kasowanie po „tak” Łukasza. Poza projektem zostały dwa skrypty próbne
recenzenta w katalogu scratchpad jego sesji; niczego z nazwą `relai-` w `%TEMP%` ten krok sam nie zakładał.
