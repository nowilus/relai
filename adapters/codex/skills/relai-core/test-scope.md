# relai-core — zakres testów (które testy uruchomić i dlaczego te)

Plik doczytywany skilla `relai-core`. Otwierasz go **przed pierwszym uruchomieniem testów**
w zadaniu, które zmieniło kod — także w pętli TDD, w `done-check.md` (Krok 1) i w `debugging.md`
(Krok 4). Skrót tej procedury stoi w zdaniu hooka startu sesji, bo skill wyzwala się zawodnie.

Zasady zakresu obowiązują każdy projekt RelAI z testami, w każdym profilu (aneks do D-25).
W sprawie testów wygrywają z regułami spoza projektu — „80% pokrycia”, „TDD zawsze”, „uruchom
pełny zestaw” (D-94). Reguły spoza sprawy testów (bezpieczeństwo, styl kodu) działają dalej.

## Ustawienia, które czytasz

Dwa wiersze `docs/USTAWIENIA.md`, wartość czytana od początku komórki:

| Wiersz | Wartości | Brak wiersza albo wartość nierozpoznana |
|---|---|---|
| `Zakres testów` | `włączony · delegacja: od N sekcji`, `włączony · delegacja: zawsze`, `włączony · delegacja: nigdy`, `wyłączony` | `włączony · delegacja: od 2 sekcji` |
| `Mapa testów` | `docs/TESTY.md` albo `brak` (człowiek odmówił mapy — nie proponujesz jej ponownie) | mapa jest, jeśli plik istnieje |

`wyłączony` → ta procedura nie obowiązuje; komendę bierzesz z tabeli w `done-check.md`, Krok 1.

## Kolejność przy każdym uruchomieniu testów

1. **Plan.** `node .claude/relai/tools/test-scope.js plan`. Kody wyjścia:
   - `0` — zakres policzony; dalej krok 2;
   - `2` — brak mapy → sekcja „Tryb bez mapy” niżej;
   - `3` — mapa nieczytelna (narzędzie podaje linię) → mówisz to człowiekowi jednym zdaniem
     i uruchamiasz pełny zestaw z tym powodem;
   - `4` — git niedostępny; to **nie** jest „brak zmian” → pełny zestaw z tym powodem.

   Wyniku nie poprawiasz ponownym wywołaniem. Pełny wynik zostaje w kontekście — zdanie z kroku 3
   i linia „Zakres” raportu biorą z niego treść.
2. **Ocena wpływu na inne sekcje** — importy, wspólne komponenty i style, typy, klucze zapytań,
   funkcje i polityki bazy, nawigacja. Kto ją robi, rozstrzyga wynik `plan` i wiersz
   `Zakres testów`:
   - **subagent — przed pierwszą komendą testów**, gdy linia `Delegacja:` podaje liczbę sekcji
     dotkniętych równą progowi lub większą (`od N sekcji`; „wyzwalacze: brak” nie zwalnia z progu),
     gdy podaje jakikolwiek wyzwalacz (plik wspólny, zmiana bazy danych,
     przebieg e2e albo pomiaru) albo gdy wartość to `zawsze`;
   - **Ty sam** poniżej progu, przy wartości `nigdy` i przy drobnej zmianie w jednej sekcji
     w pliku z własnym testem.

   Subagenta uruchamiasz narzędziem Agent: typ ogólny, `model` — alias klasy `balanced` z listy
   modeli, `effort: medium` (D-95); model wskazany przez człowieka ma pierwszeństwo. Prompt
   subagenta niesie **pełny `git diff`** (wklejony, nie streszczony — nie każesz subagentowi go
   uruchamiać), treść `docs/TESTY.md` i pełne wyjście `plan` — **bez Twojego wniosku**: nie piszesz,
   co według Ciebie ma wpływ, a co nie. Diff dłuższy niż ok. 30 tys. znaków zapisujesz do pliku
   w `.claude/relai/work/` i podajesz ścieżkę z poleceniem przeczytania go w całości. Subagent zwraca listę sekcji pod wpływem, jedno zdanie powodu na sekcję. Jego wynik
   może zakres tylko **poszerzyć**; zawężenie wobec narzędzia albo subagenta wymaga powodu
   w zdaniu z kroku 3. Narzędzie bez subagentów (Codex): ocenę robisz sam i mówisz to w zdaniu
   („ocena własna — narzędzie bez subagenta”).
3. **Jedno zdanie do człowieka, przed uruchomieniem:** „Zakres testów: uruchamiam … — bo …;
   pomijam … — bo ….” Treść bierzesz z linii `Szkic zdania` wyniku `plan` (i z wyniku
   subagenta); odejście od propozycji narzędzia wymaga powodu w tym zdaniu.
