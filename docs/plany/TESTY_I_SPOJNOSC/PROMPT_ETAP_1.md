# PROMPT_ETAP_1 — Mapa testów i narzędzie zakresu: `SPEC_TESTY.md`, `test-scope.js`, `docs/TESTY.md` repo RelAI

Plan: TESTY_I_SPOJNOSC • Etap: **E1 z E12** • Wygenerowano: 2026-12-18 (autor: Fable 5.2, przy akceptacji planu; zakres przeniesiony z E1 planu ZAKRES_TESTOW) • Wykonawca: **Opus 5.5 w Claude Code** (D-85, świeże sesje) — `/effort high`

> **Kontrola modelu:** ten etap wykonuj wyłącznie na modelu klasy **strong**, w tym narzędziu:
> **Opus 5.5** (lista modeli claude-code z dnia 2026-11-10; wybór Łukasza 2026-12-18). Jeśli sesja
> działa na innym modelu — zatrzymaj się i poproś o przełączenie, zanim cokolwiek zapiszesz.
> Zalecany poziom `/effort`: `high` (narzędzie decyduje, których testów **nie** uruchomić — błąd
> w parserze mapy albo w odcisku sekcji daje fałszywe „bez zmian” i nikt go nie zobaczy).

## Co przeczytać na start (w tej kolejności, nic więcej)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka (ZT1), indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/STATUS.md` | tabela 12 etapów; E1 to pierwszy etap, pierwsze wydanie dopiero w E9 |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | sekcja 2 (założenia 2 i 3 z kryteriami), sekcja 5 punkty 1, 2 i 6 oraz „Punkty styku”, sekcja 6 (wiersz E1, tabela „Pliki wspólne — kto co zmienia”, wiersze 2 i 3 tabeli weryfikacji), sekcja 7 (ryzyka 1, 5, 6, 8, 11), sekcja 8 (plik poza mapą, świeży klon, monorepo, mapa nieczytelna), sekcja 10 (Aneks A) |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 1, 3, 4, 5, 6, 7, 11 i 12 |
| `core/process/session-signals.js`, linie 178–215 | lista `NARZEDZIA` i `provisionTools` — tą drogą narzędzie trafia do `.claude/relai/tools/` projektu |
| `core/tools/rotate.js`, linie 1–40 | wzorzec narzędzia rdzenia: podkomendy, kody wyjścia opisane w nagłówku, komunikaty bez znaków diakrytycznych |
| `core/process/tests/start-digest.test.js`, pierwsze 60 linii i jeden test z fixturą | jak testy rdzenia budują fixturę w katalogu tymczasowym i wołają narzędzie |
| `core/templates/SPEC_ARCHITEKTURA.md` | układ specyfikacji dokumentu warunkowego: Rola, Odbiorca, Kiedy powstaje, Struktura, Zakazy, Przykład |
| `core/templates/README.md` | tabela specyfikacji — nowa specyfikacja dostaje tu wiersz |
| `core/MANIFEST.json`, linie 115–170 i 195–250 | wpisy narzędzi procesu i listy `uses` adapterów |
| `.github/workflows/testy.yml` | pięć grup `node --test` — punkt wyjścia do komend w mapie repo RelAI |

Pliki duże czytasz zakresami poniżej 100 linii. Polecenia Bash bez gołego `cd` (podpowłoka albo
ścieżka w argumencie); skrypt z wyrażeniem regularnym albo ścieżką Windows — wyłącznie Write
(L-0116, L-0198); `/tmp` nie istnieje dla Node na Windows — `os.tmpdir()` albo katalog roboczy.
Testy Node wołasz wzorcem plików, nie katalogiem (L-0212).

## Decyzje już podjęte — nie otwierasz ich ponownie

- Plan TESTY_I_SPOJNOSC zastąpił plan ZAKRES_TESTOW (w archiwum, zero wykonanych etapów) i przejął
  jego treść. Numery etapów ze starego planu i jego `PROMPT_ETAP_1.md` nie obowiązują.
