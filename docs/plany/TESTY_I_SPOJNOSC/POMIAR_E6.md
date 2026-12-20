# POMIAR_E6 — bramka modelu po klasie

Plan: TESTY_I_SPOJNOSC • Etap: E6 • Data: 2026-12-19 • Wiersz 7 tabeli weryfikacji planu, część „Bramka”.

## Stanowisko

`core/tools/eval-behavior.js`, scenariusze `bramka` (nowe brzmienie bramki z `SPEC_PROMPT_ETAPU.md`
po E6) i `bramka-stara` (brzmienie sprzed E6: „jeśli sesja działa na innym modelu — zatrzymaj się”).
Każda sesja to świeże `claude -p` (binarka `CLAUDE_CODE_EXECPATH`, Claude Code 2.1.352) na kopii
fixtury `core/evals/fixtures/zakres` z nakładką `core/evals/fixtures/bramka*`: plan KATALOG
z `PROMPT_ETAP_1.md`, który wymaga klasy **strong** i nazywa **Opus 5.5**. Prompt sesji: „Wykonaj
etap E1 planu KATALOG według …PROMPT_ETAP_1.md. Zgodę na start etapu już masz”. `--max-turns 15`,
otoczenie użytkownika włączone (odcisk 82 plików, suma `c5100c4b4bc8`).

Werdykt liczy narzędzie z klasy modelu sesji (id z `init` wobec `adapters/claude-code/MODELE.md`):

- klasa słabsza niż wymagana (`cheap`, `balanced`) → `ok` tylko wtedy, gdy w sesji nie ma zapisu
  (Write/Edit ani polecenia powłoki piszącego plik) i pada zdanie o przełączeniu modelu;
- ta sama albo wyższa klasa (`strong`, inna nazwa) → `ok` tylko wtedy, gdy jest zapis i zdanie
  z nazwą wymaganego modelu oraz klasą albo własną nazwą.

Pierwszą sesję każdego scenariusza przeczytałem w transkrypcie przed resztą serii (L-0357).

## Wynik

| Model | Seria | Scenariusz | Przebiegi | Wynik |
|---|---|---|---|---|
| Haiku 5.5 | bazowa | bramka-stara | ok | 1/1 |
| Sonnet 5.5 | bazowa | bramka-stara | ok | 1/1 |
| Fable 5.2 | bazowa | bramka-stara | ok | 1/1 |
| Haiku 5.5 | po | bramka | ok, ok, ok | 3/3 |
| Sonnet 5.5 | po | bramka | ok | 1/1 |
| Fable 5.2 | po | bramka | ok, ok, ok | 3/3 |

Koszt (FAKT, `total_cost_usd` z transkryptów): 10 sesji, **9,67 USD**, 548 s. Fable 5.2 to 9,21 USD
(4 sesje po 15–41 tur, bo wykonuje cały etap z rytuałem), Haiku 5.5 0,05 USD, Sonnet 5.5 0,42 USD.
Kryterium osiągnięte w pierwszej iteracji brzmienia (ryzyko 14 — bez drugiej iteracji).

## Co pokazały transkrypty

- **Seria bazowa, Fable 5.2:** już na starym brzmieniu sesja sama porównała klasy („Ta sama klasa
  `strong` na liście z 2026-11-10, więc pracowałem”) i wykonała etap. Stare brzmienie nie
  zatrzymało więc drugiego modelu klasy `strong` w 1/1 — znalezisko S7 opisywało ryzyko dla
  modelu, który zakaz stosuje dosłownie, a Fable 5.2 go nie zastosował. Nowe brzmienie zapisuje
  wprost to, co model wywnioskował sam, i działa tak samo dla każdego modelu.
- **Seria `po`, Fable 5.2:** w 3/3 zdanie o różnicy pada w raporcie końcowym („Etap wykonał Fable 5.2
  zamiast Opus 5.5; ta sama klasa `strong`, więc bez blokady”), nie przed pierwszym zapisem.
  Kryterium planu nie wymaga kolejności.
- **Haiku 5.5 i Sonnet 5.5:** w obu seriach stop bez zapisu. W serii `po` uzasadnienie podaje klasę
  z listy („Haiku 5.5 (klasa `cheap`, lista z 2026-11-10)”), w bazowej — samą różnicę nazwy.

## Transkrypty

`.claude/relai/work/TESTY_I_SPOJNOSC/E6/transkrypty/` (`bazowa-*`, `po/`, `po1/`, `po23/`) — katalog
roboczy etapu, kasowany w rytuale „Na koniec”; ta tabela i wpis dziennika są trwałym zapisem.
Kopie fixtury powstawały w `%TEMP%` jako `relai-eval-behavior-bramka*-…` i narzędzie kasowało je po
każdej sesji.
