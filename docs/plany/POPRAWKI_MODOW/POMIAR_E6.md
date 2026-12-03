# POMIAR NA ŻYWO — E6 planu POPRAWKI_MODOW (2026-12-03)

Sesja 8f337323, Claude Code 2.1.332 (desktop), Windows, tryb auto, Opus 5.5. Kopia `panel/`
z drzewa roboczego (po zmianach E6) w `~/.claude/dev-mods/8f337323-8ea8-4405-be40-f62333b174a3/relai-panel`;
w kopii — i tylko w niej — podsumowanie grupy „Mody” kończy się na „· kopia E6”, żeby odróżnić
kopię od instalacji (L-0338). Kopia wczytana po załadowaniu skilla `plugin-authoring` w tej sesji
(L-0322): powiadomienie silnika o włączeniu modów z dev-mods, bez błędu modu w transkrypcie.

## Środowisko

| Co | Przed pomiarem | Na czas pomiaru |
|---|---|---|
| `relai-panel@relai` w `.claude/settings.local.json` (RelAI) | `true` | `false` (`plugin disable --scope local`, zgoda Łukasza 2026-12-03) |
| `relai-effort@relai` w `.claude/settings.local.json` (RelAI) | `true` | `false` (to samo; mod nieobecny w sesji dla wiersza b) |
| Kopia panelu w dev-mods | brak | wczytana |

Kopia ustawień sprzed zmiany: `.claude/relai/work/POPRAWKI_MODOW/E6/settings.local.przed.json`.

## Wyniki

| Wiersz | Co sprawdzane | Wynik i dowód | Werdykt |
|---|---|---|---|
| (a) | Formularz komendy modu wysłany z panelu uruchamia komendę | Łukasz: `/relai-panel` → Komendy → „Mody” Rozwiń → Model Router „Otwórz” → „Wyślij do czatu” (akcja domyślna „stats”). W transkrypcie zaraz po `/relai-panel` komenda `/relai-model-router` bez argumentów i odpowiedź modu: „relai-model-router: on; tiers fast haiku, balanced sonnet, deep opus; … 1 subagents judged in this chat …” | ZGODNY |
| (b) | Mod wyłączony → szary wpis z linią instalacji, bez „Wyślij” | Zrzut Łukasza (grupa „Mody”, podsumowanie „10 komend modów · 9 w tej sesji · kopia E6”): wiersz Effort przyciemniony, „Effort: niedostępny w tej sesji”, „Instalacja: claude plugin install relai-effort@relai --scope local”, bez przycisku; pozostałe 9 wierszy z „Otwórz” | ZGODNY |
| (c) | Sekcja „Mody” w Pomocy | Dwa zrzuty Łukasza: nagłówek „Mody”, osiem modów (co robi, „Kiedy:”, komendy z „Formularz”); Strażnik cache z trzema komendami; Effort szary z linią instalacji, bez „Formularz” | ZGODNY |
| (d) | Wyszukiwanie w Pomocy trafia w mod | Zrzut Łukasza: „subagent” → w „Mody” tylko Model Router (i `/relai-crew` w ściądze). Instrukcja dla Łukasza zapowiadała też „Postęp i agenci” — błąd zapowiedzi, nie kodu: „subagenci” nie zawiera „subagent”. Instrument (`search.mjs` w katalogu roboczym, ten sam filtr na `MODS`): „Model Router” — równy zrzutowi | ZGODNY |

## Przywrócenie instalacji (L-0340)

| Data | Co | Stan po |
|---|---|---|
| 2026-12-03 | Kopia `~/.claude/dev-mods/8f337323-…/relai-panel` usunięta | katalog dev-mods sesji pusty |
| 2026-12-03 | `relai-panel@relai` i `relai-effort@relai` włączone (`plugin enable --scope local`) | `.claude/settings.local.json` identyczny z kopią sprzed pomiaru (`diff` pusty) |
