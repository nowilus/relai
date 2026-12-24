# WPIS_ETAP_7A — komplet dla sesji prowadzącej

Plan USPRAWNIENIA_PANELU, etap E7, krok 2, część A „Komendy i karty”. Gałąź `worktree-agent-a8721cbc2e114c675`, baza `d085a8a`.
Wspólnych dokumentów i statusu ta część nie ruszała.

**Uwaga o modelu:** sesja działała na **Sonnet 5.6** (klasa `balanced`), a prompt etapu wymaga klasy `strong`. Nie sprawdziłem tego przed pierwszym
zapisem. Decyzja, czy przyjąć pracę, czy dać ją do przeglądu na Opusie, należy do sesji prowadzącej i Łukasza.

## 1. Linia dziennika wdrożenia (`STATUS.md`)

- 2026-12-24 — E7, część A na własnej gałęzi (Sonnet 5.6): Komendy, formularze, karty i linia o wysłaniu po angielsku w angielskim projekcie, polski
  panel bez zmian (265 drzew). Mod panel 1216/1216; na 2.1.295 pięć znanych porażek i żadnej nowej. Niewydane.

## 2. Wpis do `docs/DZIENNIK.md`

### 2026-12-24 — USPRAWNIENIA_PANELU E7, część A: Komendy i karty po angielsku

Autor: RelAI (Sonnet 5.6) + Lukasz

**Zrobione:**

- W projekcie angielskim po angielsku mówią: zakładka „Commands” z grupami i modami, formularze 16 komend i komend modów z polami i błędami, lista
  sprzątania, karty (start etapu, fraza, nowy plan, aktualizacja, modele, załoga, sprzątanie) z faktami, odmowy po odczycie plików i linia o wysłaniu.
- To, co idzie do czatu i do aplikacji w imieniu człowieka, też jest po angielsku: `make a plan: …`, decyzja o sprzątaniu, zatwierdzony skład załogi,
  tytuł i uzasadnienie nowej sesji. Komendy, ich wartości i `--zgoda-panelu` zostały bez zmian.
- Tytuł karty nowego planu zostaje w stanie po polsku (`register.tsx` go porównuje) i jest tłumaczony przy rysowaniu (`cardTitle`).
- Słowa: `core/panel/words-{commands,command-form,decisions,pane-acts,launch,theme,session-title}.mjs`. `NAMES`, `GROUPS`, `MODS` i `MOD_FORMS`
  trzymają polskie słowa w `pl()`.
- Angielski plan z „at effort high” w linii metryki daje teraz poziom nowej sesji (`beside.ts`), jak polski z „na effort”.

**Zweryfikowane — jak dokładnie:**

- Polski panel przed i po, drzewo po drzewie: 265 ekranów części A (desktop, terminal, VS Code) identycznych, razem z tym, co poszło do czatu i komend
  (poza losowymi uchwytami i numerem karty). Żadna linia dawnego testu nie zmieniona.
- Testy na 2.1.355: panel 1216/1216, progress 44/44, cache-keeper 224/224, mods 112/112, input-router 101/101, model-router 111/111, Panel rdzenia
  414/414, Rdzeń procesu 642/642, Spójność adapterów 3/3. Przebiegi zapisane przez `test-scope.js record`.
- Na 2.1.295, po bieżącej wersji: panel 1211 z 1216 (pięć znanych), progress 43 z 44 (znana), cache-keeper, mods, input-router i model-router bez porażek.
- `sync-panel-core.js --check` bez różnic (66 plików), `words-check.js` zgodny, `claude plugin validate` sześciu zmienionych modów kod 0, `mods-parity` w przebiegu rdzenia.
- Podgląd w Edge przy 31, 46, 60 i 94 kolumnach, ciemny i jasny, oba języki, cztery stany (Komendy, formularz moda, karta etapu, karta planu): 16 zrzutów.
  Obejrzane cztery angielskie: karta etapu (ciemny), Komendy (jasny), formularz (ciemny), karta planu (jasny). Reszty nikt nie oglądał.

**Świadomie odłożone:**

- „ten projekt” i pozostałe źródła progu w formularzu strażnika cache mówi `keeper-now.ts` (część B). Ekran
  `Form: /relai-cache-keeper setting=limit-warn` stoi w `NOT_YET` w `english-a.test.ts`.
