# SPEC — `docs/TESTY.md`

Zawartość: Rola · Odbiorca · Kiedy powstaje i jak się aktualizuje · Struktura · Podpowiedzi komend per stos · Pytam zamiast zmyślać · Zakazy · Przykład (aplikacja webowa: Vitest, Playwright, skrypt pomiaru, baza Supabase).

Specyfikacja dla LLM (D-60). Nie kopiuj tego pliku. Wygeneruj `docs/TESTY.md` z danych projektu.
Proza dokumentu powstaje w języku projektu; **nagłówki tabel, nazwy rodzajów i składnia komórek są
dosłowne** — czyta je maszynowo narzędzie `test-scope.js` (zasada 7: kotwica i zamknięta lista).

Dokument **warunkowy** (D-10), w każdym profilu. Projekt bez testów go nie ma.

## Rola

Mapa „sekcja → źródła → testy”. Odpowiada na pytanie „**które testy uruchomić po tej zmianie
i dlaczego te, a nie wszystkie?**”. Narzędzie `node .claude/relai/tools/test-scope.js plan`
czyta mapę razem z `git diff` i wypisuje komendy dla sekcji dotkniętych i zależnych, sekcje
pominięte z powodem oraz pliki, których mapa nie zna. Testów nie uruchamia — robi to komenda
projektu z tabeli „Komendy”.

| Pytanie | Dokument |
|---|---|
| Które testy uruchomić po zmianie? | **`TESTY.md`** |
| Jak to jest zbudowane i dlaczego? | `ARCHITEKTURA.md` |
| Jakie podejście do testów wybrano? | `USTAWIENIA.md` (wiersz „Podejście do testów”, D-25) |
| Co pokazał ostatni przebieg? | wpis w `DZIENNIK.md` i plik stanu `.claude/relai/testy/` |

## Odbiorca

Sesja (Claude Code, Codex) i narzędzie `test-scope.js`, w tej kolejności; człowiek czyta mapę,
gdy chce wiedzieć, dlaczego coś nie zostało uruchomione.

## Kiedy powstaje i jak się aktualizuje

**Powstanie:** pierwszy plik testu w projekcie albo migracja projektu, który ma testy, a mapy
nie ma. Punktem wyjścia jest szkic: `node .claude/relai/tools/test-scope.js draft` wypisuje pliki
testów pogrupowane katalogami i wykryte komendy stosu. Szkic idzie do człowieka, nie do pliku.

| Kiedy | Co się zmienia |
|---|---|
| Nowy plik testu | wzorzec w kolumnie testów jego sekcji (często już go obejmuje) |
| Nowy katalog źródeł albo moduł | nowy wiersz „Mapy sekcji” albo wzorzec w istniejącym |
| Nowa zależność między sekcjami (import, wspólny komponent, typy, klucz zapytania, baza, nawigacja) | kolumna „Zależy od” sekcji, która korzysta |
| Nowy runner albo zmiana jego flag | wiersz „Komend” — dopiero po realnym przebiegu w tym projekcie |
| Nowy plik wspólny (blokada zależności, konfiguracja runnera, wspólne typy i style, migracje) | wiersz „Zawsze pełny zestaw” albo sekcja, od której zależą inne |

Aktualizacja idzie **w tej samej zmianie** co plik testu, sekcja albo zależność (D-44). Narzędzie
pilnuje tego mechanicznie: plik zmieniony, którego nie obejmuje żaden wiersz, trafia na listę
„poza mapą” i na ten przebieg liczy się jak wspólny — zakres się poszerza, nigdy nie zawęża.
`test-scope.js check` wypisuje pliki testów i źródeł bez sekcji oraz wzorce bez trafienia
(kod 0 — mapa kompletna, 1 — są luki).

## Struktura

1. **Nagłówek** — `# TESTY — <nazwa projektu>` i data `Stan na: RRRR-MM-DD`.
2. **Jeden akapit** — jakie stosy testów ma projekt i skąd się je uruchamia (katalog, wymagania
   środowiska, np. `node_modules` w podkatalogu).
3. **Trzy tabele** o dosłownych nagłówkach, każda pod własnym nagłówkiem sekcji. Narzędzie szuka
   tabeli po nagłówku, nie po tytule sekcji; tabela w bloku kodu jest pomijana.

### Tabela „Komendy”

```
| Rodzaj | Komenda pełna | Komenda zakresowa | Dotyczy |
```

