# STATUS — plan SLOWNIK_RZEMIOSLA

Plan: [PLAN.html](PLAN.html) · Utworzony: 2026-12-28 · Status planu: **ZREALIZOWANY 2026-12-28** · Model wykonawczy etapów: **Opus 5.6 w Claude Code** (klasa `strong`, D-85), świeże sesje wg `PROMPT_ETAP_N.md` · Kolejność: po całym planie NOWY_WYGLAD, przed LEKKA_INSTALACJA (wybór Łukasza 2026-12-28)

## Tabela etapów

| Etap | Nazwa | Status | Prompt | Uwagi |
|---|---|---|---|---|
| E1 | Próba w trzech narzędziach | ZREALIZOWANY 2026-12-28 | [PROMPT_ETAP_1.md](PROMPT_ETAP_1.md) | bramka przeszła, wynik w [POMIAR_E1.md](POMIAR_E1.md); Cursor niesprawdzony |
| E2 | Skill w repo i kopia w projekcie | ZREALIZOWANY 2026-12-28 | [PROMPT_ETAP_2.md](PROMPT_ETAP_2.md) | niewydany; worktree z aplikacji desktop do sprawdzenia w E5 |
| E3 | Jedno pytanie i przełącznik | ZREALIZOWANY 2026-12-28 | [PROMPT_ETAP_3.md](PROMPT_ETAP_3.md) | aneks do D-20; pytanie po udanej adopcji niesprawdzone na żywo; niewydany |
| E4 | Pomiar samoczynnego włączania | ZREALIZOWANY 2026-12-28 | [PROMPT_ETAP_4.md](PROMPT_ETAP_4.md) | wynik w [POMIAR_E4.md](POMIAR_E4.md); w Codeksie poniżej progu, przyjęte przez Łukasza; Cursor niesprawdzony |
| E5 | Wydanie i porządek u Łukasza | ZREALIZOWANY 2026-12-28 | [PROMPT_ETAP_5.md](PROMPT_ETAP_5.md) | wydania 4.2.0 i 4.2.1 (Aneks A); prywatna kopia usunięta; Cursor niesprawdzony |

## Bramki manualne

- **Worktree utworzony przez aplikację desktop: czy skill jest na liście** · źródło: wpis dziennika 2026-12-28 (E1) · **ROZSTRZYGNIĘTA 2026-12-28** — w 4.2.0 nie było go na liście, w wydanej 4.2.1 jest od pierwszej tury (linia w `.worktreeinclude`, Aneks A; jedna sesja)
- **Cursor na żywo: które katalogi czyta i czy pokazuje dwie pozycje** · źródło: wpis dziennika 2026-12-28 (E1) · **ZOSTAWIONA OTWARTA 2026-12-28** decyzją Łukasza („Zostaw otwartą w STATE”): pozycja w `docs/STATE.md`, „Co dalej”; README mówi „niesprawdzone w Cursorze”
- **Kto mierzy Cursora: Łukasz w aplikacji czy sesja przez CLI `agent` po zalogowaniu** · źródło: wpis dziennika 2026-12-28 (E3) · **ROZSTRZYGNIĘTA 2026-12-28** — nikt, Cursor pominięty w E4 decyzją Łukasza
- **Codex poniżej progu (`craft-p6` 1 z 3)** · źródło: wpis dziennika 2026-12-28 (E4) · **ROZSTRZYGNIĘTA 2026-12-28** — wynik przyjęty przez Łukasza, bez hooka; README w E5 mówi, że w Codeksie skill można wywołać nazwą `$craft-anchors`

## Dziennik wdrożenia

- 2026-12-28 — plan utworzony po dwóch rundach wywiadu z Łukaszem; czeka na akceptację.
- 2026-12-28 — plan ZAAKCEPTOWANY przez Łukasza („Akceptuję plan”) bez poprawek; `PROMPT_ETAP_1.md` wygenerowany.
- 2026-12-28 — E1 rozpoczęty.
- 2026-12-28 — E1 ZREALIZOWANY: z `reloadSkills` kopia działa w pierwszej turze Claude Code (6 z 6), w Codeksie od następnej tury; Cursor pominięty decyzją Łukasza. `PROMPT_ETAP_2.md` wygenerowany.
- 2026-12-28 — E2 rozpoczęty.
- 2026-12-28 — E2 ZREALIZOWANY: wiersz „włączony” kładzie kopię skilla w projekcie, „wyłączony” ją usuwa, cudzy skill zostaje nietknięty. `PROMPT_ETAP_3.md` wygenerowany.
- 2026-12-28 — E3 rozpoczęty.
- 2026-12-28 — E3 ZREALIZOWANY: jedno pytanie o słownik na projekt, dwie frazy i przycisk w „Pomocy”; pytanie po udanej adopcji ma tylko test tekstu. `PROMPT_ETAP_4.md` wygenerowany.
- 2026-12-28 — E4 rozpoczęty; Cursor pominięty decyzją Łukasza („Start, bez Cursora”).
- 2026-12-28 — E4 ZREALIZOWANY: w Claude Code skill włącza się sam w 36 z 36 próśb i w 0 z 24 kontrolnych, w Codeksie w 15 z 18 i w 0 z 12; opis bez zmian. `PROMPT_ETAP_5.md` wygenerowany.
- 2026-12-28 — E5 rozpoczęty.
- 2026-12-28 — E5 w toku: RelAI 4.2.0 i pięć modów wydane i zainstalowane u Łukasza, słownik włączony globalnie, prywatna kopia usunięta (backup `craft-anchors_2026-12-28`). Świeży worktree z `git worktree add` ma skill w pierwszej turze. Zostaje worktree z aplikacji desktop, bramka Cursora i zamknięcie planu.
- 2026-12-28 — E5 ZREALIZOWANY: w worktree z aplikacji skilla nie było na liście, więc Aneks A i RelAI 4.2.1 z `relai-panel` 0.28.1; na wydanej wersji jest od pierwszej tury. Plan ZREALIZOWANY, Cursor zostaje otwarty w `docs/STATE.md`.
