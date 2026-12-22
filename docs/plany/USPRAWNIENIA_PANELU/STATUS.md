# STATUS — plan USPRAWNIENIA_PANELU

Plan: [PLAN.html](PLAN.html) · Utworzony: 2026-12-22 · Status planu: **ZAAKCEPTOWANY 2026-12-22** · Model
wykonawczy etapów: **Opus 5.6 w Claude Code** (klasa `strong`), świeże sesje wg `PROMPT_ETAP_N.md`
· Baza: tag `relai-panel-v0.25.0`, commit `73be2af` · Wydania: trzy, w E2, E6 i E7.

## Tabela etapów

| Etap | Nazwa | Status | Prompt | Uwagi |
|---|---|---|---|---|
| E1 | Klikanie i komunikaty | ZREALIZOWANY 2026-12-22 | [PROMPT_ETAP_1.md](PROMPT_ETAP_1.md) | niewydany, wychodzi z E2 |
| E2 | Dane, cennik i szybkość | W TOKU | [PROMPT_ETAP_2.md](PROMPT_ETAP_2.md) | wydanie 1: panel i cztery mody ze wspólnym cennikiem |
| E3 | Próba na żywo i wzór | OCZEKUJE | — | bramka: Łukasz wybiera odmianę wzoru |
| E4 | Rama panelu | OCZEKUJE | — | podział `register.tsx` osobnym commitem |
| E5 | „Teraz” i Komendy | OCZEKUJE | — | — |
| E6 | Koszty, Dokumenty, Mapa, Pomoc | OCZEKUJE | — | wydanie 2 |
| E7 | Angielski i zamknięcie | OCZEKUJE | — | wydanie 3 |

Materiał źródłowy: [możliwości aplikacji](ROZPOZNANIE/A_mozliwosci.md), [wygoda](ROZPOZNANIE/B_ux.md),
[kod](ROZPOZNANIE/C_kod.md). Numery K i U z planu to punkty C1 i B3 tych raportów.

## Bramki manualne

- **Zgoda na pobranie Claude Code 2.1.295 do katalogu roboczego** · źródło: wpis dziennika 2026-12-22 (plan) ·
  **ROZSTRZYGNIĘTA 2026-12-22 — „Tak, pobierz (Rekomendowane)”**, folder `cli-2.1.295/` zostaje do końca planu

## Dziennik wdrożenia

- 2026-12-22 — plan utworzony po trzech przeglądach i dwóch rundach wywiadu z Łukaszem: przebudowa z zakładką
  „Teraz”, zgodność ze starszymi wersjami, angielski na końcu, przed LEKKA_INSTALACJA. Czeka na akceptację.
- 2026-12-22 — plan zaakceptowany przez Łukasza („Akceptuję”) bez poprawek; `PROMPT_ETAP_1.md` wygenerowany,
  E1 gotowy do startu.
- 2026-12-22 — E1 rozpoczęty.
- 2026-12-22 — E1 zamknięty: 15 punktów zakresu, 49 nowych testów kliknięć, pełny zestaw 2540 testów bez porażek (Film
  pominięty za zgodą). Próba na żywo przechodzi do E2, po wydaniu 1.
- 2026-12-22 — E2 rozpoczęty.
