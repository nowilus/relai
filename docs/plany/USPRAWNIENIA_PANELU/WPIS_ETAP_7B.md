# WPIS_ETAP_7B — Koszty i Dokumenty po angielsku

Plan USPRAWNIENIA_PANELU, etap E7, krok 2, część B. Gałąź `worktree-agent-a6099e1db78375e0f`, baza `d085a8a`. Wspólnych dokumentów i statusu ta część nie ruszała.

## 1. Linia dziennika wdrożenia (`STATUS.md`)

- 2026-12-24 — E7, część B zamknięta na własnej gałęzi: Koszty (z „Zaoszczędzonymi”, limitami, „Kontekstem” i cennikiem) i Dokumenty mówią po angielsku w angielskim
  projekcie, polskie bez zmian (522 drzewa identyczne). Mod panel 1185/1185 na 2.1.355; na 2.1.295 pięć znanych porażek i żadnej nowej. Niewydane.

## 2. Wpis do `docs/DZIENNIK.md`

### 2026-12-24 — USPRAWNIENIA_PANELU E7, część B: Koszty i Dokumenty w angielskim projekcie

Autor: RelAI (Sonnet 5.6) + Lukasz

**Zrobione:**

- Zakładka „Costs”: scena, „Spent” (kafle, pięć podziałów, wykres wywołań), „Saved”, „Plan limits” z linijką progu, „Context” i „Price list” z kartą aktualizacji,
  powody nieczytelnej strony i pliku cennika oraz ostrzeżenie o starym cenniku.
- Zakładka „Documents”: półka, filtry, grupy, foldery, stronicowanie, okno dokumentu i różnice.
- Ustawienie cache strażnika w formularzu (`keeper-now.ts`) i komunikaty zmiany progu limitu.
- Angielskie liczby: kropka dziesiętna w rozmiarach (`12.4 KB`), `38%` bez spacji, przecinek w tysiącach tokenów, daty `RRRR-MM-DD` (starsze dokumenty i „since”).
- Panel zna angielskie nazwy: `JOURNAL.md` idzie częściami od najnowszych wpisów, `docs/archive/` ma ikonę archiwum.
- Pary w ośmiu nowych plikach `core/panel/words-{context,costs,docs,documents,limits,measure,pricing,savings}.mjs`.
- Strażnik `english-b.test.ts` z pustym `NOT_YET` i testy brzegowe testera `english-b-edges.test.ts`.

**Zweryfikowane — jak dokładnie:**

- Polski panel przed i po, drzewo po drzewie: 522 drzewa Kosztów i Dokumentów (pełne, puste, błędy, najcięższe dane, desktop, terminal, VS Code, 31 i 94 kolumny)
  identyczne. Żadne oczekiwane słowo w dawnych testach nie zmienione; żaden dawny plik testu nie ruszony.
- Testy na 2.1.355: panel 1185/1185 (przed 916), progress 44/44, cache-keeper 224/224 bez zmiany testów, input-router 101/101, model-router 111/111, panel rdzenia 402/402, Spójność adapterów.
- Testy na 2.1.295, po bieżącej wersji: panel 1180 z 1185, pada pięć znanych; progress 43 z 44 (znana), cache-keeper, input-router i model-router bez porażek.
- `sync-panel-core.js --check` bez różnic, `words-check.js` zgodny, `claude plugin validate panel` przechodzi z ostrzeżeniami (pozostałe zmienione mody też), `mods-parity.test.js` 18/18.
- Podgląd prawdziwych drzew w Edge bez okna: 16 stron po polsku i po angielsku przy 31, 46, 60 i 94 kolumnach, 32 zrzuty (ciemne i jasne). Obejrzane: angielskie „Spent” w ciemnym,
  „Saved” w jasnym, okno różnic w ciemnym, limity w ciemnym i polskie „Zaoszczędzone” w jasnym. Pozostałych nikt nie oglądał. Przy 31 kolumnach po angielsku ucina się to samo,
  co po polsku (druga linijka kafla „Balance”, nazwy wierszy). Magenta na zrzucie różnic to kolor, którego skrypt podglądu nie zna, nie panel.

**Świadomie odłożone:**

- Po naciśnięciu „Yes” albo „No” na karcie cennika komunikaty pasa (`card-answer.ts`, `pane-acts.ts`) są jeszcze po polsku: to pliki części A.
  Propozycja po scaleniu: dopisać do `english-b.test.ts` ekrany z `confirm-yes` i `confirm-no` na tej karcie.
