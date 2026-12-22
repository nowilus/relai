# PROMPT_ETAP_11 — Kolizje z otoczeniem: narzędzie, sekcja audytu, strona zgodności

Plan: TESTY_I_SPOJNOSC • Etap: **E11 z E14** (czwarty w kolejności po E9: E13 → E10 → E14 → E11 → E12; po nim zostaje E12) • Wygenerowano: 2026-12-22 (autor: Opus 5.6, w rytuale „Na koniec" etapu E14) • Wykonawca: **Opus 5.6 w Claude Code** (D-85, świeże sesje) — `/effort medium`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-22`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `medium` (tabela etapów planu, wiersz E11; to także punkt startowy modelu z listy).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan po E14, ryzyka, indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/STATUS.md` | tabela etapów (E14 ma być `ZREALIZOWANY`), otwarte bramki |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | sekcja 5 punkt 16 („Kolizje z otoczeniem”), wiersz E11 w sekcji 6, wiersz „10. Kolizje widać” w weryfikacji, ryzyka 9, 12 i 18, przypadek „Raport kolizji nie może odczytać katalogu użytkownika”, Aneks D (wiersz „styl skrótowy”). Plik duży: Grep po frazie, odczyt zakresami |
| `docs/AUDYT_PROMPTOW_2026-12-18.md` | sekcja 5, tabela K1–K11: materiał strony i lista do porównania z przebiegiem |
| `docs/DECYZJE.md` | wyłącznie wpis D-94 (pierwszeństwo RelAI, cztery obszary) |
| `docs/LEKCJE.md` | pełne brzmienie zasad 3, 5, 7, 9 i 12 oraz L-0381 i L-0384 |
| `adapters/claude-code/commands/relai-audit.md` | 109 l., 6 351 B; tu dochodzi sekcja kolizji i kontrola mapy testów |
| `core/process/test-scope.js` | wyłącznie nagłówek (l. 1–33): wzór samowystarczalnego narzędzia z opisem kodów wyjścia |
| `core/process/session-signals.js` | wyłącznie lista `NARZEDZIA` i `provisionTools` (ok. l. 185–222): kopia narzędzia w projekcie |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa. Polecenia Bash
bez gołego `cd`. Dokument `.md` zmieniasz wyłącznie Edit/Write. Skrypt z wyrażeniem regularnym albo
ścieżką Windows piszesz narzędziem Write, nigdy heredokiem ani `node -e`. `record` tylko po komendzie
z wyniku `plan`, z prawdziwym kodem.

## Decyzje już podjęte — nie otwierasz ich ponownie

- **Raport, nie blokada i nie naprawa** (plan, założenie 10): narzędzie niczego cudzego nie zmienia,
  a `/relai-audit` tylko informuje.
- **Czego narzędzie nie czyta** (plan, sekcja 5 pkt 16): plików ustawień, `.claude.json`, `.mcp.json`
  i poświadczeń. Czyta pliki Markdown reguł i nagłówki agentów; cytuje najwyżej jedną linię.
- **Zamknięta lista sygnałów**, przyjęta przez człowieka w kroku ⚑ niżej, przed pierwszą linią kodu.
- **„Nie sprawdzono” to nie „brak kolizji”:** osobny komunikat i osobny kod wyjścia.
- **Pierwszeństwo RelAI obejmuje cztery obszary** (D-94): planowanie, testy, przegląd zmian, definicja
  ukończenia. Reguła spoza nich nie jest kolizją z procesem.
- **Przydział modeli z D-95** jest wdrożony w E14; agentów z przypiętym `model:` (K10) opisuje strona.
- **Granica zakresu:** wydanie 3.12.0, test skoku i lista porządków w `~/.claude` to E12. E11 **nie
  wydaje** niczego i nie zmienia ani jednego pliku w katalogu użytkownika. Cursor bez zmian zachowania:
  różnicę opisuje strona. Codex dostaje kopię komendy z generatora.

## Stan wyjściowy (co realnie zastajesz po E14)

RelAI **3.11.1** wydany 2026-12-22; zmiany E10 i E14 są w repozytorium, niewydane. Zainstalowany plugin
ich nie ma, więc próba komendy na żywo ładuje drzewo robocze przez `--plugin-dir`.

Co dał E14: pomiar zachowań na 5.6 ([POMIAR_E14.md](POMIAR_E14.md)); pola `model` i `effort` w plikach
agentów RelAI; ocena wpływu testów na klasie `balanced`, a diff dłuższy niż ok. 30 tys. znaków jako plik
(Aneks F). Opus 5.6 często pomija zdanie „Zakres testów: …” przed pierwszą komendą — jesteś tym modelem,
więc napisz je, zanim uruchomisz testy.

```
adapters/claude-code/commands/relai-audit.md   # 109 l.; Krok 1 źródła, 2 porządki, 3 zdrowie, 4 układ, 5 po odpowiedzi
core/process/test-scope.js                     # `check`: 0 = kompletna, 1 = luki, 2 = brak mapy, 3 = mapa nieczytelna, 4 = git
core/process/session-signals.js                # NARZEDZIA: lista kopii do .claude/relai/tools/
core/tools/release-map.json                    # `core/process/**` pokrywa kod; dokumenty użytkownika wymienione z nazwy
docs/AUDYT_PROMPTOW_2026-12-18.md              # K1–K11 z plikami i liniami, stan z 2026-12-18
docs/PRZENOSNOSC.md                            # co dają Cursor i Codex; strona zgodności to osobny temat
```

**Rozjazd w planie, do rozstrzygnięcia w kroku ⚑:** plan wymienia dwa sygnały, których nie widać
w plikach reguł i nagłówkach agentów — „hook narzucający styl każdej odpowiedzi” (definicja hooka leży
w ustawieniach albo w `hooks.json` pluginu) i „ten sam skill z dwóch źródeł” (nagłówki `SKILL.md`).
Zakaz czytania ustawień jest twardy.

**Czego jeszcze nie ma (to jest zakres tego etapu):** `env-collisions.js` z testami i kopią w projekcie;
sekcji „Kolizje z otoczeniem” i kontroli mapy testów w `/relai-audit`; strony zgodności.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 3, 5, 7, 9, 12.
**Ryzyka etapu:** TS12 (wiersz w tabeli skrótu startu); ryzyka 9, 12 i 18 planu.

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E11/`.** Wszystko tymczasowe —
fixtury próbne, wyjścia przebiegów, skrypty — powstaje tam. Artefakt, który z natury musi leżeć **poza**
projektem, wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz od `relai-e11-…`.

0. **Krok ⚑ — jedno pytanie do człowieka przed kodem** (plan, sekcja 9), trzy części:
   - **zgoda na odczyt** plików reguł i nagłówków agentów w `~/.claude`; bez zgody przebieg na katalogu
     wykonawcy odpada, a sekcja raportu mówi „nie sprawdzono”;
   - **lista sygnałów:** wymóg pokrycia w procentach; test pierwszy „zawsze” albo „obowiązkowo”; agent
     planowania albo przeglądu z „MUST BE USED” lub „PROACTIVELY”; reguła każąca pisać plan poza
     `docs/plany/`; styl skrótowy narzucony każdej odpowiedzi; ten sam skill z dwóch źródeł;
   - **dwa sygnały z rozjazdu wyżej:** propozycja — czytać także nagłówki `SKILL.md` i pliki Markdown
     zainstalowanych pluginów, a `hooks.json` i ustawień nie czytać (styl skrótowy rozpoznawany z treści
     skilla). Odpowiedź rozszerzająca odczyt ponad plan → aneks.
1. **`core/process/env-collisions.js`** — Node bez zależności, samowystarczalny, komunikaty ASCII. Dla
   każdego trafienia: plik, linia, sygnał, obszar RelAI, cytat najwyżej jednej linii. Katalog
   użytkownika podawany opcją, żeby testy nigdy nie czytały prawdziwego. Osobne kody: brak kolizji,
   są kolizje, nie sprawdzono, błędne wywołanie; opisane w nagłówku pliku.
2. **Testy** `core/process/tests/env-collisions.test.js`, najpierw czerwone: każdy sygnał z trafieniem
   i z podobną regułą, która nie koliduje; brak sygnałów; katalog nieczytelny; plik ustawień i plik
   z poświadczeniami w fixturze nieotwarte (dowód negatywny). Sekcja w `docs/TESTY.md`, jeśli `check`
   jej zażąda.
3. **Kopia w projekcie:** wiersz w `NARZEDZIA` (`session-signals.js`), bo komenda nie ma dostępu do
   katalogu pluginu; `release-map.json` — sprawdzasz, czy nowe pliki mają typ, i dopisujesz brakujące.
4. **`relai-audit.md`:** sekcja „Kolizje z otoczeniem” z wynikiem narzędzia i trzema stanami (kolizje /
   brak / nie sprawdzono) oraz kontrola mapy testów (`test-scope.js check`; kod 2 = brak mapy, nie
   błąd). Zakaz zmian w plikach użytkownika zapisany w „Zakazach tej komendy”.
5. **Strona „Zgodność z innymi pluginami”** — nowy plik w `docs/` (nazwa do ustalenia, bez daty
   i wersji): co prowadzi RelAI, co zostawia innym, K1–K11 i co z każdą zrobić, różnica Cursora.
   Link z `docs/PRZEWODNIK.md` i `README.md`; wiersz w `release-map.json` obok `docs/PRZENOSNOSC.md`.
6. **Przebieg na katalogu wykonawcy** (po zgodzie) porównany z K1–K11: każda pozycja „wykryta”,
   „poza listą sygnałów” albo „już nieaktualna”, z powodem.
7. Kopie Codeksa (`node adapters/codex/generate-skills.js`), wpisy `docs/ARTEFAKTY.md`, opis
   `/relai-audit` w `docs/KOMENDY.md`; bez podbicia wersji pluginu.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_11.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Krok ⚑ rozstrzygnięty przed kodem, odpowiedzi w sekcji „Bramki manualne” `STATUS.md`.
- [x] Fixtura z kopią reguły „MANDATORY TDD”: raport podaje plik, linię i obszar „testy”.
- [x] Fixtura bez sygnałów: „brak kolizji”; katalog nieczytelny: „nie sprawdzono”; kody wyjścia różne.
- [x] Dowód negatywny: pliki ustawień, `.claude.json`, `.mcp.json` i poświadczeń w fixturze nie są
      otwierane (test na liście otwartych plików), a ich treści nie ma w wyjściu.
- [x] Przebieg na katalogu wykonawcy porównany z K1–K11 w tabeli we wpisie dziennika; suma kontrolna
      odczytanych plików przed i po taka sama. Bez zgody — zapis „nie sprawdzono, brak zgody”.
- [x] `/relai-audit` na żywo (`--plugin-dir`, model z `init`): sekcja kolizji i kontrola mapy są
      w raporcie, `docs/` bez zmian po samym raporcie.
- [x] Strona zgodności: K1–K11 komplet, linki działają, `release-check.js` nie zgłasza nieznanego typu.
- [x] Testy: jednostkowe sekcji dotkniętych zmianą z `test-scope.js plan` (zdanie „Zakres testów: …”
      przed pierwszą komendą, ocena wpływu zgodnie z werdyktem `Delegacja:`, każdy przebieg z `record`).
- [x] `node core/tools/validate-adapters.js` → 0; `node adapters/codex/generate-skills.js --verify`
      → spójne; `test-scope.js check` → 0.
- [x] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy”, z autorem w nagłówku;
      `docs/STATE.md` zaktualizowany.
- [x] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy
      z wyniku z `record`; wszystko zielone.
- [x] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E11/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak"; liczby przed i po
      w sekcji „Zweryfikowane" wpisu. Artefakty poza tym katalogiem (`%TEMP%/relai-e11-…`) wypisane
      z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E11 → `ZREALIZOWANY <data>`, **E12** → `GOTOWY DO STARTU`,
   linia w dzienniku wdrożenia; link do `PROMPT_ETAP_12.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E11/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (Opus 5.6) + Lukasz`; przed wpisem `test-scope.js check` i streszczenie przebiegów
   `record` w „Zweryfikowane” (`stage-closing.md`). Tabela ryzyk (TS12); lekcje z etapu do
   `docs/LEKCJE.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” → sekcja „Bramki manualne” `STATUS.md`
   (`OTWARTA`); rozstrzygnięte w etapie → `ROZSTRZYGNIĘTA <data> — <jak>`.
4. `docs/STATE.md` — narzędzie kolizji, sekcja audytu, strona zgodności; akapit „Gdzie jesteśmy”.
   Plik ma 299 linii przy progu 300: podmieniasz zdania, nie dopisujesz. Linia „Aktywny plan”
   w `CLAUDE.md` i `AGENTS.md` mówi, który etap jest gotowy — aktualizujesz obie.
5. **Wygeneruj `PROMPT_ETAP_12.md`** w tym folderze, ze specyfikacji
   `core/templates/SPEC_PROMPT_ETAPU.md` (otwórz, nie z pamięci) i `relai-planning`
   `stage-prompts.md`: na bazie wiersza E12 w sekcji 6 planu i Aneksu D (wydanie 3.12.0, test skoku
   3.10.0 → 3.12.0 i 3.11.1 → 3.12.0), sekcji 9 (porządki w `~/.claude`), aneksu do LEKKA_INSTALACJA,
   otwartych bramek ze `STATUS.md`, realnego stanu po E11 i lekcji z E11. E12 jest ostatnim etapem,
   więc jego „Na koniec” prowadzi do sekwencji zamknięcia planu (`plan-closing.md`).
6. Commit — propozycja, conventional message po angielsku (np. `feat(audit): report collisions with the
   user environment (TESTY_I_SPOJNOSC E11)` i `docs(plan): close TESTY_I_SPOJNOSC E11, add stage 12
   prompt`), z linią `Co-Authored-By`.
