# PROMPT_ETAP_3 — Jedno pytanie o słownik rzemiosła i przełącznik

Plan: SLOWNIK_RZEMIOSLA • Etap: **E3 z E5** • Wygenerowano: 2026-12-28 (autor: Opus 5.6, w rytuale „Na koniec” etapu E2) • Wykonawca: **Opus 5.6 w Claude Code** (D-85), `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista modeli z dnia
> `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście `.claude/relai/MODELE-claude-code.md`
> (kolejność klas: `cheap` < `balanced` < `strong`). Model słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś
> użytkownika o przełączenie; ta sama albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście
> → napisz jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany poziom `/effort`:
> `high` (te same zdania trafiają do skilla, dwóch komend, dwóch specyfikacji i panelu, a pytanie ma paść dokładnie raz).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna |
| `docs/plany/SLOWNIK_RZEMIOSLA/PLAN.html` | sekcja 5 („Pytanie”), wiersz E3 w sekcji 6, przypadki brzegowe w sekcji 8 |
| `core/process/craft-vocabulary.js` | moduł i polecenia `on`, `off`, `status`: kształt odpowiedzi, kody wyjścia, wskazówki |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 1, 2, 7, 8, 14 i 15 |
| `adapters/claude-code/skills/relai-core/SKILL.md` i `new-project.md` | miejsce na frazy i na pytanie po generacji |
| `adapters/claude-code/commands/relai-adopt.md`, `relai-update.md` | miejsca dwóch pozostałych pytań (kroki 5–7 adopcji; tabela stanu docelowego aktualizacji) |
| `core/templates/SPEC_USTAWIENIA.md`, `SPEC_KOMENDY.md` | wzorem jest wiersz `Humanizacja` |
| `panel/hooks/pane-help.tsx`, `docs/zasoby/PANEL_RELAI/DESIGN.md` | zakładka „Pomoc” i reguły wyglądu przed zmianą panelu |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- **Wariant A i mechanizm z E2:** kopia w katalogu skilli projektu, źródłem prawdy jest wiersz `Słownik rzemiosła` / `Craft vocabulary`. Mechanizmu nie przebudowujesz.
- **Jedno pytanie tak/nie, raz na projekt**, w trzech miejscach: po wygenerowaniu struktury nowego projektu, po `/relai-adopt` i w `/relai-update`. Pada tylko, gdy wiersza nie ma ani w projekcie, ani globalnie. Obie odpowiedzi zapisują wiersz.
- **Trzy pytania startowe zostają bez zmian** (D-20). Nowe pytanie jest osobne i pada po generacji; zapisujesz to aneksem do D-20 w `docs/DECYZJE.md`.
- Sesja nieinteraktywna: bez pytania i bez wiersza.
- Zmiana zdania: przycisk z kartą potwierdzenia w zakładce „Pomoc” albo fraza. Przycisk jest w planie, zaakceptowanym bez skreśleń.
- Wygląd panelu: styl „Szlak” (D-97, D-98), bez nowych motywów.
- **Granica:** pomiar samoczynnego włączania i Cursor na żywo to E4; README, `history.md`, numery wersji, wydanie i usunięcie prywatnej kopii to E5.

## Stan wyjściowy (stan z 2026-12-28, po E2; sprawdź go na starcie)

RelAI 4.1.0, gałąź `main`, zmiany z E2 niewydane. Zainstalowany plugin nie ma jeszcze słownika, więc próby na żywo robisz przez `--plugin-dir` z tym drzewem i `--setting-sources project,local`.

```
core/optional-skills/craft-anchors/                 źródło skilla, 8 plików; hook kopiuje je też do .claude/relai/optional-skills/
core/process/craft-vocabulary.js                    odczytaj, uzgodnij, raport, wlacz, wylacz; CLI on | off | status
  kopia w projekcie: .claude/relai/tools/craft-vocabulary.js
core/process/tests/craft-vocabulary.test.js         21 testów, w tym dowód negatywny dla cudzego skilla
adapters/*/hooks/session-context.js                 uzgadniają kopię z wierszem przy starcie
core/panel/commands.mjs, phrases.mjs, words-help.mjs  formularze, frazy i angielskie słowa zakładki „Pomoc”
```

Polecenie dla skilla i panelu: `node .claude/relai/tools/craft-vocabulary.js on --narzedzie claude-code` (albo `codex`, `cursor`); `off` i `status` nie potrzebują narzędzia.
Odpowiedź to JSON: `kopia.co` (`utworzona`, `odswiezona`, `bez-zmian`, `cudzy-katalog`), `wskazowka`, `usuniete`. Kody: 0 zrobione, 1 błąd zapisu, 2 odmowa przed zapisem.

**Czego jeszcze nie ma (to jest zakres tego etapu):** pytania w trzech miejscach, fraz, opisu wiersza w specyfikacjach, aneksu do D-20 i przycisku w panelu.

Co E2 mówi o tekstach, które piszesz:

