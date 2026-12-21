# PROMPT_ETAP_10 — Lista modeli z punktem startowym effort, nakładka Claude dla modeli 5.6 i kontrole wydania

Plan: TESTY_I_SPOJNOSC • Etap: **E10 z E14** (drugi w kolejności po E9: E13 → E10 → E14 → E11 → E12) • Wygenerowano: 2026-12-21 (autor: Opus 5.6, w rytuale „Na koniec" etapu E13; zastępuje wersję z 2026-12-20, sprzed Aneksu D) • Wykonawca: **Opus 5.6 w Claude Code** (D-85, świeże sesje) — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (Aneks D, wiersz E10: nowe pole czytane maszynowo w kilku miejscach,
> kilkanaście reguł nakładki ze źródłami i dwie kontrole wydania z testami obu gałęzi).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan po wydaniu 3.11.1, ryzyka, indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/STATUS.md` | tabela etapów (E13 ma być `ZREALIZOWANY`) i bramka `OTWARTA` „Adnotacja przy Haiku 5.5 na liście modeli” |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | Aneks D (`id="aneks-d"`): punkt 1 wiersz M4, **cała tabela punktu 2** (wiersze z „E10”), punkt 4 wiersz E10, punkt 7. Z planu: sekcja 2 (S1, S2, S3, S9), sekcja 5 wiersze „Effort etapu” i „Reguły promptów” z akapitem „Kontrole wydania”, przypadki brzegowe „Model sesji nie występuje na liście” i „Lista modeli w projekcie nie ma pola effort”. Plik duży: Grep po kotwicy, odczyt zakresami |
| `docs/DZIENNIK.md` | wyłącznie wpis „TESTY_I_SPOJNOSC E13” (sekcje „Zweryfikowane” i „Świadomie odłożone”) |
| `docs/LEKCJE.md` | pełne brzmienie zasad 2, 7, 10, 13 i 14 oraz L-0364, L-0371, L-0374, L-0375 |
| `adapters/claude-code/MODELE.md` | 52 l.; blok danych z 5.6 i „Notes for the reader” ze zdaniem o Fable (S2) |
| `adapters/claude-code/commands/relai-models.md` | 183 l.; jak komenda czyta, pokazuje i zapisuje listę; Krok 2 z plikiem `Z-PLUGINU-…` (od 3.11.1) |
| `core/prompt/rodziny/nakladka-claude.md`, `core/prompt/REGULY.md` | 113 i 335 l.; reguły C2 i C7–C11 wobec reguł ogólnych (l. ok. 134 i 229, S9) |
| `core/templates/SPEC_PROMPT_ETAPU.md`, `adapters/claude-code/skills/relai-planning/stage-prompts.md` | linia metryczna i kontrola modelu: zdanie o effort (l. 52–57 i 33–40, S3) |
| `core/tools/release-checks.js` | 734 l.; wzór kontroli z testem (`modele`, `stary-numer`) dla dwóch nowych kontroli |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa. Pliki duże
czytasz zakresami. Polecenia Bash bez gołego `cd` (L-0370). Dokument `.md` zmieniasz wyłącznie
Edit/Write (L-0371). Tekst z `\n`, wyrażeniem regularnym albo ścieżką Windows — plik przez Write
w katalogu etapu, uruchamiany z pliku. Składnię narzędzia repo czytasz z nagłówka pliku, nie przez
`--help` (L-0374). `record` tylko po komendzie z wyniku `plan`, z kodem z `$?` tego przebiegu
(L-0364, L-0375).

## Decyzje już podjęte — nie otwierasz ich ponownie

- **Aneks D zaakceptowany 2026-12-21.** Etapy od E13 wykonuje Opus 5.6; Opus 5.6 i Sonnet 5.6 są
  kryterium odbioru (D-90), Haiku 5.5 i Fable 5.2 nie są mierzone ponownie.
- **Punkt startowy effort mieszka na liście modeli** (plan, sekcja 5 „Effort etapu”; Aneks D, punkt 2):
  nowe pole przy modelu; Opus 5.6, Sonnet 5.6 i Haiku 5.5 — `medium`, Fable 5.2 — `high` (do
  potwierdzenia w kroku ⚑). Brak pola → `medium`, bez osobnego komunikatu. Wartości zmierzonych na
  5.5 nie przenosisz jako dowodu.
- **Nakładka** (Aneks D, punkt 2 i punkt 4 wiersz E10): reguły C7 i C8 obejmują też Opus 5.6; reguły
  dla modeli, których nie ma na żadnej liście (Opus 5, Sonnet 5), **znikają** z nakładki i zostają
  w historii gita; zakaz meldunków z C10 na 5.6 **nie przechodzi**. C2 nazywa regułę ogólną
  `REGULY.md`, którą zastępuje (S9). Reguła dla Haiku 5.5 — nazwana kontrola końca pracy.
- **Teksty hooków, skilli i ról załogi zostają bez zmian** — zmienia je E14, wyłącznie po pomiarze.
- **Wymóg Fable do architektury i planów odwołany** 2026-10-14 (D-84 zmieniona) — zdanie S2
  w `MODELE.md` znika.
- **Haiku 5.5 — adnotacja przy modelu na liście** (decyzja Łukasza 2026-12-19, bramka w `STATUS.md`):
  „zakres testów — zdanie decyzji i delegacja zawodne (E4: 1/3, 0/3)”.
- **Kontrole wydania w `release-check.js`** (plan, sekcja 5): każda nazwa modelu w nakładce musi
  występować na którejś liście modeli; lista albo nakładka starsza niż próg → ostrzeżenie w raporcie.
- **Kopia listy w projekcie jest trwała** (ryzyko M2); drogę nowszej listy zbudował E13 — nie
  zmieniasz jej zachowania.
- **Granica zakresu:** pomiar zachowań 5.6, przydział modeli D-95, pola `model` i `effort` w plikach
  agentów i raport ról CODER/TESTER — E14; sygnał „styl skrótowy” i `env-collisions.js` — E11; wydanie
  3.12.0 — E12. E10 **nie wydaje** niczego. Cennik bez zmian. Cursor bez zmian; lista Codeksa — tylko
  pole effort, jeśli krok ⚑ tak rozstrzygnie.

## Stan wyjściowy (co realnie zastajesz po E13)

W chwili pisania promptu (2026-12-21) praca E13 stoi w drzewie roboczym na `9314730`, a wydanie 3.11.1
czeka na „tak” Łukasza. **Zanim zaczniesz, sprawdź to w `STATUS.md`:** E13 bez statusu `ZREALIZOWANY`
albo `git tag` bez `v3.11.1` → zatrzymaj się i powiedz o tym; E10 stoi na wydanym 3.11.1.

Co dał E13: lista w pluginie zna Opus 5.6 i Sonnet 5.6 (`list-date` 2026-12-21); cennik i pięć kopii
w modach mają ceny obu; hook startu kładzie nowszą listę pluginu obok kopii projektu jako
`.claude/relai/Z-PLUGINU-MODELE-<narzędzie>.md`, a `/relai-update` i `/relai-models` pokazują różnicę.

```
adapters/claude-code/MODELE.md                     # 52 l.; 2026-12-21, bez pola effort; zdanie S2 w „Notes for the reader”
.claude/relai/MODELE-claude-code.md                # kopia projektu, ta sama data (gitignored)
adapters/codex/MODELE.md, adapters/cursor/MODELE.md  # 47 i 50 l.; bez pola effort
adapters/claude-code/commands/relai-models.md      # 183 l.; zapis listy bez pola effort
core/process/session-signals.js                    # wylozNowszaListe: porównuje wyłącznie list-date; uzupelnijRodzine: wzór uzupełniania pola w starej kopii
core/prompt/rodziny/nakladka-claude.md             # 113 l.; overlay-date 2026-09-24; C7, C8 „Opus 5.5”; C9 „Opus 5”, C10 „Sonnet 5”, C11 „Fable 5.1”
core/prompt/REGULY.md                              # 335 l.; reguła ogólna sprzeczna z C2 (S9)
core/templates/SPEC_PROMPT_ETAPU.md                # 429 l.; effort: z tabeli etapów planu, inaczej medium (S3)
adapters/claude-code/skills/relai-planning/stage-prompts.md  # 67 l.; to samo zdanie
core/tools/release-checks.js, core/tools/release-check.js    # kontrola `modele` porównuje daty dwóch kopii; nakładki i wieku nie sprawdza nic
effort/hooks/judge.ts                              # czyta frazę „Zalecany poziom `/effort`:” — brzmienia nie zmieniasz
```

**Pułapka z E13, którą musisz rozstrzygnąć w zakresie:** różnicę listy wyzwala **późniejszy
`list-date`**. Dodanie pola effort bez nowej daty zostawi projekty, które przyjęły listę z 3.11.1, ze
starą kopią bez pola. Lista dostaje datę odczytu z tego etapu, a test pokazuje, że projekt z listą
z 2026-12-21 dostaje różnicę.

**Czego jeszcze nie ma (to jest zakres tego etapu):** pola punktu startowego effort i jego zapisu
w `/relai-models`; zdania o effort z listy w specyfikacji i skillu; reguł nakładki dla Opus 5.6
i Sonnet 5.6; reguły dla Haiku 5.5 i odwołania C2 do reguły ogólnej; adnotacji Haiku 5.5; dwóch
kontroli wydania.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 7, 10, 13, 14.
**Ryzyka etapu:** M2, M5, K3 (wiersze w tabeli skrótu startu); ryzyka 14 i 15 planu.

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E10/`.** Wszystko tymczasowe —
skrypty, wycinki planu, pobrane strony, wyjścia narzędzi — powstaje tam. Artefakt, który z natury musi
leżeć **poza** projektem (`%TEMP%`, kopia fixtury), wpisujesz do wpisu dziennika **z nazwy**, a jego
nazwę zaczynasz od `relai-e10-…`.