- Powody z `flow.mjs` („cykl zależności: …”, „brak zadań”) pokazują się po polsku na karcie załogi i w jej odmowie (część C).
- `collector.ts` pisze `UNREADABLE` po polsku w zakładce Koszty (część B): wystarczy `tr(UNREADABLE)` z parami `words-pane-acts.mjs`.
- `band.tsx` i `plan-bar.tsx` rysują `card.title` wprost (część C): potrzebują `cardTitle()`, inaczej w angielskim projekcie pokażą „Nowy plan”.
- Nazwy i powody w raporcie sprzątania pochodzą z `clean-work.js`, który mówi po polsku także w angielskim projekcie. Poza etapem.
- Hook tytułu sesji (`core/process/session-title.js`) nie ustawia języka, więc „Odnoga X” zostaje po polsku. Poza etapem.
- `statusWords` i `count()` w `decisions.mjs` są wspólne z B i C; `count()` zostało, bo woła je `pricing.mjs` i `repo-state.ts`.

**Do zrobienia przez człowieka:**

- Obejrzeć zakładkę „Commands” i kartę startu etapu w prawdziwym angielskim projekcie (sekcja 6).

## 3. Wybory rozstrzygnięte bez Łukasza (D-100)

- Wybór będący samą wartością komendy („porzadki”, „zdrowie”, „krotko”) ma po angielsku opis za wartością: „porzadki — housekeeping”.
- Status planu na karcie: polski projekt pokazuje zapis z `STATUS.md` jak dotąd, angielski słowo ze `statusWords`.
- Skrócone zdania, żeby przyciski przy 31 kolumnach stały tam, gdzie po polsku: nazwa „Plan stage”, „— after “Yes””, pytanie o listę modeli,
  uwaga o etapie w toku.
- Z recenzji nie wzięte: „Session agents” i „Goes to chat” (pierwsze ma już parę w `words-headings.mjs`, drugie nie mieści się w kolumnie etykiet).
- Commity tej części podpisuje model, który je napisał (Sonnet 5.6), nie linia ze zlecenia.

## 4. Weryfikacja

- [ ] Model sesji ma klasę `strong` albo wyższą: **nie** (Sonnet 5.6). Krok 1 jest scalony: tak.
- [x] Odczyt dokumentów: ta część go nie zmienia (testy `english-documents` i `english-edges` rdzenia przechodzą).
- [x] Polski panel bez zmian: 265 drzew identycznych, żadna linia dawnego testu nie zmieniona.
- [x] Strażnik `english-a.test.ts` i testy testera nie znajdują polskiego słowa, desktop, terminal i VS Code; podłożony przypadek pada. `NOT_YET`: jeden
      ekran przez słowo części B.
- [x] Przy 31 kolumnach pierwszy przycisk kart i formularzy nad 480 px, gdy po polsku był nad; słowa kafli i przycisków nieucięte bardziej niż po polsku.
- [x] Podgląd w Edge (zakres i to, co obejrzane: sekcja 2).
- [x] Testy z `test-scope.js plan`, przebiegi z `record`; 2.1.295 po bieżącej wersji bez nowej porażki.
- [x] `sync-panel-core.js --check`, `claude plugin validate`, `mods-parity.test.js`.
- [x] Raport testera i recenzenta: sekcja 5.
- [x] Dowód negatywny: poza kopiami rdzenia diff od `d085a8a` to `core/panel/` (w tym testy), pliki `panel/hooks/` części A oraz po jednej do czterech linii
      w `register.tsx` i `pane-parts.tsx`.
- [x] Wzorzec klucza na diffie nic nie zwraca; zależności bez zmian.

## 5. Tester i recenzent

Tester (osobny subagent, na kopii): 47 podłożonych defektów, istniejące testy złapały 35, jego dwa nowe pliki wszystkie 12 pozostałych
(`panel/hooks/english-a-edges.test.ts`, `core/panel/tests/english-a-cards.test.js`).

| Znalezisko | Co z nim |
|---|---|
| Tester, wysokie: karta etapu w toku o linię wyższa przy 31 kolumnach (`english-edges.test.ts`) | poprawione: krótsze zdanie |
| Tester, średnie: dwa testy nieudanego wysłania padały na słowach silnika | poprawione w strażniku |
| Tester, średnie: powody `flow.mjs` po polsku na karcie załogi | przekazane części C |
| Tester, niskie: „at effort” nie było czytane | poprawione |
| Tester i recenzent, niskie: `card.title` na pasku | przekazane części C |
| Recenzent, średnie: kalki („stands beside”, „Crew of agents”, „Know”, „of RelAI and of mods”, „has run out” i inne) | poprawione, z większością niskich |
| Recenzent, niskie: `alt` ikony komendy po polsku | poprawione |
| Recenzent, niskie: `collector.ts` | przekazane części B |

Recenzent (tylko odczyt): 0 wysokich, werdykt APPROVE.

### Przegląd na Opusie

Opus 5.6, po zamknięciu części, na całej zmianie od `d085a8a`: 0 wysokich, 2 średnie, reszta niska.