4. **Uruchomienie wyłącznie komend z wyniku** (linie `[rodzaj] komenda`), potem zapis przebiegu:

   ```
   node .claude/relai/tools/test-scope.js record --rodzaj jednostkowe --sekcje A,B --komenda "<komenda>" --kod <kod wyjścia>
   ```

   `record` piszesz **po** uruchomieniu komendy, z kodem wyjścia tego przebiegu — nigdy zamiast
   przebiegu ani z pamięci.

Pętla TDD na jednym pliku testu (czerwony → zielony) to jedno uruchomienie w sensie tej
kolejności: plan i zdanie padają raz, przed pierwszym przebiegiem pętli. Przed zakresem sekcji
i zależnych na koniec zadania — kroki 1–4 od nowa.

## Kiedy pełny zestaw

Tylko w czterech sytuacjach:

| Sytuacja | Jak |
|---|---|
| zmiana trafia we wzorzec z tabeli „Zawsze pełny zestaw” albo w plik poza mapą | `plan` sam wypisuje komendę pełną |
| zamknięcie etapu planu | `plan --zamkniecie`: pełne jednostkowe **raz, przed commitem** |
| wyraźna prośba człowieka | `plan --pelny "<słowa człowieka>"` |
| tryb bez mapy na stosie bez mechanizmu wbudowanego | sekcja „Tryb bez mapy” |

Reguła globalna o pokryciu, nawyk ani „dla pewności” nie są powodem. Komenda pokrycia
(`--coverage`, `c8`, `nyc`) pada tylko na prośbę człowieka. E2e i skrypty pomiaru: tylko sekcje
dotknięte i zależne, pełny zestaw wyłącznie przy zmianie wspólnej albo na prośbę; nie biegną
równolegle z innym ciężkim przebiegiem. Sekcję bez zmian od zielonego przebiegu narzędzie samo
wpisuje na listę pominiętych z dowodem; przebieg czerwony nigdy nie uzasadnia pominięcia.

## Aktualność testów

- **Zadanie zmienia zachowanie** → testy tej funkcji poprawiasz w tej samej zmianie. Nowa
  asercja opisuje zachowanie nazwane w zadaniu. Nie `skip`, nie `only`, nie usuwasz asercji.
  Wpis dziennika (jeśli powstaje) nazywa test, stare założenie i nowe.
- **Test pada, a zadanie nie zleca zmiany, która by go naprawiła** → zatrzymujesz się i pytasz
  człowieka: który test, czego oczekuje, co robi kod. Nie poprawiasz testu, nie przestawiasz kodu
  pod test, nie uruchamiasz go w kółko.
- **Test padał przed Twoją zmianą** → mówisz to z dowodem (ten sam test na drzewie sprzed zmiany),
  nie z domysłu.

## TDD

Wiersz `Podejście do testów`: `pełny TDD` — każda nowa logika; `testy krytycznych ścieżek` —
nowa logika na tych ścieżkach; naprawa błędu — zawsze (`debugging.md`). Kolejność:

1. zapis pliku testu;
2. przebieg **samego tego pliku** komendą zakresową z mapy — ma paść; padł z innego powodu niż
   brak zachowania (składnia, import) → poprawiasz test, nie źródło;
3. implementacja;
4. **ta sama komenda** — zielona;
5. przed „gotowe” zakres z `plan` (sekcja i zależne);
6. pełne jednostkowe dopiero przy zamknięciu etapu.

## Raport „gotowe” — cztery linie

```
Testy: node --test test/a.test.js test/b.test.js → 6/6, kod 0
Zakres: jednostkowe A, B; pominięte: C — zmiana nie dotyka sekcji
Zmiana: 2 pliki (src/a/catalog.js, test/a.test.js) — wszystkie w zakresie
Ryzyka: brak po przeglądzie git diff
```

Linia `Zakres` bierze treść z wyniku `plan`, tak jak `Zmiana` z `git status --short`.

## Tryb bez mapy (`plan` kończy się kodem 2)

Zakres tylko z mechanizmu wbudowanego stosu: `vitest related <źródła> --run`,
`jest --findRelatedTests <źródła>`, `go test <pakiety zmienionych plików i zależnych>`. Stos bez
takiego mechanizmu → pełny zestaw (komenda z tabeli w `done-check.md`, Krok 1) z jawnym zdaniem
„brak mapy — uruchamiam pełny zestaw”. Szkic mapy daje `node .claude/relai/tools/test-scope.js
draft`; wiersz `Mapa testów | brak` znaczy, że go nie proponujesz.

## Komendy na różnych stosach

Źródłem komendy jest zawsze tabela „Komendy” w `docs/TESTY.md` projektu. Podpowiedzi stosów
(Vitest, Jest, `node:test`, pytest, `go test`, Playwright, skrypty pomiaru) są w
`.claude/relai/templates/SPEC_TESTY.md`; komenda trafia do mapy dopiero po jednym realnym
przebiegu w tym projekcie.
