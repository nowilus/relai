# STATUS — plan POPRAWKI_MODOW

Plan: [PLAN.html](PLAN.html) · Utworzony: 2026-12-02 · Status planu: **ZAAKCEPTOWANY 2026-12-02** · Model
wykonawczy etapów: **Opus 5.5 w Claude Code**, świeże sesje wg `PROMPT_ETAP_N.md` (D-85; wybór
Łukasza 2026-12-02 zamiast Codeksa, lista modeli `claude-code` z dnia 2026-11-10) · Wydanie: jedno,
w E5.

## Tabela etapów

| Etap | Nazwa | Status | Prompt | Uwagi |
|---|---|---|---|---|
| E1 | Browser bez hand-backu | GOTOWY DO STARTU | [PROMPT_ETAP_1.md](PROMPT_ETAP_1.md) | H1 rozstrzygnięta 2026-12-02: wymaganie 2.1.332 przyjęte |
| E2 | Input Router i Effort | OCZEKUJE | — | |
| E3 | Porządki | OCZEKUJE | — | |
| E4 | Skrót raportu wydania | OCZEKUJE | — | zamyka P-077 |
| E5 | Pomiar i wydanie | OCZEKUJE | — | jeden pomiar na żywo, `/relai-release` |

## Bramki manualne

- E1 — H1: czy `relai-browser` może wymagać Claude Code 2.1.332 (starszy silnik nie wczyta modu,
  także zmniejszania zrzutów) — ROZSTRZYGNIĘTA 2026-12-02 — Łukasz: „Tak, 2.1.332”; wariant A1
  (`agent.report`), wymaganie w README i opisach modu.
- E1 — wyłączenie zainstalowanego `relai-browser` w RelAI na czas pomiaru kopii w dev-mods
  i włączenie po pomiarze (L-0340) — OTWARTA.
- E2 — pomiar stopki `relai-effort` na żywo (zrzut człowieka albo odczyt w sesji) — OTWARTA.
- E5 — numery wersji przy wydaniu (H2) i każdy krok zewnętrzny `/relai-release` — OTWARTA.

## Dziennik wdrożenia

- 2026-12-02 — plan utworzony po wydaniu 3.9.1 (pomiary POMIAR_E10 nr 23 i 26); zakres z wywiadu:
  rdzeń (Browser, Input Router, Effort, README) + P-077 + drobne LOW; poza zakresem film
  i uwagi ścisłego TypeScriptu. Czeka na akceptację.
- 2026-12-02 — plan zaakceptowany przez Łukasza („Akceptuję”) bez poprawek; `PROMPT_ETAP_1.md`
  wygenerowany, E1 gotowy do startu po rozstrzygnięciu H1.
