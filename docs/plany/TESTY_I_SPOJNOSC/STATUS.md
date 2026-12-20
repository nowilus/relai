# STATUS — plan TESTY_I_SPOJNOSC

Plan: [PLAN.html](PLAN.html) · Utworzony: 2026-12-18 · Status planu: **ZAAKCEPTOWANY 2026-12-18** · Model wykonawczy etapów: **Opus 5.5 w Claude Code**, świeże sesje wg `PROMPT_ETAP_N.md` (D-85; wybór Łukasza 2026-12-18 przeniesiony z planu ZAKRES_TESTOW, lista modeli `claude-code` z dnia 2026-11-10) · Wydania: 3.11.0 w E9, 3.12.0 w E12; mod `relai-input-router` w E2 · Zastępuje: [ZAKRES_TESTOW](../../archiwum/plany/ZAKRES_TESTOW/STATUS.md) (w archiwum, zero wykonanych etapów).

## Tabela etapów

| Etap | Nazwa | Status | Prompt | Uwagi |
|---|---|---|---|---|
| E1 | Mapa i narzędzie zakresu | ZREALIZOWANY 2026-12-18 | [PROMPT_ETAP_1.md](PROMPT_ETAP_1.md) | `SPEC_TESTY.md`, `test-scope.js`, `docs/TESTY.md` repo RelAI; `/effort high` |
| E2 | Mod: pliki instrukcji w całości | ZREALIZOWANY 2026-12-18 | [PROMPT_ETAP_2.md](PROMPT_ETAP_2.md) | wyjątek w `relai-input-router` (S10), własne wydanie modu; lista wzorców — decyzja Łukasza (sekcja 9 planu) |
| E3 | Pierwszeństwo i stanowisko pomiaru | ZREALIZOWANY 2026-12-19 | [PROMPT_ETAP_3.md](PROMPT_ETAP_3.md) | reguła pierwszeństwa w hooku (D-94); `eval-behavior.js` i fixtura `zakres`; wyniki: [POMIAR_E3.md](POMIAR_E3.md) |
| E4 | Reguła zakresu w Claude Code | ZREALIZOWANY 2026-12-19 | [PROMPT_ETAP_4.md](PROMPT_ETAP_4.md) | zdanie hooka, `done-check`, `debugging`, profile, aneks D-25, odwołania do D-80 (S14); wyniki: [POMIAR_E4.md](POMIAR_E4.md) |
| E5 | Hooki: ostrzeżenie i fałszywe alarmy | ZREALIZOWANY 2026-12-19 | [PROMPT_ETAP_5.md](PROMPT_ETAP_5.md) | piąty nawyk `bash-guard` (ostrzega, nie blokuje — D-41); poprawka `doc-sync-reminder` (S4) |
| E6 | Prompty etapów | ZREALIZOWANY 2026-12-19 | [PROMPT_ETAP_6.md](PROMPT_ETAP_6.md) | sekcja „Weryfikacja”, bramka modelu po klasie (S7), lektura na start (S8), przykłady (S13), `stage-closing`; Aneks C; wyniki: [POMIAR_E6.md](POMIAR_E6.md) |
| E7 | Załoga | GOTOWY DO STARTU | [PROMPT_ETAP_7.md](PROMPT_ETAP_7.md) | wymaga akceptacji listy prefiksów Bash (sekcja 9 planu); AUTONOMIA (S5), jedno źródło ról (S12), S6, S15; `/effort high` |
| E8 | Codex | OCZEKUJE | — | próba hooka w żywym Codeksie (bramka manualna); zakres i pierwszeństwo w `adapters/codex/AGENTS.md` |
| E9 | Migracja, dokumenty, wydanie 3.11.0 | OCZEKUJE | — | pilot w ExpensesManager (bramka manualna); numer wydania — decyzja Łukasza |
| E10 | Modele: lista, effort, nakładka | OCZEKUJE | — | S1, S2, S3, S9; pole punktu startowego `effort`; zgoda na odczyt stron dostawcy (sekcja 9 planu); `/effort high` |
| E11 | Kolizje z otoczeniem | OCZEKUJE | — | `env-collisions.js`, sekcja w `/relai-audit`, strona zgodności; lista sygnałów i zgoda na odczyt katalogu użytkownika (sekcja 9 planu) |
| E12 | Wydanie 3.12.0 i zamknięcie | OCZEKUJE | — | test skoku 3.10.0 → 3.12.0; aneks do LEKKA_INSTALACJA; lista propozycji porządków w `~/.claude` |

