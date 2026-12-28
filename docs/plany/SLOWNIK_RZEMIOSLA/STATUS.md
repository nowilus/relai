# STATUS — plan SLOWNIK_RZEMIOSLA

Plan: [PLAN.html](PLAN.html) · Utworzony: 2026-12-28 · Status planu: **ZAAKCEPTOWANY 2026-12-28** · Model wykonawczy etapów: **Opus 5.6 w Claude Code** (klasa `strong`, D-85), świeże sesje wg `PROMPT_ETAP_N.md` · Kolejność: po całym planie NOWY_WYGLAD, przed LEKKA_INSTALACJA (wybór Łukasza 2026-12-28)

## Tabela etapów

| Etap | Nazwa | Status | Prompt | Uwagi |
|---|---|---|---|---|
| E1 | Próba w trzech narzędziach | ZREALIZOWANY 2026-12-28 | [PROMPT_ETAP_1.md](PROMPT_ETAP_1.md) | bramka przeszła, wynik w [POMIAR_E1.md](POMIAR_E1.md); Cursor niesprawdzony |
| E2 | Skill w repo i kopia w projekcie | ZREALIZOWANY 2026-12-28 | [PROMPT_ETAP_2.md](PROMPT_ETAP_2.md) | niewydany; worktree z aplikacji desktop do sprawdzenia w E5 |
| E3 | Jedno pytanie i przełącznik | ZREALIZOWANY 2026-12-28 | [PROMPT_ETAP_3.md](PROMPT_ETAP_3.md) | aneks do D-20; pytanie po udanej adopcji niesprawdzone na żywo; niewydany |
| E4 | Pomiar samoczynnego włączania | GOTOWY DO STARTU | [PROMPT_ETAP_4.md](PROMPT_ETAP_4.md) | przed startem: kto mierzy Cursora |
| E5 | Wydanie i porządek u Łukasza | OCZEKUJE | — | usunięcie prywatnej kopii po potwierdzeniu |

## Bramki manualne

- **Worktree utworzony przez aplikację desktop: czy skill jest na liście** · źródło: wpis dziennika 2026-12-28 (E1) · **OTWARTA**, przeniesiona z E2 do E5: aplikacja ładuje zainstalowaną wersję, a mechanizm wejdzie do niej dopiero z wydaniem
- **Cursor na żywo: które katalogi czyta i czy pokazuje dwie pozycje** · źródło: wpis dziennika 2026-12-28 (E1) · **OTWARTA**, przeniesiona do E4 („Pomiń Cursora”)
- **Kto mierzy Cursora: Łukasz w aplikacji czy sesja przez CLI `agent` po zalogowaniu** · źródło: wpis dziennika 2026-12-28 (E3) · **OTWARTA**, do decyzji przed startem E4

## Dziennik wdrożenia

- 2026-12-28 — plan utworzony po dwóch rundach wywiadu z Łukaszem; czeka na akceptację.
- 2026-12-28 — plan ZAAKCEPTOWANY przez Łukasza („Akceptuję plan”) bez poprawek; `PROMPT_ETAP_1.md` wygenerowany.
- 2026-12-28 — E1 rozpoczęty.
- 2026-12-28 — E1 ZREALIZOWANY: z `reloadSkills` kopia działa w pierwszej turze Claude Code (6 z 6), w Codeksie od następnej tury; Cursor pominięty decyzją Łukasza. `PROMPT_ETAP_2.md` wygenerowany.
- 2026-12-28 — E2 rozpoczęty.
- 2026-12-28 — E2 ZREALIZOWANY: wiersz „włączony” kładzie kopię skilla w projekcie, „wyłączony” ją usuwa, cudzy skill zostaje nietknięty. `PROMPT_ETAP_3.md` wygenerowany.
- 2026-12-28 — E3 rozpoczęty.
- 2026-12-28 — E3 ZREALIZOWANY: jedno pytanie o słownik na projekt, dwie frazy i przycisk w „Pomocy”; pytanie po udanej adopcji ma tylko test tekstu. `PROMPT_ETAP_4.md` wygenerowany.
