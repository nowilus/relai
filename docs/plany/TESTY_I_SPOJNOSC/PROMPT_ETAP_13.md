# PROMPT_ETAP_13 — Modele 5.6: lista, ceny i wydanie 3.11.1

Plan: TESTY_I_SPOJNOSC • Etap: **E13 z E14** (pierwszy w kolejności po E9: E13 → E10 → E14 → E11 → E12) • Wygenerowano: 2026-12-21 (autor: Opus 5.6, przy akceptacji Aneksu D) • Wykonawca: **Opus 5.6 w Claude Code** (D-85, świeże sesje) — `/effort medium`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `medium` (Aneks D, wiersz E13: zmiany danych i jeden mechanizm porównania list).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka, indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/STATUS.md` | tabela etapów, kolejność po Aneksie D, otwarte bramki |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | wyłącznie Aneks D (`id="aneks-d"`): punkt 1 (M1–M3), punkt 4 wiersz E13, punkty 5–7. Plik duży: znajdź kotwicę przez Grep i czytaj zakresami |
| `docs/LEKCJE.md` | pełne brzmienie zasad 2, 3, 7, 10, 13 i 14 oraz L-0370, L-0371 |
| `adapters/claude-code/MODELE.md`, `.claude/relai/MODELE-claude-code.md` | lista w pluginie (5.5) i kopia projektu już z 5.6 — wzór nowych wierszy |
| `core/process/session-signals.js` | `provisionModelList` i `dataListyModeli` (od l. ok. 360): kopia powstaje tylko, gdy pliku nie ma |
| `adapters/claude-code/commands/relai-update.md` | Krok 2, wiersz `Lista modeli` (l. 70): dziś „samej listy nie ruszasz” |
| `adapters/claude-code/commands/relai-models.md` | Krok 2: porównanie z listą pluginu działa dziś tylko z `--add-dir` |
| `core/panel/pricing.mjs`, `core/panel/tests/pricing.test.js` | `PRICING` (l. 48–57) i testy cennika |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa. Tekst
z wyrażeniem regularnym albo ścieżką Windows — plik przez Write, uruchamiany z pliku. Dokument
z backtickami zmieniasz wyłącznie Edit/Write (L-0371). Bez gołego `cd` w Bash (L-0370).

## Decyzje już podjęte — nie otwierasz ich ponownie

- **Aneks D zaakceptowany 2026-12-21**: 3.11.1 niesie wyłącznie listę, ceny, różnicę listy
  w `/relai-update` i nazwy w przykładach. Reszta obsługi 5.6 idzie w 3.12.0.
- **Kopia listy w projekcie jest trwała** (ryzyko M2 rejestru): nic jej nie nadpisuje bez „tak”
  człowieka. Ta zasada zostaje; dochodzi pytanie, nie automat.
- **ID modeli zmierzone sesją CLI 2.1.354** (2026-12-21): `opus` → `claude-opus-5-6`, `sonnet` →
  `claude-sonnet-5-6`. W 2.1.353 alias `opus` dawał jeszcze `claude-opus-5-5`.
- **Ceny ze stron modeli dostawcy, odczyt 2026-12-21** (USD za milion tokenów): Opus 5.6 — wejście 4,
  wyjście 20, odczyt cache 0,20, zapis 5 min 5, zapis 1 h 8; Sonnet 5.6 — wejście 2, wyjście 10,
  odczyt cache 0,10, zapis 5 min 2,50, zapis 1 h 4. Obie zgadzają się z mnożnikami `PRICING`
  (0,05 / 1,25 / 2), więc format cennika się nie zmienia.
- **Przydział modeli D-95** — wdraża go E14, nie ten etap.
- **Granica zakresu:** pole effort na liście, zdanie S2 w `MODELE.md`, adnotacja Haiku 5.5, nakładka,
  kontrole wydania — E10; pomiar zachowania, role załogi i `test-scope.md` — E14; Fable i Haiku
  w cenniku — poza planem (inne mnożniki i progi). Listy Codeksa i Cursora bez zmian treści.

## Stan wyjściowy (co realnie zastajesz)

RelAI **3.11.0** wydany 2026-12-20; HEAD przy pisaniu promptu: `161ebc6` plus dokumenty z 2026-12-21
(Aneks D, D-95, pomiar wyzwalania 14/14 na obu modelach 5.6 w `docs/archiwum/pomiary/`). Kopia listy
tego projektu ma datę 2026-12-21 i modele 5.6, ale jest poza gitem.

```
adapters/claude-code/MODELE.md                    # list-date 2026-11-10; Opus 5.5, Fable 5.2, Sonnet 5.5, Haiku 5.5
.claude/relai/MODELE-claude-code.md               # list-date 2026-12-21; Opus 5.6, Fable 5.2, Sonnet 5.6, Haiku 5.5 (gitignored)
core/process/session-signals.js                   # provisionModelList: kopiuje tylko brakujacy plik, uzupelnia pole family
adapters/claude-code/hooks/session-context.js     # zrodlo listy: MODELE_ZRODLO (katalog pluginu), nazwa MODELE_NAZWA
adapters/claude-code/commands/relai-update.md     # l. 70: listy nie rusza
core/panel/pricing.mjs                            # PRICING.date 2026-10-08, jeden model: claude-opus-5-5
cache-keeper/hooks/relai/pricing.mjs, {input-router,model-router,panel,progress}/hooks/core/pricing.mjs   # kopie, sync-panel-core.js
README.md                                         # l. 225: "Opus 5.5, Fable 5.1, Sonnet 5"
core/evals/fixtures/bramka/docs/plany/KATALOG/    # PROMPT_ETAP_1.md i STATUS.md nazywaja Opus 5.5
core/templates/SPEC_PROMPT_ETAPU.md, SPEC_ODNOGA.md, SPEC_WZNOWIENIE.md   # przyklady z Opus 5.5
adapters/claude-code/commands/relai-prompt.md (l. 76, 80), relai-stage.md (l. 132)   # przyklady z nazwami
```

Wersje modów: `relai-panel` 0.24.0, `relai-progress` 0.8.0, `relai-cache-keeper` 0.14.0,
`relai-input-router` 0.2.0, `relai-model-router` 0.1.1.

**Czego jeszcze nie ma (to jest zakres tego etapu):** modeli 5.6 na liście w pluginie; cen 5.6
w cenniku; drogi, którą istniejący projekt dowiaduje się o nowszej liście; aktualnych nazw
w przykładach; wydania 3.11.1.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 3, 7, 10, 13, 14.
**Ryzyka etapu:** M2, M5, C1 w tabeli skrótu startu; w Aneksie D punkt 6 — kopie cennika w modach
i Claude Code starszy niż 2.1.354.

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E13/`.** Wszystko tymczasowe
powstaje tam. Artefakt, który musi leżeć poza projektem (`%TEMP%`, kopia fixtury), wpisujesz do wpisu
dziennika z nazwy, a nazwę zaczynasz od `relai-e13-…`.

