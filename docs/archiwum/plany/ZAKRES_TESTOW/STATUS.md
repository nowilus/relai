# STATUS — plan ZAKRES_TESTOW

Plan: [PLAN.html](PLAN.html) · Utworzony: 2026-12-18 · Status planu: **CZĘŚCIOWO ZREALIZOWANY 2026-12-18** — zastąpiony przed startem E1 planem [TESTY_I_SPOJNOSC](../../../plany/TESTY_I_SPOJNOSC/STATUS.md), który przejmuje go w całości i łączy z wynikami audytu promptów; żaden etap nie został wykonany · Model wykonawczy etapów: **Opus 5.5 w Claude Code**, świeże sesje wg `PROMPT_ETAP_N.md` (D-85; wybór Łukasza 2026-12-18, lista modeli `claude-code` z dnia 2026-11-10) · Wydanie: jedno, w E6.

## Tabela etapów

| Etap | Nazwa | Status | Prompt | Uwagi |
|---|---|---|---|---|
| E1 | Mapa i narzędzie zakresu | GOTOWY DO STARTU | [PROMPT_ETAP_1.md](PROMPT_ETAP_1.md) | `SPEC_TESTY.md`, `test-scope.js`, `docs/TESTY.md` repo RelAI; `/effort high` |
| E2 | Reguła w Claude Code | OCZEKUJE | — | zdanie hooka, `done-check`, `debugging`, profile, aneks D-25; pomiar świeżymi sesjami; `/effort high` |
| E3 | Hook ostrzegający | OCZEKUJE | — | piąty nawyk `bash-guard`, ostrzega i nie blokuje (D-41) |
| E4 | Prompty etapów i załoga | OCZEKUJE | — | wymaga akceptacji listy prefiksów Bash (sekcja 9 planu) |
| E5 | Codex | OCZEKUJE | — | próba hooka w żywym Codeksie (bramka manualna) |
| E6 | Migracja, dokumenty, wydanie | OCZEKUJE | — | pilot w ExpensesManager (bramka manualna); numer wydania — decyzja Łukasza |

## Dziennik wdrożenia

- 2026-12-18 — plan utworzony po wywiadzie z Łukaszem (dwie rundy): mapa w `docs/TESTY.md`,
  reguły + narzędzie zakresu + hook ostrzegający, dowód przebiegu w pliku lokalnym i w dzienniku,
  zasady dla każdego projektu z testami (aneks do D-25), migracja „update + szkic przy pierwszym
  kodzie”, Claude Code i Codex bez Cursora, przed LEKKA_INSTALACJA; Opus 5.5. Czeka na akceptację.
- 2026-12-18 — plan zaakceptowany przez Łukasza („Akceptuję”) bez poprawek; `PROMPT_ETAP_1.md`
  wygenerowany, E1 gotowy do startu.
- 2026-12-18 — odchylenie fundamentalne: po audycie promptów Łukasz zdecydował scalić ten plan
  z poprawkami spójności w jeden nowy plan zamiast aneksu. Plan TESTY_I_SPOJNOSC zaakceptowany
  tego samego dnia; ten folder przeniesiony do archiwum (D-18). Dowiezione: nic — zero etapów.
  Przeniesione do nowego planu bez zmian merytorycznych: warianty mechanizmu, punkty 1–10
  rozwiązania, 15 przypadków brzegowych, zakres wszystkich sześciu etapów (nowe numery: E1, E4,
  E5, E6 i E7, E8, E9). `PROMPT_ETAP_1.md` w tym folderze nie jest uruchamiany — obowiązuje
  prompt w folderze nowego planu. Statusy w tabeli wyżej zostają jako zapis stanu z chwili
  zastąpienia.
