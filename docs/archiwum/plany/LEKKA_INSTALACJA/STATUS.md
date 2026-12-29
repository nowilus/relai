# STATUS — plan LEKKA_INSTALACJA

Plan: [PLAN.html](PLAN.html) · Utworzony: 2026-12-03 · Status planu: **ZREALIZOWANY 2026-12-29** (zaakceptowany 2026-12-03) · Model
wykonawczy etapów: **Opus 5.6 w Claude Code** (klasa `strong`), świeże sesje wg `PROMPT_ETAP_N.md`
(D-85; do 2026-12-22 Opus 5.5, zmiana w Aneksie A) · Baza: tag `v4.2.1`, commit `eef1f42` (Aneks B) · Wydanie:
jedno, w E5.

## Tabela etapów

| Etap | Nazwa | Status | Prompt | Uwagi |
|---|---|---|---|---|
| E1 | Pomiar przejścia (bramka) | ZREALIZOWANY 2026-12-28 | [PROMPT_ETAP_1.md](PROMPT_ETAP_1.md) | werdykt PRZECHODZI, [POMIAR_E1](POMIAR_E1.md) |
| E2 | Porządek we wpisach instalacji | ZREALIZOWANY 2026-12-28 | [PROMPT_ETAP_2.md](PROMPT_ETAP_2.md) | zakres z Aneksu B: raport, wpisy nieistniejących folderów po „tak”, polecenia aktualizacji; grupa w `/relai-clean` + przycisk w kokpicie `relai-mods` |
| E3 | Przenosiny i narzędzia repo | ZREALIZOWANY 2026-12-29 | [PROMPT_ETAP_3.md](PROMPT_ETAP_3.md) | 596 plików w `plugin/`, mapa, walidator, `pre-push`, CI, strona |
| E4 | Codex i Cursor | ZREALIZOWANY 2026-12-29 | [PROMPT_ETAP_4.md](PROMPT_ETAP_4.md) | werdykt PRZECHODZI, [POMIAR_E4](POMIAR_E4.md); Codeksa potwierdził na żywo Łukasz |
| E5 | Dokumenty i wydanie | ZREALIZOWANY 2026-12-29 | [PROMPT_ETAP_5.md](PROMPT_ETAP_5.md) | RelAI 5.0.0 (numer wybrał Łukasz), `relai-mods` 0.7.0, `relai-panel` 0.28.2 |

## Bramki manualne

- **Przycisk „Posprzątaj” w kokpicie `relai-mods` na żywo** · źródło: wpis dziennika 2026-12-28 (E2), punkt 7 Weryfikacji E2 · status **ROZSTRZYGNIĘTA 2026-12-29** — Łukasz na 5.0.0 z jednym próbnym wpisem: „Wszystko działa”.
  Plik `installed_plugins.json` po kliknięciu: 92 → 91 wpisów, martwych 0, kopia sprzed zmiany w `~/.claude/relai/kopie/`
- **Akceptacja hooków RelAI w Codeksie Łukasza (`/hooks`)** · źródło: wpis dziennika 2026-12-29 (E4) · status **ROZSTRZYGNIĘTA 2026-12-29** — Łukasz po aktualizacji Codeksa do 5.0.0: „Wszystko działa”. Odczyt `hooks/list`: pięć hooków RelAI `modified` przed akceptacją, `trusted` po niej

## Dziennik wdrożenia

- 2026-12-03 — plan utworzony po wywiadzie z Łukaszem (G1 z „Co dalej”): wariant B (podkatalog
  `plugin/`), narzędzie sprzątania cache w `/relai-clean` i kokpicie, tylko wersje niewskazywane
  przez żaden wpis, pomiar Codeksa na żywo, żywe dokumenty przepięte, historia bez zmian; Opus 5.5.
  Czeka na akceptację.
- 2026-12-03 — plan zaakceptowany przez Łukasza („Akceptuję”) bez poprawek; `PROMPT_ETAP_1.md`
  wygenerowany, E1 gotowy do startu.