- Tabela „Pliki wspólne” (plan, sekcja 6) wyznacza właściciela każdego akapitu pliku otwieranego
  przez kilka etapów. W E1 nie otwierasz `adapters/claude-code/hooks/session-context.js` (Aneks A);
  potrzeba takiej zmiany to sygnał odchylenia — zatrzymujesz się i pytasz.
- Reguły globalne spoza projektu (80% pokrycia, obowiązkowy agent przeglądu albo planowania) nie
  wyznaczają zakresu ani weryfikacji tego etapu — robi to ten prompt. Reguła pierwszeństwa RelAI
  powstaje dopiero w E3; do tego czasu ten punkt ją zastępuje.
- Wariant **A**: mapa w osobnym `docs/TESTY.md`, narzędzie zakresu, hook ostrzegający (plan,
  sekcja 4; wybór Łukasza w wywiadzie 2026-12-18). Mapa nie idzie do `ARCHITEKTURA.md` ani do
  `USTAWIENIA.md`.
- Narzędzie **nie uruchamia testów** — liczy zakres i zapisuje przebieg; testy uruchamia komenda
  projektu (plan, sekcja 2, nie-cele; `done-check.md`: „RelAI nie ma własnego runnera”).
- Node bez zależności; grafu importów narzędzie nie liczy (plan, sekcja 4, wariant F odrzucony).
- Mapa ma trzy tabele o stałych nagłówkach: „Komendy” (`Rodzaj | Komenda pełna | Komenda zakresowa
  | Dotyczy`), „Mapa sekcji” (`Sekcja | Źródła | Testy jednostkowe | Testy e2e | Skrypty pomiaru |
  Zależy od`), „Zawsze pełny zestaw” (`Wzorzec | Rodzaj | Powód`). Rodzaj z zamkniętej listy:
  `jednostkowe`, `e2e`, `pomiar` (plan, sekcja 5, punkt 1).
- Podkomendy i kody wyjścia: `plan` 0 / 2 brak mapy / 3 mapa nieczytelna z numerem linii / 4 `git`
  niedostępny; `record` 0 / 3; `check` 0 / 1; `draft` 0 / 2 (plan, sekcja 5, punkt 2).
- Plik stanu w `.claude/relai/testy/`, linie dopisywane (JSONL), pisze narzędzie, nie model
  (plan, sekcja 5, punkt 2; zasada 8). Format ustalasz w tym etapie — E5 (hook ostrzegający) będzie go czytał.
- Plik zmieniony, którego nie obejmuje żaden wiersz mapy, liczy się na ten przebieg jak wspólny:
  zakres się poszerza, nigdy nie zawęża (plan, sekcja 8).
- Przebieg czerwony nigdy nie uzasadnia pominięcia sekcji; brak pliku stanu znaczy „sekcja
  niemierzona”, nie „wszystko do zmierzenia” (plan, sekcje 5 i 8).
- Zasady obejmą każdy projekt z testami, niezależnie od profilu (wywiad 2026-12-18). Aneks do D-25
  powstaje w E4 — tutaj go nie piszesz.
- Cursor poza zakresem planu: jego reguł `.mdc` nie ruszasz. Wspólna lista `NARZEDZIA` kopiuje
  narzędzie także do projektu otwartego w Cursorze — to jest w porządku i nie wymaga zmian tam.
- **Granica:** poprawka modu `relai-input-router` to **E2**; reguła pierwszeństwa i stanowisko
  pomiaru — **E3**; reguła zakresu w skillach, zdanie hooka startu, wiersze ustawień i pomiar
  świeżymi sesjami — **E4**; hook ostrzegający — **E5**; prompty etapów — **E6**; załoga — **E7**;
  Codex — **E8** (rozróżnienie „git niedostępny” od „brak zmian” robisz już tutaj, pomiar
  w sandboxie Codeksa nie); pytanie o mapę w hooku, `/relai-update` i wydanie 3.11.0 — **E9**;
  lista modeli, nakładka i raport kolizji — **E10–E11**. Wersji pluginu nie podbijasz, nie
  tagujesz, `docs/KOMENDY.md` nie regenerujesz.

