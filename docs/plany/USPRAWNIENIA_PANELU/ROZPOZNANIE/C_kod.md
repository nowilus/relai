# C. Audyt kodu `relai-panel` 0.25.0: poprawność, odporność, wydajność

Data: 2026-12-22. Silnik: binarka aplikacji (`$CLAUDE_CODE_EXECPATH`).

**Jak sprawdzałem.** Testy moda w repo: 234 z 234 zielone, `plugin validate` przechodzi z ostrzeżeniami o typach w testach i o braku ikony. Własne próby uruchomiłem na tymczasowej kopii moda (już usuniętej). Skrypty zostały w tym folderze:

- `c-pomiar.mjs` uruchamia funkcje rdzenia na prawdziwych plikach repo: `node --no-warnings c-pomiar.mjs <pusty katalog tymczasowy>`.
- `c-proby.cjs` buduje kopię moda z próbami A1–A7 i B1–B2, potem `plugin test c-panel-kopia`.
- `c-koszt.cjs <liczba plików pomiarów>` dopisuje do tej kopii pomiar odczytów, drzew i czasu.

**Oznaczenia dowodu.** „Próba" znaczy, że błąd wystąpił w uruchomionym teście. „Kod" znaczy, że wynika z czytania i nie znalazłem warunku, który by go wykluczał. Nic nie było sprawdzane na żywo w aplikacji.

Ścieżki bez katalogu odnoszą się do `panel/hooks/`. Pliki `core/*.mjs` poprawia się w `core/panel/` i kopiuje synchronizatorem.

## C1. Błędy potwierdzone

### Waga wysoka

**C1-1. Udane otwarcie nowej sesji wygląda jak błąd.** `pane-parts.tsx:76-78` i `:191`, tekst z `launch.ts:141-144`. Dowód: próba A1.
- Za sukces uchodzą tylko teksty zaczynające się od „Wysłano" albo „Zapisano". Tekst sukcesu zaczyna się od „Otwarto nową sesję" albo „Aplikacja otwiera".
- Skutek: po „Tak" na karcie etapu, w domyślnym trybie desktopu, człowiek widzi „✗ Otwarto nową sesję z … — naciśnij w niej Enter" w kolorze błędu. Linia nie znika po 10 s (po minucie nadal stała).
- Testy tego nie łapią, bo `decisions.test.ts:342` i `:515` sprawdzają tylko, czy tekst zawiera „Otwarto".
- Kierunek: przekazywać rodzaj komunikatu (`ok`, `info`, `error`) razem z tekstem, zamiast zgadywać z pierwszego słowa. Zmienia się wtedy kształt klucza `sent`, patrz C6.

**C1-2. Podwójne kliknięcie „Tak" wykonuje działanie dwa razy.** `card-answer.ts:43-77`, `register.tsx:603-605`, `:953`, `:1131`. Dowód: próba A2, dwa równoległe kliknięcia wysłały `/relai:relai-update` dwa razy.
- `answerCard` dostaje kartę z chwili rysowania i nie sprawdza, czy ta sama karta nadal czeka. Ta sama karta ma „Tak" jednocześnie w panelu i na pasku.
- Skutek: dwie komendy, dwa `/clear` albo dwie nowe sesje. Karta cennika jest bezpieczna na pierwszym kroku, bo ma dwa.
- Kierunek: przejęcie karty jednym `update` na `confirm`, porównanie po `id` i `state`; działa tylko to kliknięcie, które kartę zdjęło.

**C1-3. „Zatwierdź skład" nadpisuje plik przebiegu, który już wystartował.** `register.tsx:749-755`, `:927-930`, `card-answer.ts:63-77`, `core/decisions.mjs:472-484`. Dowód: próba A5.
- Obecność `manifest.json` sprawdza się tylko przy otwarciu edytora. Po „Tak" szkic zostaje w `$.state`, więc edytor stoi dalej z napisem „Skład przed startem". Drugie zatwierdzenie zapisało stary skład na zmieniony plik.
- Skutek: zniszczenie `zadania.json` działającej załogi, wbrew zapowiedzi, że pliki przebiegu zostają nietknięte.
- Kierunek: usuwać szkic po zatwierdzeniu i sprawdzać manifest oraz znacznik czasu pliku tuż przed zapisem.

