# POMIAR NA ŻYWO — E5 planu POPRAWKI_MODOW (2026-12-03)

Sesja `96dea579-2313-45a6-810f-ca6b60cbd653`, Claude Code 2.1.332 (desktop), Windows, tryb auto,
Opus 5.5, `/effort` sesji: medium. Mierzony kod: drzewo robocze po E4 (`e560d5f`), kopie
`browser/`, `input-router/`, `effort/`, `panel/` (bez plików `*.test.*`) w
`~/.claude/dev-mods/96dea579-2313-45a6-810f-ca6b60cbd653/relai-<mod>`. Kopia Browsera — i tylko
ona — ma znacznik `[E5 copy 2026-12-03]` w odpowiedzi `/relai-browser describe` (L-0338).
`plugin validate` każdej kopii binarką aplikacji: „Validation passed with warnings”.

## Środowisko

| Co | Przed pomiarem | Na czas pomiaru |
|---|---|---|
| `relai-browser`, `relai-input-router`, `relai-effort`, `relai-panel` w `.claude/settings.local.json` (RelAI) | `true` | `false` (`plugin disable --scope local`, zgoda Łukasza 2026-12-03) |
| Kopie w dev-mods sesji | brak | cztery, wczytane po skillu `plugin-authoring` (L-0322) |
| Rejestr oszczędności `~/.claude/relai/oszczednosci/rejestr/` | 31 plików, 150 rekordów (odczyt tuż przed rekordem sztucznym); Router: 25 zmian, 17 bez podziału cache, 0 bez ceny modelu | + `2026-12-03-e5pomiar-0000-0000-0000-000000000000.jsonl`: jeden sztuczny rekord Routera, model `claude-pomiar-e5` spoza cennika, bez podziału cache (zgoda Łukasza 2026-12-03) |
| Tryb `relai-browser` | `shrink` | `describe` |

Kopia ustawień sprzed zmiany: `.claude/relai/work/POPRAWKI_MODOW/E5/settings.local.przed.json`.

## Instrumenty

- `count-handback.cjs` (ten folder) — wiadomości hand-back po kopercie (P-078). Kontrola
  pozytywna w tym przebiegu: transkrypt c514d1b8 → `handback=1`; ta sesja przed zrzutem →
  `handback=0`.
- `.claude/relai/work/POPRAWKI_MODOW/E5/oczekiwane-oszczednosci.mjs` — `savingsView` rdzenia
  panelu na prawdziwym rejestrze i cenniku projektu. Z rekordem sztucznym: „wszystko” — 26 zmian,
  `noPrice` 1, `noCache` 18; „dziś” — 1 zmiana, `noPrice` 1, `noCache` 1.

## Macierz