| Znalezisko | Co z nim |
|---|---|
| Średnie: zdanie po otwarciu sesji kazało nacisnąć „Start”, a część C nazwała ten przycisk „Let’s start” | poprawione w `words-launch.mjs` |
| Średnie: test zgody sprawdzał tylko, że komenda etapu poszła, nie że raz i dopiero po „Yes” | zaostrzony w `english-a.test.ts` |
| Niskie: „stage (EN)” czytało się jak „po angielsku”; „Odznacz” miało inne słowo niż na Mapie; grupa „Upkeep and security” skracała się do „Care” | poprawione |
| Niskie: ok. 20 sztywnych zdań („can run on that at most”, „like this one: on …”, „the interview again”, „how many last entries”) | poprawione |

- To, co idzie do czatu: komendy, ich wartości i `--zgoda-panelu` te same w obu językach; `make a plan` zna skill planowania. Zgody nie czyta żadne
  przetłumaczone słowo.
- Polski bez zmian, policzone od nowa. Porównanie autora pomijało dwa ekrany załogi, odpowiedzi aplikacji, nieudane wysłania, odmowy, kartę cennika i wąski
  panel. Teraz 559 drzew panelu (każdy ekran także przy 31 kolumnach) i 8278 wyników rdzenia (formularze, karty, błędy) jest identycznych.
- Pary części A, B, C i D nie mają już dwóch angielskich zdań dla jednego polskiego w plikach części A; połączenie z każdą gałęzią nie daje konfliktu.
- Siedem podłożonych defektów (zamienione modele, przetłumaczona wartość komendy, liczba pojedyncza, tytuł karty w stanie, inna fraza, komenda wysłana
  dwa razy, polska etykieta): testy części A łapią wszystkie. Po poprawkach panel 1216/1216, `core/panel` 414/414. Wersji 2.1.295 ten przegląd nie powtarzał.
- Zmiany poza podziałem (`register.tsx`, `pane-parts.tsx`, `installTodo()`) są potrzebne i najmniejsze.

## 6. Co sprawdzić w aplikacji

- Angielski projekt: „Commands”, otwarty formularz „Plan stage”, karta startu etapu, „Prepare a plan…” i to, że po „Yes” do czatu idzie `make a plan …`.
- Ten projekt: Komendy i karty jak przed zmianą.

## 7. Lekcje i pułapki (propozycje), ryzyka

- Strażnik ekranu gra każdy stan dwa razy na jednym silniku (angielski, potem polski): otwarty formularz, fałda i wczytana lista zostają, więc kroki
  `reach` muszą najpierw sprawdzić, czy trzeba nacisnąć.
- Słowo, które oba języki piszą tak samo, a nie stoi po angielskiej stronie żadnej pary („Effort”, „Research”), strażnik bierze za polskie; dostało parę.
- `words-check` czyta `tr(x ?? '')` jak wybór między zdaniami, a funkcję z typem zwrotnym `Record<…> {` jak kod ładowania modułu: pomaga zmienna albo
  funkcja strzałkowa.
- `ui.input` w teście wywołuje też `onSubmit`, więc karta nowego planu jest zaraz po wpisaniu.
- UP1 bez zmian. NW2: po scaleniu puścić `words-check` i kopie.

## 8. Scalanie i katalog roboczy

- `commands.mjs`: `MODS` i `MOD_FORMS` mają teraz `pl()`. `pane-help.tsx` i `pane-savings.tsx` (części C i B) muszą mówić `title`, `purpose`, `what`
  i `when` przez `tr` z `words-commands.mjs`; `NAMES` i `GROUPS` przez `words-theme.mjs`.
- `command-form.tsx` nie eksportuje już `INSTALL_TODO`, tylko `installTodo()` (zmienione dwie linie `register.tsx`, liczba linii ta sama: 798).
- `UNREADABLE` z `files.ts` to teraz stała `pl()`.
- Zdania po otwarciu sesji nazywają przyciski paska „Let’s start” i „Open {1} beside” (`words-launch.mjs`), tak jak `words-bar.mjs` z części C. Zmiana
  nazwy po jednej stronie wymaga zmiany po drugiej: `words-check` tego nie widzi.
- `decisions.mjs` ma 798 linii z 800.

`.claude/relai/work/USPRAWNIENIA_PANELU/E7/A/`: ok. 1500 plików, 182 MB (kopie panelu `before*`, `after*`, `only-a`, `preview-copy`, `tester/`, drzewa,
strony i zrzuty, dwa profile Edge). Do worktree skopiowałem `.claude/relai/tools` i `templates` z głównego folderu. Niczego nie kasowałem poza własnymi
kopiami roboczymi nadpisywanymi przy kolejnym przebiegu i jednym własnym testem pomocniczym.
