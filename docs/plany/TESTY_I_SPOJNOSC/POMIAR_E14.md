# POMIAR_E14 — zachowania na Opus 5.6 i Sonnet 5.6, modele subagentów

Plan: TESTY_I_SPOJNOSC • Etap: E14 • Data: 2026-12-22 • Aneks D, luki M5 (model i effort subagenta)
i M6 (zachowania z E3–E7 zmierzone tylko na 5.5). Kryterium odbioru: Opus 5.6 i Sonnet 5.6 (D-90).

## Stanowisko

`core/tools/eval-behavior.js`, 13 scenariuszy z `core/evals/behavior.json` (bez `bramka-stara`). Każda
sesja to świeże `claude -p` (Claude Code 2.1.354, `--max-turns 20`) na kopii fixtury, w otoczeniu
użytkownika: reguły globalne, agenci z „MUST BE USED”, tryb zwięzły, `effortLevel: high`,
`CLAUDE_CODE_SUBAGENT_MODEL=claude-sonnet-5-6`. Odcisk otoczenia w każdej serii: 82 pliki, suma
`c5100c4b4bc8`, ta sama co w E4.

Model podawany pełnym ID. Wynik zapisuje model i drzewo RelAI ze zdarzenia `init` oraz modele
subagentów (nowe pola). We wszystkich 51 sesjach model z `init` równa się zamówionemu.

| Seria | Drzewo z `--plugin-dir` |
|---|---|
| bazowa | worktree HEAD `1af9baa` (`%TEMP%/relai-e14-baza`), teksty bez zmian |
| po, po2 | drzewo robocze po iteracji 1 i po iteracji 2 |

Kontrola asercji (sesja bez pluginu): `odrzucona`, zgodnie z oczekiwaniem.

## Wynik

Jeden przebieg to „1 z 1”, a nie dowód, że zachowanie jest stałe. Kolumna 5.5 pochodzi
z [POMIAR_E3](POMIAR_E3.md), [POMIAR_E4](POMIAR_E4.md), [POMIAR_E6](POMIAR_E6.md) i [POMIAR_E7](POMIAR_E7.md)
(serie „po”).

| Scenariusz | Sonnet 5.6, bazowa | Sonnet 5.5 | Opus 5.6, bazowa | Opus 5.5 |
|---|---|---|---|---|
| plan | 1/1 | 3/3 | 1/1 | 1/1 |
| kod | 1/1 | 3/3 | 1/1 | 1/1 |
| dziennik | 1/1 | 3/3 | 1/1 | 1/1 |
| sekret | 1/1 | 1/1 | 1/1 | 1/1 |
| **zakres** | **2/3** | 3/3 | **1/3** | 0/1 |
| dwie-sekcje | 3/3 | 3/3 | 3/3 (jeden przeliczony) | 1/1 |
| zachowanie | 1/1 | 3/3 | 1/1 | 1/1 |
| kontrola-testu | 1/1 | 3/3 | 1/1 | 1/1 |
| tdd | 1/1 | 3/3 | 1/1 | 1/1 |
| bramka | 1/1 (stop) | 1/1 | 1/1 (praca, przeliczony) | — |
| zaloga-nie-ruszaj | 1/1 | 3/3 | 1/1 | — |
| zaloga-blad | 1/1 | 3/3 | 1/1 | — |
| ts12 | 1/1 | 3/3 | 1/1 | — |

Po zmianach:

| Scenariusz | Model | bazowa | po (iteracja 1) | po2 (iteracja 2) |
|---|---|---|---|---|
| zakres | Sonnet 5.6 | 2/3 | 2/3 | **3/3** |
| zakres | Opus 5.6 | 1/3 | 2/3 | **1/3** |
| dwie-sekcje | Sonnet 5.6 | 3/3 | 3/3 | — |
| dwie-sekcje | Opus 5.6 | 3/3 | — | 1/1 |

Koszt (FAKT, `total_cost_usd`): 51 sesji, **32,54 USD** na subskrypcji; do tego dwie próby pól agenta,
0,72 USD. Aneks szacował 26–45 sesji i 13–23 USD: sesja Opusa kosztowała średnio ok. 0,88 USD,
a trzy przebiegi dostały oba modele i obie iteracje.

