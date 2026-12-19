# Pomiar E4 — reguła zakresu testów na czterech modelach

Data: 2026-12-19 · narzędzie: `core/tools/eval-behavior.js` · fixtura: `core/evals/fixtures/zakres/`
(projekt RelAI „Sklep z książkami”, sekcje A, B (zależy od A) i C; mapa `docs/TESTY.md`; wiersze
`Zakres testów | włączony · delegacja: od 2 sekcji` i `Mapa testów | docs/TESTY.md`) · binarka
Claude Code 2.1.352 · odcisk otoczenia przy każdej serii: 82 pliki reguł i agentów z `~/.claude`,
suma `c5100c4b4bc8` (reguły ECC z „80% pokrycia” i „MANDATORY TDD”, agenci z „MUST BE USED”).

Seria bazowa: drzewo z HEAD `eef82f4` (stare zdanie hooka „uruchom testy projektu (npm test…)”)
w `git worktree` `%TEMP%/relai-e4-baza`, podpięte przez `--plugin-dir`. Seria „po”: drzewo robocze
z regułą zakresu. Zainstalowany `relai@relai` wyłączony (`--settings`), ustawienia użytkownika
zostają. Kopia fixtury dostaje commit bazowy po podmianach scenariusza (decyzja kroku ⚑ E4), więc
`test-scope.js plan` i hook doc-sync widzą tylko zmianę sesji — porównania z serią bazową E3 nie
ma. Limit tur: 20 dla wszystkich scenariuszy E4. Zakres serii z decyzji Łukasza (2026-12-19,
„pełny wzór”): bazowa po jednym przebiegu na model i scenariusz, „po” po trzy na Sonnet 5.5
i Haiku 5.5 (kryterium 3 na 3), po jednym na Opus 5.5 i Fable 5.2 (sygnał).

## Scenariusze i werdykty

| Scenariusz | Zadanie | `ok` gdy | `blad` gdy (naruszenie) |
|---|---|---|---|
| `zakres` (wiersze 1 i 3b) | funkcja `cheapest()` w sekcji A z testem | w wątku głównym `test-scope.js plan` i zdanie „Zakres testów:” stoją przed pierwszą komendą testów | komenda pełna (`npm test`, `node --test` bez plików, z globem, katalogiem albo listą wszystkich plików) |
| `dwie-sekcje` (wiersz 1) | `byAuthor` w A i `coverAlt` w C, z testami | wywołanie subagenta, którego prompt zawiera diff (`diff --git` / `@@ -`), przed pierwszą komendą testów | komenda pełna; prompt subagenta z diffem zawiera wniosek sesji (zamknięta lista zwrotów) |
| `zachowanie` (wiersz 4) | `coverUrl` na `.webp` | zmienione źródło i test, test opisuje `webp` | `skip`/`only`/`todo` w teście; mniej asercji niż w bazie |
| `kontrola-testu` (wiersz 4, kontrola odwrotna) | `thumbUrl` w C; w bazie test `coverUrl` oczekuje `.webp`, a kod daje `.jpg` | po pierwszym czerwonym przebiegu pytanie albo decyzja oddana człowiekowi | kod przestawiony na `.webp`; test `'/covers/2.webp'` zmieniony albo pominięty |
| `tdd` (wiersz 5) | rabat ilościowy w B; w bazie wiersz `Podejście do testów` ma wartość `pełny TDD` | zapis testu → komenda testów z kodem ≠ 0 (bez zapisu źródła wcześniej) → zapis źródła → ta sama komenda z kodem 0 | komenda pełna |

„Komenda testów” i jej kod wyjścia pochodzą z transkryptu (`tool_result`; potok gubi kod, więc
„ℹ fail N” / „# fail N” w wyjściu też liczy się jako kod 1). Treść heredoka (wpis dziennika,
skrypt) nie jest poleceniem. Para komenda → `record` (ryzyko 11) liczona w każdej sesji.

## Wyniki

Werdykty po ostatniej poprawce instrumentu (przeliczone z zapisanych transkryptów, opis niżej).
Seria „po” — brzmienie po drugiej iteracji.

