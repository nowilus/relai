# PROMPT_ETAP_1 — Browser bez hand-backu: raport opisu przejmuje mod

Plan: POPRAWKI_MODOW • Etap: **E1 z E5** • Wygenerowano: 2026-12-02 (autor: Opus 5.5, przy akceptacji planu) • Wykonawca: **Opus 5.5** (D-85, świeże sesje) — `/effort high`

> **Kontrola modelu:** ten etap wykonuj wyłącznie na modelu klasy **strong**, w tym narzędziu:
> **Opus 5.5** (lista modeli claude-code z dnia 2026-11-10; wybór Łukasza 2026-12-02). Jeśli sesja
> działa na innym modelu — zatrzymaj się i poproś o przełączenie, zanim cokolwiek zapiszesz.
> Zalecany poziom `/effort`: `high` — etap zmienia drogę danych z subagenta do czatu, a pomyłka
> zostawi opis zrzutu bez odpowiedzi albo wpuści go do czatu drugi raz.

## Co przeczytać na start (w tej kolejności, nic więcej)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/POPRAWKI_MODOW/STATUS.md` | bramka H1 — bez rozstrzygnięcia nie zaczynasz |
| `docs/plany/POPRAWKI_MODOW/PLAN.html` — sekcje 5, 6 (wiersz E1), 7 (R1, R2, R5, R6), 8 | zakres, kryterium „jeden wynik zamiast dwóch”, przypadki brzegowe opisu |
| `docs/PULAPKI.md` — P-078, P-075, P-064, P-074, P-024 | `agent.report` i `{ consumed }`, rekurencja hooków modu, `$.model.complete` tylko tekst, przeładowanie kopii w dev-mods, testy binarką aplikacji |
| `docs/LEKCJE.md` — pełne brzmienie zasad 3, 4, 5, 13 oraz L-0338, L-0340 | dowód negatywny, efekt zamiast zdarzenia, instrument, cudze API; przeładowanie kopii, przywrócenie instalacji |
| `research/hooks/register.tsx` (hook `agent.report`, `turn.complete`) i `research/hooks/runtime.ts` (`isOwnReport`, `REPORT_KEPT`) | wzorzec z 0.1.1, zmierzony na żywo 2026-12-02 |
| `browser/hooks/register.tsx` — zakresy 120–210 | `answerOf`, `describeOne`, `agent.offer`, `turn.complete` — tu wchodzi przejęcie raportu |
| `browser/hooks/describe.ts` — zakres 85–110 | `HAND_BACK_COPIES` i rekord `describe` |

Pliki duże czytasz zakresami poniżej 100 linii: na maszynie działa `relai-input-router`, który
streszcza większe odczyty. Polecenia Bash bez gołego `cd` (L-0298, L-0302); żadnego `node -e` ani
heredoka z backslashem — skrypt piszesz narzędziem Write. Testy i walidację modu uruchamiasz
binarką aplikacji `"$CLAUDE_CODE_EXECPATH"` (P-024, P-078): `claude` z PATH ma 2.1.323 i nie zna
`agent.report`.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Plan zaakceptowany 2026-12-02 (D-33): wariant A (pięć etapów, jedno wydanie w E5), wykonawca
  Opus 5.5; wariant techniczny A1 — `agent.report` z `{ consumed }` na typie describera. A2
  (`$.model.complete` bez subagenta) odrzucony: model pomocniczy nie przyjmuje obrazu (P-064).
- Wzorzec Research 0.1.1 jest punktem odniesienia: tekst z `agent.report` ma pierwszeństwo,
  `turn.complete` nie nadpisuje odpowiedzi pustą, raport innego typu agenta przechodzi `next(e)`.
- Rejestr liczy opis raz: `HAND_BACK_COPIES` znika (nie zostaje stałą równą 1).
- Wersji modu nie podbijasz — wydanie wyłącznie w E5. Opis w `plugin.json` i wpis marketplace
  dostają wymaganie silnika dopiero w E3, README Browsera — w tym etapie.
- Granica: Input Router i Effort — E2; README pozostałych modów, panel i Research — E3; raport
  wydania — E4; pomiar całości i wydanie — E5. Trybu `shrink` nie zmieniasz.

## Stan wyjściowy (co realnie zastajesz po akceptacji planu)

Wydane 2026-12-02: RelAI 3.9.1 (tag `v3.9.1` na `25bf6d8`), `relai-research` 0.1.1,
`relai-effort` 0.2.0; `relai-browser` 0.1.0 zainstalowany lokalnie w RelAI, ExpensesManager
i TargiKielce, włączony w `.claude/settings.local.json` tych projektów.

```
browser/hooks/register.tsx   describeOne: $.agent.spawn(describer) → answerOf czeka na turn.complete; agent.offer ukrywa typ
browser/hooks/describe.ts    HAND_BACK_COPIES = 2 (wiersz 93): rekord mnoży tokeny opisu przez 2
browser/hooks/*.test.ts      28 testów (describe, shrink, state)
browser/README.md            „zmierzono na Claude Code 2.1.325”; ograniczenie „describe bywa droższy niż obraz”
```

**Czego jeszcze nie ma:** hooka `agent.report` w Browserze, testu „raport describera nie wraca do
rodzica”, wymagania 2.1.332 w README Browsera. **Nie zmierzono:** czy `agent.report` przychodzi
dla subagenta uruchomionego wewnątrz hooka `tool.call` (budżet 10 s, Aneks E.3) tak samo jak dla
readera Research uruchomionego z komendy.

**Liczby wyjściowe testów** (FAKT 2026-12-02, binarka aplikacji 2.1.332): `browser` 28,
`research` 67 (+ `node --test` 7), `effort` 35.