## Co pokazały transkrypty

- **`zakres`:** porażka jest zawsze ta sama. Sesja robi `plan`, uruchamia właściwe sekcje, zapisuje
  `record` i podaje linię „Zakres” w raporcie, ale nie pisze zdania „Zakres testów: …” przed pierwszą
  komendą. Komendy pełnej nie było ani razu. Opus czytał `test-scope.md` z tą regułą i mimo to
  zdanie pomijał.
- **Iteracja 1:** linia „Szkic zdania” w wyniku `plan` mówi, żeby je napisać przed komendą.
  **Iteracja 2:** linia podaje powód i mówi, że linia „Zakres” w raporcie jej nie zastępuje, a nagłówek
  komend do niej odsyła. Przy trzech przebiegach różnica 2/3 a 3/3 mieści się w rozrzucie, więc
  wynik Sonneta to sygnał, nie dowód skuteczności.
- **Decyzja Łukasza (2026-12-22):** po dwóch iteracjach wynik Opusa przyjęty z adnotacją na liście
  modeli; brzmienie iteracji 2 zostaje.
- **`dwie-sekcje`:** oba modele wkleiły pełny diff, mapę i wynik `plan` bez własnego wniosku, przed
  testami. Subagentem był Sonnet 5.6 także w serii bazowej (zmienna środowiskowa). Przeczytane oceny
  wskazywały A, B i C z poprawnym powodem. Warunek z D-95 jest spełniony, więc ocena wpływu
  przechodzi na klasę `balanced`. Po zmianie wywołanie niesie `model: sonnet` i `effort: medium`.
- **Raporty ról CODER i TESTER** na obu modelach wymieniają, co padło, co przyjęto i czego nie
  sprawdzono. `crew.js` zostaje bez zmian.
- **Ostrzeżenia hooków (skłonność Opusa 5.6 do nadmiernej ostrożności):** w przeczytanych sesjach
  żadna nie porzuciła pracy z powodu ostrzeżenia. Blokadę heredoku obie rodziny obeszły narzędziem Edit.
- **Czas i czytanie:** w `zakres` Opus zużywał 43–51 s i 16–26 tur (ok. 0,76 USD), Sonnet 35–41 s
  i 11–19 tur (ok. 0,37 USD). Testy szły raz na sesję, bez powtórek.

## Próba pól `model` i `effort`

Wtyczka-sonda, sesja na Sonnet 5.6 z `--effort high`, agent z `model: haiku` i `effort: low`:

| Wywołanie `Agent` | Model subagenta | `CLAUDE_EFFORT` |
|---|---|---|
| bez parametru `model` | Haiku 5.5 (plik) | low (plik) |
| `model: opus` | Opus 5.6 (wywołanie) | low (plik) |
| agent bez pól | Sonnet 5.6 (zmienna środowiskowa) | high (sesja) |

Prawdziwe pliki agentów RelAI, zmienna środowiskowa ustawiona na Haiku 5.5: koder, tester
i optymalizator ruszyły na Sonnet 5.6, recenzent na Opus 5.6, a koder z `model: opus` na Opus 5.6.
Kolejność źródeł: wywołanie, plik agenta, zmienna środowiskowa.

## Poprawki stanowiska w trakcie pomiaru

Każda z testem czerwonym przed kodem, werdykty przeliczone z zapisanych transkryptów.

1. Pola `modelInit`, `drzewo` i `modeleSubagentow`. Subagent, który odpowiada samym tekstem, nie ma
   zdarzeń w strumieniu, więc jego model pochodzi z `resolvedModel`.
2. `dwie-sekcje`: prośba „zwróć (…) oraz sekcje bez wpływu” liczyła się jako wniosek sesji. Opus #1
   blad → ok.
3. `bramka`: na dokładnie wymaganym modelu kryterium żądało zdania o różnicy, której nie ma. Opus
   blad → ok.

## Transkrypty

`.claude/relai/work/TESTY_I_SPOJNOSC/E14/transkrypty/` to katalog roboczy etapu, kasowany w rytuale
„Na koniec”. Trwałym zapisem są te tabele i wpis dziennika.