0. **⚑ Pytania na start (jedno AskUserQuestion), zanim zmienisz pliki:**
   (a) punkt startowy Fable 5.2: `high` (Rekomendowane — strona dostawcy zaleca go do długiej pracy
   agentowej i taki jest domyślny poziom w API) czy `medium` (tak Claude Code uruchamia ten model
   domyślnie); (b) czy pole effort dostaje też lista Codeksa (propozycja: nie — etapy Codeksa mają
   własną tabelę poziomów); (c) zgoda na odczyt stron dostawcy w tym etapie — potrzebna do źródeł reguł
   5.6 i Fable 5.2 (bez zgody reguły powstają z tabeli Aneksu D z datą odczytu 2026-12-21, a C11 traci
   nazwę spoza listy bez nowej reguły); (d) progi wieku dla kontroli wydania (propozycja: jak w hooku
   startu — lista z wiersza `Lista modeli`, domyślnie 7 dni; nakładka 30 dni). Odpowiedzi do `STATUS.md`,
   sekcja „Bramki manualne”.
1. **`adapters/claude-code/MODELE.md`** — pole `effort` w bloku danych (nazwane, z zamkniętą listą
   brzmień: `low`, `medium`, `high`, `xhigh`, `max`; inne brzmienie albo brak → `medium` — zasada 7),
   opis pola w „Parsing rules”, adnotacja Haiku 5.5, bez zdania S2, nowy `list-date`. Nazwy, klasy
   i ID bez zmian, o ile odczyt stron ich nie podważy.
