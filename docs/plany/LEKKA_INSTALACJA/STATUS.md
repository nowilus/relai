# STATUS — plan LEKKA_INSTALACJA

Plan: [PLAN.html](PLAN.html) · Utworzony: 2026-12-03 · Status planu: **ZAAKCEPTOWANY 2026-12-03** · Model
wykonawczy etapów: **Opus 5.5 w Claude Code**, świeże sesje wg `PROMPT_ETAP_N.md` (D-85; wybór
Łukasza 2026-12-03, lista modeli `claude-code` z dnia 2026-11-10) · Wydanie: jedno, w E5.

## Tabela etapów

| Etap | Nazwa | Status | Prompt | Uwagi |
|---|---|---|---|---|
| E1 | Pomiar przejścia (bramka) | GOTOWY DO STARTU | [PROMPT_ETAP_1.md](PROMPT_ETAP_1.md) | wynik „nie przechodzi” zatrzymuje plan |
| E2 | Sprzątanie cache | OCZEKUJE | — | grupa w `/relai-clean` + przycisk w kokpicie `relai-mods` |
| E3 | Przenosiny i narzędzia repo | OCZEKUJE | — | `git mv` do `plugin/`, mapa, walidator, `pre-push`, CI |
| E4 | Codex i Cursor | OCZEKUJE | — | pomiar na żywo w Codeksie (bramka manualna) |
| E5 | Dokumenty i wydanie | OCZEKUJE | — | numer wydania — decyzja Łukasza (sekcja 9 planu) |

## Dziennik wdrożenia

- 2026-12-03 — plan utworzony po wywiadzie z Łukaszem (G1 z „Co dalej”): wariant B (podkatalog
  `plugin/`), narzędzie sprzątania cache w `/relai-clean` i kokpicie, tylko wersje niewskazywane
  przez żaden wpis, pomiar Codeksa na żywo, żywe dokumenty przepięte, historia bez zmian; Opus 5.5.
  Czeka na akceptację.
- 2026-12-03 — plan zaakceptowany przez Łukasza („Akceptuję”) bez poprawek; `PROMPT_ETAP_1.md`
  wygenerowany, E1 gotowy do startu.