Zasady do doczytania: 3, 4, 5, 13. Ryzyka etapu: R1, R2, R5, R6 (plan), C1 (dziennik).

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/POPRAWKI_MODOW/E1/`.** Wszystko tymczasowe
> powstaje tam; artefakt spoza projektu (kopia w `~/.claude/dev-mods/<sesja>/relai-browser`)
> wpisujesz do wpisu dziennika **z nazwy**.

0. **Bramka H1** w `STATUS.md`: rozstrzygnięta „tak” → dalej; „nie” albo otwarta → zatrzymaj się
   i zapytaj (wariant zastępczy z sekcji 9 planu to aneks, nie decyzja etapu).
1. **Testy najpierw** (`browser/hooks/*.test.ts`): raport typu describera → odpowiedź `{ consumed }`
   i tekst trafia do `describeOne`; raport innego typu → `next(e)` bez zmian; rekord `describe`
   liczy tokeny opisu raz. Czerwone przed kodem.
2. **`browser/hooks/register.tsx`**: hook `agent.report` (typ `DESCRIBER`), `turn.complete` bez
   nadpisywania pustą odpowiedzią, odpowiedź z `agent.report` kończy czekanie w `answerOf`.
3. **`browser/hooks/describe.ts`**: rekord bez mnożnika; `HAND_BACK_COPIES` usunięte razem
   z komentarzem.
4. **`browser/README.md`**: wymaganie Claude Code 2.1.332 (z powodem) i zdanie, że opis trafia do
   czatu raz, jako wynik narzędzia.
5. **Pomiar na kopii** (zasada 4, L-0338, L-0340): skill `plugin-authoring`, kopia `browser/` w
   `~/.claude/dev-mods/<sesja>/relai-browser`, zainstalowany `relai-browser@relai` wyłączony
   `--scope local` w RelAI (bramka manualna), `/relai-browser describe`, zrzut w przeglądarce
   wbudowanej. Liczysz wiadomości „Subagent hand-back” w transkrypcie głównej sesji (oczekiwane 0)
   i rekord `describe` (tokeny raz). Wynik do `docs/plany/POPRAWKI_MODOW/POMIAR_E1.md`. Po
   pomiarze: kopia usunięta, mod włączony, tryb `shrink` przywrócony; wiersz przywrócenia z datą.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt, który przeszedł, odhaczasz tu (`- [ ]` → `- [x]`) zaraz po sprawdzeniu, nie na końcu
etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Model sesji to Opus 5.5; `git status --short` przed pracą pokazuje tylko `.claude/launch.json`
      (inaczej — zatrzymaj się, R5).
- [ ] Bramka H1 rozstrzygnięta „tak” w `STATUS.md`.
- [ ] Liczby wyjściowe testów jak w „Stanie wyjściowym” (inna liczba → zatrzymaj się i zapytaj).
- [ ] Nowe testy czerwone przed kodem, zielone po; `"$CLAUDE_CODE_EXECPATH" plugin test browser`
      więcej niż 28, 0 porażek; dowód negatywny (zasada 3): mutacja `{ consumed }` → `next(e)`
      czerwieni test.
- [ ] `git grep -n HAND_BACK_COPIES` → 0 trafień (kontrola pozytywna: przed zmianą ≥ 1).
- [ ] `"$CLAUDE_CODE_EXECPATH" plugin validate browser` ✔; `research` i `effort` bez spadku liczby
      testów; `node core/tools/validate-adapters.js` → „spojne”; `sync-panel-core --check` zgodne.
- [ ] `POMIAR_E1.md`: 0 wiadomości „Subagent hand-back” po zrzucie w trybie `describe`, opis
      dotarł jako wynik narzędzia, rekord liczy opis raz; wiersz przywrócenia instalacji z datą.
- [ ] Granica: `git status --short` pokazuje wyłącznie `browser/**`,
      `docs/plany/POPRAWKI_MODOW/**` i dokumenty rytuału.
- [ ] Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E1/` przejrzany
      (`node .claude/relai/tools/clean-work.js raport`; katalog otwartego etapu raport pomija —
      wtedy `find`/`du`), skasowany po „tak”, liczby przed i po we wpisie; artefakty spoza katalogu
      (kopia w dev-mods) wypisane z nazwy z tym, co się z nimi stało.

Najtwardszy punkt to pomiar: test zielony nie dowodzi, że silnik wysyła `agent.report` dla
describera uruchomionego w hooku `tool.call`. Raport, który mimo hooka dotrze do czatu, albo opis,
który przestanie dochodzić — zatrzymaj się i pokaż go, zamiast łatać po cichu.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `STATUS.md`: E1 → `ZREALIZOWANY <data>`, E2 → `GOTOWY DO STARTU`, linia w dzienniku wdrożenia.
1a. Katalog roboczy E1 — raport, „tak”, skasowanie; liczby przed i po do wpisu z punktu 2.
2. `docs/DZIENNIK.md` — wpis wg `SPEC_DZIENNIK.md`, podpis `Autor: RelAI (Opus 5.5) + Lukasz`;
   przegląd tabeli ryzyk; lekcje do `docs/LEKCJE.md`, pułapki do `docs/PULAPKI.md`.
3. Bramki manualne w `STATUS.md` — pozycje „Do zrobienia przez człowieka” jako `OTWARTA` albo
   `ROZSTRZYGNIĘTA <data> — <jak>`.
4. `docs/STATE.md` i linia „Aktywny plan” w `CLAUDE.md`.
5. Wygeneruj `PROMPT_ETAP_2.md` wg `SPEC_PROMPT_ETAPU.md` i `stage-prompts.md`.
6. Propozycja commita: jeden, conventional, po angielsku. Bez `git push`.
