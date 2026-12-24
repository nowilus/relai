# WPIS_ETAP_7D — paski agentów i cache po angielsku

Plan USPRAWNIENIA_PANELU, etap E7, krok 2, część D. Gałąź `worktree-agent-a86b18ef211690988`, baza `d085a8a`.
Wspólnych dokumentów i statusu ta część nie ruszała.

## 1. Linia dziennika wdrożenia (`STATUS.md`)

- 2026-12-24 — E7, krok 2, część D zamknięta na własnej gałęzi: pasek i panel agentów oraz pasek cache z kartami, komendami i ustawieniami
  mówią po angielsku w projekcie angielskim; po polsku bez zmiany. progress 159/159, cache-keeper 521/521 na 2.1.355. Niewydane.

## 2. Wpis do `docs/DZIENNIK.md`

### 2026-12-24 — USPRAWNIENIA_PANELU E7, krok 2D: paski agentów i cache po angielsku

Autor: RelAI (Sonnet 5.6) + Lukasz

Commit `d7f2b96` ma w stopce „Claude Opus 5.6” przepisane ze zlecenia; całą część wykonał Sonnet 5.6.

**Zrobione:**

- `progress/`: pasek agentów, panel agentów, droga między agentami i komenda `/relai-agents` idą za językiem projektu. Imiona, role, zwierzęta
  i kolory postaci tłumaczą się przy rysowaniu; zapisane przebiegi agentów trzymają polskie nazwy.
- `cache-keeper/`: pasek cache z limitami i kontekstem, karty (limit, próg, zasięg, wznowienie, odrzucenie, zimny cache), powiadomienia,
  komendy, `/cache` i prompty wysyłane do czatu.
- Słowa: nowe `core/panel/words-mascots.mjs`, `words-agents.mjs`, `words-agent-pane.mjs`, `words-keeper.mjs`, `words-keeper-logic.mjs`.
- Oba mody mają strażnika ekranu (`hooks/english.test.ts` z `english-fixture.ts`): polskie słowa, te same liczby co po polsku, podłożony
  przypadek. Tester dołożył testy odpowiedzi na karty po angielsku, 31 kolumn i dokładnych zdań panelu agentów.
- Czytane przez programy zostaje polskie także w projekcie angielskim: linia `kontynuujemy pracę — plik wznowienia:`, obie linie zgody,
  `Plik wznowienia:`, `ZAPIS GOTOWY`, wartości komend i zakresów progu.
- Poza podziałem części, najmniejszą zmianą: `core/panel/agentfigure.mjs` (podpis kafla „+N” jest argumentem) i
  `core/panel/tests/mod-forms.test.js` (parser czyta też opis komendy zapisany jako ``tr`…` ``; bez tego test nie widział czterech komend).

**Zweryfikowane — jak dokładnie:**

- Po polsku przed i po, drzewo po drzewie: progress 66 ekranów i cache-keeper 138 ekranów (desktop, terminal, VS Code; z kartami,
  powiadomieniami, odpowiedziami komend i wysłanymi promptami) identyczne co do znaku, poza losowymi uchwytami. Porównanie cache-keepera
  powtórzone po dołożeniu słownika stałych; po poprawkach recenzenta zmieniały się już tylko angielskie wartości par.
- Zmienione linie dawnych testów: w `commands.test.ts` odpowiedź karty w teście angielskiego projektu (`'Zasięg': 'Ten projekt'` na
  `'Scope': 'This project'`, bo karta jest tam po angielsku); w `config-fixture.ts` nowe, nieobowiązkowe pole `described`;
  w `mod-forms.test.js` dwa wyrażenia parsera. Żadne polskie oczekiwanie się nie zmieniło.
- Testy na 2.1.355: progress 159/159 (przed zmianą 44/44), cache-keeper 521/521 (przed zmianą 224/224), mod panel 916/916, Panel rdzenia 402/402,
  Rdzeń procesu 642/642, Spójność adapterów 3/3, kontrakt cache 1/1.