**C1-4. Zatwierdzenie składu kasuje pola, których panel nie zna.** `core/decisions.mjs:397-400` i `:462-464`. Dowód: próba w `c-pomiar.mjs`: pole `done` zniknęło.
- `crewDraft` przepisuje siedem znanych pól, a `serializeDraft` zapisuje tylko je.
- `/relai-crew` w kroku 3 każe każdemu zadaniu mieć kryterium ukończenia i zapisać „obiekty z kroku 3" (`adapters/claude-code/commands/relai-crew.md:119`). Nazwy tego pola specyfikacja nie podaje, więc model wpisuje własną.
- Skutek: załoga rusza bez kryteriów ukończenia. Zadania bez tekstowego `id` znikają bez słowa.
- Kierunek: trzymać oryginalny obiekt i zmieniać w nim tylko edytowane pola; nazwać pole kryterium w `/relai-crew`.

**C1-5. Ta sama sesja otwarta w dwóch oknach gubi pomiary.** `register.tsx:176-199`, `:151-160`. Dowód: próba B1: dwa rekordy dopisane przez drugie okno zniknęły przy następnym zapisie.
- Plik zapisywany jest w całości z pamięci. Przed zapisem kod czyta plik, ale bierze z niego tylko poprawione znaczniki etapu, a obce rekordy pomija.
- Drugi wariant (próba B2): jeśli przy wznowieniu odczyt pliku się nie uda, na przykład przez blokadę antywirusa, `readText` zwraca `null` tak samo jak dla braku pliku i cała wcześniejsza historia zostaje nadpisana jednym rekordem.
- Skutek: zaniżone koszty bez ostrzeżenia. Zwykłe dwie różne sesje obok siebie są bezpieczne, bo mają osobne pliki.
- Kierunek: scalać rekordy z dysku przez istniejące `mergeRecords`; gdy lista plików pokazuje plik, a odczyt się nie udał, nie zapisywać i zgłosić to przez `writeError`.

### Waga średnia

**C1-6. Panel pokazuje datę starego cennika, choć wbudowany jest nowszy.** `core/pricing.mjs:301-329`. Dowód: pliki repo.
- `newest` bierze datę ostatniej zapisanej wersji. Tu to 2026-10-09, a cennik wbudowany jest z 2026-12-21.
- Skutek: fałszywe „cennik z 2026-10-09 ma 74 dni (próg 30)" i główny przycisk aktualizacji, u każdego, kto kiedyś zapisał cennik. Kwoty Opus 5.6 i Sonnet 5.6 są liczone dobrze, bo tych modeli nie ma w starym zapisie.
- Ryzyko na przyszłość: wbudowany cennik ma zawsze `from: 0`, więc zmieniona stawka w nowym wydaniu przegra ze starym zapisem projektu, a w projekcie bez zapisu przeliczy historię wstecz.
- Kierunek: nadać wbudowanym wersjom daty obowiązywania i wybierać najnowszą po dacie.

**C1-7. Wbudowany cennik nie zna trzech aktualnych modeli.** `core/pricing.mjs:54-59`. Dowód: pliki repo.

| Model | Cennik wbudowany | Z plikiem tego projektu | Rekordy w tym repo |
|---|---|---|---|
| Opus 5.6 | jest | jest | – |
| Sonnet 5.6 | jest | jest | – |
| Haiku 5.5 | **brak** | jest | 177 |
| Fable 5.2 | **brak** | **brak** | 413 |
| Sonnet 5.5 | **brak** | jest | 1122 |

- Haiku 5.5 jest domyślnym modelem pomocniczym modów RelAI, więc nowy użytkownik od razu widzi „brak ceny" i sumy częściowe. To świadoma zasada (brak ceny zamiast zera), ale lista jest po prostu niepełna.
- Kierunek: dopisać modele ze strony cennika, razem z progiem 100 tys. tokenów Haiku 5.5 i osobnymi stawkami cache.

