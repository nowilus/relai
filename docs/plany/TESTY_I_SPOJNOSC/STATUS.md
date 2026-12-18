# STATUS — plan TESTY_I_SPOJNOSC

Plan: [PLAN.html](PLAN.html) · Utworzony: 2026-12-18 · Status planu: **ZAAKCEPTOWANY 2026-12-18** · Model wykonawczy etapów: **Opus 5.5 w Claude Code**, świeże sesje wg `PROMPT_ETAP_N.md` (D-85; wybór Łukasza 2026-12-18 przeniesiony z planu ZAKRES_TESTOW, lista modeli `claude-code` z dnia 2026-11-10) · Wydania: 3.11.0 w E9, 3.12.0 w E12; mod `relai-input-router` w E2 · Zastępuje: [ZAKRES_TESTOW](../../archiwum/plany/ZAKRES_TESTOW/STATUS.md) (w archiwum, zero wykonanych etapów).

## Tabela etapów

| Etap | Nazwa | Status | Prompt | Uwagi |
|---|---|---|---|---|
| E1 | Mapa i narzędzie zakresu | ZREALIZOWANY 2026-12-18 | [PROMPT_ETAP_1.md](PROMPT_ETAP_1.md) | `SPEC_TESTY.md`, `test-scope.js`, `docs/TESTY.md` repo RelAI; `/effort high` |
| E2 | Mod: pliki instrukcji w całości | ZREALIZOWANY 2026-12-18 | [PROMPT_ETAP_2.md](PROMPT_ETAP_2.md) | wyjątek w `relai-input-router` (S10), własne wydanie modu; lista wzorców — decyzja Łukasza (sekcja 9 planu) |
| E3 | Pierwszeństwo i stanowisko pomiaru | GOTOWY DO STARTU | [PROMPT_ETAP_3.md](PROMPT_ETAP_3.md) | wymaga brzmienia reguły pierwszeństwa i limitu sesji pomiarowych (sekcja 9 planu); pomiar bazowy na czterech modelach; `/effort high` |
| E4 | Reguła zakresu w Claude Code | OCZEKUJE | — | zdanie hooka, `done-check`, `debugging`, profile, aneks D-25, odwołania do D-80 (S14); pomiar 3 na 3 na czterech modelach; `/effort high` |
| E5 | Hooki: ostrzeżenie i fałszywe alarmy | OCZEKUJE | — | piąty nawyk `bash-guard` (ostrzega, nie blokuje — D-41); poprawka `doc-sync-reminder` (S4) |
| E6 | Prompty etapów | OCZEKUJE | — | sekcja „Weryfikacja”, bramka modelu po klasie (S7), lektura na start (S8), przykłady (S13), `stage-closing` |
| E7 | Załoga | OCZEKUJE | — | wymaga akceptacji listy prefiksów Bash (sekcja 9 planu); AUTONOMIA (S5), jedno źródło ról (S12), S6, S15; `/effort high` |
| E8 | Codex | OCZEKUJE | — | próba hooka w żywym Codeksie (bramka manualna); zakres i pierwszeństwo w `adapters/codex/AGENTS.md` |
| E9 | Migracja, dokumenty, wydanie 3.11.0 | OCZEKUJE | — | pilot w ExpensesManager (bramka manualna); numer wydania — decyzja Łukasza |
| E10 | Modele: lista, effort, nakładka | OCZEKUJE | — | S1, S2, S3, S9; pole punktu startowego `effort`; zgoda na odczyt stron dostawcy (sekcja 9 planu); `/effort high` |
| E11 | Kolizje z otoczeniem | OCZEKUJE | — | `env-collisions.js`, sekcja w `/relai-audit`, strona zgodności; lista sygnałów i zgoda na odczyt katalogu użytkownika (sekcja 9 planu) |
| E12 | Wydanie 3.12.0 i zamknięcie | OCZEKUJE | — | test skoku 3.10.0 → 3.12.0; aneks do LEKKA_INSTALACJA; lista propozycji porządków w `~/.claude` |

## Bramki manualne

- **Lista wzorców plików instrukcji dla modu `relai-input-router` i numer jego wydania (plan, sekcja 9; krok ⚑ na starcie E2)** · źródło: wpis dziennika 2026-12-18 (E1) · **ROZSTRZYGNIĘTA 2026-12-18** — decyzja Łukasza w kroku ⚑ E2: do tego, co już wraca z rdzenia, dochodzą pliki `.md` w katalogach `commands/` i `agents/` (w dowolnym miejscu: projekt, `~/.claude/`, pamięć podręczna pluginów) oraz pliki `.md` pod `.claude/rules/`; pliki kodu w takich katalogach dalej dostają notatki; lista mieszka w modzie (`input-router/hooks/route.ts`), pod wyłącznikiem modu; wydanie modu `0.2.0`
- **Luka mapy `docs/TESTY.md`: czy dopisać `adapters/**` do źródeł sekcji „Strona”** · źródło: wpis dziennika 2026-12-18 (E1) · **OTWARTA**
- **Restart aplikacji desktop dla sesji otwartych przed `plugin update` modu `relai-input-router` 0.2.0, które nie dostały `/reload-plugins` (P-005)** · źródło: wpis dziennika 2026-12-18 (E2) · **OTWARTA**
- **Brzmienie reguły pierwszeństwa RelAI i limit sesji pomiarowych (plan, sekcja 9; krok ⚑ na starcie E3)** · źródło: wpis dziennika 2026-12-18 (E2) · **OTWARTA**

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