- Testy na 2.1.295, po bieżącej wersji: mod panel 911 z 916 (pięć znanych), progress 158 z 159 (jedna znana: „the bars of RelAI stand plan, agents, cache”, pada też na bazie
  `d085a8a`), cache-keeper 521/521. Bez nowej porażki.
- `sync-panel-core.js --check`, `words-check.js`: bez różnic (64 pliki) i „zgodne”. `claude plugin validate` progress, cache-keeper i panel: przechodzą z ostrzeżeniami (w tej gałęzi `validate panel` raz nie zmieścił się w limicie czasu narzędzia, powtórzony przeszedł).
- Przebiegi końcowe zapisane przez `test-scope.js record`.
- Słowa wspólne z częścią B (`ta sesja`, `ten projekt`, `wszystkie projekty`, `domyślny`) mają te same angielskie, które podała sesja
  prowadząca. Części B nie widziałem, więc `words-check.js` po scaleniu jest potrzebny.
- Tester i recenzent: sekcja 4.

**Świadomie odłożone:**

- Linie maszynowe po polsku w angielskim projekcie, razem z nazwą przycisku „Zapisz pracę teraz” w linii zgody na commit. Propozycja:
  nauczyć `session-title.js`, `resume.js` i `limit-checkpoint.md` angielskich postaci w jednej zmianie.
- Karta odnogi ze statusem `**OPEN**` nie liczy się w cache-keeperze jako praca w toku (`limit.ts`, `isWorkGoing`), więc przy czystym
  drzewie karta limitu nie przychodzi. Było tak przed tą zmianą. Propozycja: czytać status przez `BRANCH_SPELLINGS`; zmienia moment
  działania, więc nie w tym zadaniu.
- Wiersz „start a new session” nie mieści się w 31 kolumnach w żadnym języku (wyliczone z drzewa, nie oglądane). Propozycja: poprawka układu osobno.
- W angielskim `/cache` błąd złego kształtu `cennik.json` jest po polsku (`core/panel/pricing.mjs`, część B), a źródło wbudowanego cennika
  pominięte. Propozycja: po scaleniu B zdjąć pozycje z `NOT_YET` w obu modach i oddać źródło, gdy ma angielskie słowa.
- Etykiety kroków agenta tłumaczą się w chwili kroku; kroki zapisane przed zmianą języka zostają w starym. Propozycja: zostawić.
- Poza RelAI odpowiedź `/relai-agents` ma zdanie w obu językach, jak w panelu. To zamierzony wyjątek od „po polsku bez zmiany”.
- Angielska podpowiedź ustawień pokazuje polskie wartości (`straznik`, `prog`, `progi`, `zwrot`), choć komenda przyjmuje też angielskie
  aliasy. Zlecenie każe wartościom zostać.
- Po scaleniu: `words-now.mjs` mówi „by the API price list”, a ta część „at API list prices”. Propozycja: ujednolicić na drugie.

**Do zrobienia przez człowieka:**

- Obejrzeć paski i karty w prawdziwym angielskim projekcie (sekcja 6). Szerokości policzone z drzewa, nikt ich nie widział w aplikacji.
- Przejrzeć zmianę w Opus (zapowiedziane przez sesję prowadzącą).

## 3. Weryfikacja (z PROMPT_ETAP_7)

- [ ] Model sesji klasy `strong` — **niespełnione**: część wykonał Sonnet 5.6, model wybrała sesja zlecająca. E6 ma status `ZREALIZOWANY`
      w zakresie, którego ta część nie sprawdzała osobno; krok 1 jest scalony (baza `d085a8a`).
- [x] Odczyt planów i ustawień: ta część nie zmienia czytania dokumentów.
- [x] Polski bez zmian: 204 drzewa identyczne, powody zmienionych linii testów w sekcji 2.
- [x] Strażnik obu modów nie znajduje polskiego słowa na desktopie, w terminalu i w VS Code; podłożony przypadek pada. Czeka jeden ekran
      w każdym modzie (błąd cennika, część B).