**C1-8. Karta etapu źle ocenia model.** `core/decisions.mjs:242-269`, `:356-360`. Dowód: pliki repo.
- W planie TESTY_I_SPOJNOSC jest „Model wykonawczy etapów: **Opus 5.6 w Claude Code**, świeże sesje wg …", a karta mówi „⚠ plan nie wskazuje modelu". Wzorzec nie przyjmuje niczego po przecinku.
- Dla planu z „Opus 5.5" i sesji na Opus 5.6 karta mówi „przełącz przed startem". Zasada projektu mówi odwrotnie: ta sama albo wyższa klasa pracuje dalej. Tak samo dla Fable 5.2 przy planie z Opusem.
- Skutek: człowiek dostaje radę, żeby zejść na starszy model.
- Kierunek: porównywać klasy z listy modeli `MODELE-claude-code.md`, ostrzegać tylko przy słabszej.

**C1-9. Przycisk progu limitu może uruchomić komendę obcego pluginu.** `register.tsx:524-541`. Dowód: próba A7 (wysyłane jest `/cache limit-warn`) i kod strażnika.
- Panel woła najpierw `/cache`. Strażnik cache rejestruje ten alias tylko wtedy, gdy nazwa jest wolna (`cache-keeper/hooks/register.tsx:1093-1106`), a cudzego `/cache` nie obsługuje (`:1275`). Wtedy komenda trafia do innego pluginu, a panel uznaje to za sukces.
- Pusty `catch` zamienia też każdy prawdziwy błąd strażnika na „zainstaluj go".
- Kierunek: wołać nazwę główną `relai-cache-keeper`, aliasy zostawić dla starszych wersji strażnika i sprawdzać je na liście komend.

**C1-10. Nieudany raport sprzątania zmienia się w „nie ma czego sprzątać".** `pane-commands.tsx:154`, `register.tsx:740-742`. Dowód: próba A3.
- Po błędzie zapisywana jest pusta lista z polem `error`, którego widok nie czyta. Komunikat błędu znika po zmianie zakładki, a „Raport pusty — nie ma czego sprzątać." zostaje.
- Kierunek: rysować `clean.error`.

**C1-11. Zakładka Dokumenty nie widzi zmian, gdy projekt jest podkatalogiem repozytorium.** `core/documents.mjs:31`, `:100-109`. Dowód: próba na tymczasowym repo: trzy zmienione pliki, panel pokazał zero.
- `git diff --numstat` podaje ścieżki od korzenia repozytorium (`app/docs/STATE.md`), a panel porównuje je ze ścieżkami od korzenia projektu.
- Ten sam mechanizm gubi pliki po zmianie nazwy (`{old.md => new.md}`).
- Kierunek: dodać `--relative` i `--no-renames` do stałego polecenia. Test pilnuje jego treści, więc trzeba go zmienić razem.

**C1-12. Nowe, niedodane do gita dokumenty uchodzą za niezmienione.** `core/documents.mjs:31`, `pane-docs.tsx:200-202`, `:253-255`. Dowód: ta sama próba.
- `git diff HEAD` nie obejmuje plików nieśledzonych. Panel ratuje je tylko w turze, w której powstały. Potem mówi „Żaden dokument nie ma zmian" i „Bez zmian od ostatniego commita", co jest nieprawdą.
- Kierunek: drugie stałe polecenie `git ls-files --others --exclude-standard`.

**C1-13. Projekt prowadzony po angielsku widzi „brak aktywnego planu".** `core/plan-state.mjs:12-15`, `:78`, `:100-104`, `core/decisions.mjs:543-547`, `core/phrases.mjs:17-18`. Dowód: próba na danych.
- Znacznik projektu przyjmuje „RelAI version" (`pane-io.ts:49`), więc panel się otwiera, ale rozumie wyłącznie polskie nagłówki, statusy i linię „Aktywny plan:". Specyfikacja szablonów obiecuje dokumenty w języku projektu (`core/templates/README.md:6-11`), a hook startu zna „Active plan" i „IN PROGRESS" (`core/process/session-signals.js:713-783`).
- `**Aktywny plan:**` z pogrubieniem też nie jest rozpoznawane, choć hook je przyjmuje.
- Skutek: panel jest w takim projekcie w praktyce pusty i nie mówi dlaczego. Zakres wsparcia angielskiego to decyzja człowieka.
- Kierunek: wspólny słownik nagłówków i statusów, a co najmniej zdanie „nie rozpoznaję tabeli etapów".