- W Claude Code nowy `.claude/skills/` widać dopiero po `/reload-skills` albo w nowej sesji. Narzędzie mówi to w polu `wskazowka`; skill i panel mają to powtórzyć, a nie zgadywać.
- Po wyłączeniu w trakcie sesji model pamięta starą listę i może dostać `Unknown skill` (P-104).
- `cudzy-katalog` znaczy, że wiersz jest zapisany, ale RelAI nie ruszył własnego skilla użytkownika. Trzeba to powiedzieć.
- Panel uruchamia programy przez `$.process.run` (`panel/hooks/register.tsx`). Starszy projekt może nie mieć `craft-vocabulary.js` w `.claude/relai/tools/`; przycisk ma to rozpoznać i powiedzieć, co zrobić.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 1, 2, 7, 8, 14, 15.
**Ryzyka etapu:** UP1, SR2 (wiersze w tabeli skrótu startu).

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/SLOWNIK_RZEMIOSLA/E3/`.** Wszystko tymczasowe powstaje tam. Projekty próbne poza repozytorium: `%TEMP%/relai-slownik-e3-*`,
każdy z własnym `git init`, wypisane z nazwy w dzienniku.

1. **`adapters/claude-code/skills/relai-core/new-project.md`** — pytanie po generacji struktury, po polsku albo po angielsku, z zapisem przez narzędzie.
2. **`adapters/claude-code/commands/relai-adopt.md` i `relai-update.md`** — to samo pytanie po adopcji i przy aktualizacji, tylko gdy wiersza brak w obu warstwach.
3. **`adapters/claude-code/skills/relai-core/SKILL.md`** — frazy „włącz słownik rzemiosła” i „wyłącz słownik rzemiosła” z angielskimi odpowiednikami; opis skilla zostaje w limicie 1 024 znaków.
4. **`core/templates/SPEC_USTAWIENIA.md` i `SPEC_KOMENDY.md`** — wiersz z zamkniętą listą wartości i frazy; `docs/KOMENDY.md` tego repozytorium według specyfikacji.
5. **Codex i Cursor** — skille Codeksa z generatora (`node adapters/codex/generate-skills.js`), właściwa flaga `--narzedzie` w każdym narzędziu.
6. **`docs/DECYZJE.md`** — aneks do D-20.
7. **Panel** — przycisk z kartą potwierdzenia w „Pomocy”: stan z `status`, zapis przez `on` / `off`, wynik i wskazówka na ekranie; słowa po polsku i po angielsku. Zmiana w `core/panel/` idzie do modów przez `node core/tools/sync-panel-core.js`.
8. **`docs/ARTEFAKTY.md`** — podbite wersje każdego zmienionego artefaktu; `docs/TESTY.md`, gdy przybędą pliki testów.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_3.md` (`- [ ]` → `- [x]`) zaraz po jego sprawdzeniu, nie na
końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Testy jednostkowe sekcji z `test-scope.js plan` (spodziewane: Rdzeń procesu, Panel rdzenia, Adapter Codex, Adapter Cursor, Spójność adapterów, Mod panel) zielone, każdy przebieg z `record`.
- [ ] Na żywo, nowy projekt: struktura powstaje po trzech pytaniach, pytanie o słownik pada osobno po generacji; „tak” daje wiersz i kopię, „nie” daje wiersz i brak kopii.
- [ ] Na żywo, pytanie pada raz: następna sesja, `/relai-update` i `/relai-adopt` w projekcie z wierszem o nic nie pytają. To samo przy wierszu tylko globalnym (podstawiony katalog domowy).
- [ ] Sesja nieinteraktywna bez wiersza: brak pytania i brak wiersza.
- [ ] Fraza i przycisk dają ten sam wynik: porównany wiersz i suma kopii po „włącz” i po „wyłącz”.
- [ ] Panel: przycisk sprawdzony w działającej aplikacji zrzutem, po polsku i po angielsku; karta pokazuje, co się stanie; po „Tak” widać wynik.
- [ ] Panel w projekcie bez `craft-vocabulary.js` w narzędziach: zrozumiałe zdanie zamiast błędu.
- [ ] Trzy pytania startowe bez zmian: tekst sekcji „Paczka dokładnie trzech pytań (D-20)” w `new-project.md` bajt w bajt.
- [ ] `node core/tools/validate-adapters.js`, `node adapters/codex/generate-skills.js --verify`, `node core/tools/sync-panel-core.js --check` i `node core/tools/release-check.js` zielone.
- [ ] Pełny zestaw jednostkowy raz, przed commitem: `node .claude/relai/tools/test-scope.js plan --zamkniecie`, komendy z wyniku z `record`. Film wymaga `npm --prefix docs/zasoby/film/zrodla ci`; paczki kasujesz po przebiegu.
- [ ] Katalog roboczy `.claude/relai/work/SLOWNIK_RZEMIOSLA/E3/` przejrzany raportem (`node .claude/relai/tools/clean-work.js raport`)
      i skasowany po „tak”, liczby przed i po we wpisie; projekty `%TEMP%/relai-slownik-e3-*` wypisane z nazwy i posprzątane.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/SLOWNIK_RZEMIOSLA/STATUS.md`: E3 → ZREALIZOWANY (data), E4 → GOTOWY DO STARTU, linia w dzienniku wdrożenia; link do `PROMPT_ETAP_4.md` po kroku 5.
1a. Katalog roboczy E3 — raport, „tak”, kasowanie; liczby przed i po do wpisu z kroku 2, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: wpis (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez człowieka), podpis
   `Autor: RelAI (<model>) + Lukasz`; przegląd tabeli ryzyk; lekcje do `docs/LEKCJE.md`, pułapki do `docs/PULAPKI.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” → sekcja „Bramki manualne” w `STATUS.md`. Przed E4 Łukasz decyduje, kto mierzy Cursora.
4. `docs/STATE.md` — stan planu jednym zdaniem (plik stoi na progu 300 linii).
5. **Wygeneruj `PROMPT_ETAP_4.md`** wg `SPEC_PROMPT_ETAPU.md`: pomiar samoczynnego włączania na Sonnet 5.6 i Opus 5.6, Codex i Cursor.
6. Commit — propozycja: `feat(core): ask once about the craft vocabulary and switch it from the panel`.