- [x] 31 kolumn: nic nie jest ucięte tam, gdzie polskie pokazuje całość (`english-narrow.test.ts`). Wyjątek w obu językach: wiersz nowej sesji.
- [ ] Podgląd w Edge przy 31, 46, 60 i 94 kolumnach — nie robiony dla pasków; zostają testy drzew i obejrzenie w aplikacji.
- [x] Testy z `test-scope.js plan`; 2.1.295 po bieżącej wersji (sekcja 2).
- [x] `sync-panel-core.js --check`, `claude plugin validate`, `mods-parity.test.js`.
- [x] Raport testera i recenzenta: sekcja 4.
- [x] Dowód negatywny: `git diff --stat d085a8a..HEAD` pokazuje `progress/`, `cache-keeper/`, pięć nowych `words-*.mjs`, `agents.mjs`,
      `agentcard.mjs`, `mascots.mjs`, kopie rdzenia oraz dwa pliki spoza podziału z sekcji 2.
- [x] Wzorzec klucza na diffie nic nie zwraca; zależności bez zmian.
- [x] Wpis z kompletem; katalog roboczy zmierzony, bez kasowania.

Ocenę wpływu przez osobnego subagenta, którą wskazuje wynik `test-scope.js plan`, pominięto: uruchomiony został cały zestaw z planu i
dodatkowo mody panel i progress.

## 4. Tester i recenzent

Tester: 37 defektów podłożonych w kopiach, przed jego testami przeszły 34, po nich 2 (dłuższa etykieta łamie się w całości; dodatkowy polski
tekst na ekranie, który i tak czeka na część B). Recenzent: bez znalezisk krytycznych i wysokich, werdykt WARN.

| Znalezisko | Co z nim |
|---|---|
| Tester, średnie: kafel „+N” mówi „in the pa…” | poprawione: „in pane”; wyjątek w teście usunięty |
| Tester, średnie: odnoga `OPEN` bez karty limitu | odłożone, sekcja 2 (sprzed zmiany) |
| Tester, niskie: wiersz nowej sesji nie mieści się w 31 kolumnach | odłożone, sekcja 2 |
| Tester i recenzent: polski błąd cennika w `/cache` | czeka na część B; ekran w `NOT_YET` |
| Tester i recenzent, niskie: „1 calls”, „1 pings” | poprawione: „calls: 1”, „Pings: 1” |
| Recenzent, średnie: nazwy limitów, karty progu, przycisk „Do not ask this session” | poprawione według słowniczka |
| Recenzent, niskie: opłacalność, słowa paska, „composer”, strażnik, panel agentów, „Code Reviewer” | poprawione |
| Recenzent, niskie: stany bez ekranu | tester dołożył 18 ekranów |
| Recenzent, niskie: stary komentarz o błędzie po polsku | poprawiony |
| Recenzent, niskie: prompt przekazania mówi „the project journal” zamiast nazwy pliku | zostaje: angielski projekt może mieć też `DZIENNIK.md` |

Błąd znaleziony w trakcie: `register.tsx` mówił stałe z `limit.ts` słownikiem bez ich par, więc karta limitu była po angielsku tylko w
połowie. `words-check.js` tego nie widzi, złapał to strażnik ekranu.

## 5. Lekcje, pułapki, ryzyka, wybory

**Lekcje (propozycje):**

- Stałą w `pl()` mówi ten plik, który ją rysuje; jego `translator` musi dostać parę z pliku, w którym stała powstała. Widzi to tylko test ekranu.
- Test czytający źródło wzorcem (`mod-forms.test.js`) pada po opakowaniu napisu w `tr`. Przed tłumaczeniem poszukać takich testów w `core/panel/tests`.

**Pułapki (propozycje):**

- W `claude plugin test` atrapa nie może przepisać klucza w `state.get` (hook jest pomijany), a `command.register` da się obsłużyć tylko raz.