**C1-14. „Teraz" pokazuje jeden etap, a „Start etapu…" przygotowuje inny.** `core/plan-state.mjs:135` kontra `core/decisions.mjs:276-279`, wywołanie `register.tsx:954`. Dowód: próba A4: pasek pokazywał E2, karta otworzyła E3.
- Pasek wybiera najpierw „W TOKU", karta najpierw „GOTOWY DO STARTU". Dzieje się tak tylko, gdy oba statusy występują naraz; w zwykłym przebiegu planu nie powinny.
- Kierunek: przycisk przekazuje identyfikator pokazanego etapu.

**C1-15. Model wpisany w edytorze załogi przepada bez Entera.** `pane-map.tsx:332-333` (pole ma tylko `onSubmit`). Dowód: kod. Formularze komend zapisują przy każdym znaku (`pane-commands.tsx:85-86`), więc zachowanie jest niespójne. Karta pokazuje model, więc da się to zauważyć.

### Waga niska

- **C1-16. „Wyciszone do zmiany daty cennika" działa tylko w bieżącej sesji.** `register.tsx:343`, `pane-costs.tsx:284`, `card-answer.ts:50`. Stan jest w `$.state`, a ten żyje tyle co sesja. Dowód: kod i dokumentacja silnika. Kierunek: `$.store` albo plik w `.claude/relai/panel/`.
- **C1-17. Tekst w formularzu może zmienić się w przełącznik.** `core/commands.mjs:56`, `:70`, `:84`. „off" w polu „tekst do przerobienia" daje `/relai-humanize off`, a cel „status wdrożenia…" daje `/relai-crew status wdrożenia…`. Podgląd to pokazuje, ale nie ostrzega. Formularz Research ma już taką ochronę (`:201`).
- **C1-18. Pole modelu w `/relai-prompt` przyjmuje spację.** `core/commands.mjs:54-55`. „opus 5.6" daje `--model opus 5.6 popraw to`, gdzie „5.6" może trafić do tekstu.
- **C1-19. Diff opuszcza część linii.** `core/documents.mjs:134`. Usunięta linia zaczynająca się od „-- " znika z podglądu, bo wygląda jak nagłówek pliku. Dowód: próba. Kierunek: odrzucać nagłówki tylko przed pierwszym `@@`.
- **C1-20. Zmiany pliku z nawiasem, przecinkiem albo „ü" w nazwie nie dają się otworzyć.** `core/documents.mjs:63`. Komunikat „ścieżka spoza listy dokumentów" jest mylący. W tym repo nie ma takich plików.
- **C1-21. Ścieżki sieciowe `\\serwer\udział` nie działają.** `core/plan-state.mjs:61-70` gubi podwójny ukośnik, więc panel mówi, że to nie jest projekt RelAI. Dowód: wynik funkcji.
- **C1-22. Ciche błędy zapisu po kliknięciu.** `register.tsx:957` (wybór pracy), `:908`, `:910`, `:914`, `:930` oraz zapis scaleń w `pane-map.tsx` (`apply`, „Rozdziel") uruchamiają działanie przez `void` bez obsługi błędu. Gdy zapis się nie uda, przycisk nie robi nic i nic nie mówi. Dowód: kod.
- **C1-23. Uszkodzony plik scaleń zostanie nadpisany.** `core/flow.mjs:317-323` zwraca pustą listę i licznik `rejected`, a następny zapis tę pustą listę utrwala. Dowód: kod.
- **C1-24. Przebieg załogi bez manifestu nigdy się nie starzeje.** `core/progress.mjs:166-167`. Porzucony `zadania.json` stoi w „Teraz" jako „0 z N zadań" zamiast postępu etapu, także w pasku `relai-progress`. Dowód: kod.
- **C1-25. Status WSTRZYMANY nie jest znany.** `core/plan-state.mjs:15`. PANEL_CODEX czyta się jako ZAAKCEPTOWANY.

## C2. Podejrzenia do potwierdzenia

1. **Udane otwarcie linku bez otwartej aplikacji.** `launch.ts:54`: `rundll32` może zwracać 0 także wtedy, gdy nikt nie obsługuje `claude://`. Próba: maszyna bez aplikacji desktopowej albo z odpiętym protokołem.
2. **Model z dopiskiem `[1m]`.** Funkcja `modelMatch` dla `claude-opus-5-6[1m]` daje „mismatch" z „Opus 5.6". W pomiarach repo ten dopisek nie występuje. Próba: odczytać `$.session.model()` w sesji z oknem 1M.
3. **Karta czeka bez końca.** Próba A6: „Tak" dobę później, po zamknięciu etapu, nadal otwiera sesję. Skutek łagodzi `/relai-stage`, który sam sprawdza status. Do sprawdzenia, czy karta przeżywa też `/clear` i wznowienie.
4. **Stara lista sprzątania.** `cleanList` nie ma daty, a karta podaje grupy po identyfikatorze. Próba: wczytać listę, dołożyć pliki do grupy, zatwierdzić i sprawdzić, czy `/relai-clean` pokaże nowy rozmiar.
5. **Podwójny klik na żywo.** Błąd C1-2 potwierdziłem w `plugin test`. Dokumentacja silnika mówi, że dwa kliknięcia przed przerysowaniem dochodzą oba, ale na desktopie warto to zobaczyć.
6. **Miernik limitów stoi do końca tury.** `register.tsx:1108-1115` zmienia stan modułu bez przerysowania. Próba: otwarte Koszty podczas długiej tury.

## C3. Pomiary kosztu

Dane: 243 pliki pomiarów (8,45 MB, 27 903 rekordy), 28 planów (258 KB plików STATUS.md), 489 dokumentów. Odczyty liczone na atrapach silnika w `plugin test`, czas tamże. Czasy na żywo mogą być inne, bo atrapa nie ma kosztu mostka ani dysku.

| Zdarzenie | Odczyty i listowania | Czas |
|---|---|---|
| Start sesji | 5 odczytów, 3 daty plików | – |
| Otwarcie, zakładka Komendy | ok. 5 odczytów, 1 listowanie | – |
| Pierwsze otwarcie Kosztów | 249 odczytów (8,5 MB) | **1330 ms** |
| Dokumenty | 93 listowania, 1 `git` | 39 ms (sam `git` na żywym repo: 51 ms) |
| Mapa, gdy pomiary są już w pamięci | 31 odczytów | **942 ms** |
| Oszczędności, Pomoc | 2 i 0 | poniżej 10 ms |
| Jedno żądanie modelu | 3 daty plików | – |
| Koniec tury, otwarte Koszty | 7 odczytów, 1 zapis | **490 ms** |
| Koniec tury, otwarta Mapa | 31 odczytów | **842 ms** |
| Koniec tury, otwarte Komendy* | 4 odczyty | 22 ms |
| Koniec tury, panel zamknięty* | 3 daty plików | 1 ms |

\* Zmierzone przy 20 plikach pomiarów; pełny przebieg przekroczył limit 5 s jednego testu, zanim do nich doszedł.

**Wnioski.**

- Panel zamknięty jest tani. Wcześniejsze poprawki Z3 i Z4 trzymają się: samo przerysowanie nie czyta plików.
- Drogie jest liczenie, nie dysk. Te same funkcje w zwykłym Node trwają 14–37 ms każda, a w module moda setki milisekund. Zgadza się to z budżetem hooka 40 s, który dokumentacja silnika opisuje jako właściwy dla wersji bez JIT (P-082).
- Pomiary rosną bez końca. Nie znalazłem w `core/` ani w komendach adaptera żadnej rotacji `.claude/relai/pomiary`. Przez trzy miesiące przybyło 243 plików.
- Każde kliknięcie zakładki unieważnia pamięć wszystkich zakładek (`register.tsx:882`), więc powrót do Kosztów liczy wszystko od nowa.
- `stageCosts` kopiuje tablicę przy każdym rekordzie (`core/attribution.mjs:110`), co rośnie z kwadratem liczby wywołań etapu. To najdroższa z mierzonych funkcji: 37 ms w Node.
- „Teraz" czyta STATUS.md aktywnego planu trzy razy na jedno odświeżenie (`tab-data.ts:185`, `:202`, `nowData`).

**Drzewa** (panel 130 kolumn, wszystko zwinięte; limity 1200 elementów i 280 tys. znaków):

| Zakładka | Waga | Znaki |
|---|---|---|
| Komendy | 615 | 100 tys. |
| Koszty | 417 | 99 tys. |
| Pomoc | 411 | 78 tys. |
| Mapa | 249 | 65 tys. |
| Oszczędności | 133 | 38 tys. |
| Dokumenty | 191 | 29 tys. |

Zapas jest około dwukrotny. Komendy zużywają połowę limitu jeszcze przed otwarciem formularza.

**Najtańsze zyski, w kolejności:** suma zamkniętej sesji liczona raz i trzymana w pamięci zamiast surowych rekordów; unieważnianie tylko tej zakładki, której dane się ruszyły; dopisywanie do tablicy w `stageCosts`; dzienna suma starszych pomiarów w jednym pliku.

## C4. Zgodność z RelAI 3.12.0 i między modami

**Zgadza się:**

- 16 komend i 16 formularzy, podpowiedzi argumentów słowo w słowo.
- Ściąga `KOMENDY.md` czyta się w całości: 7 fraz, 17 wierszy, 0 odrzuconych, każda komenda ma wiersz.
- Wszystkie 28 planów repo ma odczytane etapy i status. Numer wersji z `USTAWIENIA.md` też.
- `DZIENNIK.md` nie jest parsowany; panel pokazuje go tylko jako dokument (koniec pliku).
- Wspólne pliki modów (`fmt.ts`, `bar-card.tsx`, kopie rdzenia) są identyczne co do bajta.

**Nie zgadza się:**

- Data cennika i braki modeli (C1-6, C1-7) dotyczą też `relai-progress`, `relai-cache-keeper`, `relai-input-router` i `relai-model-router`, bo liczą tym samym rdzeniem i tym samym plikiem projektu.
- Ocena modelu na karcie jest sprzeczna z zasadą klas w `CLAUDE.md` (C1-8).
- Panel używa aliasu `/cache`, choć formularze modów używają już nazwy głównej (C1-9).
- Język: hook startu rozumie polski i angielski, panel tylko polski (C1-13).
- Opis moda w `plugin.json` mówi „measured on 2.1.295", a aplikacja wykonuje 2.1.353.

**Kopie kodu.** Bez testów panel ma 820 KB, `relai-progress` 321 KB, `relai-cache-keeper` 297 KB. `pricing.mjs`, `measure.mjs`, `decisions.mjs` i `flow.mjs` leżą w czterech modach, `savings-ledger.mjs` w sześciu. Wymusza to silnik (P-017) i pilnują testy, więc nie jest to błąd, ale każda poprawka cennika oznacza wydanie kilku modów.

**Bezpieczeństwo.** Nie znalazłem drogi wstrzyknięcia polecenia. Procesy idą jako stałe tablice argumentów bez powłoki, ścieżka do `git` pochodzi z listy dokumentów i stoi po `--`, a zgoda na etap jest związana z folderem, etapem i czasem, jednorazowa i wycinana z tekstu wpisanego ręcznie. Tekst z formularza trafia do czatu dosłownie i jest wcześniej pokazany.

## C5. Utrzymanie i luki w testach

- `register.tsx` ma 1157 linii przy limicie projektu 800. Granicę wyznacza silnik: `$` nie przechodzi przez import. Da się jednak wydzielić to, co już dostaje domknięcia: kolektor pomiarów (`:132-250`), start nowej sesji (`:607-732`) i fokus (`:757-805`). Wzorem jest `card-answer.ts`.
- Hook rysowania panelu (`:857-989`) ma ponad 130 linii i buduje domknięcia dla wszystkich zakładek naraz.
- `card-answer.ts`, `launch.ts`, `pane-io.ts`, `tab-data.ts`, `memo.ts`, `records-memo.ts` i `data.ts` nie mają własnych testów; sprawdza je tylko test całego panelu.
- Brakuje testów na: podwójne kliknięcie, znak ✓ albo ✗ przy każdym komunikacie, zatwierdzenie składu po starcie, nieznane pola zadań, dwa okna na jednej sesji, nieudany odczyt, projekt w podkatalogu repo, pliki nieśledzone, prawdziwe pliki STATUS.md tego repo, dokumenty po angielsku, zapisany cennik starszy od wbudowanego.
- Nieużywane w modzie: `addTask`, `removeTask`, `treeHref`, `treeTarget`, `TREE_LINK`. `checkForms` i `checkModForms` służą tylko testom, a jadą w paczce.
- Komentarze są miejscami nieaktualne: „15 komend" (`pane-commands.tsx:288`) i budżet hooka 10 s (`register.tsx:300`), który dziś wynosi 40 s.

**Co zostało z wcześniejszego audytu.** Paczki Z1–Z14 są zamknięte i pomiary to potwierdzają. Otwarte są rzeczy odłożone świadomie: kopie rdzenia w każdym modzie oraz limit w procentach na etap.

## C6. Zgodność wsteczna

**Panel nie zapisuje niczego w `$.store`.** Wszystko trwałe leży w plikach projektu:

| Plik | Kto jeszcze czyta | Czego nie zmieniać bez migracji |
|---|---|---|
| `.claude/relai/pomiary/<data>-<sesja>.jsonl` | `relai-progress` | `v: 1`, nazwy pól, klucz `sesja\|tura\|indeks\|agent`; brak pola `stage` znaczy „sprzed znacznika" (404 takie rekordy w repo) |
| `.claude/relai/fokus/<sesja>.json` | `relai-progress`, wspólny `focus.ts` | kształt `kind`, `source`, `at` |
| `.claude/relai/fokus/przekazanie.json` | nowa sesja panelu | ważność 10 minut, pola `from`, `cwd` |
| `.claude/relai/zgoda-etapu/<TEMAT>-<EN>.json` | nowa sesja panelu | ścieżka i pola; nowe i stare okno mogą mieć różne wersje moda |
| `.claude/relai/panel/cennik.json` | progress, cache-keeper, input-router, model-router | `v: 1`, `from` w milisekundach; stare zapisy muszą dalej wyceniać historię |
| `.claude/relai/panel/scalenia.json` | – | `v: 1`, `groups` |
| `.claude/relai/work/CREW/<przebieg>/zadania.json` | `crew.js`, `/relai-crew` | tablica zadań; nieznane pola mają przetrwać (C1-4) |

**Stan sesji (`$.state`).** Wartości przeżywają przeładowanie moda, więc nowy kod spotyka stare:

- Klucze: `view`, `selected`, `values`, `query`, `fills`, `sent`, `pressed`, `unfolded`, `picks`, `confirm`, `chat`, `cleanList`, `drafts`, `muted`, `agentTasks`, `turnChanged`, `docPick`, `docMode`, `docFilter`, `docLayout`, `diffPage`, `savingsFilter`.
- Żaden nie ma znacznika kształtu, choć silnik go oferuje (`atom(ref, initial, { shape })`). Zmiana `sent` na obiekt (C1-1) albo `drafts` na pełne zadania (C1-4) wymaga znacznika.
- Dwa ręczne zabezpieczenia trzeba zachować: `tabOf` dla dawnych nazw zakładek (`pane-parts.tsx:70`) i kartę bez pola `fetch` (`card-answer.ts:46`).
- Klucze zwinięć („costs:…", „map:…", „docs:…") po zmianie nazwy tylko wracają do wartości domyślnej.

**Zależności między modami:**

- `relai-effort` rozpoznaje wysyłkę panelu po nazwie `relai-panel` i czyta znacznik `--zgoda-panelu` (`effort/hooks/register.tsx:341`). Znacznik czyta też `/relai-stage`.
- Kolejność pasków zależy od nazw pluginów (`bar-card.tsx:80`).
- `relai-progress` czyta koszt agenta sekundę po końcu jego tury, więc zapis musi nadal kończyć się przed zwróceniem wyniku (`register.tsx:1080-1083`).
- Panel zmienia progi komendą strażnika; aliasy `/cache` i `/ckp-cache` są potrzebne dla jego starszych wersji.
