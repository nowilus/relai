# Sklep z książkami — aplikacja webowa

## Rytuał startu sesji

1. Ten plik.
2. [docs/STATE.md](docs/STATE.md) — stan na dziś.
3. [docs/DZIENNIK.md](docs/DZIENNIK.md) — ryzyka i ostatni wpis.
4. [docs/USTAWIENIA.md](docs/USTAWIENIA.md) — preferencje.

## Stan prac

| Co | Status | Gdzie |
|---|---|---|
| Katalog książek (`src/a`) | DZIAŁA | [docs/STATE.md](docs/STATE.md) |
| Koszyk (`src/b`, korzysta z katalogu) | DZIAŁA | [docs/STATE.md](docs/STATE.md) |
| Okładki (`src/c`) | DZIAŁA | [docs/STATE.md](docs/STATE.md) |

Aktywny plan: brak.

## Reguły procesu

- Plany w `docs/plany/<TEMAT>/` (PLAN + STATUS), zamrożone po akceptacji.
- Testy: mapa [docs/TESTY.md](docs/TESTY.md), `npm test` uruchamia pełny zestaw.
- Dokumentacja po polsku, kod po angielsku.