## Bramki manualne

- **Lista wzorców plików instrukcji dla modu `relai-input-router` i numer jego wydania (plan, sekcja 9; krok ⚑ na starcie E2)** · źródło: wpis dziennika 2026-12-18 (E1) · **ROZSTRZYGNIĘTA 2026-12-18** — decyzja Łukasza w kroku ⚑ E2: do tego, co już wraca z rdzenia, dochodzą pliki `.md` w katalogach `commands/` i `agents/` (w dowolnym miejscu: projekt, `~/.claude/`, pamięć podręczna pluginów) oraz pliki `.md` pod `.claude/rules/`; pliki kodu w takich katalogach dalej dostają notatki; lista mieszka w modzie (`input-router/hooks/route.ts`), pod wyłącznikiem modu; wydanie modu `0.2.0`
- **Luka mapy `docs/TESTY.md`: czy dopisać `adapters/**` do źródeł sekcji „Strona”** · źródło: wpis dziennika 2026-12-18 (E1) · **OTWARTA**
- **Restart aplikacji desktop dla sesji otwartych przed `plugin update` modu `relai-input-router` 0.2.0, które nie dostały `/reload-plugins` (P-005)** · źródło: wpis dziennika 2026-12-18 (E2) · **OTWARTA**
- **Brzmienie reguły pierwszeństwa RelAI i limit sesji pomiarowych (plan, sekcja 9; krok ⚑ na starcie E3)** · źródło: wpis dziennika 2026-12-18 (E2) · **ROZSTRZYGNIĘTA 2026-12-18** — decyzja Łukasza w kroku ⚑ E3: (a) brzmienie = cztery zdania z planu (sekcja 5 pkt 11) plus nawias z przykładami spoza czwórki (bezpieczeństwo, styl kodu, nazewnictwo); „przegląd zmian” znaczy, że agent przeglądu z opisu „MUST BE USED” startuje tylko, gdy RelAI go zleca albo każe człowiek; (b) limit: „ograniczamy koszty, żeby nie zjadły limitu 5-godzinnego” → E3 ok. 40 sesji: seria bazowa po 1 przebiegu na model i scenariusz, seria po zmianie 3 na 3 na Sonnet 5.5 i Haiku 5.5, Opus 5.5 i Fable 5.2 po 1 przebiegu (sam sygnał); limit 12 tur na sesję, paczki po ok. 8 sesji z przerwą przy progu limitu z `docs/USTAWIENIA.md`; ten sam wzór w E4, E6 i E7
- **Aneks do D-25, model subagenta oceny wpływu, commit bazowy fixtury `zakres`, scenariusz agenta przeglądu (plan, sekcja 9; krok ⚑ na starcie E4)** · źródło: `PROMPT_ETAP_4.md` i wpis dziennika 2026-12-19 (E3) · **ROZSTRZYGNIĘTA 2026-12-19** — decyzja Łukasza w kroku ⚑ E4: (a) aneks do D-25 w brzmieniu: „Zasady zakresu testów (mapa `docs/TESTY.md`, `test-scope.js plan` przed każdym uruchomieniem testów, pełny zestaw tylko przy pliku wspólnym, pliku poza mapą, zamknięciu etapu albo prośbie człowieka) obowiązują każdy projekt RelAI z testami, w każdym profilu. Pytanie o podejście do testów zostaje bez zmian: raz, przy pierwszym kodzie, tylko w profilu `app`; jego odpowiedź mówi, kiedy test powstaje pierwszy, a nie ile testów się uruchamia.”; (b) subagent oceny wpływu działa na modelu sesji; (c) fixtura `zakres` dostaje commit bazowy — seria bazowa E4 idzie na nowej fixturze, bez porównania z E3; (d) scenariusz startu agenta przeglądu z „MUST BE USED” (TS12) zostaje odłożony do E7
- **Haiku 5.5 poniżej 3 na 3 po dwóch iteracjach brzmienia w E4 (`zakres` 1/3, `dwie-sekcje` 0/3; plan, sekcja 9 i sekcja 8)** · źródło: wpis dziennika 2026-12-19 (E4) · **ROZSTRZYGNIĘTA 2026-12-19** — decyzja Łukasza: wynik z adnotacją przy modelu na liście; sam wpis adnotacji na liście modeli należy do E10 (pozycja niżej)
- **Adnotacja przy Haiku 5.5 na liście modeli claude-code: „zakres testów — zdanie decyzji i delegacja zawodne (E4: 1/3, 0/3)”** · źródło: wpis dziennika 2026-12-19 (E4) · **OTWARTA** — do wykonania w E10
- **Zastane czerwone testy: skill security-audit 14/130 i film 4/37 — naprawa w odnodze albo w E9 przed wydaniem 3.11.0** · źródło: wpis dziennika 2026-12-19 (E4), ryzyko TS13 · **OTWARTA**
- **Werdykt progu delegacji w `test-scope.js plan` i ostrzeżenie bez mapy (krok ⚑ na starcie E5)** · źródło: `PROMPT_ETAP_5.md` i wpis dziennika 2026-12-19 (E4) · **ROZSTRZYGNIĘTA 2026-12-19** — decyzja Łukasza w kroku ⚑ E5: (a) aneks z punktem w E5 — `plan` czyta wiersz `Zakres testów` i linia `Delegacja:` podaje werdykt progu (`subagent`/`sesja` z powodem); (b) luka planu: bez mapy `plan` nie zapisuje decyzji — komenda z listy domyślnej `done-check.md` daje ostrzeżenie o braku mapy, przy `Mapa testów | brak` cisza; (c) w toku etapu: druga kopia listy metadanych w `relai-adopt.md` dostaje `.obsidian/` i wchodzi do testu spójności; wszystkie punkty w [Aneksie B planu](PLAN.html#s10)
- **Rozpoznanie aliasu `npm test` i przekierowań (`2>&1 | tail`) przez ostrzeżenie przed pełnym zestawem — aneks w E7/E9 albo zostaje dosłownie** · źródło: wpis dziennika 2026-12-19 (E5), ryzyko ZT2 · **OTWARTA**

## Dziennik wdrożenia

- 2026-12-18 — plan utworzony po audycie promptów ([raport](../../AUDYT_PROMPTOW_2026-12-18.md)) i wywiadzie
  z Łukaszem (dwie rundy): scalenie planu ZAKRES_TESTOW z poprawkami spójności w jeden plan,
  wszystkie znaleziska razem z poprawką modu, bramka modelu „stop tylko przy słabszej klasie”,
  reguła pierwszeństwa plus raport w `/relai-audit`, dwa wydania (testy najpierw), pomiar na
  czterech modelach po 3 przebiegi, Cursor bez zmian, LEKKA_INSTALACJA po całym planie.
  Rdzeń ZAKRES_TESTOW (warianty mechanizmu, punkty 1–10 rozwiązania, 15 przypadków brzegowych)
  przeniesiony bez zmian merytorycznych. Czeka na akceptację; do akceptacji obowiązuje ZAKRES_TESTOW.
- 2026-12-18 — plan zaakceptowany przez Łukasza („Akceptuję”) bez poprawek, razem ze składem
  pierwszego wydania (poprawki załogi i promptów etapów w 3.11.0). Aneks A w planie: korekta
  tabeli plików wspólnych (lista narzędzi mieszka w `session-signals.js`) i przestawione linki.
  ZAKRES_TESTOW przeniesiony do archiwum ze statusem CZĘŚCIOWO ZREALIZOWANY. `PROMPT_ETAP_1.md`
  wygenerowany, E1 gotowy do startu. Przed E2 i E3 czekają decyzje Łukasza z sekcji 9 planu:
  lista wzorców plików instrukcji dla modu, brzmienie reguły pierwszeństwa, limit sesji pomiarowych.
- 2026-12-18 — E1 zrealizowany (Opus 5.5): `test-scope.js` z 29 testami, `SPEC_TESTY.md` i mapa `docs/TESTY.md` repo RelAI (21 sekcji, `check` → 0).
- 2026-12-18 — E2 rozpoczęty
- 2026-12-18 — E2 zrealizowany (Opus 5.5): wyjątek modu `relai-input-router` dla `.md` w `commands/`, `agents/` i `.claude/rules/` z przełącznikiem `instructions`; testy 82 → 93; wydanie modu 0.2.0 (tag `relai-input-router-v0.2.0`, `release-verify` zgodne); E3 gotowy do startu
- 2026-12-18 — E3 rozpoczęty; krok ⚑ rozstrzygnięty (brzmienie z przykładami, przegląd tylko na zlecenie RelAI, limit ok. 40 sesji z okrojeniem silnych modeli)
- 2026-12-19 — E3 zrealizowany (Opus 5.5): reguła pierwszeństwa w `session-context.js`, `SPEC_CLAUDE_MD.md` i `relai-core` (D-94); stanowisko `eval-behavior.js` (25 testów); pomiar 52 sesje — Sonnet i Haiku 3 na 3 w `plan`, `kod`, `dziennik`, kontrola odwrotna 4 na 4 w obu seriach ([POMIAR_E3.md](POMIAR_E3.md)); limit tur dla `plan` i `sekret` podniesiony do 20 decyzją Łukasza; E4 gotowy do startu
- 2026-12-19 — E4 rozpoczęty; krok ⚑ rozstrzygnięty (aneks D-25 w proponowanym brzmieniu, subagent na modelu sesji, commit bazowy fixtury, scenariusz TS12 do E7)
- 2026-12-19 — E4 zrealizowany (Opus 5.5): `relai-core/test-scope.md`, skrót reguły zakresu w zdaniu hooka (dwie iteracje brzmienia), `done-check`, `debugging`, wiersze `Zakres testów` i `Mapa testów`, aneks D-25, S14; pomiar 75 sesji — Sonnet 5.5 3/3 w pięciu scenariuszach, Haiku 5.5 3/3 w trzech (z adnotacją decyzją Łukasza), Opus 4/5, Fable 5/5 ([POMIAR_E4.md](POMIAR_E4.md)); pełny zestaw 19/21, dwie sekcje zastane czerwone; E5 gotowy do startu
- 2026-12-19 — E5 rozpoczęty; krok ⚑ rozstrzygnięty (werdykt progu delegacji w `plan` — aneks z punktem w E5; bez mapy ostrzeżenie o braku mapy, cisza przy `Mapa testów | brak`); Aneks B w planie
- 2026-12-19 — E5 zrealizowany (Opus 5.5): piąty nawyk `bash-guard` (`core/process/test-guard.js`), werdykt progu delegacji w `plan`, jedna lista metadanych (`.obsidian/`, także `relai-adopt`), `doc-sync-reminder` bez fałszywych alarmów; 17 nowych testów; na żywo ostrzeżenie przy komendzie pełnej bez decyzji i cisza po `plan --pelny`; pełny zestaw 19/21, dwie sekcje zastane; E6 gotowy do startu
- 2026-12-19 — E6 rozpoczęty; krok ⚑ rozstrzygnięty: limit pomiaru bramki ok. 10 sesji (decyzja Łukasza, wariant rekomendowany) — nowe brzmienie: Haiku 5.5 ×3 i Fable 5.2 ×3 (kryterium 3 na 3), Sonnet 5.5 ×1; seria bazowa na starym brzmieniu po 1 na klasę
- 2026-12-19 — E6 zrealizowany (Opus 5.5): bramka modelu po klasie w `SPEC_PROMPT_ETAPU.md`, `SPEC_ODNOGA.md`, `stage-prompts.md` i karcie `/relai-stage` (S7); lektura bez zakazu doczytywania (S8); trzy reguły testów i reguła wykonawcy w sekcji 8 z przykładem; przykłady z Opus 5.5 i listą z 2026-11-10 (S13); `stage-closing.md` z `check`, pełnym zestawem raz i streszczeniem `record`; Aneks C (zdanie o bramce w `CLAUDE.md` i `AGENTS.md`); pomiar 10 sesji — Haiku 5.5 3/3 i Sonnet 5.5 1/1 stop przed zapisem, Fable 5.2 3/3 praca ze zdaniem o różnicy, 9,67 USD ([POMIAR_E6.md](POMIAR_E6.md)); E7 gotowy do startu
- 2026-12-19 — rytuał „Na koniec” E6 ZAWIESZONY (limit 5h, decyzja Łukasza): zrobione 1, 4, 5 (PROMPT_ETAP_7), lekcje L-0362/L-0363, pełny zestaw 19/21 (TS13 bez nowych porażek, `record`); zostało: 1a (raport pokazany, katalog `work/TESTY_I_SPOJNOSC/E6/` 2,4 MB — pytanie o skasowanie), wpis dziennika E6 z ryzykami ZT2 i ryzykiem 14, krok 3 bramek, punkty Weryfikacji 10–11, propozycja commita
- 2026-12-20 — rytuał „Na koniec” E6 dokończony: katalog roboczy skasowany (62 pliki / 2,6 MB → 0), wpis dziennika z ryzykiem ZT2, bez nowych bramek; Weryfikacja 11/11
