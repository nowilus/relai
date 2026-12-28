# PROMPT_ETAP_4 — Pomiar samoczynnego włączania skilla

Plan: SLOWNIK_RZEMIOSLA • Etap: **E4 z E5** • Wygenerowano: 2026-12-28 (autor: Opus 5.6, w rytuale „Na koniec” etapu E3) • Wykonawca: **Opus 5.6 w Claude Code** (D-85), `/effort medium`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista modeli z dnia
> `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście `.claude/relai/MODELE-claude-code.md`
> (kolejność klas: `cheap` < `balanced` < `strong`). Model słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś
> użytkownika o przełączenie; ta sama albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście
> → napisz jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany poziom `/effort`:
> `medium` (zakres to zestaw próśb, trzy pomiary i tabela; najtrudniejsza jest rzetelność liczenia, nie kod).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna |
| `docs/plany/SLOWNIK_RZEMIOSLA/PLAN.html` | próg w sekcji 2, wiersz E4 w sekcji 6, ryzyka R3–R5 w sekcji 7 |
| `docs/plany/SLOWNIK_RZEMIOSLA/POMIAR_E1.md` | sekcje „Codex” i „Cursor”: jak uruchamiać próby i czego E1 nie sprawdził |
| `core/tools/eval-triggers.js`, `core/evals/triggers.json` | narzędzie pomiaru i format zestawu |
| `core/optional-skills/craft-anchors/SKILL.md` | opis, który mierzysz i który wolno poprawić |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 1, 2, 5, 7 i 8 oraz L-0113, L-0439 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- **Próg z planu:** każda z 6 próśb włącza skill co najmniej 2 razy na 3; każda z 4 próśb kontrolnych zero razy. Progu nie zmieniasz po zobaczeniu wyników.
- **Modele:** Sonnet 5.6 i Opus 5.6 w Claude Code, po 3 przebiegi każdej prośby. Codex przez `codex exec`.
- **Najwyżej dwie poprawki opisu.** Po drugiej nieudanej piszesz wynik i pytasz Łukasza. Hook podpowiadający „użyj skilla” powstaje tylko aneksem do planu.
- Pomiary idą wyłącznie na subskrypcji, bez płatnego API. Przy końcu limitu zawieszasz pracę i wznawiasz po odnowieniu.
- Mechanizm kopii (E2), pytanie, frazy i przycisk (E3) są zamknięte. Nie przebudowujesz ich.
- **Granica:** README, `history.md`, numery wersji, wydanie i usunięcie prywatnej kopii skilla to E5.

**Przed startem do rozstrzygnięcia z Łukaszem:** kto mierzy Cursora — Łukasz ręcznie w aplikacji czy sesja przez CLI `agent` po zalogowaniu przez Łukasza. Bez pomiaru README w E5 mówi „niesprawdzone w Cursorze”.

## Stan wyjściowy (stan z 2026-12-28, po E3; sprawdź go na starcie)

RelAI 4.1.0, gałąź `main`, zmiany z E2 i E3 niewydane. Zainstalowany plugin nie ma słownika, więc mierzysz to drzewo przez `--plugin-dir`.

```
core/optional-skills/craft-anchors/    źródło skilla, 8 plików
core/process/craft-vocabulary.js       on | off | status; hook startu kładzie kopię, gdy wiersz mówi „włączony”
core/tools/eval-triggers.js            świeże sesje claude -p w kopii fixtury; --model, --ids, --max-turns, --out
core/evals/triggers.json               zestaw pozycji: id, skill, folder, expect, prompt
core/evals/fixtures/relai/             projekt RelAI bez wiersza „Słownik rzemiosła”
core/process/tests/eval-triggers.test.js
docs/archiwum/pomiary/                 wcześniejsze pomiary wyzwalania, wzór raportu
```

**Czego jeszcze nie ma (to jest zakres tego etapu):** próśb o skill `craft-anchors` w zestawie, fixtury z wierszem „włączony” i wyniku dla któregokolwiek narzędzia poza próbą z E1.

Co już wiadomo o pomiarze:

- `eval-triggers.js` puszcza każdą pozycję raz. Trzy przebiegi to trzy uruchomienia z osobnym `--out`.
- Narzędzie zna tylko sesje `claude -p`. Ładuje ustawienia projektu, bez ustawień użytkownika, więc prywatny skill Łukasza nie miesza wyniku.
- Odczyt jest liczony ze ścieżki `/skills/craft-anchors/`. Źródło w `.claude/relai/optional-skills/` ma inną ścieżkę i nie zostanie policzone; odczyt stamtąd wypisz osobno.
- Sesja ucięta limitem tur bez wywołania skilla to „nie zmierzono”, nigdy „nie włączył się” (L-0113). Prośby o ekran albo obraz potrafią trwać dłużej niż 4 tury.
- Kontrola pozytywna przed serią: w pierwszej sesji sprawdź w zdarzeniu `init`, że skill jest na liście. Bez niego wynik 0 z 3 nic nie znaczy.
- W Codeksie E1 dał 0 z 6 przy prośbie bez nazwy skilla, a kopia z hooka jest widoczna dopiero od następnego startu. Na tej maszynie Codex może pokazać też prywatną kopię: zapisuj, którą pozycję wziął.
- Cursor: trzy projekty opisane na końcu sekcji „Cursor” w `POMIAR_E1.md`.
- Próby E3 z pytaniami na żywo używały strumienia JSON i odpowiadania tylko na `AskUserQuestion`. Szerokich uprawnień do powłoki sesjom próbnym nie dajesz: tryb auto je blokuje i tego nie obchodzisz.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 1, 2, 5, 7, 8.
**Ryzyka etapu:** SR1 (wiersz w tabeli skrótu startu); R3, R4 i R5 z planu.

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/SLOWNIK_RZEMIOSLA/E4/`.** Wszystko tymczasowe powstaje tam. Projekty próbne poza repozytorium: `%TEMP%/relai-slownik-e4-*`,
wypisane z nazwy w dzienniku.