- **Rodzaj** — zamknięta lista: `jednostkowe`, `e2e`, `pomiar`. Inne brzmienie → kod 3.
- **Komenda pełna** — w backtickach na początku komórki; uruchamia cały zestaw rodzaju dla sekcji
  z kolumny „Dotyczy”. Obowiązkowa.
- **Komenda zakresowa** — w backtickach, ze znacznikiem `{pliki}` (pliki testów sekcji do
  uruchomienia) albo `{zrodla}` (zmienione pliki źródeł — dla mechanizmów typu „related”).
  `—`, gdy runner nie umie zawęzić: narzędzie poda wtedy komendę pełną. Dla rodzaju `pomiar`
  komenda zakresowa niesie skróconą macierz (jeden silnik, jedna szerokość), pełna — całą.
- **Dopisek po backtickach** — `niezmierzone — <powód>`, gdy komendy nie dało się uruchomić
  w tym projekcie; narzędzie oznacza ją wtedy w wyniku `plan` jako NIEZMIERZONE.
- **Dotyczy** — `*` albo nazwy sekcji po przecinku. Sekcja bierze najpierw wiersz, który ją
  nazywa, potem wiersz z `*`. Monorepo i kilka stosów: jedna mapa, osobne wiersze per stos.

### Tabela „Mapa sekcji”

```
| Sekcja | Źródła | Testy jednostkowe | Testy e2e | Skrypty pomiaru | Zależy od |
```

- **Sekcja** — nazwa unikalna w mapie; jednostka zakresu.
- **Źródła, Testy …, Skrypty pomiaru** — wzorce ścieżek od korzenia repozytorium, po przecinku,
  każdy w backtickach: `*` bez ukośnika, `**` dowolna głębokość, `?` jeden znak (ta sama
  semantyka co `release-map.json`). `—`, gdy pusto. Wzorzec z `..`, ścieżka bezwzględna albo
  backslash → kod 3.
- Sekcja bez testów jest dozwolona (np. dokumenty, migracje): zmiana tylko w niej nie uruchamia
  niczego, a jej pliki nie są „poza mapą”.
- **Zależy od** — nazwy sekcji, których zmiana wymaga uruchomienia testów tej sekcji (domknięcie
  przechodnie). Nieznana nazwa → kod 3. Sekcja z testami rodzaju, którego żadna komenda nie
  obsługuje → kod 3.

### Tabela „Zawsze pełny zestaw”

```
| Wzorzec | Rodzaj | Powód |
```

Pliki wspólne, których zmiana uruchamia pełny zestaw danego rodzaju: plik blokady i manifest
zależności, konfiguracja runnera, wspólne typy i style. Rodzaj z tej samej zamkniętej listy.
Tabela jest obowiązkowa, może być bez wierszy.

**Odcisk sekcji.** Po przebiegu sesja woła `record`; narzędzie zapisuje odcisk sekcji (treść jej
plików, odciski sekcji, od których zależy, oraz plików wspólnych i plików poza mapą). Następny
`plan` pomija sekcję tylko wtedy, gdy ostatni przebieg jej rodzaju był zielony i odcisk się nie
zmienił — z dowodem `git diff --stat <migawka> -- <wzorce sekcji>`. Przebieg czerwony nigdy nie
uzasadnia pominięcia; brak zapisu znaczy „sekcja niemierzona”.

## Podpowiedzi komend per stos

Źródłem komendy jest zawsze tabela „Komendy” projektu. Poniższa tabela to podpowiedź do
szkicu: wiersz trafia do mapy dopiero po jednym realnym przebiegu w tym projekcie (zasada 2).

| Stos | Mechanizm wbudowany | Komenda zakresowa do mapy | Stan podpowiedzi |
|---|---|---|---|
| node:test | brak | `node --test {pliki}` | zmierzone 2026-12-18 (repo RelAI, Node 24) |
| Vitest | `vitest related {zrodla} --run` | `vitest run {pliki}` | niezmierzone — wymaga instalacji, do E4 planu TESTY_I_SPOJNOSC |
| Jest | `jest --findRelatedTests {zrodla}` | `jest {pliki}` | niezmierzone — wymaga instalacji, do E4 |
| pytest | brak w samym pytest (wtyczka wyboru testów tylko, gdy projekt już ją ma) | `pytest {pliki}` | niezmierzone — wymaga instalacji, do E4 |
| go test | pakiet jest jednostką zakresu | `go test {pliki}` z wzorcami pakietów sekcji (`./pkg/...`) | niezmierzone — wymaga instalacji, do E4 |
| Playwright | brak | `playwright test {pliki}` albo znacznik sekcji, jeśli projekt taguje testy | niezmierzone — wymaga instalacji, do E4 |
| skrypty pomiaru | brak | skrypt z kolumny „Skrypty pomiaru” w macierzy skróconej | zależy od projektu |

