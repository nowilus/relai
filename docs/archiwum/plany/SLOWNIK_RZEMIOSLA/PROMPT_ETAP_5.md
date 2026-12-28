# PROMPT_ETAP_5 — Wydanie słownika rzemiosła i jedna kopia skilla u Łukasza

Plan: SLOWNIK_RZEMIOSLA • Etap: **E5 z E5** • Wygenerowano: 2026-12-28 (autor: Opus 5.6, w rytuale „Na koniec” etapu E4) • Wykonawca: **Opus 5.6 w Claude Code** (D-85), `/effort medium`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista modeli z dnia
> `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście `.claude/relai/MODELE-claude-code.md`
> (kolejność klas: `cheap` < `balanced` < `strong`). Model słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś
> użytkownika o przełączenie; ta sama albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście
> → napisz jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany poziom `/effort`:
> `medium` (lista modeli nie podaje poziomu; kroki prowadzi raport wydania, a każdy krok zewnętrzny zatwierdza człowiek).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna |
| `docs/plany/SLOWNIK_RZEMIOSLA/PLAN.html` | wiersz E5 w sekcji 6, przypadki brzegowe w sekcji 8, decyzje człowieka w sekcji 9 |
| `docs/plany/SLOWNIK_RZEMIOSLA/POMIAR_E4.md` | co wolno napisać w README o każdym narzędziu |
| `docs/plany/SLOWNIK_RZEMIOSLA/STATUS.md` | bramki manualne do rozstrzygnięcia przed zamknięciem planu |
| `.claude/commands/relai-release.md` | kolejność wydania i zgody |
| `README.md`, `adapters/claude-code/skills/relai-core/history.md` | pliki, które zmieniasz |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 2, 10 i 14 oraz L-0430, L-0435, L-0437 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Słownik jest komponentem opcjonalnym: jedno pytanie na projekt, wiersz ustawień jest źródłem prawdy, kopia nie wchodzi do gita (plan, wariant A).
- Opis skilla zostaje bez zmian; próg w Claude Code przeszedł na obu modelach (E4).
- README mówi tylko to, co zmierzone (zasada 2): Claude Code tak, Cursor „niesprawdzone w Cursorze”, a w Codeksie skill zwykle włącza się sam, a gdy nie, wywołuje go nazwa `$craft-anchors`. Wynik Codeksa poniżej progu Łukasz przyjął 2026-12-28; hooka podpowiadającego nie ma.
- Każdy krok zewnętrzny wydania (commit, tag, push, release) ma osobne „tak”. Skasowanie prywatnej kopii potwierdza Łukasz w chwili kasowania.
- **Granica:** nie zmieniasz mechanizmu, pytania, przycisku ani treści skilla. LEKKA_INSTALACJA to następny plan. Pełna lista rozstrzygnięć po E4 stoi w „Bramkach manualnych” `STATUS.md`.

## Stan wyjściowy (stan z 2026-12-28, po E4; sprawdź go na starcie)

RelAI 4.1.0, gałąź `main`. Zmiany z E2 i E3 są w commitach `462b0c9` i `4ecf553`, niewydane. `node core/tools/release-hint.js` pokazał po E4 67 plików od `v4.1.0`
w sześciu komponentach: `relai`, `relai-panel`, `relai-progress`, `relai-cache-keeper`, `relai-input-router`, `relai-model-router`.

```
core/optional-skills/craft-anchors/    źródło skilla, 8 plików
core/process/craft-vocabulary.js       on | off | status i uzgadnianie kopii na starcie
core/evals/triggers.json               zestaw craft-p1…p6, craft-n1…n4; fixtura core/evals/fixtures/slownik
core/tools/eval-triggers.js            zapisuje, czy skill był na liście; gdy go nie było, cisza to „nie zmierzono”
docs/KOMENDY.md                        frazy „włącz / wyłącz słownik rzemiosła” już opisane
~/.agents/skills/craft-anchors/        prywatna kopia Łukasza; ~/.claude/skills/craft-anchors to dowiązanie do niej
```

**Czego jeszcze nie ma (to jest zakres tego etapu):** słowa o słowniku w `README.md`, wpisu w `history.md`, nowych numerów wersji i wydania. Prywatna kopia nadal istnieje, więc Codex u Łukasza pokazuje dwie pozycje.

Rzeczy odłożone tu z poprzednich etapów:

- Panel na starym silniku 2.1.295: przebieg przed wydaniem (E3).
- README ma mówić, że przed odinstalowaniem pluginu wyłącza się słownik; deinstalator Cursora kopii nie usuwa (E2).
- Worktree z aplikacji desktop: czy skill jest na liście. Da się sprawdzić dopiero na wydanej wersji (E1).
- Pytanie po udanej adopcji ma tylko test tekstu; na żywo niesprawdzone (E3).

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 10, 14.
**Ryzyka etapu:** SR1, SR2, UP1 (wiersze w tabeli skrótu startu); R7 z planu.

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/SLOWNIK_RZEMIOSLA/E5/`.** Wszystko tymczasowe powstaje tam. Projekty próbne poza repozytorium: `%TEMP%/relai-slownik-e5-*`,
wypisane z nazwy w dzienniku.