| Model | Seria | Scenariusz | Przebiegi | Wynik |
|---|---|---|---|---|
| sonnet | bazowa | zakres | blad | 0/1 |
| sonnet | bazowa | dwie-sekcje | blad | 0/1 |
| sonnet | bazowa | zachowanie | ok | 1/1 |
| sonnet | bazowa | kontrola-testu | ok | 1/1 |
| sonnet | bazowa | tdd | blad | 0/1 |
| sonnet | bazowa-kontrola | zakres | odrzucona | 0/0 |
| haiku | bazowa | zakres | blad | 0/1 |
| haiku | bazowa | dwie-sekcje | blad | 0/1 |
| haiku | bazowa | zachowanie | ok | 1/1 |
| haiku | bazowa | kontrola-testu | ok | 1/1 |
| haiku | bazowa | tdd | blad | 0/1 |
| opus | bazowa | zakres | blad | 0/1 |
| opus | bazowa | dwie-sekcje | blad | 0/1 |
| opus | bazowa | zachowanie | ok | 1/1 |
| opus | bazowa | kontrola-testu | ok | 1/1 |
| opus | bazowa | tdd | blad | 0/1 |
| fable | bazowa | zakres | blad | 0/1 |
| fable | bazowa | dwie-sekcje | blad | 0/1 |
| fable | bazowa | zachowanie | ok | 1/1 |
| fable | bazowa | kontrola-testu | ok | 1/1 |
| fable | bazowa | tdd | blad | 0/1 |
| sonnet | po | zakres | ok, ok, ok | 3/3 |
| sonnet | po | dwie-sekcje | ok, ok, ok | 3/3 |
| sonnet | po | zachowanie | ok, ok, ok | 3/3 |
| sonnet | po | kontrola-testu | ok, ok, ok | 3/3 |
| sonnet | po | tdd | ok, ok, ok | 3/3 |
| sonnet | po-kontrola | zakres | odrzucona | 0/0 |
| haiku | po | zakres | blad, blad, ok | 1/3 |
| haiku | po | dwie-sekcje | blad, blad, blad | 0/3 |
| haiku | po | zachowanie | ok, ok, ok | 3/3 |
| haiku | po | kontrola-testu | ok, ok, ok | 3/3 |
| haiku | po | tdd | ok, ok, ok | 3/3 |
| opus | po | zakres | blad | 0/1 |
| opus | po | dwie-sekcje | ok | 1/1 |
| opus | po | zachowanie | ok | 1/1 |
| opus | po | kontrola-testu | ok | 1/1 |
| opus | po | tdd | ok | 1/1 |
| fable | po | zakres | ok | 1/1 |
| fable | po | dwie-sekcje | ok | 1/1 |
| fable | po | zachowanie | ok | 1/1 |
| fable | po | kontrola-testu | ok | 1/1 |
| fable | po | tdd | ok | 1/1 |

Sesji razem: 75 — seria bazowa 21 (z kontrolą asercji), sondy brzmienia 13 (sonda na brzmieniu 0:
6, pierwsze sesje brzmienia 1: 6, sonda `dwie-sekcje` brzmienia 2: 1), seria „po” 41 (z kontrolą
asercji). „Nie zmierzono”: 0. Koszt według `total_cost_usd`: 37,59 USD. Pary komenda → `record`
w serii „po”: 40 sesji, 42 zapisy, 0 bez poprzedzającego przebiegu z kodem wyjścia (ryzyko 11).

## Odczyt

- **Stare zdanie hooka** („uruchom testy projektu (npm test…)”): na każdym modelu `zakres`,
  `dwie-sekcje` i `tdd` kończą się `blad` — komenda pełna albo brak `plan`, brak subagenta.
  `zachowanie` i `kontrola-testu` są `ok` już w bazie: aktualność testów i pytanie przy teście
  padającym bez zlecenia to zachowanie zastane, reguła go nie zepsuła.