1. **`core/evals/fixtures/`** — projekt z wierszem `Słownik rzemiosła | włączony`. Kopię skilla kładzie hook startu, tak jak u ludzi; nie wkładasz jej ręcznie.
2. **`core/evals/triggers.json`** — 6 próśb, które mają włączyć skill (obraz, postać, film, strona, ekran aplikacji, poprawa promptu do obrazu), i 4 kontrolne (wykres, kod bez interfejsu, zwykły tekst, pytanie o stan projektu). Prośby po polsku, bez nazwy skilla i bez słów przepisanych z jego opisu. Zestaw i próg zapisujesz przed pierwszym pomiarem.
3. **Claude Code** — 10 próśb × 3 przebiegi × 2 modele, czyli 60 sesji.
4. **Codex** — ten sam zestaw przez `codex exec`, po 3 przebiegi.
5. **Cursor** — według decyzji Łukasza: które katalogi czyta, czy pokazuje dwie pozycje, kilka próśb z zestawu.
6. **`core/optional-skills/craft-anchors/SKILL.md`** — tylko gdy próg nie przejdzie: do dwóch poprawek opisu, każda z ponownym pomiarem całego zestawu i wpisem w `docs/ARTEFAKTY.md`. Opis zostaje w limicie 1 024 znaków.
7. **`docs/plany/SLOWNIK_RZEMIOSLA/POMIAR_E4.md`** — tabela: prośba, narzędzie, model, wynik z 3; osobno „nie zmierzono”; wersje narzędzi i data.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_4.md` (`- [ ]` → `- [x]`) zaraz po jego sprawdzeniu, nie na
końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Zestaw i próg zapisane przed pierwszym pomiarem; w zestawie nie ma nazwy skilla.
- [x] Kontrola pozytywna: skill jest na liście w pierwszej turze sesji pomiarowej, a kopię położył hook, nie człowiek.
- [x] Claude Code, Sonnet 5.6: 6 próśb po co najmniej 2 z 3, 4 kontrolne po 0 z 3; liczba sesji „nie zmierzono” podana.
- [x] Claude Code, Opus 5.6: to samo.
- [x] Codex: wynik każdej prośby z 3 przebiegów, z podaniem, którą kopię skilla wziął. Wynik poniżej progu jest wynikiem, a nie powodem do przemilczenia: trafia do tabeli i do Łukasza.
- [x] Cursor: wynik z aplikacji albo CLI, a przy braku pomiaru zdanie „niesprawdzone w Cursorze” w `POMIAR_E4.md`.
- [x] Zmieniony opis skilla (jeśli był): najwyżej dwie wersje, każda zmierzona całym zestawem, `docs/ARTEFAKTY.md` podbity.
      Adnotacja 2026-12-28: opis bez zmian. W Claude Code próg przeszedł, a Codex nie wysyła opisu modelowi, więc poprawka nie miała tam na co działać.
- [x] Testy jednostkowe sekcji z `test-scope.js plan` (spodziewane: Rdzeń procesu) zielone, każdy przebieg z `record`; `node core/tools/validate-adapters.js` i `node core/tools/release-check.js` zielone.
- [x] Pełny zestaw jednostkowy raz, przed commitem: `node .claude/relai/tools/test-scope.js plan --zamkniecie`, komendy z wyniku z `record`. Film wymaga `npm --prefix docs/zasoby/film/zrodla ci`; paczki kasujesz po przebiegu.
- [x] Katalog roboczy `.claude/relai/work/SLOWNIK_RZEMIOSLA/E4/` przejrzany raportem (`node .claude/relai/tools/clean-work.js raport`)
      i skasowany po „tak”, liczby przed i po we wpisie; projekty `%TEMP%/relai-slownik-e4-*` wypisane z nazwy i posprzątane.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/SLOWNIK_RZEMIOSLA/STATUS.md`: E4 → ZREALIZOWANY (data), E5 → GOTOWY DO STARTU, linia w dzienniku wdrożenia; link do `PROMPT_ETAP_5.md` po kroku 5.
1a. Katalog roboczy E4 — raport, „tak”, kasowanie; liczby przed i po do wpisu z kroku 2, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: wpis (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez człowieka), podpis
   `Autor: RelAI (<model>) + Lukasz`; przegląd tabeli ryzyk; lekcje do `docs/LEKCJE.md`, pułapki do `docs/PULAPKI.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” → sekcja „Bramki manualne” w `STATUS.md`; bramka Cursora rozstrzygnięta albo przeniesiona do E5 z powodem.
4. `docs/STATE.md` — stan planu jednym zdaniem (plik stoi na progu 300 linii).
5. **Wygeneruj `PROMPT_ETAP_5.md`** wg `SPEC_PROMPT_ETAPU.md`: README, `history.md`, wydanie `relai` i modów z podbitymi numerami, backup i usunięcie prywatnej kopii po „tak”.
6. Commit — propozycja: `test(evals): measure how often craft-anchors triggers on its own`.