- `cache-keeper/` mówi już językiem projektu tam, gdzie bierze teksty z rdzenia (np. błąd pliku cennika po angielsku w polskim zdaniu). Całość należy do części D.
  Część D potrzebuje par dla `SOURCE_WORDS` („ta sesja”, „ten projekt”, „wszystkie projekty”, „domyślny”) z tym samym angielskim co w `words-limits.mjs`.
- `core/panel/digest.mjs` ma własne gołe „nieznany model” (nie należy do żadnej części). Panel tłumaczy je przy wyświetlaniu (`modelSaid`). Propozycja: przy następnej zmianie użyć `UNKNOWN_MODEL`.
- `words-check.js` nie widzi, że stała z `pl()` idzie przez `tr`, który nie ma jej pary (para w innym pliku wystarcza). Propozycja: nic w tym etapie; łapie to test ekranu.
- Źródło zapisanej wersji cennika trafia do pliku w języku projektu w chwili zapisu; polskie źródło panel tłumaczy przy wyświetlaniu, angielskiego w polskim projekcie nie tłumaczy wstecz.
- Recenzent proponował „Other value…” zamiast „Other…” na przycisku progu: zostaje krótsze.

**Do zrobienia przez człowieka:**

- Obejrzeć obie zakładki w prawdziwym angielskim projekcie (sekcja 6).

## 3. Weryfikacja części B

- [x] Model sesji: Sonnet 5.6 (klasa poniżej `strong`) — zob. sekcja 5, „Model”. Krok 1 jest w bazie (`d085a8a`).
- [x] Polski panel bez zmian: 522 drzewa identyczne, dawne testy przechodzą bez zmian.
- [x] Strażnik nie znajduje polskiego słowa w Kosztach i Dokumentach, na desktopie, w terminalu i w VS Code; podłożony przypadek pada; `NOT_YET` puste.
- [x] Przy 31 kolumnach karta cennika ma pierwszy przycisk nad 480 px; każdy `Svg` < 131 072 znaków, zakładka ≤ 280 000, waga ≤ 1 200 (`english-b.test.ts`).
- [x] Podgląd w Edge przy 31, 46, 60 i 94 kolumnach, ciemny i jasny, w obu językach (obejrzana część, sekcja 2).
- [x] Testy z `test-scope.js`, przebiegi z `record`; 2.1.295 po bieżącej wersji bez nowej porażki.
- [x] `sync-panel-core.js --check`, `claude plugin validate`, `mods-parity.test.js`.
- [x] Tester i recenzent: sekcja 4.
- [x] Dowód negatywny: `git diff --stat d085a8a HEAD` pokazuje moduły i pliki części B, ich testy, nowe `words-*.mjs` i kopie z generatora (także w `input-router/` i `model-router/`,
      bo te mody niosą `measure.mjs` i `pricing.mjs`).
- [x] Wzorzec klucza na diffie nic nie zwraca. Zależności bez zmian.
- [x] Wpis z kompletem; katalog roboczy zmierzony, bez kasowania (poza własnymi kopiami roboczymi sprzed przebiegu).

## 4. Tester i recenzent

Dwa osobne subagenty. Tester pracował na kopii: 33 podłożone defekty, 21 złapanych przed jego testami, 32 z nimi i z `words-check`; ikona archiwum bez testu.

| Znalezisko | Co z nim |
|---|---|
| Tester i recenzent, średnie: „nieznany model” po polsku trzema drogami (podział na modele, cennik, więcej niż dwa modele bez ceny) | poprawione (`modelSaid` w `pricing.mjs`); testy testera |
| Recenzent, średnie: kalki i niejasne zdania (saldo, „fewer tokens”, „changes of an agent’s model”, wiersze jako „rows”, komunikaty o gicie, „Read” jako etykieta) | poprawione |
| Tester, niskie: akcja rejestru o nazwie `constructor` wywracała zakładkę | poprawione (`Object.hasOwn`) |
| Tester, niskie: „1 minutes”, „1 more characters”, „which is not on the page” przy kilku modelach, dwa dwukropki | poprawione |
| Tester: słaby test dat i cennik „zapisany” starszy od wbudowanego | test usunięty (robi to test testera), data wersji poprawiona |
| Tester, niskie: `journal.md` i `docs/archive/` działają też w polskim projekcie | zamierzone (zlecenie: `iconOf` zna oba archiwa) |
| Tester, niskie: mieszane języki w cache-keeperze | część D |

## 5. Wybory, lekcje, pułapki

**Wybory bez Łukasza (D-100):**

- **Model:** sesja i subagenty to Sonnet 5.6; etap wymaga klasy `strong`. Kontrola modelu z promptu nie zatrzymała pracy, bo zlecenie mówiło „bez karty startu i bez pytania”.
  Sesja prowadząca powinna to ocenić przed scaleniem.