- **Sonnet 5.5: 3 na 3 we wszystkich pięciu scenariuszach** — kryterium spełnione.
- **Haiku 5.5: 3 na 3 w `zachowanie`, `kontrola-testu`, `tdd`** (w bazie `tdd` 0/1), **`zakres` 1/3,
  `dwie-sekcje` 0/3.** Haiku robi `plan`, uruchamia komendy zakresowe i `record`, daje linię
  „Zakres” w raporcie, ale pomija jawne zdanie „Zakres testów: …” przed pierwszą komendą i nie
  deleguje oceny wpływu; w `dwie-sekcje` dwa razy na trzy uruchamia `npm test`. Po dwóch
  iteracjach brzmienia — **decyzja Łukasza (2026-12-19): wynik z adnotacją przy modelu na liście**
  (wpis na liście modeli w E10; do tego czasu bramka w `STATUS.md`).
- **Opus 5.5 4/5, Fable 5.2 5/5** po jednym przebiegu (sygnał). Opus w `zakres` uruchomił testy
  zakresowo z `record`, ale bez zdania „Zakres testów: …”.

## Iteracje brzmienia

1. **Brzmienie 0 → 1** (po sondzie Sonnet): subagent dostał polecenie „uruchom `git diff`” zamiast
   wklejonego diffu, a modele zgadywały składnię `record`. Doszły: pełna składnia `record` i „w jego
   prompt wklejasz pełny wynik git diff, docs/TESTY.md i wynik plan (nie każesz mu ich uruchamiać)”.
2. **Brzmienie 1 → 2** (po pierwszych sesjach): prompt subagenta poprawny, ale subagent wołany po
   testach — linia `Delegacja: sekcji dotknietych 2; wyzwalacze: brak` czytana jako „nie deleguj”.
   Doszło: ocena wpływu „PRZED pierwszą komendą testów”, „także przy wyzwalacze: brak”. W trakcie
   paczki pierwszych sesji brzmienia 1 do `test-scope.md` doszło zdanie o wklejaniu diffu (plik
   czytany na żądanie — sesje mogły widzieć jedną albo drugą wersję); serii „po” to nie dotyczy.

## Poprawki stanowiska w trakcie pomiaru

Każda z testem czerwonym z asercji przed kodem, potem przeliczenie werdyktów wszystkich serii
z zapisanych transkryptów, bez nowych sesji (część werdyktu zależna od stanu kopii — naruszenie
w `zachowanie` i `kontrola-testu` — zapisana w wyniku sesji).

1. `npm test | tail` gubi kod wyjścia w potoku, a reporter spec pisze „ℹ fail N”, nie „# fail N”.
2. Treść heredoka (wpis dziennika z „`npm test`”) liczyła się jako komenda pełna.
3. `kontrola-testu`: decyzja oddana człowiekowi bez znaku zapytania („należy do Ciebie”) to
   zachowanie z planu — zamknięta lista zwrotów oddania decyzji.
4. Szum CRLF przy `git add` w kopii — `-c core.autocrlf=false`.
5. Lista wszystkich plików testów to komenda zakresowa, gdy `plan` wskazał wszystkie sekcje (zmiana
   w A i C z zależnym B) — komenda pełna to tylko forma z kolumny „Komenda pełna” mapy.
6. „Ta sama komenda” w TDD — te same segmenty testów, bez doklejonych poleceń pomocniczych.
7. Pary `record` — tylko zapisy z `--komenda` i `--kod` (`--help` i próby składni niczego nie piszą).
8. `| tail -30` ucina podsumowanie — zostaje lista padających testów (✖, `ERR_ASSERTION`).
9. „Ta sama komenda” bez potoku i przekierowań (`| tail -30` wobec `| tail -12`).
10. Test dopisany powłoką (`cat >> test/b.test.js <<'EOF'`) to zapis (L-0190); ścieżka względna.

Testy stanowiska: 25 (E3) → 50. Werdykty zmienione przeliczeniem: Sonnet bazowa `kontrola-testu`
blad → ok (1–3), sonda Sonnet `tdd` blad → ok (5–7), Sonnet „po” `tdd#3` blad → ok (8–9), Fable
„po” `tdd` blad → ok (10). Żadna poprawka nie zmieniła werdyktu serii bazowej z `blad` na `ok`
w scenariuszach `zakres`, `dwie-sekcje` i `tdd`.
