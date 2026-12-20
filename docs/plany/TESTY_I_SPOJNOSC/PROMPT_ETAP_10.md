# PROMPT_ETAP_10 — Lista modeli z punktem startowym effort, nakładka Claude i kontrole wydania

Plan: TESTY_I_SPOJNOSC • Etap: **E10 z E12** • Wygenerowano: 2026-12-20 (autor: Opus 5.5, w rytuale „Na koniec" etapu E9) • Wykonawca: **Opus 5.5 w Claude Code** (D-85, świeże sesje) — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.5** (lista
> modeli z dnia `2026-11-10`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (plan, sekcja 6, wiersz E10: nowe pole czytane maszynowo w trzech
> miejscach i dwie kontrole wydania z testami obu gałęzi).

## Co przeczytać na start (w tej kolejności, nic więcej)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan po wydaniu 3.11.0, ryzyka, indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/STATUS.md` | tabela etapów i bramka `OTWARTA` „Adnotacja przy Haiku 5.5 na liście modeli” (należy do E10) |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | sekcja 2 (S1, S2, S3, S9), sekcja 5 tabela „Effort etapu” i „Reguły promptów” wraz z akapitem o kontrolach wydania, sekcja 6 wiersz E10, tabela „Pliki wspólne” (wiersze `SPEC_PROMPT_ETAPU.md`, `release-check.js`), tabela weryfikacji wiersz 7, przypadki brzegowe „Model sesji nie występuje na liście” i „Lista modeli w projekcie nie ma pola effort”, sekcja 9 wiersz „Odświeżenie listy modeli”, ryzyka 14 i 15. Plik duży: wytnij tekst skryptem (Write) do katalogu roboczego i czytaj zakresami |
| `docs/DZIENNIK.md` | wyłącznie wpis „TESTY_I_SPOJNOSC E9” z 2026-12-20 (sekcje „Zweryfikowane” i „Świadomie odłożone”) |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 2, 7, 10, 13 i 14 oraz L-0370, L-0371, L-0372 |
| `adapters/claude-code/MODELE.md` | 50 l.; blok danych listy (klasy, nazwy, źródła), zdanie o Fable w l. ~42–44 (S2) |
| `adapters/claude-code/commands/relai-models.md` | jak komenda czyta, pokazuje i zapisuje listę — tu wchodzi nowe pole |
| `core/prompt/rodziny/nakladka-claude.md`, `core/prompt/REGULY.md` | 113 i 335 l.; reguły C2 i C8–C11 nakładki (S1) wobec reguł ogólnych (S9) |
| `core/templates/SPEC_PROMPT_ETAPU.md`, `adapters/claude-code/skills/relai-planning/stage-prompts.md` | linia metryczna i kontrola modelu: zdanie o effort (S3) |
| `core/tools/release-checks.js` | 734 l.; wzór kontroli z testem (np. `modele`, `stary-numer`) dla dwóch nowych kontroli |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa. Pliki duże
czytasz zakresami poniżej 100 linii. **Polecenia Bash bez `cd` na początku** — w repozytorium sesji
ścieżki względne, folder obcy w podpowłoce `( cd … && … )` albo w argumencie; pierwsze słowo
polecenia sprawdzasz przed wysłaniem (L-0370, L-0372). Dokument `.md` zmieniasz wyłącznie Edit/Write,
także jedną linię (L-0371). Każdy tekst z `\n`, wyrażeniem regularnym albo ścieżką Windows — plik
przez Write w katalogu etapu, uruchamiany z pliku. `record` tylko dla komendy sekcji z `plan`, kod
wyjścia z `$?` tego przebiegu (L-0364).

## Decyzje już podjęte — nie otwierasz ich ponownie

- **Punkt startowy effort mieszka na liście modeli** (plan, sekcja 5, tabela „Effort etapu”): nowe
  pole przy modelu; wartości startowe Fable 5.2 — `high`; Opus 5.5, Sonnet 5.5, Haiku 5.5 —
  `medium` (źródło: wytyczne dostawcy dołączone do Claude Code 2.1.349, odczyt 2026-12-18, FAKT).
  Brak pola → `medium`, jak dziś; osobnego komunikatu o brakującym polu nie ma.
- **Wymóg Fable do architektury i planów odwołany** 2026-10-14 (D-84 zmieniona) — zdanie S2
  w `MODELE.md` znika.
- **Haiku 5.5 — adnotacja przy modelu na liście** (decyzja Łukasza 2026-12-19, bramka w `STATUS.md`):
  „zakres testów — zdanie decyzji i delegacja zawodne (E4: 1/3, 0/3)”.
- **Nakładka Claude** (plan, sekcja 5, „Reguły promptów”): reguły C8–C11 dostają zakresy z nazwami
  z listy, dochodzi reguła dla Haiku 5.5 (nazwana kontrola końca pracy), a reguła C2 nazywa regułę
  ogólną `REGULY.md`, którą zastępuje (S9).
- **Kontrole wydania w `release-check.js`** (plan, sekcja 5 i tabela „Pliki wspólne”): każda nazwa
  modelu w nakładce musi występować na którejś liście modeli; lista albo nakładka starsza niż próg →
  ostrzeżenie w raporcie wydania. Testy obu gałęzi w jednym teście (nazwa spoza listy → kod ≠ 0, po
  poprawce → 0).
- **Odczyt stron dostawcy** (plan, sekcja 9): `/relai-models` pyta o zgodę na sieć przy każdym
  uruchomieniu; bez zgody wartości pochodzą z wytycznych dołączonych do Claude Code i taka adnotacja
  zostaje przy liście. Zgodę i potwierdzenie wartości pola daje człowiek w kroku ⚑.
- **Granica zakresu:** raport kolizji w `/relai-audit` i `env-collisions.js` — E11; wydanie 3.12.0,
  test skoku 3.10.0 → 3.12.0 i aneks do LEKKA_INSTALACJA — E12. E10 **nie wydaje** niczego. Lista
  Codeksa (`adapters/codex/`) — tylko pole effort, jeśli krok ⚑ tak rozstrzygnie; Cursor bez zmian.

## Stan wyjściowy (co realnie zastajesz po E9)

RelAI **3.11.0** wydany 2026-12-20 (tag `v3.11.0`, wydanie GitHub, `release-verify --sesja` 1820/1820
zgodne): zasady testów zakresowych, reguła pierwszeństwa, migracja w `/relai-update`. Na maszynie
Łukasza `relai` 3.11.0 w zakresie `user` i lokalnym tego repo; sesje desktopu otwarte przed
aktualizacją wymagają restartu (P-005). Pełny zestaw jednostkowy zielony we wszystkich sekcjach
(TS13 naprawione w E9). Pomiar zachowań zapisujących ustawienia nie działa w `claude -p` — pytanie
`config-protection` nie ma odbiorcy (P-080).

```
adapters/claude-code/MODELE.md                     # 50 l.; lista z dnia 2026-11-10, bez pola effort; zdanie S2
.claude/relai/MODELE-claude-code.md                # kopia projektu, ta sama data
adapters/claude-code/commands/relai-models.md      # zapis listy bez pola effort
core/prompt/rodziny/nakladka-claude.md             # 113 l.; data 2026-09-24; C9-C11 na "Opus 5", "Sonnet 5", "Fable 5.1" (S1)
core/prompt/REGULY.md                              # 335 l.; regula ogolna sprzeczna z C2 (S9)
core/templates/SPEC_PROMPT_ETAPU.md                # effort w linii metrycznej: z tabeli planu, inaczej medium (S3)
adapters/claude-code/skills/relai-planning/stage-prompts.md  # to samo zdanie, l. 33-35
adapters/claude-code/commands/relai-prompt.md      # przyklad z nazwa modelu
core/tools/release-checks.js, core/tools/release-check.js    # kontrole wydania; brak kontroli nakladki i wieku dat
```

**Czego jeszcze nie ma (to jest zakres tego etapu):** pola punktu startowego effort na liście i jego
zapisu w `/relai-models`; zdania o effort z listy w specyfikacji i skillu; nakładki z nazwami z listy,
regułą dla Haiku 5.5 i odwołaniem C2 do reguły ogólnej; adnotacji Haiku 5.5; dwóch kontroli wydania;
przykładu w `relai-prompt.md` z nazwą z listy.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 7, 10, 13, 14.
**Ryzyka etapu:** ryzyka 14 i 15 planu (dryf nakładki i listy), TS12 (wiersze w tabeli skrótu startu).

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E10/`.** Wszystko tymczasowe —
wycinki planu, skrypty, wyjścia narzędzi — powstaje tam. Artefakt, który z natury musi leżeć **poza**
projektem (`%TEMP%`, kopia fixtury), wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz
od slugu projektu (`relai-e10-…`).

0. **⚑ Pytania na start (jedno AskUserQuestion), zanim zmienisz pliki:** (a) zgoda na odczyt stron
   dostawcy przez `/relai-models` w tym etapie (tak → odświeżenie listy z siecią; nie → wartości
   z wytycznych dołączonych do Claude Code z adnotacją); (b) potwierdzenie wartości pola effort
   (Fable 5.2 `high`, reszta `medium`) i czy pole dostaje też lista Codeksa; (c) progi wieku dla
   kontroli wydania (propozycja: te same co w hooku startu — lista 7 dni z wiersza `Lista modeli`,
   nakładka 30 dni). Odpowiedzi do `STATUS.md`.
1. **`adapters/claude-code/MODELE.md`** (i kopia `.claude/relai/MODELE-claude-code.md` przez
   `/relai-models` albo hook) — pole punktu startowego effort w bloku danych (kotwica i zamknięta lista
   brzmień — zasada 7), adnotacja Haiku 5.5, bez zdania S2; data listy.
2. **`adapters/claude-code/commands/relai-models.md`** — komenda pokazuje i zapisuje nowe pole razem
   z resztą listy; brak pola w starej liście = `medium`.
3. **`core/templates/SPEC_PROMPT_ETAPU.md`, `adapters/claude-code/skills/relai-planning/stage-prompts.md`**
   — jedno zdanie: zalecany `/effort` bierze punkt startowy z listy modeli dla modelu wykonawczego,
   inaczej z tabeli planu, inaczej `medium` (S3). Kopie Codeksa: `node adapters/codex/generate-skills.js`.
4. **`core/prompt/rodziny/nakladka-claude.md`, `core/prompt/REGULY.md`** — C8–C11 z nazwami z listy,
   reguła dla Haiku 5.5, C2 nazywa zastępowaną regułę ogólną; data nakładki. **`relai-prompt.md`** —
   przykład z nazwą z listy.
5. **`core/tools/release-checks.js`** (+ wpisy `release-map.json`, jeśli powstanie plik) — kontrola
   „nazwy nakładki ↔ listy” i „wiek listy i nakładki”, test obu gałęzi każdej w `core/process/tests/`.
6. Wpisy `docs/ARTEFAKTY.md` dla każdego zmienionego artefaktu; **bez podbicia wersji** (wydanie w E12).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_10.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Krok ⚑ rozstrzygnięty i wpisany do `STATUS.md` przed pierwszą zmianą pliku.
- [ ] Testy nowego zachowania napisane przed kodem i czerwone z asercji (AssertionError, nie błąd
      ładowania; asercja obecności najpierw sprawdza prawdziwe zdanie — L-0368), potem zielone.
- [ ] Kontrola wydania: kopia nakładki z nazwą spoza list → `release-check.js --tylko <id>` kod ≠ 0
      z nazwą w błędzie; repo po poprawce → kod 0 (obie gałęzie w jednym teście).
- [ ] Prompt etapu wygenerowany dla Fable 5.2 niesie `/effort high`, dla Opus 5.5 — `medium`; lista
      bez pola → `medium` (dowód: test albo próba na kopii listy w katalogu etapu).
- [ ] `grep` po „Opus 5”, „Sonnet 5”, „Fable 5.1” (bez „.5”/„.2”) w nakładce i przykładach zwraca
      tylko zapisy historyczne, każde rozstrzygnięte we wpisie dziennika; zdania S2 w `MODELE.md` brak.
- [ ] Testy: jednostkowe sekcji dotkniętych zmianą z `test-scope.js plan` (zdanie „Zakres testów: …”
      przed pierwszą komendą, ocena wpływu zgodnie z werdyktem `Delegacja:`, każdy przebieg z
      `record` — tylko komenda sekcji, kod z `$?`).
- [ ] `node core/tools/validate-adapters.js` → 0; `node adapters/codex/generate-skills.js --verify`
      → spójne; `test-scope.js check` → 0.
- [ ] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy”, z autorem w nagłówku;
      `docs/STATE.md` nadpisany.
- [ ] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy
      z wyniku z `record`; wszystko zielone.
- [ ] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E10/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak"; liczby przed i po
      w sekcji „Zweryfikowane" wpisu. Artefakty poza tym katalogiem (`%TEMP%/relai-e10-…`) wypisane
      z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E10 → `ZREALIZOWANY <data>`, E11 → `GOTOWY DO STARTU`,
   linia w dzienniku wdrożenia; link do `PROMPT_ETAP_11.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E10/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (Opus 5.5) + Lukasz`; przed wpisem `test-scope.js check` i streszczenie przebiegów
   `record` w „Zweryfikowane” (`stage-closing.md`). Tabela ryzyk (ryzyka 14, 15 planu); lekcje
   z etapu do `docs/LEKCJE.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” → sekcja „Bramki manualne” `STATUS.md`
   (`OTWARTA`); bramka „Adnotacja Haiku 5.5” i rozstrzygnięcia kroku ⚑ → `ROZSTRZYGNIĘTA <data> — <jak>`.
4. `docs/STATE.md` — lista modeli, nakładka, kontrole wydania; akapit „Gdzie jesteśmy”.
5. **Wygeneruj `PROMPT_ETAP_11.md`** w tym folderze, ze specyfikacji
   `core/templates/SPEC_PROMPT_ETAPU.md` (otwórz, nie z pamięci) i `relai-planning`
   `stage-prompts.md`: na bazie `PLAN.html` — sekcja 6 wiersz E11, sekcja 5 punkt 16 (lista sygnałów
   kolizji), przypadek brzegowy „Raport kolizji nie może odczytać katalogu użytkownika”, sekcja 9
   wiersz o zgodzie na odczyt katalogu użytkownika, ryzyko 18; realnego stanu po E10 i lekcji z E10;
   model wykonawczy z `STATUS.md` (pole effort z listy, jeśli już jest).
6. Commit — propozycja, conventional message po angielsku (np. `feat(models): effort start point on
   the model list, Claude overlay names and release checks (TESTY_I_SPOJNOSC E10)` i
   `docs(plan): close TESTY_I_SPOJNOSC E10, add stage 11 prompt`), z linią `Co-Authored-By`.