## Stan wyjściowy (co realnie zastajesz)

RelAI 3.10.0 (tag `v3.10.0`, commit `7bfab91`); na `main` po nim commity dokumentów, `HEAD` przy
generowaniu promptu: `725c09d` (dokumenty planu ZAKRES_TESTOW) plus dokumenty tego planu, raport
`docs/AUDYT_PROMPTOW_2026-12-18.md` i przeniesienie starego planu do archiwum (jeśli nie są jeszcze
w commicie, zobaczysz je w `git status`). Żaden plik pluginu nie został zmieniony przy planowaniu:
`git diff --stat f1aca41 HEAD -- core adapters panel mods input-router .github package.json` jest
pusty (FAKT, 2026-12-18), więc wartości bazowe niżej, zmierzone na `f1aca41`, dotyczą też tego drzewa.

```
core/process/                      # 13 plików .js rdzenia procesu + tests/ (38 plików *.test.*)
core/process/session-signals.js    # NARZEDZIA (l. 183–199): 8 wpisów; provisionTools (l. 201–)
core/process/crew.js               # wzorzec narzędzia samowystarczalnego: kopiowane samo, bez require na rdzeń
core/tools/rotate.js               # wzorzec CLI: plan / sprawdz / wykonaj, kody 0 / 2 / 3
core/templates/                    # 23 pliki SPEC_*.md; README.md z tabelą specyfikacji (22 wiersze)
core/MANIFEST.json                 # wpisy narzędzi i listy uses trzech adapterów
core/tools/release-map.json        # wzorce core/process/** (l. 238) i core/templates/** (l. 183)
.github/workflows/testy.yml        # 5 grup node --test: guardrails, process, panel, codex, cursor
docs/USTAWIENIA.md                 # profil prompty; żadnego wiersza o testach
```

Testy w repo (FAKT, `git ls-files`, 2026-12-18): **165** plików `*.test.*` w **19** katalogach —
`core/process/tests` 38, `core/panel/tests` 24, `panel/hooks` 20, `cache-keeper/hooks` 17,
`site/biurko` 11, `research/hooks` 8, `adapters/codex/tests` 6, `site/narzedzia` 6,
`docs/zasoby/film/zrodla/testy` 5, `site/film` 5, `mods/hooks` 4, `site/js` 4, `browser/hooks` 3,
`effort/hooks` 3, `input-router/hooks` 3, `model-router/hooks` 3, `core/guardrails/tests` 2,
`progress/hooks` 2, `adapters/cursor/tests` 1.

Wartości bazowe z realnych przebiegów autora promptu (FAKT, 2026-12-18, drzewo `f1aca41`):

- `node --test core/process/tests/start-digest.test.js core/process/tests/start-hook-cost.test.js core/process/tests/ritual-copies.test.js`
  → 33 testy, 33 zielone, ok. 1,4 s. To testy najbliższe liście `NARZEDZIA`.
- `node --test "core/process/tests/*.test.*"` → 439 testów, 439 zielonych, ok. 155 s — Bash
  z `timeout: 600000`.
- `node core/tools/validate-adapters.js` → kod 0.
- `node core/tools/release-check.js --szybko --tylko mapa` → kontrola `mapa` zielona (1765 plików na `f1aca41`; 1768 śledzonych przy generowaniu tego promptu,
  0 bez wiersza, 0 w dwóch lub więcej); kontrola `diff` **czerwona**, kod 1, przez cztery
  nieśledzone pliki `.obsidian/` — zastane, nie Twoje. Nie dopisujesz dla nich wiersza mapy ani
  wpisu `.gitignore`; odnotowujesz w „Świadomie odłożone”.