2. **`adapters/claude-code/commands/relai-models.md`** — komenda pokazuje i zapisuje nowe pole razem
   z resztą listy; stara lista bez pola działa dalej. Sprawdź, czy różnica z Kroku 7 i wiersz listy
   w `relai-update.md` pokazują pole bez zmiany brzmienia.
3. **`core/templates/SPEC_PROMPT_ETAPU.md`, `stage-prompts.md`** — jedno zdanie: zalecany `/effort`
   bierze poziom z tabeli etapów planu, a gdy plan go nie podaje — punkt startowy modelu wykonawczego
   z listy; bez listy albo pola `medium` (S3). Plan mówi tylko, że punkt startowy pochodzi z listy;
   jawny poziom z tabeli etapów idzie przed nim, bo inaczej `high` z Aneksu D dla E10 i E14 zniknąłby
   przy Opus 5.6 z polem `medium` (wersja promptu z 2026-12-20 miała kolejność odwrotną). Kopie
   Codeksa: `node adapters/codex/generate-skills.js`.
4. **`core/prompt/rodziny/nakladka-claude.md`** — reguły z tabeli punktu 2 Aneksu D:
   - *oba modele 5.6:* prośba o plan w 1–2 zdaniach przed pierwszym narzędziem i krótka wiadomość przy
     nowej części pracy, zmianie planu albo wolnej komendzie;
   - *Opus 5.6:* C7 i C8 obejmują go obok Opus 5.5 — o ile Opus 5.5 ma zostać w zakresie, skoro kontrola
     z punktu 5 dopuszcza tylko nazwy z list (rozstrzygnij: nazwa schodzi z zakresu, treść reguły
     zostaje); dopisek o pełnym zapisie **tylko** dla audytu, przekazania i przeglądu prawnego; limit
     słów z celem ok. 70%, tylko gdy oryginał podaje twardy limit; prace wizualne — prośba o dopracowanie
     i konkretne wzorce, obok C5; praca wykonywana przez ludzi nazwana wprost przy szacunkach czasu;
   - *Sonnet 5.6:* zakres bez dodatkowych zmian i rozsądne założenie zamiast serii pytań; limit
     wyszukiwań w zadaniu badawczym; format wyniku podany wprost, gdy ma być lista;
   - *Haiku 5.5:* nazwana kontrola końca pracy; *Fable 5.2:* C11 po odczycie strony tego modelu;
   - C9 i C10 usunięte, C2 z odwołaniem do reguły ogólnej, `overlay-date`, źródło i data przy każdej
     regule. Odwołania „Reguły z nazwą (C7–C10)” w C6 dostają nowe numery.
   **`core/prompt/REGULY.md`** — tylko jeśli S9 wymaga zdania po stronie reguły ogólnej.