**Ryzyka:** UP1 bez zmian, zostaje otwarte (nowego elementu silnika nie ma). Koszt i limity: progi, liczby i momenty działania bez zmian;
strażnik porównuje liczby z ekranem polskim.

**Wybory rozstrzygnięte bez Łukasza (D-100):** linie czytane przez programy zostają polskie; angielski `/cache` nie powtarza polskiego źródła
cennika; poza RelAI cache-keeper mówi po polsku, bo nie ma języka projektu; kafel mówi „in pane”, bo „in the pane” się nie mieści.

## 6. Co sprawdzić w aplikacji

- Projekt z `docs/SETTINGS.md`: pasek cache, limity i kontekst po angielsku; karta progu (`/relai-cache-keeper limit-warn`) i jej skutek w pliku.
- Uruchomić subagenta: pasek agentów, „+N” przy wielu agentach, panel `/relai-agents`.
- Wąskie okno: przyciski i zdania nieucięte.
- Ten projekt: oba paski wyglądają jak przed zmianą.

## 7. Scalanie i katalog roboczy

Po scaleniu z częściami A–C: `node core/tools/sync-panel-core.js`, `node core/tools/words-check.js` (porównuje angielskie tego samego zdania
między plikami), testy panelu i obu modów. Test „waits for the English words of another part” w obu modach padnie, gdy część B odda błąd
cennika po angielsku: wtedy pozycję zdejmuje się z `NOT_YET`.

`.claude/relai/work/USPRAWNIENIA_PANELU/E7/D/`: 68 MB, ponad 40 plików (drzewa przed i po, skrypty zmian, wyniki testów). Tester zostawił
kopie i logi w katalogu scratchpad sesji. Kasowanie po „tak” Łukasza.

## 8. Przegląd na Opusie

Opus 5.6 przeczytał całą zmianę `d085a8a..6b5271b` i czytelników tekstów w `core/process/` i `adapters/claude-code/`. Znalezisk wysokich nie ma.

- **Teksty czytane przez programy:** linia wznowienia, obie linie zgody, „Plik wznowienia:”, `ZAPIS GOTOWY`, wartości komend i klucze progu
  zostają polskie. Zmieniły się frazy „let's continue” (zna ją `prompt-mode.js` i `session-title.js`) i „save my work” (zna ją skill
  `relai-core`) oraz znacznik `HANDOFF READY`, który czyta tylko cache-keeper, w obu językach.
- **Poprawione, średnie:** ten sam panel nazywał się raz „Panel” (przycisk), raz „pane” (podpowiedź, kafel, komenda, błąd). Teraz wszędzie
  „panel”, jak w RelAI; kafel mówi „in panel” (zastępuje „in pane” z sekcji 4 i 5).
- **Poprawione, niskie:** kilkanaście angielskich zdań („of 5 h limit”, „Older steps not kept: 1”, „pitfalls”, „rewrite ≈”, „so the state of
  the cache is unknown” i podobne), nieużywany eksport `SOURCE_WORDS` w `limit.ts`, brakujący opis parametru w `agentfigure.mjs`.
- **Zmienione testy:** dwa angielskie zdania w `english-answers.test.ts`; w `english.test.ts` paska agentów słowo „engine” z atrapy jest
  jawnie daną testu, bo dotąd przepuszczała je tylko jedna z par.
- **Polski bez zmian:** drzewa bazy i stanu końcowego, z tymi samymi danymi, identyczne: progress 66, cache-keeper 192.
- **Testy na 2.1.355:** progress 159/159, cache-keeper 521/521, Panel rdzenia 402/402; `words-check.js` i `sync-panel-core.js --check` zgodne.
  Mod panel i wersja 2.1.295 nie były puszczane ponownie.
- **Podłożone defekty:** 11 (linia wznowienia, zgoda na commit, odpowiedź karty porównana z polskim słowem, zamknięta karta zimnego cache,
  zamienione liczby, brak pary, liczba mnoga, ucięty kafel, `tr` przy ładowaniu modułu); testy wykryły wszystkie.