Plan (sekcje 5, 6 i 7) mówi o „wierszach `release-map.json` dla nowych plików”. Odczyt mapy
pokazuje, że istniejące wzorce `core/process/**` i `core/templates/**` już je obejmują (FAKT).
W tym etapie **dowodzisz** tego kontrolą, a wiersz dopisujesz tylko wtedy, gdy kontrola wskaże
plik bez typu.

**Czego jeszcze nie ma (to jest zakres tego etapu):** `core/templates/SPEC_TESTY.md`;
`core/process/test-scope.js` z testami; wpisu w `NARZEDZIA` i w `core/MANIFEST.json`; wiersza
w `core/templates/README.md`; `docs/TESTY.md` repo RelAI; katalogu `.claude/relai/testy/`.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 1, 3, 4, 5, 6, 7, 11, 12.
**Ryzyka etapu:** ZT1 (wiersz w tabeli skrótu startu); z planu, sekcja 7: 5 (mapa się starzeje),
6 (komenda zakresowa stosu), 8 (mapa wydania), 11 (zapis przebiegu bez przebiegu).

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E1/`.** Wszystko tymczasowe —
skrypty pomiarowe, materiał testowy, wyjścia narzędzi, pobrane paczki — powstaje tam. Artefakt,
który z natury musi leżeć **poza** projektem (`os.tmpdir()`, katalog domowy), wpisujesz do wpisu
dziennika **z nazwy**, a jego nazwę zaczynasz od `relai-`.

1. **`core/process/tests/test-scope.test.js`** — testy najpierw. Pierwszy przebieg ma być czerwony
   z asercji: moduł istnieje wtedy jako szkielet z eksportami, a testy padają na wyniku, nie na
   błędzie składni ani na braku modułu; wynik idzie do dziennika.
   Fixtura to repozytorium Git budowane przez test w `os.tmpdir()`: sekcje `A`, `B` (zależy od
   `A`), `C` (niezależna), mapa `docs/TESTY.md`, po jednym pliku źródła i testu na sekcję.
   Przypadki obowiązkowe — każdy osobnym testem:
   - zmiana w `A` → komendy dla `A` i `B`; `C` na liście pominiętych z powodem;
   - plik zmieniony poza mapą → liczy się jak wspólny, stoi na liście „poza mapą”;
   - plik nieśledzony wchodzi do zakresu tak samo jak zmieniony;
   - wzorzec z tabeli „Zawsze pełny zestaw” → komenda pełna danego rodzaju;
   - `plan` → `record` (zielony) → drugi `plan` bez zmiany: zero komend, powód „bez zmian od
     przebiegu”, a polecenie `git diff --stat` podane w powodzie, uruchomione przez test, daje
     puste wyjście;
   - `record` czerwony → następny `plan` nadal każe uruchomić sekcję;
   - zmiana w `A` po zielonym przebiegu `B` → `B` wraca do zakresu (odcisk obejmuje zależności);
   - `--pelny "powód"` i `--zamkniecie` zapisane w decyzji i odróżnialne od siebie;
   - `check`: nowy plik testu bez wiersza → kod 1 i jego nazwa; wzorzec mapy bez trafienia → kod 1;
   - kody 2 (brak mapy), 3 (mapa nieczytelna — numer linii w komunikacie), 4 (`git` niedostępny);
     kod 4 nie może wyglądać jak „brak zmian” (zasada 12);
   - mapa z końcami linii CRLF daje ten sam wynik co LF (zasada 11);
   - `draft` w repozytorium bez mapy wypisuje pliki testów pogrupowane katalogami; bez testów → 2;
   - nieznany rodzaj albo nagłówek tabeli w innym brzmieniu → kod 3, bez zgadywania (zasada 7);
   - **dowody negatywne** (zasada 3): po `plan`, `record`, `check`, `draft` pliki śledzone fixtury
     bez zmian (`git status --short` pusty poza `.claude/`); komenda-pułapka wpisana do mapy
     (tworzy plik znacznikowy) nie wykonuje się — znacznika nie ma; wzorzec z `..` w mapie nie
     wyprowadza zapisu poza `.claude/relai/testy/`.
2. **`core/process/test-scope.js`** — biblioteka i CLI w jednym pliku, samowystarczalny jak
   `crew.js` (kopia w projekcie nie ma obok reszty rdzenia). Wymagania:
   - nagłówek opisuje podkomendy, opcje i **każdy kod wyjścia** oraz to, gdzie stoi pełny wynik
     (zasada 1, L-0271); komunikaty bez znaków diakrytycznych, jak w `rotate.js`;
   - opcje `--repo <katalog>` (fixtury testów), `--base <ref>`, `--json`;
   - `git` wołany tablicą argumentów, bez powłoki; treść mapy nigdy nie trafia do powłoki;
   - parser tabel kotwiczy się na nagłówkach kolumn, czyta wartości od początku komórki, ma
     zamkniętą listę rodzajów; nierozpoznane = kod 3 z numerem linii;
   - dopasowanie wzorców własne (`*` bez ukośnika, `**` dowolna głębokość — ta sama semantyka co
     w `release-map.json`), bez `require` na inne pliki rdzenia;
   - `plan` wypisuje: zmienione pliki z sekcjami, sekcje zależne, komendy per rodzaj, sekcje
     pominięte z powodem, pliki poza mapą, werdykt delegacji (liczba sekcji dotkniętych i trzy
     stałe wyzwalacze z planu, sekcja 5, punkt 4 — sam próg z ustawień czyta E4, tutaj narzędzie
     podaje liczby i powody) oraz szkic zdania decyzji; zapisuje decyzję w pliku stanu razem ze
     zbiorem zmienionych plików, dla którego padła;
   - `record` wymaga rodzaju, sekcji, komendy i kodu wyjścia; zapisuje commit i odcisk sekcji;
   - odcisk sekcji: stan jej plików źródeł i testów oraz odciski sekcji, od których zależy;
   - zapis stanu przez dopisanie linii; plik uszkodzony albo nieczytelny to „brak zapisu
     przebiegu”, nigdy powód do pominięcia sekcji.
3. **`core/templates/SPEC_TESTY.md`** — specyfikacja `docs/TESTY.md` w układzie pozostałych
   specyfikacji: Zawartość, Rola, Odbiorca, Kiedy powstaje i jak się aktualizuje (pierwszy test
   albo migracja; aktualizacja w tej samej zmianie co plik testu, sekcja albo zależność — D-44),
   Struktura (trzy tabele z dosłownymi nagłówkami i zamkniętymi listami), tabela podpowiedzi
   komend per stos z planu (sekcja 5, punkt 6) z kolumną „zmierzone / niezmierzone”, ścieżka
   „pytam zamiast zmyślać” z formą zapisu luki, Zakazy, **realny przykład** na końcu (zasada 1).
   Przykład musi przechodzić przez parser narzędzia — sprawdza to test. Wiersz w
   `core/templates/README.md`.
   Podpowiedzi komend: `node:test` mierzysz realnym przebiegiem. Vitest, Jest, pytest, `go test`
   i Playwright wymagają instalacji w katalogu roboczym — **zapytaj Łukasza raz** (krok ⚑), które
   z nich mierzyć teraz; wiersz bez przebiegu dostaje dopisek „niezmierzone” i zostaje do E4.
4. **Rejestracja narzędzia** — wpis w `NARZEDZIA` w `core/process/session-signals.js`
   (`test-scope.js` → `.claude/relai/tools/test-scope.js`), wpisy w `core/MANIFEST.json` tak, jak
   wymaga walidator; testy przypięte do listy narzędzi i kosztu startu poprawiasz razem ze zmianą
   i mówisz we wpisie, która liczba się zmieniła i dlaczego.
5. **`docs/TESTY.md` repo RelAI** — pierwsza prawdziwa mapa, wg nowej specyfikacji: 19 katalogów
   testów rozpisane na sekcje ze źródłami i zależnościami (rdzeń procesu, panel rdzenia,
   guardrails, adaptery, każdy mod, strona, film). Każda komenda z tabeli „Komendy” ma realny
   przebieg w tym repo, zanim trafi do pliku (zasada 2); komenda, której nie da się uruchomić,
   wchodzi z dopiskiem „niezmierzone” i powodem. `check` na tym repo kończy kodem 0.
6. **Dogfooding** — na drzewie roboczym tego etapu uruchamiasz `plan` z kopii w
   `.claude/relai/tools/`, wklejasz wynik do wpisu dziennika, uruchamiasz wskazane komendy,
   `record`, i drugi `plan`. W trakcie pracy puszczasz tylko testy powiązane; pełny zestaw
   rdzenia procesu raz, przed propozycją commita.
7. **Dokumenty** — `docs/STATE.md`; dokument, którego zażąda walidator albo kontrola
   `release-check` — w tej samej zmianie. `README.md` tylko wtedy, gdy kontrola tego wymaga.
8. **Git** — propozycja commita conventional po angielsku; bez podbicia wersji i bez tagu.

Poza zakresem, do „Świadomie odłożone” we wpisie: wiersze `Zakres testów` i `Mapa testów`
w ustawieniach (E4), `check` w rytuale zamknięcia etapu (E6) i w `/relai-audit` (E11), cokolwiek
w `adapters/` poza tym, czego wymaga walidator, oraz każde znalezisko audytu promptów — mają
własne etapy (plan, sekcja 6).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_1.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.
Odhaczenie robisz narzędziem Edit (L-0198).

- [ ] Testy przed kodem: pierwszy przebieg `node --test core/process/tests/test-scope.test.js`
      czerwony z asercji — liczba testów i liczba czerwonych we wpisie dziennika.
- [ ] Ten sam przebieg po implementacji: wszystkie zielone, liczba testów we wpisie; każdy
      przypadek z punktu 1 zakresu ma swój test (lista nazw testów we wpisie).
- [ ] **Założenie 2** (plan, sekcja 6): na fixturze zmiana w `A` daje komendy dla `A` i `B`,
      a `C` stoi na liście pominiętych z powodem; nowy plik testu bez wiersza → `check` kończy
      kodem 1 i podaje jego nazwę.
- [ ] **Założenie 3, część (a)** (plan, sekcja 6): `plan` → przebieg → `record` → drugi `plan` bez
      zmiany kodu: zero komend, powód „bez zmian od przebiegu”, a wskazany w powodzie
      `git diff --stat` uruchomiony ręcznie daje puste wyjście.
- [ ] Kody wyjścia 2, 3 i 4 pokazane osobnymi przebiegami na fixturze; komunikat przy kodzie 4
      nie zawiera sformułowania o braku zmian.
- [ ] Dowody negatywne: po czterech podkomendach `git status --short` fixtury nie pokazuje zmian
      w plikach śledzonych; plik znacznikowy komendy-pułapki nie istnieje; zapis stanu leży
      wyłącznie w `.claude/relai/testy/`.
- [ ] Podstawy bezpieczeństwa na zmianie etapu: `git grep -n "shell: true" -- core/process/test-scope.js`
      nie zwraca nic; `git` wołany tablicą argumentów (wskazane linie we wpisie); test ze
      wzorcem zawierającym `..` przechodzi. Etap nie dodaje zależności, więc skan zależności
      nie ma tu zastosowania.
- [ ] Kopia w projekcie: po starcie sesji albo wywołaniu `provisionTools` plik
      `.claude/relai/tools/test-scope.js` istnieje i uruchomiony z katalogu fixtury (bez dostępu
      do `core/`) kończy `plan` kodem 0.
- [ ] Przykład ze `SPEC_TESTY.md` przechodzi przez parser: test czyta blok przykładu ze
      specyfikacji i `check` go przyjmuje.
- [ ] `docs/TESTY.md` repo RelAI: `node .claude/relai/tools/test-scope.js check` → kod 0; liczba
      plików testów objętych mapą równa liczbie z `git ls-files` w dniu etapu (przy generowaniu
      promptu: 165); każda komenda ma przebieg albo dopisek „niezmierzone” z powodem.
- [ ] Dogfooding: wynik `plan` na drzewie tego etapu wklejony do wpisu; sekcje modów, strony
      i filmu stoją na liście pominiętych z powodem; po `record` drugi `plan` nie proponuje
      komend.
- [ ] `node --test core/process/tests/start-digest.test.js core/process/tests/start-hook-cost.test.js core/process/tests/ritual-copies.test.js`
      → zero czerwonych (baza: 33 z 33); liczba zmieniona względem bazy wyjaśniona we wpisie.
- [ ] Pełny zestaw rdzenia procesu, **raz**, przed propozycją commita:
      `node --test "core/process/tests/*.test.*"` → zero czerwonych; liczby obok bazy z sekcji
      „Stan wyjściowy”.
- [ ] `node core/tools/validate-adapters.js` → kod 0.
- [ ] `node core/tools/release-check.js --szybko --tylko mapa`: kontrola `mapa` — 0 plików bez
      wiersza i 0 w dwóch lub więcej; kontrola `diff` — żadnego „nieznanego typu zmiany” poza
      czterema zastanymi plikami `.obsidian/`. Kod 1 z samego `.obsidian/` nie jest porażką tego
      punktu; nowy „nieznany typ” jest.
- [ ] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy”, z autorem w nagłówku;
      `docs/STATE.md` nadpisany.
- [ ] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E1/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak”; liczby przed i po
      w sekcji „Zweryfikowane” wpisu. Artefakty poza tym katalogiem (fixtury w `os.tmpdir()`,
      ewentualne instalacje runnerów) wypisane z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E1 → ZREALIZOWANY (data), E2 → GOTOWY DO STARTU, linia
   w dzienniku wdrożenia; link do `PROMPT_ETAP_2.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E1/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty z `os.tmpdir()` z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (<model>) + Lukasz`. Przejrzyj tabelę ryzyk (ZT1: czy test „plik poza mapą”
   zmienia poziom); lekcje z etapu → `docs/LEKCJE.md` i odświeżony indeks „Zasad aktywnych”.
3. Bramki manualne: nierozstrzygnięte pozycje „Do zrobienia przez człowieka” z wpisu → sekcja
   „Bramki manualne” `STATUS.md`, status `OTWARTA`.
4. `docs/STATE.md` — „Co działa” i „Nad czym pracujemy teraz”; tabeli „Stan prac” w `CLAUDE.md`
   nie dotykasz.
5. **Wygeneruj `PROMPT_ETAP_2.md`** w tym folderze wg `SPEC_PROMPT_ETAPU.md`. E2 to poprawka modu
   `relai-input-router` (pliki instrukcji w całości), nie reguła zakresu: z planu, sekcja 5
   (punkt 15), sekcja 6 (wiersz E2 i wiersz 9 tabeli weryfikacji), sekcja 7 (ryzyko 17), sekcja 8
   (plik instrukcji większy niż limit odczytu) i sekcja 9 (lista wzorców i numer wydania modu —
   decyzja Łukasza; jeśli nie padła, prompt E2 zaczyna się od kroku ⚑ z tym pytaniem); z realnego
   stanu kodu modu w `input-router/` (hooki, próg, model pomocniczy, testy) i z lekcji tego etapu.
   Kształt wyjścia `plan`, format pliku stanu i wiersze „niezmierzone” z tego etapu zapisz
   w `docs/STATE.md` — będą potrzebne promptowi E4.
6. Commit — propozycja, conventional message po angielsku.