5. **`core/tools/release-checks.js`** (+ `release-map.json`, jeśli powstanie plik) — kontrola „nazwy
   nakładki ↔ listy” (wszystkie nakładki, wszystkie trzy listy) i „wiek listy i nakładki” (ostrzeżenie,
   nie czerwień), test obu gałęzi każdej w `core/process/tests/`.
6. **Prośby o tok rozumowania:** przejrzyj komendy, agentów i szablony (`adapters/claude-code/commands`,
   `agents`, `core/prompt`, `core/templates`) pod kątem prośby o wypisanie toku rozumowania w odpowiedzi.
   Przegląd grepem z 2026-12-21 znalazł wyłącznie zakazy takiej prośby; wynik zapisz we wpisie.
7. Wpisy `docs/ARTEFAKTY.md` dla każdego zmienionego artefaktu; **bez podbicia wersji** (wydanie w E12).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_10.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Krok ⚑ rozstrzygnięty i wpisany do `STATUS.md` przed pierwszą zmianą pliku.
- [ ] Testy nowego zachowania napisane przed kodem i czerwone z asercji (`AssertionError`, nie błąd
      ładowania; asercja obecności najpierw sprawdza prawdziwe zdanie — L-0368), potem zielone.
- [ ] Pole effort: lista z polem, bez pola i z brzmieniem spoza zamkniętej listy — trzy gałęzie w jednym
      teście (wartość z listy / `medium` / `medium`).
- [ ] Projekt z listą z 2026-12-21 bez pola effort dostaje po starcie hooka plik `Z-PLUGINU-…` z nową
      listą, a jego kopia zostaje bajt w bajt ta sama.
- [ ] Prompt etapu wygenerowany dla Fable 5.2 niesie poziom z kroku ⚑ (a), dla Opus 5.6 — `medium`;
      poziom z tabeli planu wygrywa z listą (dowód: test albo próba na kopii listy w katalogu etapu).