## Pytam zamiast zmyślać

Gdy nie wiesz, do której sekcji należy plik, od czego zależy sekcja albo jak runner zawęża
przebieg — **pytasz człowieka**, zamiast zgadywać. Do czasu odpowiedzi zostawiasz w mapie lukę
w tej formie, pod tabelami:

```
## Luki

- LUKA 2026-12-18 — `src/shared/format.ts`: której sekcji? Pytanie do człowieka: czy formatowanie
  kwot należy do „Wydatki”, czy jest wspólne dla „Wydatki” i „Raporty”?
```

Plik z luki zostaje poza mapą: narzędzie liczy go jak wspólny, więc zakres jest szerszy, nie
węższy. Komenda, której nie umiesz uruchomić, wchodzi z dopiskiem `niezmierzone — <powód>`.

## Zakazy

- Komenda w mapie bez realnego przebiegu w tym projekcie i bez dopisku „niezmierzone”.
- Nagłówek tabeli, rodzaj albo składnia komórki w innym brzmieniu niż wyżej — narzędzie kończy
  kodem 3 i nie zgaduje.
- Zawężanie zakresu „na oko”: sekcji, która zależy od zmienionej, nie usuwasz z „Zależy od”, żeby
  przebieg był krótszy.
- Wzorzec spoza repozytorium (`..`, ścieżka bezwzględna) i backslash w ścieżce.
- Kopiowanie tego pliku zamiast generacji z danych projektu.
- Mapa w `ARCHITEKTURA.md` albo w `USTAWIENIA.md` — mapa ma własny dokument.

## Przykład

Projekt polski, aplikacja webowa (Vitest, Playwright, skrypt pomiaru wydajności, migracje
Supabase), pierwsza wersja mapy po migracji. Ten blok przechodzi przez parser narzędzia — sprawdza
to test `core/process/tests/test-scope.test.js`.

<!-- przyklad-mapy -->
```markdown
# TESTY — Wydatki domowe

Stan na: 2026-12-18

Testy jednostkowe Vitest i e2e Playwright uruchamia się z korzenia repozytorium; e2e wymaga
działającego `npm run dev`. Skrypt pomiaru liczy czas renderu listy w Chromium.

## Komendy

| Rodzaj | Komenda pełna | Komenda zakresowa | Dotyczy |
|---|---|---|---|
| jednostkowe | `npx vitest run` | `npx vitest run {pliki}` | * |
| e2e | `npx playwright test` | `npx playwright test {pliki}` — niezmierzone: przeglądarki nie zainstalowane na maszynie wykonawcy | * |
| pomiar | `node scripts/pomiar/uruchom.mjs --wszystkie` | `node scripts/pomiar/uruchom.mjs --chromium --szerokosc 390 {pliki}` | Wydatki |

## Mapa sekcji

| Sekcja | Źródła | Testy jednostkowe | Testy e2e | Skrypty pomiaru | Zależy od |
|---|---|---|---|---|---|
| Baza | `supabase/migrations/**` | — | — | — | — |
| Wspólne | `src/lib/**`, `src/components/**` | `src/lib/**/*.test.ts` | — | — | — |
| Wydatki | `src/features/expenses/**` | `src/features/expenses/**/*.test.ts` | `e2e/expenses.spec.ts` | `scripts/pomiar/lista-wydatkow.mjs` | Wspólne, Baza |
| Raporty | `src/features/reports/**` | `src/features/reports/**/*.test.ts` | `e2e/reports.spec.ts` | — | Wydatki |
| Dokumenty | `docs/**`, `README.md` | — | — | — | — |

## Zawsze pełny zestaw

| Wzorzec | Rodzaj | Powód |
|---|---|---|
| `package.json`, `package-lock.json` | jednostkowe | manifest i blokada zależności |
| `vitest.config.ts` | jednostkowe | konfiguracja runnera |
| `playwright.config.ts` | e2e | konfiguracja runnera e2e |
```