0. **⚑ Pytania na start (jedno AskUserQuestion), zanim zmienisz pliki:** (a) numer wydania
   (propozycja 3.11.1); (b) które mody wydać — do dziś kopię cennika niesie pięć, a wycenę sesji
   pokazują przede wszystkim `relai-panel` i `relai-cache-keeper`; propozycja: te mody, dla których
   `release-check.js` żąda podbicia, reszta w 3.12.0, o ile raport na to pozwala; (c) droga dla
   istniejących projektów (propozycja w punkcie 3). Odpowiedzi do `STATUS.md`, sekcja „Bramki manualne”.
1. **`adapters/claude-code/MODELE.md`** — wiersze Opus 5.6 i Sonnet 5.6 zamiast 5.5, `list-date`
   2026-12-21, źródło każdego ID; w „Notes for the reader” jedno zdanie: aliasy prowadzą do 5.6 od
   Claude Code 2.1.354. Format bloku danych bez zmian.
2. **`core/panel/pricing.mjs`** — oba modele 5.6, `date` i `source`; `claude-opus-5-5` zostaje, bo stare
   rekordy dalej wymagają ceny. Kopie: `node core/tools/sync-panel-core.js` (bez flagi zapisuje, z `--check`
   tylko porównuje). Testy cennika w rdzeniu i w modach, które sprawdzają datę albo listę modeli.
3. **Różnica listy dla istniejących projektów.** Sesja nie ma dostępu do katalogu pluginu (L-0012),
   więc dane musi podać hook. Propozycja do kroku ⚑: `provisionModelList` porównuje `list-date`
   i gdy lista pluginu jest **nowsza**, kładzie ją obok kopii pod osobną nazwą; `/relai-update`
   (l. 70) i `/relai-models` (Krok 2) czytają ten plik, pokazują różnicę linia po linii i zapisują
   po „tak”. „Nie” zostawia kopię bajt w bajt. Lista projektu nowsza albo z tą samą datą → zero
   plików i zero zdań. Mechanizm w rdzeniu jest wspólny z Codeksem i Cursorem: sprawdź, że nazwa
   nowego pliku nie wpada w żaden odczyt listy (`MODELE-*.md` w `relai-crew.md` i narzędziach).
4. **Nazwy w przykładach:** `README.md` l. 225, trzy specyfikacje, `relai-prompt.md`, `relai-stage.md`,
   fixtura `bramka` (`bramka-stara` to zapis starego brzmienia — bez zmian). Kopie Codeksa:
   `node adapters/codex/generate-skills.js`. Zapisy historyczne (`history.md`, dzienniki, komentarze
   z wynikami pomiarów) zostają.