- [ ] `/relai-prompt` dla celu Opus 5.6 i dla celu Sonnet 5.6 niesie reguły ze swoją nazwą, a nie niesie
      reguł drugiego modelu (próba na żywo, `claude -p` na subskrypcji, pełne ID modelu; wynik zapisuje
      model ze zdarzenia `init`).
- [ ] Kontrola wydania: kopia nakładki z nazwą spoza list → `release-check.js --tylko <id>` kod ≠ 0
      z nazwą w błędzie; repo po poprawce → kod 0. Kontrola wieku: data starsza niż próg → ostrzeżenie
      i kod 0 (obie gałęzie w teście).
- [ ] `grep` po „Opus 5”, „Sonnet 5”, „Fable 5.1” (bez „.5”, „.6”, „.2”) i po „Opus 5.5”, „Sonnet 5.5”
      w nakładce, specyfikacjach i komendach: tylko zapisy historyczne i adresy źródeł, każde
      rozstrzygnięte we wpisie dziennika; zdania S2 w `MODELE.md` brak.
- [ ] Testy: jednostkowe sekcji dotkniętych zmianą z `test-scope.js plan` (zdanie „Zakres testów: …”
      przed pierwszą komendą, ocena wpływu zgodnie z werdyktem `Delegacja:`, każdy przebieg z `record`).
- [ ] `node core/tools/validate-adapters.js` → 0; `node adapters/codex/generate-skills.js --verify`
      → spójne; `test-scope.js check` → 0.
- [ ] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy”, z autorem w nagłówku;
      `docs/STATE.md` zaktualizowany.
- [ ] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy
      z wyniku z `record`; wszystko zielone (żadnej sekcji zastanej na czerwono).
- [ ] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E10/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak"; liczby przed i po
      w sekcji „Zweryfikowane" wpisu. Artefakty poza tym katalogiem (`%TEMP%/relai-e10-…`) wypisane
      z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E10 → `ZREALIZOWANY <data>`, **E14** → `GOTOWY DO STARTU`
   (kolejność z Aneksu D, nie E11), linia w dzienniku wdrożenia; link do `PROMPT_ETAP_14.md`
   w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E10/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (Opus 5.6) + Lukasz`; przed wpisem `test-scope.js check` i streszczenie przebiegów
   `record` w „Zweryfikowane” (`stage-closing.md`). Tabela ryzyk (K3, M5; ryzyka 14, 15 planu);
   lekcje z etapu do `docs/LEKCJE.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” → sekcja „Bramki manualne” `STATUS.md`
   (`OTWARTA`); bramka „Adnotacja Haiku 5.5” i rozstrzygnięcia kroku ⚑ → `ROZSTRZYGNIĘTA <data> — <jak>`.
4. `docs/STATE.md` — lista modeli, nakładka, kontrole wydania; akapit „Gdzie jesteśmy”.
5. **Wygeneruj `PROMPT_ETAP_14.md`** w tym folderze, ze specyfikacji
   `core/templates/SPEC_PROMPT_ETAPU.md` (otwórz, nie z pamięci) i `relai-planning`
   `stage-prompts.md`: na bazie Aneksu D — punkt 1 (M5, M6), punkt 2 (wiersze z „E14”), punkt 3
   (przydział modeli, D-95), punkt 4 wiersz E14, punkt 5 (wersja modelu, effort subagenta, kryterium),
   punkt 6 i punkt 7; realnego stanu po E10 i lekcji z E10; model wykonawczy z `STATUS.md`, poziom
   effort z tabeli Aneksu D (`high`). Zaległość dla E14: wiersz `Model optymalizatora`
   w `docs/USTAWIENIA.md` nazywa Sonnet 5.5.
6. Commit — propozycja, conventional message po angielsku (np. `feat(models): effort start point on
   the model list, Claude overlay for 5.6 and release checks (TESTY_I_SPOJNOSC E10)` i
   `docs(plan): close TESTY_I_SPOJNOSC E10, add stage 14 prompt`), z linią `Co-Authored-By`.
