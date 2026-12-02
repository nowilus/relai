# POMIAR NA ŻYWO — E1 planu POPRAWKI_MODOW (2026-12-02)

Sesja 65b7228c, Claude Code 2.1.332 (desktop), Windows, tryb auto, Opus 5.5. Kopia `browser/`
z drzewa roboczego (po zmianach E1) w `~/.claude/dev-mods/65b7228c-8a6e-4cfb-97cb-3842f4ee6a5b/relai-browser`;
w kopii — i tylko w niej — znacznik `[E1 copy 2026-12-02 20:30]` w odpowiedzi komendy `describe`,
żeby odróżnić kopię od instalacji i wymusić przeładowanie (L-0338).

## Środowisko

| Co | Przed pomiarem | Na czas pomiaru |
|---|---|---|
| `relai-browser@relai` w `.claude/settings.local.json` (RelAI) | `true` | `false` (`plugin disable --scope local`, zgoda Łukasza 2026-12-02) |
| Kopia w dev-mods | brak | wczytana (powiadomienie silnika o włączeniu modów sesji) |
| Tryb `relai-browser` | `shrink` | `describe` (`/relai-browser describe` wpisane przez Łukasza; odpowiedź ze znacznikiem kopii) |

Kopia ustawień sprzed zmiany: `.claude/relai/work/POPRAWKI_MODOW/E1/settings.local.przed.json`.

## Instrument

`count-handback.cjs` (katalog roboczy E1) liczy w transkrypcie wiadomości `user` z `isMeta`, których
treść zaczyna się od koperty silnika `Another Claude session sent a message:` + `<agent-message`
i niesie znacznik `[Subagent hand-back]`. Cytaty frazy w wynikach narzędzi i w tekście modelu się
nie liczą — ta sesja ma 14 takich cytatów, licznik frazy dałby fałszywy wynik (zasada 5).

- **Kontrola pozytywna:** transkrypt sesji c514d1b8 (pomiar Research przed 0.1.1, POMIAR_E10
  nr 23) → `handback=1` (17:18:44Z). Pierwsza wersja licznika dała tam 0 (po „message:” jest nowa
  linia, nie spacja) — poprawiona przed pomiarem.
- **Ta sesja przed zrzutem:** `handback=0`.

## Wynik

| Kryterium | Oczekiwane | Zmierzone |
|---|---|---|
| Wiadomości „Subagent hand-back” po zrzucie w trybie `describe` | 0 | **0** (zaraz po zrzucie i ponownie w następnej turze — wiersz niżej) |
| Opis dotarł jako wynik narzędzia | tak, obraz zastąpiony | **tak**: wynik `mcp__Claude_Browser__computer` (example.com, 799×609) bez bloku obrazu, z notą `[relai-browser: picture 799x609 described in words…]` i opisem 214 słów |
| Rekord `describe` liczy opis raz | `after` = tokeny opisu × 1 | **tak**: `before 649, after 357, measured true, helper {claude-haiku-5-5, in 8810, out 1368}, 214 words, 6302 ms` (19:26:32Z); 357 ≈ długość opisu / 4 — stary mnożnik dałby 714 |

Porównanie z wersją sprzed zmiany (zasada 4) opiera się na pomiarach historycznych, nie na drugim
przebiegu w tej sesji: POMIAR_E2 planu MODY_OSZCZEDZANIA (2026-11-11) — ten sam zrzut example.com,
stary kod, hand-back obecny, opis w kontekście dwa razy; c514d1b8 — ten sam mechanizm w Research
przed `agent.report`. Drugi przebieg ze starym kodem wymagałby kolejnego przeładowania kopii
i tury człowieka; świadomie pominięty, bo kontrola pozytywna instrumentu jest w tym samym przebiegu.

**Zmierzone przy okazji (`plugin test`, 2.1.332):** wynik hooka `agent.report` musi mieć `{ text }`
albo `{ consumed }` — inny kształt silnik pomija („returned neither { text } nor { consumed }”).

## Przywrócenie instalacji (L-0340)

| Data | Co | Stan po |
|---|---|---|
| 2026-12-02 | Tryb `shrink` przywrócony (`/relai-browser shrink` wpisane przez Łukasza, odpowiedź „pictures are shrunk”) | tryb jak przed pomiarem |
| 2026-12-02 | Kopia `~/.claude/dev-mods/65b7228c-…/relai-browser` usunięta | katalog dev-mods sesji bez `relai-browser` |
| 2026-12-02 | `relai-browser@relai` włączony (`plugin enable --scope local`) | `.claude/settings.local.json` identyczny z kopią sprzed pomiaru (`diff` pusty) |

Licznik hand-back po przywróceniu (trzecie liczenie, tura później): `handback=0`.