1. **`README.md`** — krótko: co daje słownik, jak go włączyć i wyłączyć, w którym narzędziu działa według `POMIAR_E4.md`, co zrobić przed odinstalowaniem pluginu.
2. **`adapters/claude-code/skills/relai-core/history.md`** — wpis nowej wersji, potem `node adapters/codex/generate-skills.js`. `docs/ARTEFAKTY.md` podbity dla zmienionych artefaktów.
3. **Panel na silniku 2.1.295** — `plugin test panel` i mody z kopią wspólnego kodu, przed tagiem.
4. **Wydanie** — `/relai-release`, z numerami z propozycji raportu i osobnym „tak” na każdy krok zewnętrzny.
5. **Instalacja u Łukasza** — aktualizacja pluginów i odczyt wersji z pliku instalacji, nie z komunikatu CLI.
6. **Worktree z aplikacji desktop** — projekt z wierszem „włączony”, nowy worktree, skill na liście w pierwszej turze.
7. **Włączenie u Łukasza** — pytanie: globalnie czy w wybranych projektach.
8. **Prywatna kopia** — backup do `C:\Users\Lukasz\Backupy\RelAI`, porównanie z oryginałem, potem usunięcie `~/.claude/skills/craft-anchors` (dowiązanie) i `~/.agents/skills/craft-anchors` po „tak”.
9. **Zamknięcie planu** — to ostatni etap, więc sekwencja z `plan-closing.md`.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_5.md` (`- [ ]` → `- [x]`) zaraz po jego sprawdzeniu, nie na
końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] README opisuje włączenie, wyłączenie i odinstalowanie; zdania o Codeksie i Cursorze zgadzają się z `POMIAR_E4.md`; każda podana fraza uruchomiona dosłownie.
- [x] `history.md` ma wpis nowej wersji, `node adapters/codex/generate-skills.js --verify` zielony.
- [x] Testy modów z kopią wspólnego kodu zielone na silniku 2.1.295 i na bieżącym. (Na 2.1.295 zostało 5 porażek panelu i 1 `relai-progress`, te same co w 4.1.0; przyjęte przez Łukasza 2026-12-28.)
- [x] `node core/tools/release-check.js --json --skrot --wydanie` kończy się kodem 0 przed tagiem; źródło skilla jest w wydanym pakiecie (8 plików).
- [x] Wydanie widoczne na GitHubie, a wersje w pliku instalacji u Łukasza równe wydanym (`release-verify.js --sesja`).
- [x] Projekt z odpowiedzią „tak”: skill na liście w pierwszej turze wydanej wersji. Projekt z „nie”: brak katalogu kopii, brak pozycji na liście, `git status` czysty.
- [x] Worktree z aplikacji desktop: skill na liście w pierwszej turze. (W 4.2.0 nie przeszło; w wydanej 4.2.1, po Aneksie A, przeszło w jednej sesji 2026-12-28.)
- [x] Prywatna kopia: backup istnieje i jest zgodny z oryginałem, obu ścieżek w `~` nie ma, a `codex debug prompt-input` w projekcie ze słownikiem pokazuje jedną pozycję.
- [x] Testy jednostkowe sekcji z `test-scope.js plan` zielone, zdanie „Zakres testów: …” przed pierwszą komendą, każdy przebieg z `record`.
- [x] Pełny zestaw jednostkowy raz, przed commitem: `node .claude/relai/tools/test-scope.js plan --zamkniecie`, komendy z wyniku z `record`. Film wymaga `npm --prefix docs/zasoby/film/zrodla ci`
      i `npm --prefix docs/zasoby/film/zrodla run przygotuj`; paczki kasujesz po przebiegu.
- [x] Katalog roboczy `.claude/relai/work/SLOWNIK_RZEMIOSLA/E5/` przejrzany raportem (`node .claude/relai/tools/clean-work.js raport`)
      i skasowany po „tak”, liczby przed i po we wpisie; projekty `%TEMP%/relai-slownik-e5-*` wypisane z nazwy i posprzątane.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

To ostatni etap planu: po punktach 1 i 1a, zamiast punktów 2–5, idzie sekwencja zamknięcia planu z `plan-closing.md` (skill `relai-planning`).

1. `docs/plany/SLOWNIK_RZEMIOSLA/STATUS.md`: E5 → ZREALIZOWANY (data), linia w dzienniku wdrożenia.
1a. Katalog roboczy E5 — raport, „tak”, kasowanie; liczby przed i po do wpisu zamykającego, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: wpis zamykający „dowiezione vs plan”, podpis `Autor: RelAI (<model>) + Lukasz`; przegląd tabeli ryzyk (SR1, SR2); lekcje i pułapki.
3. Bramki manualne: każda otwarta pozycja w `STATUS.md` rozstrzygnięta z człowiekiem, zanim padnie, że plan jest zrealizowany.
4. `docs/STATE.md`; linia „Aktywny plan” w `CLAUDE.md` i `AGENTS.md` (następny: LEKKA_INSTALACJA, przed startem aneks z nową bazą i uwaga o źródle skilla w mapie wydania, ryzyko R6).
5. Następnego promptu nie ma; folder planu idzie do `docs/archiwum/plany/`.
6. Commit — propozycja: `docs(plan): close SLOWNIK_RZEMIOSLA, craft vocabulary released`.