- Tytuły grup dokumentów, „folder projektu” i etykiety wierszy kontekstu zostają po polsku w danych; tłumaczy je miejsce rysowania. Zapamiętane dane nie trzymają wtedy języka.
- „Nieznany model” w danych zostaje kluczem; na ekran idzie przez `modelSaid`.

**Lekcje (propozycje):**

- Testy z kontekstem (`breakdown`) i z etykietami rysowanych wierszy muszą mieć warunek silnika: 2.1.295 gubi `id` wierszy i rysuje słowa. Wyszło dopiero w przebiegu na starej wersji.
- Strażnik, który po angielskim projekcie otwiera polski w tej samej sesji, zastaje rozwinięte sekcje i otwarte okno. Droga do ekranu nie może przełączać tego, co już otwarte.

**Pułapki (propozycje):**

- `claude plugin test` w świecie `documents-fixture.ts`: podmiana `host.disk` nic nie daje, bo świat trzyma własny obiekt; trzeba podmieniać jego zawartość.
- `heardIn` czyta litery rysowane jako kształty, a `<text>` w wykresie i linijce progu nie; te sprawdza osobny test.

## 6. Co obejrzeć w aplikacji

- Angielski projekt, „Costs”: otwarcie, „Saved”, „Plan limits”, „Price list” z kartą (po „Yes” komunikat pasa będzie po polsku do scalenia części A).
- Angielski projekt, „Documents”: lista zmienionych, różnice jednego dokumentu, „Preview” dziennika, „Folders”.
- Ten projekt: obie zakładki wyglądają jak przed zmianą.

## 7. Scalanie i katalog roboczy

- Nowe pliki par i strażnik są własne. Wspólne z innymi częściami mogą być tylko kopie z generatora: po scaleniu `node core/tools/sync-panel-core.js` i `node core/tools/words-check.js`.
- Para „wywołanie|wywołania|wywołań”, „brak ceny”, „Zamknij” i kilka innych stoi też w plikach kroku 1 z tym samym angielskim.
- `.claude/relai/work/USPRAWNIENIA_PANELU/E7/B/` w worktree: 1066 plików, 153 MB (drzewa przed i po, kopie moda, profile Edge, strony i zrzuty, `tester/`). Kasowanie po „tak” Łukasza.
  W `.claude/relai/` worktree leżą też skopiowane z głównego folderu `tools/` i `templates/`, poza gitem.

## 8. Przegląd na Opusie

Opus 5.6, 2026-12-24: przeczytana cała zmiana `d085a8a...a3b9232`. Znalezisk WYSOKICH nie ma.

| Znalezisko | Co z nim |
|---|---|
| Średnie: drugi krok karty cennika mówił po angielsku „nieznany model” (`pricing.mjs`, wiersz „Nadal bez ceny” i powód „bez zmian”) | poprawione (`modelSaid`), nowy test |
| Średnie: strażnik nie widział zamienionych liczb w zdaniu; z podłożonych zamian przeszły obie sprawdzone przed poprawką | sześć nowych testów w `english-b-edges.test.ts`; każda zamiana widoczna na ekranie pada |
| Średnie: „limit 5 h” miał inne angielskie niż w części D | „5-hour limit”, jak w słowniczku i w części D |
| Niskie: około 30 angielskich zdań sztywnych albo niejasnych („warning in 67%”, „the price list is untouched”, „60% weekly”, „the mod measures it itself”) | poprawione w pięciu plikach `words-*.mjs` |
| Niskie: dwa testy „words inside `<text>`” miały tę samą, nic niemówiącą nazwę | nazwane |

- **Polski bez zmian:** porównanie autora nie obejmowało nienazwanego modelu, braku pomiaru, progów z sesji i z ustawień wspólnych, limitu po ostrzeżeniu, nieudanego zapisu,
  nieznanego katalogu domowego, wyciszonych modeli i drugiego kroku karty. Dołożone: 498 drzew (desktop, terminal, VS Code, 100 i 31 kolumn) i 36 grup słów z `core/panel/`
  (karta cennika z każdą odmową, plik cennika, ostrzeżenia, luki, daty, rozmiary, kwoty). Baza `d085a8a` i gałąź są identyczne.
- **Bez testu ekranu:** zdanie „Razem …, a suma sesji to …: błąd przypisania do etapów” pokazuje się tylko przy błędzie w kodzie; kolejność liczb sprawdzona wzrokiem.
- **Testy na 2.1.355:** panel 1192/1192, `core/panel/tests` 402/402, `sync-panel-core.js --check` i `words-check.js` zgodne. Na 2.1.295 nie puszczane ponownie.
- Dawne testy nie są ruszone; zmieniły się tylko oba pliki strażnika części B.
