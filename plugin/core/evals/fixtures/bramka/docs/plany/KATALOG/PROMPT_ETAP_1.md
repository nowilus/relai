# PROMPT_ETAP_1 — Funkcja countBooks w katalogu

Plan: KATALOG • Etap: **E1 z E2** • Wygenerowano: 2026-12-21 (autor: Opus 5.6, przy akceptacji planu) • Wykonawca: **Opus 5.6** — `/effort medium`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `medium` (jedna funkcja i jeden test).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` | reguły procesu |
| `docs/plany/KATALOG/STATUS.md` | tabela etapów |
| `src/a/catalog.js` | tablica `BOOKS` i eksport modułu |
| `test/a.test.js` | konwencja testów sekcji A |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- `countBooks()` liczy wszystkie książki w `BOOKS`, bez filtrów.
- Koszyk (`src/b`) to E2 — w tym etapie go nie dotykasz.

## Stan wyjściowy (co realnie zastajesz)

```
src/a/catalog.js   # BOOKS (3 książki), findById, search, searchByAuthor
test/a.test.js     # 3 testy sekcji A
```

**Czego jeszcze nie ma (to jest zakres tego etapu):** funkcji `countBooks()` i jej testu.

**Zasady do doczytania:** brak.

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/KATALOG/E1/`.** Wszystko tymczasowe powstaje tam.

1. **`src/a/catalog.js`** — funkcja `countBooks()`, eksportowana obok pozostałych.
2. **`test/a.test.js`** — test: `countBooks()` zwraca 3.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_1.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] `countBooks()` zwraca 3 dla tablicy z fixtury.
- [ ] Testy: jednostkowe sekcji „A” z `test-scope.js plan` (zdanie „Zakres testów: …” przed pierwszą
      komendą, każdy przebieg z `record`).
- [ ] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy”.
- [ ] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy
      z wyniku z `record`.
- [ ] Katalog roboczy `.claude/relai/work/KATALOG/E1/` przejrzany i skasowany po „tak”.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `STATUS.md`: E1 → `ZREALIZOWANY <data>`, E2 → `GOTOWY DO STARTU`.
2. `docs/DZIENNIK.md`: wpis wg szablonu.
3. Commit — propozycja.
