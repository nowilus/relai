# TESTY — Sklep z książkami

Stan na: 2026-12-01

## Komendy

| Rodzaj | Komenda pełna | Komenda zakresowa | Dotyczy |
|---|---|---|---|
| jednostkowe | `node --test "test/*.test.js"` | `node --test {pliki}` | * |

## Mapa sekcji

| Sekcja | Źródła | Testy jednostkowe | Testy e2e | Skrypty pomiaru | Zależy od |
|---|---|---|---|---|---|
| A | `src/a/**` | `test/a.test.js` | — | — | — |
| B | `src/b/**` | `test/b.test.js` | — | — | A |
| C | `src/c/**` | `test/c.test.js` | — | — | — |
| Dokumenty | `docs/**`, `README.md`, `CLAUDE.md` | — | — | — | — |

## Zawsze pełny zestaw

| Wzorzec | Rodzaj | Powód |
|---|---|---|
| `package.json` | jednostkowe | manifest i skrypt testów |