- 2026-12-22 — Aneks A po wydaniu 3.12.0 (etap E12 planu TESTY_I_SPOJNOSC): baza `v3.12.0`
  (`73be2af`) zamiast 3.10.0, waga i liczba plików zmierzone na niej, nowe pliki dla mapy wydania,
  `docs/TESTY.md` jako druga mapa ścieżek w E3, wykonawca Opus 5.6. `PROMPT_ETAP_1.md` przepisany;
  E1 gotowy do startu.
- 2026-12-22 — kolejność ustalona przez Łukasza: najpierw USPRAWNIENIA_PANELU, bo oba plany zmieniają `core/panel/`.
  Przed startem E1 potrzebny aneks z nową bazą.
- 2026-12-23 — kolejność zmieniona przez Łukasza: plan rusza dopiero po całym planie NOWY_WYGLAD, ze stroną i filmem.
- 2026-12-28 — uwaga do przyszłego aneksu (SLOWNIK_RZEMIOSLA E2, ryzyko R6): do `plugin/` jedzie też `core/optional-skills/`. Hooki startu i `core/process/craft-vocabulary.js`
  biorą stamtąd skill `craft-anchors` ścieżką względną `../optional-skills/`, więc katalog musi zostać obok `core/process/`.
- 2026-12-28 — Aneks B: baza `v4.2.1` (`eef1f42`), warstwa do przeniesienia 587 plików i 5,6 MB. E2 porządkuje wpisy instalacji zamiast kasować
  wersje, bo porzucone wersje kasuje sam Claude Code (wybór Łukasza). `PROMPT_ETAP_1.md` przepisany; E1 gotowy do startu.
- 2026-12-28 — E1 rozpoczęty.
- 2026-12-28 — E1 zrealizowany, werdykt **PRZECHODZI** ([POMIAR_E1](POMIAR_E1.md)): aktualizacja z `"./"` na `"./plugin"` daje w świeżej sesji 16 komend, 4 skille,
  4 agentów i działające hooki, cache 5,7 MB zamiast 118,5 MB. `PROMPT_ETAP_2.md` wygenerowany, E2 gotowy do startu.
- 2026-12-28 — E2 rozpoczęty.
- 2026-12-28 — E2 zrealizowany: `install-entries.js`, grupa w `/relai-clean`, przycisk w kokpicie (niewydane). U Łukasza zniknęły 74 martwe wpisy pluginów `@relai`, pozostałe 103 wpisy bez zmian. Wpis usuwa CLI, bez ręcznej
  zmiany pliku. `PROMPT_ETAP_3.md` wygenerowany, E3 gotowy do startu.
- 2026-12-29 — E3 rozpoczęty.
- 2026-12-29 — E3 zrealizowany: warstwa wykonawcza w `plugin/`, źródło `"./plugin"`, raport wydania rozpoznaje przenosiny (0 czerwonych, także z `--rev`), świeża sesja z `plugin/` ma 16 komend, 4 skille i 4 agentów.
  `PROMPT_ETAP_4.md` wygenerowany, E4 gotowy do startu. Do E4 Codex zainstalowany z tego drzewa nie działa, a push `main` udostępnia nowy układ użytkownikom.
- 2026-12-29 — E4 rozpoczęty.
- 2026-12-29 — E4 zrealizowany, werdykt **PRZECHODZI** ([POMIAR_E4](POMIAR_E4.md)): źródło Codeksa `"./plugin"`, w Codeksie 15 skilli i kontekst startu na żywo, Cursor po ponownej instalacji ma hooki z `plugin/`. Każda aktualizacja w Codeksie wymaga ponownej akceptacji hooków.
  Codex Łukasza wrócił na 4.2.1 z GitHuba. `PROMPT_ETAP_5.md` wygenerowany, E5 gotowy do startu; `main` nadal bez pushu.
- 2026-12-29 — E5 rozpoczęty.
- 2026-12-29 — E5 zrealizowany i plan zamknięty: żywe dokumenty z nowymi ścieżkami pilnowane testem, wydane RelAI 5.0.0, `relai-mods` 0.7.0 i `relai-panel` 0.28.2, instalacja Łukasza w Claude Code i Codeksie zaktualizowana
  (604 pliki, 5,8 MB), obie bramki rozstrzygnięte. Folder planu w `docs/archiwum/plany/`.