5. `docs/ARTEFAKTY.md` — wersja każdego zmienionego artefaktu.
6. **Wydanie 3.11.1** przez `/relai-release`: każdy krok zewnętrzny (push, tag, wydanie GitHub) po
   osobnym „tak”; wpis w `history.md`; stan docelowy w `relai-update.md`.

## Weryfikacja (wszystkie punkty muszą przejść)

Punkt, który przeszedł, odhaczasz od razu po sprawdzeniu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Krok ⚑ rozstrzygnięty i wpisany do `STATUS.md` przed pierwszą zmianą pliku.
- [ ] Testy nowego zachowania napisane przed kodem i czerwone z asercji, potem zielone.
- [ ] Lista, trzy gałęzie w jednym teście: lista projektu starsza → różnica dostępna dla komendy;
      ta sama data → cisza; lista projektu nowsza → cisza. Kopia projektu po starcie hooka bajt w bajt
      taka sama we wszystkich trzech.
- [ ] Próba na żywo na kopii fixtury z listą z 2026-11-10: `/relai-update` pokazuje 5.5 → 5.6; „nie”
      nie zmienia pliku, „tak” zapisuje. Zapis ustawień w `claude -p` nie działa (P-080), więc sesję
      interaktywną prowadzi człowiek albo próba obejmuje samą listę.
- [ ] Ceny: test obu modeli 5.6 (wejście, wyjście, odczyt cache, zapis 5 min i 1 h) i kontrola, że
      nieznany model dalej nie ma ceny; `sync-panel-core.js --check` → 0.
- [ ] `grep` po „Opus 5.5”, „Sonnet 5”, „Fable 5.1” w README, specyfikacjach i komendach: każde
      trafienie zmienione albo rozstrzygnięte we wpisie dziennika. Nakładka zostaje dla E10.
- [ ] Testy: jednostkowe sekcji dotkniętych zmianą z `test-scope.js plan` (zdanie „Zakres testów: …”
      przed pierwszą komendą, ocena wpływu zgodnie z werdyktem `Delegacja:` na modelu sesji, każdy
      przebieg z `record`).
- [ ] `node core/tools/validate-adapters.js` → 0; `node adapters/codex/generate-skills.js --verify`
      → spójne; `test-scope.js check` → 0.
- [ ] Wydanie: `release-verify --plugin relai --wersja 3.11.1 --sesja` zgodne; to samo dla każdego
      wydanego moda.
- [ ] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”, z autorem; `docs/STATE.md` zaktualizowany.
- [ ] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy
      z wyniku z `record`; wszystko zielone.
- [ ] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E13/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak”; liczby przed i po
      w sekcji „Zweryfikowane” wpisu; artefakty spoza niego wypisane z nazwy.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E13 → `ZREALIZOWANY <data>`, E10 → `GOTOWY DO STARTU`,
   linia w dzienniku wdrożenia.
1a. Katalog roboczy E13 — raport, „tak”, kasowanie; liczby do wpisu z kroku 2.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), podpis `Autor: RelAI (Opus 5.6) + Lukasz`; przed wpisem
   `test-scope.js check` i streszczenie przebiegów `record`. Tabela ryzyk (M2, M5); lekcje z etapu do
   `docs/LEKCJE.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” → „Bramki manualne” w `STATUS.md`
   (`OTWARTA`); rozstrzygnięcia kroku ⚑ → `ROZSTRZYGNIĘTA <data> — <jak>`.
4. `docs/STATE.md` — wydanie 3.11.1, lista, cennik; akapit „Gdzie jesteśmy”; linia aktywnego planu
   w `CLAUDE.md` i `AGENTS.md`.
5. **Przepisz `PROMPT_ETAP_10.md`** ze specyfikacji `core/templates/SPEC_PROMPT_ETAPU.md` (otwórz, nie
   z pamięci): plik z 2026-12-20 opisuje stan sprzed Aneksu D. Zakres z niego zostaje, a zmieniają
   się: wykonawca Opus 5.6 i lista z 2026-12-21, wartości effort dla modeli 5.6, reguły nakładki
   z tabeli w punkcie 2 Aneksu D, usunięcie reguł dla modeli spoza list, pytanie o effort Fable 5.2
   (Aneks D, punkt 7), realny stan po E13 i `PROMPT_ETAP_14.md` jako następny prompt.
6. Commit — propozycja, conventional message po angielsku (np. `feat(models): Opus 5.6 and Sonnet 5.6
   on the model list and in the price list (TESTY_I_SPOJNOSC E13)`, `chore(release): bump RelAI to
   3.11.1` i `docs(plan): close TESTY_I_SPOJNOSC E13, rewrite stage 10 prompt`), z linią
   `Co-Authored-By`.