| # | Zmiana | Oczekiwane | Wynik | Dowód | Werdykt |
|---|---|---|---|---|---|
| 1 | E1 Browser: zrzut w trybie `describe` | 0 hand-back, opis jako wynik narzędzia, rekord `describe` raz | 0 hand-back (zaraz po zrzucie i tura później); wynik `mcp__Claude_Browser__computer` bez obrazu, z notą `[relai-browser: picture 799x609 described in words…]`, 242 słowa | `count-handback.cjs` → `handback=0` dwa razy; rekord 08:08:40Z `before 649, after 389, helper claude-haiku-5-5 in 8681 out 996` (jeden) | ZGODNY |
| 2 | E2 Input Router: „gotowe” po prośbie | notatki opisują wcześniejszą prośbę, nie „gotowe” | prośba „Ile pułapek jest w docs/PULAPKI.md w liniach 1100–1300? Poczekaj, aż napiszę gotowe.”, potem „gotowe”; notatki z odczytu `core/tools/release-check.js` 1–250 zaczynają się od „cannot count traps in lines 1100–1300” i cytują „Poczekaj, aż napiszę gotowe” — zadaniem helpera była wcześniejsza prośba | notatki w wyniku `Read` (tura „gotowe”); pierwszy odczyt `docs/PULAPKI.md` przeszedł w całości przez `isVerbatimFile` — instrument, nie mod (L-0348) | ZGODNY |
| 3 | E2 Input Router: „gotowe, a teraz …” | notatki opisują całą tę wiadomość (to nie potwierdzenie) | „gotowe, a teraz przeczytaj core/tools/release-checks.js od początku i powiedz, ile ma kontroli” → notatki z odczytu całego pliku zaczynają się od „Answer to the question: 20 checks” (tablica `KONTROLE`) — zadaniem helpera była ta wiadomość | notatki w wyniku `Read` (734 linie, ~9196 tokenów) | ZGODNY |
| 4 | Aneks B Effort: `keep` przy poziomie bazowym | brak stopki, rekord `from` = `to` = medium | dwie gałęzie: (a) sędzia `medium` po turze z nadpisaniem „low”, karta „Switch” → cel równy bazowemu, **brak stopki**; (b) „tak” → werdykt `keep` przy zastosowanym medium = bazowe, **brak stopki** (w E2 ten przypadek rysował `effort medium (mod; base medium)`). Kontrola pozytywna w tym przebiegu: wiersz 5 (stopka „low” jest) | rekordy `effort-14` 08:32:31Z i `effort-18` 08:34:50Z („User approved with 'tak'; keep current effort.”), oba `medium → medium`; zrzuty [brak (a)](POMIAR_E5-stopka-brak.png), [brak (b)](POMIAR_E5-stopka-keep.png) — tylko „Opus 5.5 Medium” aplikacji | ZGODNY |
| 5 | Aneks B Effort: nadpisanie na inny poziom | stopka `effort <poziom> (mod; base medium)` | „Policz pliki w katalogu effort/hooks i zrób zrzut…” → sędzia `low`, „Switch”; stopka `relai-effort · effort low (mod; base medium)` po turze | rekord `effort-4` 08:08:26Z `medium → low`; [zrzut](POMIAR_E5-stopka-low.png) | ZGODNY |
| 6 | E3 panel: „Oszczędności”, filtr „wszystko” | „Bez ceny modelu w cenniku: 1 rekord.” i „Bez podziału cache …: 18 rekordów.” osobno | „Model Router: 27 zmian modelu subagenta, różnicy nie liczę. Bez ceny modelu w cenniku: 1 rekord. Bez podziału cache (zapis sprzed jego rozdzielenia): 18 rekordów.”; „157 rekordów w sumie” | [zrzut](POMIAR_E5-oszczednosci.png) (kopia panelu, otwarty `/relai-panel`); instrument przeliczony w chwili zrzutu: `all` 27 zmian, `noPrice` 1, `noCache` 18, 157 rekordów — 27 zamiast 26, bo w międzyczasie inna sesja (47d3e25e, 08:09Z) dopisała rekord Routera z podziałem cache i ceną | ZGODNY |
| 7 | E4: Krok 1 `/relai-release` | skrót jednym wynikiem Bash, bez obcięcia, < 20 000 znaków | jeden przebieg (165,7 s), cały JSON w jednym wyniku do `"kod": 0`, bez „characters truncated”; `czerwone` 0, testy rdzenia 775/775, `plugin-test` 6 modów | `wc -m` kopii wyjścia (`tee` do scratchpadu): **10 396** znaków | ZGODNY |

## Przywrócenie instalacji (L-0340)

| Data | Co | Stan po |
|---|---|---|
| 2026-12-03 | Rekord sztuczny `2026-12-03-e5pomiar-…jsonl` usunięty | rejestr: Router 26 zmian, 17 bez podziału cache, 0 bez ceny modelu (156 rekordów — przybyły rekordy tej i innych sesji) |
| 2026-12-03 | Tryb `shrink` przywrócony (`/relai-browser shrink` wpisane przez Łukasza, odpowiedź „pictures are shrunk”) | tryb jak przed pomiarem |
| 2026-12-03 | Kopie `~/.claude/dev-mods/96dea579-…/relai-{browser,input-router,effort,panel}` usunięte | katalog dev-mods sesji pusty |
| 2026-12-03 | `relai-browser`, `relai-input-router`, `relai-effort`, `relai-panel` włączone (`plugin enable --scope local`) | `.claude/settings.local.json` identyczny z kopią sprzed pomiaru (`diff` pusty) |

Licznik hand-back po przywróceniu: `handback=0`.
