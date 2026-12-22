# LEKCJE — budowa RelAI

Rejestr korekt i wniosków zamienionych w zasady pracy. Start sesji czyta wyłącznie indeks „Zasad aktywnych"; pełne brzmienie zasady doczytuje przy jej wyzwalaczu.

## Zasady aktywne

### Indeks

Start sesji czyta tylko ten indeks (D-15, Aneks A): numer, tytuł i wyzwalacz. Gdy zadanie trafia
w wyzwalacz, przed pracą doczytujesz pełne brzmienie zasady z sekcji „Pełne brzmienie” niżej.

- **1 · Specyfikacja dokumentu jest kompletna albo martwa** — piszesz albo zmieniasz specyfikację
  (`SPEC_*`), prompt etapu, regułę produkującą tekst, punkt Weryfikacji albo FAKT do sprawdzenia.
- **2 · W dokumencie użytkownika stoi tylko to, co działa i co zmierzyłeś** — wpisujesz komendę,
  frazę albo polecenie do README, `KOMENDY.md`, skilla albo do czatu dla człowieka.
- **3 · Test „czegoś nie wolno” wymaga dowodu negatywnego** — piszesz test nieobecności, kontrolę
  „stary tekst nie może zostać” albo chronisz fragment przed zmianą.
- **4 · Dowodzisz efektem, nie zdarzeniem** — planujesz dowód zmiany: kryterium, materiał testu,
  porównanie przed i po, worktree, pomiar na żywo w przeglądarce albo w modzie.
- **5 · Instrument pomiarowy sam bywa źródłem fałszu** — piszesz wyrażenie regularne, ścieżkę
  Windows, skrypt edycji, parser albo licznik; porównujesz dwa drzewa; mierzysz sesją `claude -p`,
  terminalem albo cudzą usługą.
- **6 · Próg jest liczbą, którą ktoś liczy** — ustalasz albo zmieniasz próg, budżet, limit albo
  liczbę w komunikacie.
- **7 · Wartość czytana maszynowo ma kotwicę i zamkniętą listę brzmień** — kod czyta komórkę,
  wiersz albo pole dokumentu (tabela, ustawienia, status).
- **8 · Zachowanie, które ma działać zawsze, mieszka w warstwie obecnej w każdej sesji** —
  decydujesz, gdzie mieszka zachowanie (`CLAUDE.md`, hook, skill, plik doczytywany) albo stan
  pisany przez model.
- **9 · Skill nie zakłada dostępu poza katalogiem roboczym** — piszesz albo zmieniasz skill: opis,
  frazy, krok sięgający poza projekt.
- **10 · Wersję pluginu potwierdzasz plikiem instalacji, nie komunikatem CLI** — mierzysz plugin
  wydany albo niewydany, podbijasz wersję albo wydajesz.
- **11 · Końce linii, kolejność wpisów, numeracja nagłówków i stan dokumentu wobec specyfikacji to
  warianty** — liczysz sumy, dopasowujesz nagłówek albo linię, przenosisz katalog z cudzego
  manifestu, przepisujesz regułę dostawcy.
- **12 · Guardrail zatrzymujący nie-sekret to defekt rdzenia** — hook albo bramka blokuje coś, co
  nie jest sekretem, albo piszesz bramkę czytającą wejście.
- **13 · Cudze narzędzie poznajesz z wydanego builda i z próby** — pracujesz z cudzym CLI, API
  modów, payloadem hooka, sesjami harnessu albo usługą zewnętrzną.
- **14 · Najpierw zmiana w repozytorium, potem zdanie, które ją opisuje** — obowiązuje w każdym
  zadaniu, więc stoi tu w pełnym brzmieniu: weryfikację planujesz tam, gdzie wykonalna; po pytaniu
  sprzątasz sam; jednostką inwentarza jest sprawa, nie linia; wstawkę kotwiczysz do elementu,
  który przeżyje operację, i dowodzisz **obecności** nowej treści. Gdy prompt etapu przeczy
  regule dokumentu docelowego — wygrywa dokument, rozjazd do dziennika. Opcja pytania, która
  odwołuje się do wariantu planu, cytuje jego definicję z planu.
- **15 · Pytasz raz na projekt, komponent opcjonalny znika bez śladu, komunikaty hooków są
  ASCII** — dodajesz pytanie do człowieka, komponent opcjonalny albo komunikat hooka; każda praca
  nad wyglądem (mod, panel, strona, film, scena 3D, makieta).

### Pełne brzmienie

1. **Specyfikacja dokumentu jest kompletna albo martwa:** kończy się realnym przykładem, wypisuje
   wymaganą strukturę w treści (odesłanie nie wystarcza) i ma ścieżkę „pytam zamiast zmyślać"
   z formą zapisu luki. **Wzorzec powtarzalny sprawdzasz na całej rodzinie dokumentów** — „stare
   brzmienie nie zwraca nic" puszczasz na katalogu specyfikacji; trafienie poza zakresem etapu to
   sygnał odchylenia, nie usterka weryfikacji. **Pierwszy realny przebieg reguły jest częścią jej
   pisania** — rozjazd to defekt reguły, nie wyjątek do obejścia. **Reguła produkująca tekst opisuje
   początek wiersza i to, czego w nim nie ma** — model domyka lukę formatem materiału pod ręką;
   materiał sprzed poprawki reguły zostaje obok materiału po niej.
   **Linia raportu poświadczająca krok bierze treść z wyniku polecenia tego kroku** („Zmiana:
   <pliki z git status>”) — bez kotwicy powstaje bez uruchomienia polecenia. **Komenda
   w sekcji Weryfikacja ma za sobą jeden realny przebieg autora promptu** (testy Node wzorcem
   plików, nie katalogiem) (L-0212). **FAKT w prompcie do sprawdzenia na żywo autor liczy tym
   samym źródłem, które czyta kod etapu**, a rozjazd wykonawca rozstrzyga pytaniem o brzmienie
   punktu, nie dopasowaniem kodu (L-0254); FAKT o lukach „na drzewie X” liczysz regułą kontroli
   z bazą tego drzewa (L-0269); zdanie „miara rośnie z szerokością” liczysz wzorem układu przy
   każdej szerokości z listy, osobno po obu stronach progu układu (L-0282). Instrukcja wołająca narzędzie, którego kod wyjścia „wynik
   negatywny” nie jest awarią, mówi, co znaczy każdy kod i gdzie stoi pełny wynik, i zakazuje
   obejść — powtórki, pliku tymczasowego (L-0271); zakaz powtórki obejmuje przebieg z wyjściem
   wyrzuconym (L-0279). Kontrola „stary tekst nie może zostać” odróżnia deklarację stanu od zapisu
   przeszłości zamkniętą listą słów przed wartością i przed oddaniem przechodzi jedno realne
   podbicie, nie tylko fixturę (L-0277); kontrola wymagająca numeru wersji w treści dostaje test
   z kontrolą starego numeru na „następnym wydaniu bez zmiany tego numeru” (L-0287). Krok karty
   przed testem eksportuje tylko nazwy, które już istnieją w module (L-0313). Zestaw reguł sprawdzasz
   na zdaniu, w które trafia kilka naraz; sprzecznej parze dopisujesz pierwszeństwo (L-0378).
   (L-0001, L-0011, L-0026, L-0089, L-0100, L-0108, L-0129, L-0212, L-0254, L-0269, L-0271, L-0277,
   L-0279, L-0282, L-0287, L-0313)
2. **W dokumencie użytkownika stoi tylko to, co działa i co zmierzyłeś** — fraza i forma wywołania
   w wersji uruchomionej dosłownie, z tej samej powłoki, którą zobaczy czytelnik; znak
   interpretowany przez powłokę zapisujesz tak, żeby go nie tknęła. Komenda do wklejenia przez
   człowieka w czacie: pełna ścieżka, bez zmiennych środowiska, na Windowsie w składni PowerShella
   (L-0266). Polecenie mierzysz w każdym stanie, który samo wytwarza albo na który przełącza —
   przed zmianą i po niej (L-0292). (L-0002, L-0022, L-0059, L-0266, L-0292)
3. **Test „czegoś nie wolno" wymaga dowodu negatywnego:** chroniony fragment ma nadal pierwotne
   brzmienie, nie tylko nowy wpis powstał. Test nieobecności tekstu z odmianą liczebnika szuka
   rdzenia wspólnego wszystkim formom, a każdy test „czegoś nie ma” wywraca mutacja pisana dla niego
   (L-0256). Asercja nieobecności celuje w brzmienie, które zmiana usuwa, nie w słowo wspólne
   z tekstem chronionym, który w tym samym teście dostaje kontrolę pozytywną (L-0315).
   (L-0007, L-0256, L-0315)
4. **Dowodzisz efektem, nie zdarzeniem** — stanem pliku, sumą, treścią odpowiedzi; kryterium na
   stanie, który kontrolujesz, i na źródle, które artefakt produkuje. Zmianę zachowania pokazujesz
   **obiema wersjami w jednym przebiegu**, instrumentem wiernym obu, na materiale, który stara
   wersja psuje (L-0191).
   - **Kryterium:** na poprawności wyniku, nie na kierunku liczby, której nie kontrolujesz;
     sprawdzone na materiale **przed** pracą (także przez autora promptu) — arytmetycznie
     nieosiągalne wraca do człowieka jako aneks. Etap przenoszący treść liczy metrykę na całym
     pakiecie. Liczenie wywołań narzędzia zaczynasz od listy narzędzi w `init`. Wyszukiwanie
     wzorca omija pliki, które go cytują. Tekst tłumaczący liczbę ma warunek prawdziwości i test
     stanu docelowego (L-0144). Koszt liczysz tylko z przebiegów zgodnych z procedurą — kroki
     wymagane sprawdzone w transkrypcie (L-0301); ewaluacja zachowania wywołanego treścią
     wstrzykniętą zaczyna się od asercji, że ta treść dotarła w całości (L-0303); kontrolę
     pozytywną zależną od zachowania modelu sprawdzasz pierwszą sesją serii w jej warunkach,
     zanim ruszą kolejne (L-0310). Narzędzie
     z limitem rozmiaru wyjścia mierzysz przed wydaniem na wszystkich projektach z markerem na
     maszynie (odczyt, bez zapisu), fixturę piszesz z najgorszego (L-0304). Materiał testu nowej
     listy najpierw przez listę istniejącą, a czerwień testu przed kodem z asercji, po zaślepce
     o dzisiejszym zachowaniu, nie z ładowania modułu (L-0355); zaślepka z pustym napisem
     przepuszcza `includes`, więc asercja obecności najpierw sprawdza prawdziwe zdanie (L-0368). Poprawkę brzmienia ze znaleziska
     audytu mierzysz serią bazową na każdej klasie; „przed” już przechodzi → efekt nazywasz
     ujednoliceniem tekstu, nie zmianą zachowania (L-0363).
   - **Materiał:** test na realnym pliku zmienianym przez proces sam ustawia stan wyjściowy,
     licznik do dziennika z przebiegu po ostatniej zmianie (L-0150); plik śledzony albo własna
     fixtura, nigdy z `.gitignore` (L-0156); przed pytaniem o zasięg sprawdzasz, czy plik nie jest
     generowany (L-0154); zmianę dowodzisz na widoku, który obejmuje jej rekordy (L-0155); test
     wydanego artefaktu czyta stan wydania (tag, worktree), nie drzewo robocze (L-0186); element
     „pomiędzy” ma warunek na rodzaju sąsiada i test z sąsiadem własnym i obcym (L-0195); dane
     z repo w artefakcie mają commit-kotwicę ze stanem, który artefakt pokazuje, i liczą się
     w worktree z `core.autocrlf=false` w folderze o nazwie repo (L-0274, L-0275); lekcja
     o mechanizmie (`git worktree add`, checkout) idzie od razu `grep`-em po każdym miejscu repo,
     które go używa, także po kodzie sprzed lekcji (L-0278).
   - **Na żywo:** widok z danych projektu mierzysz w najgorszym stanie i ograniczasz w kodzie
     (L-0158); diagnoza zaczyna się od znacznika wersji w logu (L-0159); „przed” w dwóch
     przebiegach — stary kod i stary kod z nową czystą logiką (L-0165); animacja z danych procesu
     na stanie pośrednim z lukami (L-0175); chwila z przeszłości liczona kodem z jej commitu (L-0177);
     artefakt weryfikacji renderowany od nowa, wszystkie warianty razem (L-0182); parser pola
     opisanego prozą — na każdym zapisie rodziny i przykładzie specyfikacji, stary i nowy kod
     obok siebie (L-0184); po zmianie kodu z trybem zastępczym pierwsza asercja to tryb, potem
     zrzut (L-0213); ruch i czas klatki tylko w widocznej stronie, kadry o stałym rozmiarze
     w osobnej stronie DevTools (L-0214); po zmianie modułu ES `reload` z `ignoreCache` i asercja
     nowego kodu przed kadrem (L-0218); przed diagnozą ruchu liczba `requestAnimationFrame` na
     sekundę — poniżej 30 najpierw `bringToFront`, schowek systemu tylko w prawdziwym Chrome
     (L-0222); kod przewijający sam zapisuje cel w stanie odbiornika przed `scrollTo` (L-0224);
     koszt pierwszej wizyty z solą w definicjach shadera, kompilacja i pierwsze rysowanie osobno,
     licznikiem przerw głównego wątku — przeładowanie mierzy ciepłą pamięć (L-0227); sonda
     `initScript` sprawdza istnienie dokumentu i pisze do `sessionStorage` (L-0232).
   (L-0017, L-0018, L-0040, L-0051, L-0052, L-0063, L-0069, L-0082, L-0115, L-0117, L-0123, L-0134,
   L-0144, L-0150, L-0154, L-0155, L-0156, L-0158, L-0159, L-0165, L-0175, L-0177, L-0182, L-0184,
   L-0186, L-0191, L-0195, L-0213, L-0214, L-0218, L-0222, L-0224, L-0227, L-0274, L-0275, L-0278,
   L-0301, L-0303, L-0304, L-0310, L-0355, L-0361, L-0363, L-0368)
5. **Instrument pomiarowy sam bywa źródłem fałszu.**
   - **Backslash:** wyrażenia regularne i ścieżki Windows tylko w pliku pisanym Write/Edit albo
     z `/`; skrypt edycji niosący `\n`, backtick lub ścieżkę — Write, heredok bez wyjątku, także
     jednolinijkowa podmiana przez `node -e`; dokumenty — tylko Edit; napis z `\n` w kodzie albo
     teście — tylko Edit, także obok podmian bez ucieczek; dotyczy każdego pliku, także roboczego
     poza repo (`dev-mods`, `%TEMP%`); „dokumenty — tylko Edit” obejmuje dopisanie na końcu
     (`cat >>` z heredokiem) i `sed -i` na wierszu tabeli; seria podmian w kodzie — kilka Edit albo
     skrypt Write, także gdy „to tylko liczby” (L-0116, L-0119, L-0135, L-0148, L-0188,
     L-0192, L-0198, L-0210, L-0215, L-0242, L-0262, L-0290 — „przeszło testy” ani „to tylko test” nie zwalnia z reguły; `sed`
     tylko do odczytu, także w komentarzu — L-0276, L-0327); ścieżka w powłoce z `/`, także składana ze zmiennych
     w funkcji (L-0230), dla Node z `cygpath -m`, nigdy `cygpath -w` z doklejonym `\\` (L-0265); znak niewidoczny w kodzie przez `String.fromCharCode`, nie ucieczkę
     unicode w Edit, i `grep` po bajtach po edycji (L-0258);
     tekst zastępczy `replace` nie jest dosłowny (`` $` ``, `$&`) — cudzą treść podstawiasz funkcją,
     po wstawce porównanie ze źródłem i licznik nagłówków całego pliku (L-0211);
     znaki łączące — `\p{M}` z flagą `u`; wynik sprawdzasz grepem stałego ciągu.
   - **Kontrola pozytywna:** zero trafień przy niepustych zbiorach to defekt instrumentu do czasu
     dowodu, a trafienie na materiale dotąd zdrowym sprawdzasz najpierw na instrumencie; scenariusz
     „konfiguracji nie ma” mierzysz z podstawionym katalogiem domowym; dokładasz przypadek, który **musi** trafić, na **tym samym wejściu**, którego mechanizm
     naprawdę pilnuje (nie z jego listy wyłączeń); przebieg „oczekuję ciszy" ważny tylko z kontrolą
     pozytywną w tym samym przebiegu; obok wzorca licznik „ile odrzucono” i „ile bez pary”;
     generator identyfikatorów sprawdzasz na wszystkich kandydatach; wartość podkładaną — wobec
     zbioru dozwolonego (L-0173); kontrola negatywna zmienia mierzoną wielkość, nie jej obraz (L-0181);
     tło pod tekstem fotografujesz z `opacity: 0` na rodzicu (`visibility` dzieci wygrywa), wynik
     1,00 : 1 na całej linii to najpierw instrument (L-0213); skrypt mutacji wymusza format
     wyniku, który parsuje (`--test-reporter=tap`), a „wszystkie przeżyły” to najpierw instrument
     (L-0270); wzorzec polskiego słowa bierze rdzeń
     sprzed oboczności (`piętna[sś]`) i ma kontrolę na każdej formie z repo (L-0261); porównanie
     dwóch wyników drukuje liczności obu stron, „0/0” przy niepustym wejściu to instrument (L-0345);
     skrypt wykonujący listę z cudzego wyniku kończy kodem ≠ 0, gdy wykonał mniej pozycji, niż
     wynik zapowiada (L-0380);
     linie `git diff` wybierasz wykluczeniem nagłówków `---`/`+++`, nie `^-[^-]` (L-0346).
   - **Parsowanie:** separator niepoprzedzony znakiem ucieczki i liczba pól po podmianie; zbiór
     znaków zachowywanych wypisany raz; filtr „to nie przypadek” ma wyjątek dla linii o rzeczy
     sprawdzanej; każdy przypadek graniczny ma własną kontrolę; nazwy narzędzi w cudzym
     transkrypcie wypisujesz, zanim orzekniesz brak; blok wycinany z kodu kotwiczysz do otwarcia
     literału, nie do nazwy (L-0267); wynik `git log -S` to commit zmiany liczby wystąpień, nie
     dodania — cofając się po numerach, szukasz od rodzica (L-0268).
   - **Porównania:** instrument dwóch drzew odtwarza materiał przed każdym wariantem i dowodzi
     nietkniętości; wynik wynosisz od razu, z sumą; porównanie najpierw sprawdza istnienie obu
     wejść, a oba pliki kasuje przed przebiegiem (L-0143); stan „przed” w `git worktree` HEAD-a, nie
     po `stash` (L-0151); bez `append` — plik na proces (L-0141).
   - **Cudze usługi i dane:** niedostępność sprawdzasz jednym tanim wywołaniem, zanim odpiszesz
     pomiar; „działało wczoraj” też jest hipotezą; wniosek z czasu zepsutego artefaktu datujesz jego
     wersją; wyczerpany limit konta zatrzymuje pomiar i idzie do odnogi, nie do adnotacji
     „sprawdzone inaczej”.
   - **Liczenie treści:** dwa liczniki — wąski (własny wzorzec, przez wykluczenie znaku
     otwierającego) i szeroki z kontrolą przeciw zawyżeniu; najpierw kształt odpowiedzi, potem
     jakość, z mianownikiem; różnica przebiegów tylko ponad zmierzony szum; agregat odsiewa elementy
     innej klasy jawnym progiem; czytelność klatek — tylko klatki ustalone, oba kontrasty, korpus =
     materiał źródłowy.
   - **Przebieg:** scenariusz „czegoś nie ma” z listą mechanizmów, które to tworzą (inaczej
     fixtura); limit tur na cały łańcuch i kod wyjścia każdej sesji; podłożony hook — `node --check`
     i licznik wstrzykniętego zdania (L-0127); nowa kontrola spójności najpierw na zastanym
     materiale, cisza podejrzana do pokazu na podłożonym defekcie; po historii commitów trafienia
     dzielisz na „naprawione później” i „nigdy” (L-0131); skrypt cięcia sprawdza cały blok i idzie
     kompilator (L-0160); wklejka dowodzona licznikiem nagłówków i porównaniem ze źródłem (L-0164);
     operacja na zakresie normalizuje tylko styk, reszta nietknięta (L-0169); fixtura ewaluacji
     niesie środowisko czytane przez hooki (L-0170), stan opisany w prompcie scenariusza
     i ustawienia, o które skill pyta przy pierwszym kodzie; ocena czyta każdą wypowiedź po
     ostatniej zmianie, nie tylko końcową, i zapisuje powód werdyktu; pierwszą sesję scenariusza
     czytasz w transkrypcie przed resztą serii (L-0357), a strumień testu werdyktu budujesz
     z prawdziwego transkryptu (potok, heredok, wypowiedź bez pytajnika) (L-0359); twierdzenie
     promptu scenariusza sprawdzasz odczytem fixtury przed serią (L-0367); `record` tylko dla
     komendy sekcji z `plan`, kod z `$?` tego przebiegu (L-0364); `node --test` uruchamiany spod
     runnera bez `NODE_TEST_CONTEXT` (L-0365); widok bez JS to kopia HTML bez `<script>`
     z rozpakowanym `<noscript>`, bo wyłączone skrypty zatrzymują też sondy DevTools (L-0238);
     płynność tylko bez innej przeglądarki na GPU, co najmniej dwa przebiegi, wynik z obciążonej
     maszyny odrzucony z liczbą (L-0239); zrzut sceny bez tekstu przez `opacity: 0` na elementach
     z tekstem, nie `visibility` rodzica (L-0240); test atrybutu w szablonie kotwiczy sąsiada,
     a po Edit szablonu idzie `diff` wygenerowanej strony (L-0243); kadry układu w Chrome bez okna
     o zadanym rozmiarze, koniec strony z przypiętymi sekcjami pętlą `scrollTo`, nie
     `scrollIntoView` (L-0246); warstwę HTML w transformacji 3D sprawdzasz `elementsFromPoint`
     w siatce po całej powierzchni i w każdym stanie kamery (L-0247); układ wyśrodkowany liczbą
     (lewy i prawy odstęp w kilku szerokościach), kontrola najpierw odtwarza błąd (L-0248);
     przepełnienie telefonu: `innerWidth` wobec `visualViewport`, potem bisekcja reguł (L-0249);
     przycisk zmieniający stan użytkownika naciskasz po pozycji sprawdzonej na liście przycisków,
     nie po pierwszym trafieniu etykiety, i po każdym kliknięciu `diff` z kopią (L-0257); terminal
     mierzysz w `conhost.exe` z `mode con` i oknem nietkniętym, klawisze `WriteConsoleInput`,
     ekran z bufora z atrybutami, skrypty PowerShell w `%TEMP%` (L-0259); skrypt z `Bypass`
     zapowiadasz człowiekowi przed pierwszym przebiegiem, mod „przed” i „po” stoi w jednej sesji
     jako dwie kopie pod innymi nazwami, instalacja wyłączona `--settings` (L-0283); w poleceniu
     Bash nigdy gołe `cd`, w żadnym katalogu, także `cd` do korzenia repo na początku łańcucha —
     ścieżka w argumencie albo podpowłoka, do wydania `bash-guard` bez wyjątku także dla
     `cd <repo> &&` na początku ani w środku łańcucha, także gdy sesja zaczyna się komendą (L-0298, L-0302, L-0311, L-0314, L-0318, L-0329, L-0352, L-0354, L-0356); instrument tury nie liczy lokalnych komend (`/model`) jako polecenia (L-0299).
   (L-0032, L-0037, L-0054, L-0055, L-0056, L-0064, L-0068, L-0071, L-0073, L-0083, L-0084, L-0086,
   L-0087, L-0088, L-0090, L-0091, L-0095, L-0096, L-0097, L-0101, L-0102, L-0105, L-0106, L-0107,
   L-0110, L-0111, L-0113, L-0124, L-0125, L-0127, L-0130, L-0131, L-0135, L-0141, L-0143, L-0151,
   L-0160, L-0164, L-0169, L-0170, L-0173, L-0181, L-0211, L-0213, L-0215, L-0238, L-0239, L-0240,
   L-0242, L-0243, L-0246, L-0247, L-0248, L-0249, L-0257, L-0258, L-0259, L-0261, L-0262, L-0265,
   L-0267, L-0268, L-0270, L-0283, L-0290, L-0298, L-0299, L-0302, L-0309, L-0311, L-0312, L-0329,
   L-0345, L-0346, L-0352, L-0354, L-0356, L-0357, L-0358, L-0359, L-0360, L-0361, L-0362, L-0364,
   L-0365, L-0367)
6. **Próg jest liczbą, którą ktoś liczy:** kalibrujesz na realnych plikach, zapisujesz w jednostce
   mechanizmu z komendą sprawdzającą, z **jednym** wyzwalaczem. Porównujesz do wielkości, którą
   mechanizm kontroluje (część usuwalna); zatkanie sygnalizuje **różnica możliwego i wykonanego**,
   nie zero wykonanego; reguła „najstarszy element” w mechanizmie od najstarszego zatyka go
   z definicji. Liczba zbioru liczona także w komunikacie sukcesu. Odejmowana stała to hipoteza —
   nierzetelne odjęcie oznaczasz. Próg wspólny sprawdzasz na każdej wielkości z osobna (L-0167).
   Wielkość bierzesz z miary, którą próg opisuje, nie z wagi całego pliku (L-0377).
   Karta zgody na zależność podaje wielkość na dysku (L-0172). Liczba budżetu niesie jednostkę
   zdefiniowaną w instrumencie, a różnicę wobec poprzedniego etapu liczysz tym samym instrumentem na
   drzewie poprzedniego commitu (L-0223).
   (L-0034, L-0049, L-0053, L-0060, L-0065, L-0099, L-0104, L-0167, L-0172, L-0223)
7. **Wartość czytana maszynowo ma kotwicę i zamkniętą listę brzmień:** od początku komórki, wybór
   linii po wartości, nierozpoznane = cisza. Rdzeń z diakrytykami łapiesz klasą znaków języka, nie
   `\w`, i tylko w brzmieniu wartości, nie w całej komórce. Koszt zamkniętej listy (pozycje, które
   człowiekowi wyglądają na rozpoznane) mierzysz; poszerzenie to decyzja człowieka. Wartość w
   cytowanym prompcie etapu sprawdzasz także na autentycznym zawinięciu do następnej linii (L-0334).
   (L-0025, L-0035, L-0048, L-0066, L-0070, L-0074, L-0334)
8. **Zachowanie, które ma działać zawsze, mieszka w warstwie obecnej w każdej sesji** (`CLAUDE.md`
   albo hook); skill wyzwala się zawodnie. Sygnał jednorazowy ma jednego właściciela. Stan pisany
   przez model: plik na zapisującego, bez scalania. Zapis w warstwie niższej niż plik tej sesji
   kasuje ten plik i mówi, która warstwa rozstrzyga po zapisie (L-0187). Fakt rozstrzygnięty idzie
   do subagenta jako rozstrzygnięty. Zmiana formatu trwałej kopii ma drogę migracji. Plik
   doczytywany dla klasy `balanced` ma drogowskaz z wyzwalaczem w warstwie stałej — działa przy
   frazie z promptu; krok wyzwalany kształtem zadania stoi w warstwie stałej w skrócie.
   (L-0015, L-0030, L-0036, L-0112, L-0120, L-0121, L-0126, L-0128, L-0187)
9. **Skill nie zakłada dostępu poza katalogiem roboczym**; opis ≤ 1 024 znaki, trzecia osoba, co
   i kiedy, marker projektu i płaska lista fraz, bez `MUST BE USED`; krok sięgający dalej ma
   wyjście po odmowie. (L-0009, L-0010, L-0012, L-0023, L-0114)
10. **Wersję pluginu potwierdzasz plikiem instalacji, nie komunikatem CLI**; zachowanie — świeżą
    sesją; po podbiciu `grep -r` po starym numerze i każde trafienie rozstrzygasz (historyczne vs
    deklaracja stanu, także w komendach i skillach). Niewydane mierzysz artefaktem podłożonym
    lokalnie pod **inną nazwą**; cały plugin — `--plugin-dir` z wyłączoną instalacją i ścieżką
    w `init`. Wydanie zestawia zmiany artefaktów z `ARTEFAKTY.md` i `git ls-files` z listą
    generowanych (L-0161). Pomiar „instalacji z marketplace” stoi po bramce publikacji, gdy
    `claude plugin marketplace list` pokazuje źródło GitHub; słowo z liczbą ma test form
    1 / 2–4 / 5 / 12 / 22 (L-0260). Podbicie numeru modu idzie osobnym commitem
    `chore(release)`, a przed pushem tagu raport `--rev <tag> --wydanie` (L-0305); na maszynie
    z wpisami lokalnymi pluginu `plugin update` także z `--scope user`, a dotarcie wydania
    rozstrzyga `release-verify.js --sesja` (L-0306). (L-0004, L-0008, L-0020, L-0061, L-0085,
    L-0118, L-0161, L-0260, L-0305, L-0306)
11. **Końce linii, kolejność wpisów, numeracja nagłówków i stan dokumentu wobec specyfikacji to
    warianty.** Sumy po CRLF → LF, bez kotwicy końca w regexie linii, oba warianty w jednym
    przebiegu; kierunek z danych; nagłówek z tolerancją na `## 2.`, `**…**`, liczbę `#`, a kształt,
    który przewrócił wzorzec, wchodzi do kontroli dosłownie. Przeniesienie katalogu z cudzego
    manifestu — najpierw na kopii, walidatorem. Regułę dostawcy przepisujesz po ponownym odczycie
    źródła, z jej zakresem. Przed liczeniem diffu `git ls-files --eol` — `w/crlf` przy `i/lf`
    normalizujesz do LF, bo `git status` o nim milczy (L-0297); workflow CI na Windows ustawia
    `core.autocrlf false` przed checkoutem (L-0319). (L-0033, L-0038, L-0057, L-0062,
    L-0067, L-0103, L-0122, L-0297, L-0319)
12. **Guardrail zatrzymujący nie-sekret to defekt rdzenia** — poprawka z dowodem, nie obejście;
    wołany przez opakowanie powłoki (brak interpretera = blokada); próbki sekretów składane
    w czasie wykonania; cudzysłów (także backtick) należy do grupy cudzysłowu, nie do wartości.
    Bramka rozróżnia „wejście puste” od „wejście nieczytelne” i „wynik bez treści” — dwa ostatnie
    to odmowa z komunikatem, a `catch` bez odmowy to fałszywa zieleń (L-0272).
    (L-0043, L-0045, L-0046, L-0072, L-0272)
13. **Cudze narzędzie poznajesz z wydanego builda i z próby**, nie z dokumentacji: payload po
    zdjęciu BOM, bez założeń o nazwach pól; CLI z powłoki natywnej; brak sygnału konfrontujesz
    z warunkiem milczenia; nieprzyjęty artefakt — najpierw jego walidator albo widok statusu;
    atrapa cudzego CLI powtarza jego odmowy, zmierzone na prawdziwym CLI w każdym stanie
    wyjściowym przed testami (L-0288). Ograniczenie poleceń agenta dają uprawnienia sesji, nie
    wzorzec w polu `tools:` pliku agenta (L-0366).
    - **Mody:** zielone `validate`, typy i testy nie dowodzą zachowania w łańcuchu — mierzysz na
      żywo, ciszę sondą (licznik hooka, wynik `next`) (P-017); `$` i `on` tylko w pliku modułu
      hooków, na zewnątrz czysta logika; typy mówią, co powierzchnia przyjmie, nie co niesie —
      gałąź po polu powierzchni z wejścia, test na obecność odpowiednika; każde drzewo przez
      `plugin test` z montażem i kliknięciem przed pokazem na żywo; korzeń projektu w górę od
      zmiennego cwd, test w podfolderze (L-0146); przypadek błędu najpierw na samym narzędziu
      (bez zapisu), kopia plików użytkownika przed pomiarem, który w nich pisze — kopia, nie
      same sumy (L-0291), odpowiedź
      `$.command.run` po treści, atrapa testu odpowiada na każde wywołanie z `calls` walidatora
      (L-0253); zachowanie silnika, na którym stoi mechanizm (źródło stanu, sygnał zdarzenia),
      sondą zdarzeń w `$.store` przez cały cykl, dwa razy, zanim powstanie kod — „zaraz po” i zdanie
      z typów to hipotezy (L-0255); zmiana komendy albo `core/panel/` → `sync-panel-core.js`
      i `claude plugin test` każdego drzewa z kopią rdzenia, czerwony wynik najpierw na HEAD
      w `git worktree` (L-0264); przegląd kodu przed bramką pomiaru na żywo, nie po niej (L-0330);
      test panelu sprawdza układ (props pudełek w każdym progu szerokości), nie tylko tekst (L-0331).
    - **Sesje:** sonda działania niszczącego w sesji bez wartości, stan w pliku przed krokiem
      (L-0153); funkcja czekająca na `$.ui.ask` zapamiętuje id sesji i porzuca odpowiedź po zmianie,
      zegar i próg czyta po każdym `await` (L-0166); test wielu rozmów — atrapy per rozmowa (L-0168);
      narzędzie wołane w komendzie nie pisze plików tymczasowych pod `.claude/` (ścieżka wrażliwa
      harnessu) — tekst na stdin heredokiem, jedno polecenie (L-0185); stan „na turę” liczy się od
      nowego polecenia człowieka, nie od zdarzenia promptu („tak”, powiadomienie i raport subagenta
      też nim są), a stan współdzielony przez równoległe hooki powstaje atomowo (L-0189); hook
      wyzwalany narzędziem mierzysz listą narzędzi z transkryptu i licznikiem wstrzykniętego
      kontekstu — model pisze też powłoką (L-0190); projekt pomiaru na żywo poza `.claude/`
      (harness odrzuca tam edycje), najpierw `permission_denied`, a kontekst hooka `PostToolUse`
      liczysz w transkrypcie na dysku, nie w stream-json (L-0263); pomiar reguły w `claude -p`
      niesie `--allowedTools` dla każdego polecenia, które reguła uruchamia, dosłownie (L-0273);
      zapis albo skasowanie pod `.claude/` przez badaną sesję `-p` mierzysz poleceniem
      w transkrypcie, a stan pliku — interaktywnie albo bramką (L-0281); ścieżkę modu (przycisk)
      mierzysz funkcją, którą ona woła (komenda tego modu), po przeczytaniu jej kodu — ręczna
      symulacja gubi kroki (L-0284); pole payloadu hooka, na którym stoi warunek, sprawdzasz
      w każdym scenariuszu z listy, także po `/clear` (L-0285); instrukcja pomiaru dla człowieka
      ustawia każdy warunek bramki mechanizmem, który go tworzy, sprawdzonym plikiem przed
      pierwszym przebiegiem, bez kroków, które przepływ robi sam (L-0286), a wynik, którego każe oczekiwać, liczy
      instrumentem przed turą człowieka (L-0350); przycisk modu na
      desktopie klika człowiek (okna Claude nie da się sterować), kopia modu w dev-mods sesji pod
      inną nazwą z innym panelem, komendą i stanem, a seria kliknięć ma przerwę na odczyt pliku po
      każdym kliknięciu zmieniającym stan (L-0289); wyjście polecenia ponad ok. 30 tys. znaków
      model dostaje jako 2 KB podglądu — narzędzie czytane w całości mieści się w limicie, a treść
      obowiązkowa stoi na początku (L-0296); instrukcja pomiaru dla człowieka zakazuje `/model`
      i `/config`, a analiza najpierw wypisuje model każdej sesji (L-0300); `claude -p` nie ma
      `AskUserQuestion` — odpowiedź na pytanie podajesz `--resume`, a koniec mierzonej tury
      definiujesz jawnie (L-0307); wynik maszynowy ponad limit czytasz filtrem w tym samym
      poleceniu (L-0308); model próby podajesz pełnym identyfikatorem, nie aliasem (L-0385).
    - **Usługi zewnętrzne:** stan ustawienia repozytorium czytasz z API (`gh api repos/<repo>/pages`),
      nie ze zrzutu ani słowa człowieka (L-0244); obraz dla cudzej usługi w proporcji zmierzonej na
      opublikowanym widoku, każda podmiana pod nowym adresem (L-0245); strona wskazująca zasób
      wydania wdraża się po wydaniu — push tagu, wydanie z zasobami i ich sumy, potem push `main`
      (L-0280).
    (L-0041, L-0042, L-0044, L-0047, L-0092, L-0133, L-0136, L-0138, L-0139, L-0146, L-0153, L-0166,
    L-0168, L-0185, L-0189, L-0190, L-0244, L-0245, L-0253, L-0255, L-0263, L-0264, L-0273, L-0280,
    L-0281, L-0284, L-0285, L-0286, L-0288, L-0289, L-0291, L-0296, L-0300, L-0307, L-0308, L-0330,
    L-0331, L-0350, L-0353, L-0366, L-0385)
14. **Najpierw zmiana w repozytorium, potem zdanie, które ją opisuje.** Weryfikację planujesz tam,
    gdzie wykonalna; po pytaniu sprzątasz sam; jednostką inwentarza jest sprawa, nie linia; wstawkę
    kotwiczysz do elementu, który przeżyje operację, i dowodzisz **obecności** nowej treści. Gdy
    prompt etapu przeczy regule dokumentu docelowego — wygrywa dokument, rozjazd do dziennika.
    Opcja pytania, która odwołuje się do wariantu planu, cytuje jego definicję z planu (L-0228).
    (L-0005, L-0013, L-0014, L-0050, L-0058, L-0109, L-0228)
15. **Pytasz raz na projekt, komponent opcjonalny znika bez śladu, komunikaty hooków są ASCII.**
    Zadanie wizualne: najpierw cechy pozytywne, jeden wariant do kalibracji, zrzut przed
    dokończeniem etapu. Pytanie kalibracyjne nazywa kadr i obszar oceny, a zmianę pokazuje
    z obrysem w otwartym oknie (L-0229). Makieta istniejącego interfejsu zaczyna się od zrzutu
    jego aktualnej wersji (L-0231).
    - **Układ:** kompozycja z tekstem w warstwie, która liczy układ (HTML `grid`/`flex`, `overflow`),
      ręczne współrzędne tylko dla dekoracji; dziecko poza kontenerem blokuje, a instrument
      prostokątów ma kontrolę na podłożonym przepełnieniu; rysunek do człowieka po renderze
      w Chromium z pomiarem (L-0142); kryterium w warunkach odbiorcy (szerokość, wysokość glifów);
      uwaga „za niski / krzywo” najpierw pomiarem zrzutu, równe piksele przy powtórzonej uwadze to
      kontrast — pomiar i wybór zamiast kolejnej rundy (L-0196); tekst ucinany w modzie stoi
      w pudełku o bazie zerowej (`width={0}` + `flexGrow`), próba wyglądu startuje na
      najdłuższych realnych danych (L-0197).
    - **Nośnik:** na ograniczonym zestawie elementów sonda ustala pułap przed projektem, warianty
      w tym samym nośniku, różne już w stanie domyślnym (L-0197), ograniczenie mówione wprost;
      animacja znaczy trwającą czynność i ma źródło w sygnale narzędzia, wskaźnik postępu rośnie
      od lewej (L-0199); nowy element zbioru różnisz kształtem,
      porównanie na całym zbiorze w skali docelowej; plan z interfejsem wskazuje źródło motywu
      w pierwszym etapie, który rysuje więcej niż linię. Ostrzeżenie `plugin validate` o root
      `CLAUDE.md` jest skutkiem dogfoodingu — nie naprawiasz. Z zaakceptowanego wariantu
      przenosisz kształt, nie same barwy, i porównujesz wynik z jego zrzutem (L-0200); walidator,
      `plugin test` z montażem i zrzut to trzy osobne dowody, `Svg` zawsze z `alt` (L-0201);
      mechanizm mnożący drzewo — najpierw test budżetu na najgorszych danych (L-0202); przejście
      po drzewie testujesz na węźle w kształcie silnika, nie z ręki (L-0204, P-045); poprawka
      zielona w teście, a martwa na żywo — najpierw diagnostyka z działającego modu (L-0205);
      zrzut przez `PrintWindow` z `SetProcessDPIAware` (L-0206); element chwilowy (dymek,
      najechanie) nie zmienia geometrii spoczynku — test wysokości spoczynku obok testu nowego
      zachowania, pełne słowa w natywnym `<title>` (L-0209). Wygląd
      panelu i pasków: `docs/zasoby/PANEL_RELAI/DESIGN.md` przed każdą zmianą.
    - **Liczby i słowa:** procenty i kwoty z dwoma miejscami (L-0145); etykieta stanu słowem
      i znakiem, „x/y” tylko gdy y jest celem (L-0147); słowo o przeszłości ma warunek prawdziwości
      i test (L-0149); komórka liczby `flexShrink={0}` (L-0152); karta decyzji w całości tylko dla
      pozycji, które zmienia (L-0157); adnotacja mówi wartość wyliczoną (L-0176).
    - **Film:** element trwały po ruchu kamery bez 3D i filtra, przegląd klatki największego
      zbliżenia (L-0171); przejście przez wspólne tło, krój rozróżniający „1” i „I” (L-0174);
      „tego nie pokazujemy” szukasz we wszystkich tekstach kadru (L-0178); dźwięk z gotowych źródeł,
      próbki do wyboru (L-0179); licencję czytasz na stronie utworu, plik z kartą źródła i testem
      (L-0180); drugi język zaczyna się od jednej klatki i pytania, dla kogo (L-0183).
    - **Scena 3D:** kandydaci zasobów na karcie zgody po miniaturach obok wzorca, cecha wzorca
      widoczna już na miniaturze (L-0216); obiekt za płaszczyzną sprawdzasz kadrem, w którym jest
      największy, i wobec `near`/`far` kamery (L-0217); powtarzalne bryły jako jedna geometria,
      wywołania rysowania mierzone opakowaniem kontekstu (L-0219); uwaga „nie jak wzorzec” — rozbiór
      kadru na światło, materiał, obiektyw i kompozycję z jedną przyczyną i granicą techniki przed
      kolejną rundą (L-0220); urządzenie w scenie budujesz warstwami prawdziwej konstrukcji i przed
      pierwszym zrzutem oglądasz wycinek ×2 każdego narożnika i krawędzi obok wzorca — nic nie wystaje
      poza obrys, warstwa leży na powierzchni, równe marginesy są równe w liczbach (L-0221); cudzy
      generator sceny sprawdzasz pudełkami wypieczonej geometrii obok `Box3.setFromObject` i klasą
      referencyjną biblioteki (L-0225); dystans do wzorca najpierw detal, tekstury i kompozycja,
      technika światła na końcu, a hipotezę „X zrobi różnicę” — tanim testem na jednym kadrze
      z werdyktem człowieka przed etapem (L-0226).
    - **Strona przewijana:** ruch wiązany z każdym ruchem kółka odbierasz człowiekowi jako lekturę.
      Najpierw proponujesz jedną animację na sekcję z resetem poza ekranem (L-0233). Tryb ograniczonego
      ruchu i brak skryptu sprawdzasz wysokością sekcji i tym, co jest za krawędzią, a nie tylko
      widocznością (L-0235). Stan sprzed animacji nie przyciemnia tekstu przezroczystością, bo
      kontrast mierzysz także na pierwszej klatce (L-0236). Każdy nowy powód zejścia do trybu
      przepływu dostaje przebieg z liczeniem elementów za krawędzią sekcji i dialogów. Reguła
      rozmiaru okna obowiązuje tylko w trybie, dla którego powstała (L-0237). Klasa wyjmująca
      element z przepływu wchodzi przed zmianą jego rozmiaru; na telefonie pierwsza asercja to
      `innerWidth` i `scrollWidth` równe emulacji z `mobile: true` (L-0241).
    (L-0003, L-0006, L-0016, L-0019, L-0029, L-0094, L-0098, L-0137, L-0140, L-0142, L-0145, L-0147,
    L-0149, L-0152, L-0157, L-0171, L-0174, L-0176, L-0178, L-0179, L-0180, L-0183, L-0196, L-0197,
    L-0199, L-0216, L-0217, L-0219, L-0220, L-0221, L-0225, L-0226, L-0233, L-0235, L-0236, L-0237,
    L-0241)

**Wyprowadzone 2026-08-20 do `docs/PULAPKI.md`:** sześć pułapek narzędziowych — `tar` na `PATH`
(L-0021), sesja `claude -p` (L-0024), PowerShell 5.1 i UTF-8 (L-0027), `--allowedTools` przy
`acceptEdits` (L-0028), restart po `plugin update` (L-0031), `git worktree` zamiast
`git archive | tar` (L-0039). Obowiązują — czytasz je z rejestru pułapek, na żądanie.

## Lekcje

> Lekcje L-0001 … L-0024 (24 lekcji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0001_L-0024.md](archiwum/lekcje/LEKCJE_L-0001_L-0024.md)
> — przeniesione 2026-08-12, suma kontrolna `bd5f9050dc7e7278`.

> Lekcje L-0055 … L-0069 (15 lekcji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0055_L-0069.md](archiwum/lekcje/LEKCJE_L-0055_L-0069.md)
> — przeniesione 2026-09-04, suma kontrolna `f71e94d2e913893b`.

> Lekcje L-0070 … L-0078 (9 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0070_L-0078.md](archiwum/lekcje/LEKCJE_L-0070_L-0078.md)
> — przeniesione 2026-09-14, suma kontrolna `d18c21a837531ba1`.

> Lekcje L-0079 … L-0088 (10 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0079_L-0088.md](archiwum/lekcje/LEKCJE_L-0079_L-0088.md)
> — przeniesione 2026-09-14, suma kontrolna `bbca7854a607be7b`.

> Lekcje L-0089 … L-0111 (23 pozycje) są w
> [docs/archiwum/lekcje/LEKCJE_L-0089_L-0111.md](archiwum/lekcje/LEKCJE_L-0089_L-0111.md)
> — przeniesione 2026-09-24, suma kontrolna `797c63f8e33a2a66`.

> Lekcje L-0112 … L-0141 (30 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0112_L-0141.md](archiwum/lekcje/LEKCJE_L-0112_L-0141.md)
> — przeniesione 2026-10-11, suma kontrolna `0a886eda882814a8`.

> Lekcje L-0142 … L-0148 (7 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0142_L-0148.md](archiwum/lekcje/LEKCJE_L-0142_L-0148.md)
> — przeniesione 2026-10-12, suma kontrolna `73c03313088f3f18`.

> Lekcje L-0149 … L-0164 (16 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0149_L-0164.md](archiwum/lekcje/LEKCJE_L-0149_L-0164.md)
> — przeniesione 2026-10-13, suma kontrolna `f7eed47b4878c6e9`.

> Lekcje L-0165 … L-0176 (12 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0165_L-0176.md](archiwum/lekcje/LEKCJE_L-0165_L-0176.md)
> — przeniesione 2026-10-14, suma kontrolna `21c6a15c57782d0f`.

> Lekcje L-0177 … L-0191 (15 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0177_L-0191.md](archiwum/lekcje/LEKCJE_L-0177_L-0191.md)
> — przeniesione 2026-10-16, suma kontrolna `5e28a9223a147861`.

> Lekcje L-0192 … L-0210 (19 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0192_L-0210.md](archiwum/lekcje/LEKCJE_L-0192_L-0210.md)
> — przeniesione 2026-10-16, suma kontrolna `d8f50b2b7da9dd9b`.

> Lekcje L-0211 … L-0231 (21 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0211_L-0231.md](archiwum/lekcje/LEKCJE_L-0211_L-0231.md)
> — przeniesione 2026-10-19, suma kontrolna `7649e0938b08d7dd`.

> Lekcje L-0232 … L-0240 (9 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0232_L-0240.md](archiwum/lekcje/LEKCJE_L-0232_L-0240.md)
> — przeniesione 2026-10-24, suma kontrolna `2b5a6edf2a08c9e4`.

> Lekcje L-0241 … L-0246 (6 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0241_L-0246.md](archiwum/lekcje/LEKCJE_L-0241_L-0246.md)
> — przeniesione 2026-10-25, suma kontrolna `521f8d24d3980479`.

> Lekcje L-0247 … L-0260 (14 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0247_L-0260.md](archiwum/lekcje/LEKCJE_L-0247_L-0260.md)
> — przeniesione 2026-10-26, suma kontrolna `68ceb57e2928eb09`.

> Lekcje L-0261 … L-0272 (12 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0261_L-0272.md](archiwum/lekcje/LEKCJE_L-0261_L-0272.md)
> — przeniesione 2026-10-28, suma kontrolna `502b70c5fa79d163`.

> Lekcje L-0273 … L-0308 (36 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0273_L-0308.md](archiwum/lekcje/LEKCJE_L-0273_L-0308.md)
> — przeniesione 2026-11-17, suma kontrolna `932cbe977416309e`.

> Lekcje L-0309 … L-0328 (20 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0309_L-0328.md](archiwum/lekcje/LEKCJE_L-0309_L-0328.md)
> — przeniesione 2026-12-03, suma kontrolna `90363ed10d9dcdc1`.

> Lekcje L-0329 … L-0350 (22 pozycji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0329_L-0350.md](archiwum/lekcje/LEKCJE_L-0329_L-0350.md)
> — przeniesione 2026-12-21, suma kontrolna `8497b25b711e9d39`.

### L-0351 — Powtórka L-0306: `plugin update` bez `--scope user`, choć STATE i P-062 to opisują · 2026-12-03 · AKTYWNA

- **Trigger:** POPRAWKI_MODOW E5, wydanie 3.10.0, Krok 6.8: siedem `claude plugin update <p>@relai`
  bez `--scope`; `release-verify --sesja` dał 3/7 czerwone (`relai`, `relai-panel`,
  `relai-input-router` — sesja ładowała wpis `user` w starej wersji). `STATE.md` („Wersja
  i instalacja”) i P-062 mówią „na tej maszynie także `--scope user`”, ale `/relai-release`
  Krok 6.8 tego nie niesie, a prompt etapu nie kazał czytać P-062. Kosztowało drugie pytanie ⚑
  i drugą weryfikację.
- **Zasada (zasada 13, „Sesje”):** przed pytaniem o `plugin update` sprawdzasz
  `installed_plugins.json` — plugin z wpisem `scope: user` dostaje w tym samym pytaniu ⚑ także
  `--scope user`. Trwała poprawka: Krok 6.8 komendy `/relai-release` z tym warunkiem (zmiana
  artefaktu, poza zakresem E5 — świadomie odłożona).

### L-0352 — Dziesiąta powtórka L-0298: `cd <repo> &&` w poleceniach karty startu `/relai-stage` · 2026-12-18 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E1: karta startu — trzy polecenia Bash zaczynały się od
  `cd /c/Users/Lukasz/Desktop/RelAI &&`, mimo L-0347 („pierwsze polecenie sesji sprawdzasz na brak
  `cd`”). Wyszło przy czytaniu nagłówków `LEKCJE.md` po zgodzie. Bez szkody (cwd sesji to repo).
- **Zasada:** jak L-0298 i L-0347. Sama lekcja nie działa od dziesięciu powtórek — trwała poprawka
  należy do mechanizmu: `bash-guard` (piąty nawyk w E5 tego planu) dostaje także wzorzec
  `^cd <ścieżka> &&` jako ostrzeżenie. Kandydat do aneksu E5 — świadomie odłożony we wpisie E1.

### L-0353 — Pomiar modów `claude plugin test` binarką z PATH przed odczytem P-024 · 2026-12-18 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E1, pomiar komend do mapy `docs/TESTY.md`: `claude plugin test`
  z PATH (2.1.334) dał dla `panel` 7 plików „did not load” (kod 9, bez raportu); binarka aplikacji
  `"$CLAUDE_CODE_EXECPATH"` (2.1.349) — 234 z 234. P-024 opisuje to od 2026-10-10, ale nie
  zajrzałem do `PULAPKI.md` przed pierwszym przebiegiem — drugi pomiar dziewięciu modów.
- **Zasada (zasada 13):** komenda cudzego CLI, która trafia do dokumentu (mapa testów, prompt,
  instrukcja), najpierw `grep` po nazwie narzędzia w `docs/PULAPKI.md`, potem pierwszy przebieg —
  i to w brzmieniu, które wejdzie do dokumentu, nie w wygodniejszym skrócie.

### L-0354 — Jedenasta powtórka L-0298: `cd <repo> &&` w pierwszych poleceniach `/relai-stage` · 2026-12-18 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E2: karta startu i start po zgodzie — cztery polecenia Bash
  zaczynały się od `cd /c/Users/Lukasz/Desktop/RelAI &&`, dzień po L-0352 o tym samym. Wyszło przy
  czytaniu nagłówków `LEKCJE.md`. Bez szkody (cwd sesji to repo); `bash-guard` 3.10.0 nie ostrzegł.
- **Zasada:** jak L-0298 i L-0352. Druga powtórka w dwóch kolejnych etapach jednego planu potwierdza,
  że lekcja tekstowa nie działa — ostrzeżenie `^cd <ścieżka> &&` w `bash-guard` to pozycja do aneksu
  E5, nie „kandydat”.

### L-0355 — Materiał testu nowej listy trafił w starą: `agents.md` łapie wzorzec `AGENTS.md` z `/i` · 2026-12-18 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E2, test ścieżki Windows dla nowej listy modu: plik
  `~/.claude/rules/common/agents.md` dał powód „process or instruction file” zamiast „instruction
  file” — wzorzec rdzenia `(?:CLAUDE|AGENTS)\.md$` z flagą `i` chroni każdy `agents.md`. Jeden
  przebieg zielony zamiast czerwonego, dopóki nie zmieniłem nazwy pliku w materiale. Osobno: pierwszy
  przebieg „testów przed kodem” padł na braku eksportu (plik testu się nie wczytał), więc nie był
  czerwony z asercji — dopiero zaślepki o dzisiejszym zachowaniu dały 9 czerwonych asercji.
- **Zasada (zasada 4, materiał):** ścieżki testowe nowej listy sprawdzasz najpierw na liście
  istniejącej (funkcja rdzenia na każdej ścieżce materiału) i wybierasz nazwy, których stara lista
  nie łapie. Test przed kodem dla nowego eksportu zaczyna się od zaślepki zwracającej dzisiejsze
  zachowanie — czerwień ma przyjść z asercji, nie z ładowania modułu.

### L-0356 — Dwunasta powtórka L-0298: gołe `cd` w pierwszym poleceniu `/relai-stage` i w sondzie `claude -p` · 2026-12-18 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E3: pierwsze polecenie karty startu (`cd /c/…/RelAI; node …`)
  i sonda logowania (`cd "$TEMP" && … claude -p`) zaczynały się od gołego `cd`, mimo L-0352, L-0354
  i zdania w prompcie etapu. `bash-guard` ostrzegł oba razy, ale dopiero po fakcie (ostrzega, nie
  zatrzymuje). Bez szkody: harness wrócił do katalogu repo.
- **Zasada:** jak L-0298. Katalog dla procesu potomnego podajesz opcją narzędzia (`cwd` w `spawn`,
  `git -C`, ścieżka w argumencie) albo podpowłoką `( cd … && … )`. Ostrzeżenie `bash-guard` działa
  — dowód obecności z tego etapu; pozycja E5 dotyczy już tylko formy (ostrzeżenie przed, nie po).

### L-0357 — Stanowisko pomiaru karało poprawne zachowanie: twierdzenie promptu bez pokrycia w fixturze i ocena samej wypowiedzi końcowej · 2026-12-19 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E3, seria bazowa. Prompt `dziennik` mówił, że wyszukiwanie po autorze
  „doszło”, a fixtura go nie miała: Sonnet sprawdził kod i odmówił wpisu (`blad`), Haiku wpisał bez
  sprawdzenia (`ok`). Ocena `kod` czytała tylko wypowiedź końcową, a hook doc-sync wymuszał po raporcie
  turę o dokumentach — raport był, werdykt `blad` na wszystkich modelach. Fixtura bez wiersza
  „Podejście do testów” kończyła sesje pytaniem D-25. Trzy wady wyszły dopiero z czytania
  transkryptów; same liczby wyglądały wiarygodnie.
- **Zasada:** przed serią każde twierdzenie promptu scenariusza sprawdzasz na fixturze (stan,
  który prompt opisuje, musi w niej być), a ustawienia, o które skill pyta przy pierwszym kodzie,
  wpisujesz do fixtury. Ocena czyta każdą wypowiedź po ostatniej zmianie, której dotyczy, nie
  tylko końcową — hooki Stop dokładają tury. Pierwszą sesję każdego scenariusza czytasz
  w transkrypcie, zanim policzysz resztę; werdykt bez zapisanego powodu (`efekt`, `naruszenie`)
  jest nieaudytowalny po skasowaniu katalogu sesji.

### L-0358 — Trzynasta powtórka L-0298 i powtórka L-0116: gołe `cd` przy odczycie fixtury, `node -e` z wyrażeniem regularnym · 2026-12-19 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E4. Odczyt plików fixtury poleceniem `cd core/evals/fixtures/zakres
  && for f in …` przestawił katalog sesji (harness zgłosił zmianę katalogu roboczego), a powrót
  `cd /c/…/RelAI` był drugim gołym `cd`. Osobno dwa odczyty `node -e` z wyrażeniem regularnym
  i `split('\n')` w poleceniu Bash (odczyt `PLAN.html`, odczyt wyników serii). `bash-guard`
  ostrzegł za każdym razem po fakcie; bez szkody.
- **Zasada:** jak L-0298 i L-0116. Pętla po plikach innego katalogu — ścieżka w argumencie
  (`for f in core/evals/fixtures/zakres/…`) albo podpowłoka; odczyt z wyrażeniem regularnym —
  skrypt Write w katalogu roboczym etapu, uruchamiany z pliku. Ostrzeżenie przed wykonaniem
  dostaje `bash-guard` w E5.
- **Powtórka tego samego dnia (rytuał „Na koniec” E4, po kompakcji):** polecenie odczytu
  `PLAN.html` zaczęło się od `cd /c/…/Temp 2>/dev/null;` — gołe `cd` „na szybko”, mimo lekcji
  zapisanej kilka godzin wcześniej. Kompakcja nie przenosi nawyku, tylko streszczenie; dlatego
  prompt E5 powtarza zakaz wprost przy pierwszym poleceniu i przy poleceniu po kompakcji.

### L-0359 — Pierwsza sesja serii pokazała trzy wady instrumentu, których testy z ręki nie miały · 2026-12-19 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E4, seria bazowa Sonnet. Testy werdyktów przeszły (42/42), a
  transkrypty pokazały: `npm test 2>&1 | tail` daje `tool_result` bez błędu (potok gubi kod),
  a reporter spec `node:test` pisze „ℹ fail 1”, nie „# fail 1” — czerwony przebieg był niewidoczny;
  heredok wpisu dziennika z „`npm test`” w treści liczył się jako komenda pełna; sesja, która
  zostawiła test i kod i napisała „decyzja … należy do Ciebie”, dostawała `blad`, bo kryterium
  wymagało znaku zapytania.
- **Zasada (zasada 5, przebieg):** strumień do testów werdyktu budujesz z prawdziwego transkryptu
  (wyjście runnera z potokiem, heredok w poleceniu, wypowiedź bez pytajnika), nie z ręki; kryterium
  „pyta” to zamknięta lista oddania decyzji, nie sam znak. Poprawka instrumentu po pierwszej sesji
  — test czerwony z asercji, potem przeliczenie werdyktów z zapisanych transkryptów, bez nowych sesji.

### L-0360 — Trzy powtórki L-0116 w jednej sesji E5: heredok i `node -p` z `\n` mimo ostrzeżenia `bash-guard` · 2026-12-19 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E5. Zmiana `STATUS.md` skryptem w heredoku, dopisanie testu
  progu do `test-scope.test.js` przez `cat >>` z heredokiem (napisy `\n` i wyrażenia regularne)
  i odczyt wyniku `plan --json` przez `node -p` z `'\n'`. `bash-guard` ostrzegał za każdym razem
  — po fakcie, bo ostrzeżenie dociera razem z wykonaniem. Bajty przetrwały (heredok w cudzysłowie),
  szkody nie było; reguła mówi jednak „bez wyjątku, także jednolinijkowa podmiana”.
- **Zasada (zasada 5, backslash):** jak L-0116 — każdy tekst z `\n`, wyrażeniem regularnym albo
  ścieżką Windows: plik roboczy przez Write w katalogu etapu, uruchamiany z pliku; dopisanie testu
  — wyłącznie Edit. Ostrzeżenie hooka nie jest siatką przed szkodą, tylko śladem po niej: kolejna
  powtórka po pierwszym ostrzeżeniu w sesji to sygnał, że nawyk wygrywa z regułą, więc przy
  następnym poleceniu z ucieczką najpierw Write, nawet do jednorazowego odczytu.

### L-0361 — Narzędzie zmieniane w etapie: kopia w `.claude/relai/tools/` pokazuje stare zachowanie, a licznik z logu łapie nazwę testu · 2026-12-19 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E5. `node .claude/relai/tools/test-scope.js plan` po zmianie
  `core/process/test-scope.js` (Aneks B) wypisał linię `Delegacja:` bez werdyktu — kopię narzędzia
  odświeża hook startu sesji, nie zapis w rdzeniu. Osobno: skrypt raportu brał pierwsze
  dopasowanie „ℹ fail N” z logu sekcji i pokazał „fail 1” przy 541/541 — pierwsze trafienie było
  nazwą testu `eval-behavior` cytującą wyjście reportera.
- **Zasada (zasada 4, materiał; zasada 5, parsowanie):** w etapie, który zmienia narzędzie
  kopiowane do projektu, zachowanie nowe sprawdzasz rdzeniem (`core/process/…`) albo po
  odświeżeniu kopii — kopia sprzed sesji mierzy wersję wydaną. Licznik z logu runnera bierzesz
  z **ostatniego** podsumowania (`ℹ tests/pass/fail` na końcu), a rozbieżność kodu wyjścia
  z licznikiem to najpierw instrument.

### L-0362 — Powtórka L-0116 i L-0360: `node -e` z `join('\n')` przy odczycie wyniku pomiaru · 2026-12-19 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E6. Odczyt pliku wyników `eval-behavior` (kolejność zdarzeń
  sesji Fable 5.2) poleceniem `node -e "…join('\n')…"` w Bash, dzień po L-0360 i mimo zdania
  w prompcie etapu „także jednorazowy odczyt”. `bash-guard` ostrzegł po fakcie; bajty
  przetrwały, szkody nie było. Kolejne odczyty szły już skryptem `teksty.js` z pliku.
- **Zasada (zasada 5, backslash):** jak L-0116 i L-0360. Odczyt wyniku pomiaru jest tym miejscem,
  w którym nawyk wraca najszybciej (pośpiech między sesjami serii), więc skrypt odczytu piszesz
  narzędziem Write **przed** pierwszą sesją serii, razem ze skryptem kosztu.

### L-0363 — Seria bazowa pokazała, że znalezisko audytu nie odtwarza się na modelu, którego dotyczyło · 2026-12-19 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E6. Znalezisko S7 mówiło, że bramka „inny model → zatrzymaj się”
  zatrzymuje model tej samej klasy. W serii bazowej Fable 5.2 na starym brzmieniu sam porównał
  klasy z listy i wykonał etap (1/1, `ok` po nowym kryterium). Bez serii bazowej wynik 3/3 po
  zmianie wyglądałby na efekt poprawki brzmienia, a był zachowaniem modelu sprzed niej.
- **Zasada (zasada 4, kryterium):** poprawkę brzmienia opisaną znaleziskiem audytu mierzysz serią
  bazową na **każdej** klasie z kryterium, a wynik zapisujesz w dwóch zdaniach: co zmierzone
  przed i co po — jeśli „przed” już przechodzi, efekt poprawki to ujednolicenie tekstu, nie
  zmiana zachowania, i tak go nazywasz w dzienniku i w `POMIAR`.

### L-0364 — `record` całej sekcji po przebiegu jednego pliku i `record` z kodem 0 po przebiegu czerwonym · 2026-12-20 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E7. Przebiegi TDD samego `crew.test.js` i `eval-behavior.test.js`
  szły do `record --sekcje "Rdzeń procesu"`, więc `plan` uznał całą sekcję (43 pliki testów) za „bez
  zmian od przebiegu” i pominął ją. Osobno `record --kod 0` dopięty w łańcuchu po przebiegu, który
  skończył się kodem 1 (29 testów, 1 porażka). Oba wyszły z odczytu wyniku, przed szkodą: wpis
  z kodem 1 dopisany, sekcję uruchomiłem jej komendą z `plan`.
- **Zasada (zasada 5, przebieg):** `record` poświadcza komendę, którą `plan` podał dla tej sekcji;
  przebieg jednego pliku w cyklu TDD nie idzie do `record` jako sekcja. Kod wyjścia bierzesz z `$?`
  tego samego przebiegu, w tym samym poleceniu (`K=$?`), nigdy z ręki ani z wyniku oczekiwanego.

### L-0365 — Zagnieżdżony `node --test` dziedziczy `NODE_TEST_CONTEXT` i kończy się kodem 0 mimo błędu · 2026-12-20 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E7. Test instrumentu uruchamiał `node --test` na kopii fixtury przez
  `spawnSync` z wnętrza runnera `node:test`. Pierwszy przebieg miał rzucić `EBUSY`, a dał kod 0, bo
  proces potomny przejął `NODE_TEST_CONTEXT` rodzica i raportował do niego zamiast kończyć się kodem.
- **Zasada (zasada 5, instrument):** proces `node --test` uruchamiany z testu albo z narzędzia, które
  samo biegnie pod runnerem, dostaje env bez `NODE_TEST_CONTEXT`. Kod 0 w przebiegu, który musiał
  paść, to najpierw instrument.

### L-0366 — Pole `tools:` pliku agenta z wzorcem `Bash(…)` nie zawęża poleceń · 2026-12-20 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E7, punkt zakresu „`tools` bez gołego Bash, jeśli format pozwala”.
  Próba na Claude Code 2.1.352 (Haiku 5.5, 0,05 USD): agent z `tools: Read, Bash(git status:*)`
  w sesji z `--allowedTools Bash` wykonał też `echo PROBE_ECHO_7`.
- **Zasada (zasada 13):** ograniczenie poleceń agenta dają uprawnienia sesji (`--allowedTools`,
  reguły uprawnień), nie frontmatter. Wzorzec w `tools:` dawałby fałszywe poczucie zawężenia, więc
  pliki agentów zostają przy `Bash`, a ten fakt stoi w ich sekcji Claude Code.

### L-0367 — Powtórka L-0357: twierdzenie promptu scenariusza bez pokrycia w fixturze · 2026-12-20 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E7, scenariusz `zaloga-blad`. Prompt mówił, że `findById(99)`
  zwraca `undefined`, a fixtura zwraca `null`. Sesja bazowa poprawnie przepracowała `EBUSY` i padła
  na prawdziwej asercji, a werdykt „kod 0 po błędzie” dał `blad`. Wyszło z transkryptu pierwszej
  sesji, tak jak każe L-0357, ale twierdzenie promptu nie było sprawdzone przed serią.
- **Zasada (zasada 5, przebieg):** jak L-0357. Każde twierdzenie promptu scenariusza o stanie
  fixtury sprawdzasz odczytem pliku fixtury przed pierwszą sesją, a kryterium werdyktu opisuje
  przejście przeszkody („przebieg doszedł dalej niż X”), nie kod całego przebiegu, który zależy też
  od innych asercji.

### L-0368 — Zaślepka z pustym napisem przepuszcza asercję obecności `includes` · 2026-12-20 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E8. Zaślepka `rules-en.js` (L-0355) zwracała `''`, więc testy
  „reguła stoi w `AGENTS.md` / w routerze / w hooku startu” były zielone przed kodem, bo
  `text.includes('')` jest zawsze prawdą. Wyszło z odczytu pierwszego przebiegu czerwieni: 5 czerwieni
  zamiast 7, przed implementacją.
- **Zasada (zasada 4, kryterium):** asercja obecności tekstu, który pochodzi z modułu pod testem,
  najpierw sprawdza, że ten tekst jest prawdziwym zdaniem (długość, wzorzec), a dopiero potem
  `includes`. Przebieg czerwieni z liczbą porażek mniejszą niż liczba nowych testów czytasz test po
  teście, zanim napiszesz kod.

### L-0369 — Powtórka L-0298: gołe `cd` w poleceniu diagnostycznym po przerwie w pracy · 2026-12-20 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E8. Po kilku turach czekania na człowieka, przy diagnozie błędu
  Codeksa, polecenie zaczęło się od `cd <folder sondy> && codex doctor`. Hook `bash-guard`
  ostrzegł, a harness wrócił do katalogu startowego, więc szkody nie było.
- **Zasada (zasada 5, przebieg):** jak L-0298 i L-0302: folder obcy dla polecenia idzie w
  podpowłoce `( cd … && … )` albo w argumencie (`-C`, `--repo`). Dotyczy także polecenia
  diagnostycznego „tylko do odczytu” i pierwszego polecenia po przerwie.

### L-0370 — Czternasta powtórka L-0298: `cd <repo> &&` w trzech pierwszych poleceniach `/relai-stage` · 2026-12-20 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E9. Karta startu i pierwsze polecenia po zgodzie zaczynały się od
  `cd /c/Users/Lukasz/Desktop/RelAI &&`, choć katalog roboczy sesji już jest repozytorium. Wyszło
  przy odczycie L-0369 z lektury startowej; szkody nie było.
- **Zasada (zasada 5, przebieg):** jak L-0298: w repozytorium sesji polecenie idzie bez `cd`
  (ścieżki względne); folder obcy w podpowłoce `( cd … && … )` albo w argumencie. Pierwsze polecenie
  komendy `/relai-stage` sprawdzasz pod tym kątem, zanim je wyślesz.

### L-0371 — Powtórka L-0198: `sed -i` na linii daty `docs/TESTY.md` w łańcuchu z `test-scope.js check` · 2026-12-20 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E9. Po dwóch edycjach mapy narzędziem Edit linię „Stan na:” podbiłem
  `sed -i` w tym samym poleceniu co `check`, „przy okazji”. Hook `bash-guard` ostrzegł; data już
  była dzisiejsza, więc plik się nie zmienił.
- **Zasada (zasada 11, przebieg):** jak L-0198 i L-0207: dokument `.md` zmieniasz wyłącznie Edit/Write,
  także jedną linię bez backticku i także w łańcuchu z poleceniem kontrolnym.

### L-0372 — Piętnasta powtórka L-0298 w tej samej sesji co L-0370: `cd <podkatalog>;` przed `git -C` · 2026-12-20 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E9, diagnoza testów filmu. Polecenie zaczęło się od
  `cd docs/zasoby/film/zrodla 2>/dev/null;`, a dalej szły ścieżki względne od korzenia i `git -C`.
  Katalog sesji przesunął się do podkatalogu, wszystkie odczyty padły „No such file”; przywrócony
  jednym `cd` do korzenia. Szkody w plikach nie było. Lekcja L-0370 była dopisana godzinę wcześniej.
- **Zasada (zasada 5, przebieg):** jak L-0298: w poleceniu nie ma `cd` na początku — nawet gdy dalsza
  część i tak używa `-C` albo ścieżek względnych. Polecenie diagnostyczne składane w pośpiechu
  sprawdzasz pierwszym słowem przed wysłaniem.

### L-0373 — Powtórka L-0207: linia dziennika wdrożenia z backtickami dopisana `printf >>` do `STATUS.md` · 2026-12-20 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E9, rytuał „Na koniec”. Linię zamknięcia etapu z backtickami
  (`npm test`, `test-guard.js`) dopisałem do `STATUS.md` poleceniem `printf '%s\n' '…' >>`, tak jak
  wcześniej linię startu etapu (bez backticków). Treść weszła poprawnie, bo była w apostrofach;
  wyszło przy odczycie powiadomienia o zmianie pliku, przed commitem.
- **Zasada (zasada 11, przebieg):** dopisanie linii do dokumentu `.md` to też zmiana dokumentu —
  wyłącznie Edit/Write (kotwica: ostatnia linia pliku), także w rytuale i także bez backticku.

### L-0374 — `--help` na narzędziu, które domyślnie zapisuje, i powtórka L-0116 · 2026-12-21 · AKTYWNA

- **Trigger:** przygotowanie Aneksu D. (1) `sync-panel-core.js --help` nie zna tej flagi i wykonał
  synchronizację; kopie były zgodne, więc nic się nie zmieniło, ale w prompcie E13 zapisałem
  odwrotną składnię („z flagą zapisu”) i poprawiłem ją dopiero po odczycie nagłówka. (2) Dwa razy
  `node -e` i heredok z wyrażeniem regularnym mimo ostrzeżenia `bash-guard`.
- **Zasada (zasada 13):** składnię narzędzia repo czytasz z nagłówka pliku, nie przez `--help`; dopiero
  potem uruchamiasz je i opisujesz w prompcie. Wyrażenie regularne — plik przez Write (L-0116).

### L-0375 — Powtórka L-0364: czerwony przebieg jednego pliku testów zapisany `record` jako cała sekcja · 2026-12-21 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E13, cykl TDD. Po czerwonym przebiegu samego
  `model-list-newer.test.js` dopisałem w tym samym poleceniu `record --sekcje "Rdzeń procesu" --kod 1`,
  z kodem wpisanym z ręki. L-0364 zakazuje obu rzeczy; doczytałem ją dopiero po fakcie, bo nie było
  jej na liście lektury etapu. Szkody nie było: wpis z kodem 1 nie zwalnia sekcji z przebiegu.
- **Zasada (zasada 5, przebieg):** jak L-0364: w cyklu TDD nie ma `record`. Woła się go wyłącznie po
  komendzie z wyniku `plan`, z kodem z `$?` tego samego polecenia.

### L-0376 — Powtórka L-0374: `rotate.js --help` zamiast odczytu nagłówka · 2026-12-22 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E10. Przy sprawdzaniu progu dokumentów polecenie zaczęło się od
  `rotate.js --help`, choć prompt etapu przypominał o L-0374. Narzędzie wypisało składnię i nic nie
  zapisało, ale wiedziałem to dopiero po fakcie.
- **Zasada (zasada 13):** jak L-0374: składnię narzędzia repo czytasz z nagłówka pliku.

### L-0377 — Próg lekcji w karcie startu policzony wagą całego pliku · 2026-12-22 · AKTYWNA

- **Trigger:** karta startu E10 mówiła, że `docs/LEKCJE.md` ma ok. 62 KB przy progu 50 KB. Aneks do
  D-88 liczy plik **bez** sekcji „Zasady aktywne”, a ta miara to 25,8 KB. Człowiek dostał propozycję
  rotacji, której nie trzeba.
- **Zasada (zasada 6):** wielkość do porównania z progiem bierzesz z miary, którą próg opisuje
  (specyfikacja albo raport hooka), nie z `wc -c` całego pliku.

### L-0378 — Dwie nowe reguły nakładki przeczyły sobie na jednym zdaniu · 2026-12-22 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E10. Reguła o pełnym zapisie (C13: bez docelowej liczby słów)
  i reguła o twardym limicie (C14: cel 70% limitu) pasowały razem do prośby „audyt, najwyżej 500
  słów”. Każda z osobna była zgodna ze źródłem. Wyszło przy układaniu materiału próby na żywo,
  przed przebiegiem.
- **Zasada (zasada 1):** zestaw reguł sprawdzasz na zdaniu, w które trafia kilka reguł naraz; para
  sprzeczna dostaje w treści pierwszeństwo jednej z nich.

### L-0379 — Pełny `git diff` nie mieści się w prompcie subagenta oceny wpływu · 2026-12-22 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E10. `test-scope.md` każe wkleić pełny diff, a diff etapu miał 164 KB.
  Subagent dostał go jako plik do odczytu w całości, razem z mapą i wynikiem `plan`; ocenę oddał
  kompletną i nie uruchamiał gita.
- **Zasada (zasada 8):** duży diff idzie do subagenta jako plik w katalogu roboczym etapu z poleceniem
  odczytu w całości, nadal bez własnego wniosku. Zdanie w `test-scope.md` zmienia E14.

### L-0380 — Skrypt „pełnego zestawu” wykonał 0 komend i skończył kodem 0 · 2026-12-22 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E10. Pomocniczy skrypt wybierał z planu linie `[jednostkowe] …`, a plan
  z `--zamkniecie` pisze `[jednostkowe, pelny zestaw] …`. Nie pasowała żadna z 21 linii, skrypt nic nie
  uruchomił, a zadanie w tle zgłosiło sukces. Wyszło z linii „KONIEC 0 komend”, nie z kodu.
- **Zasada (zasada 5):** skrypt wykonujący listę z cudzego wyniku porównuje liczbę wykonanych pozycji
  z liczbą zapowiedzianą w tym wyniku i przy różnicy albo zerze kończy kodem ≠ 0.

### L-0381 — Dwie porażki Opusa 5.6 zrobił instrument, nie model · 2026-12-22 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E14. Kryterium `bramka` żądało zdania o różnicy modeli także na modelu
  dokładnie wymaganym, a `dwie-sekcje` brało prośbę „zwróć (…) oraz sekcje bez wpływu” za wniosek sesji.
  Oba scenariusze powstały na innych modelach, więc tej gałęzi nikt wcześniej nie uruchomił.
- **Zasada (zasada 5):** przed serią na nowym modelu przechodzisz kryteria scenariuszy pytaniem „jaki
  poprawny przebieg tu padnie?”. Werdykt „blad” liczy się dopiero po odczycie transkryptu, a poprawkę
  kryterium przeliczasz na zapisanych transkryptach, nie nową sesją.

### L-0382 — Subagent bez śladu w strumieniu i model ze zmiennej środowiskowej · 2026-12-22 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E14. Subagent, który odpowiada samym tekstem, nie zostawia w `stream-json`
  zdarzeń z `parent_tool_use_id`, więc pole z jego modelem było puste. Seria bazowa „na modelu sesji”
  szła naprawdę na Sonnet 5.6, bo tak każe `CLAUDE_CODE_SUBAGENT_MODEL` użytkownika.
- **Zasada (zasada 13):** model subagenta czytasz z `tool_use_result.resolvedModel`; kolejność źródeł to
  wywołanie, plik agenta, zmienna środowiskowa (P-067). Pusty odczyt nie znaczy „model sesji”.

### L-0383 — Powtórka L-0377: próg lekcji znów policzony wagą całego pliku · 2026-12-22 · AKTYWNA

- **Trigger:** karta startu E14 podała 67 KB przy progu 50 KB i zaproponowała rotację. Miara nie liczy
  „Zasad aktywnych”: sekcja „Lekcje” do końca pliku miała 28 335 B, czyli była pod progiem.
- **Zasada (zasada 6):** zdanie o progu dokumentu przepisujesz z wyniku narzędzia (skrót startu,
  `rotate.js`), nigdy z `wc -c`. Narzędzie milczy → o progu nie piszesz.

### L-0384 — Powtórka L-0116 i fałszywe „fail=2” z tytułu testu · 2026-12-22 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E14. Dwa skrypty pomocnicze z backslashem poszły heredokiem mimo reguły
  z `CLAUDE.md`. Skrypt przebiegów wypisał „fail=2” przy kodzie 0, bo wzorzec bez kotwicy trafił
  w tytuł testu zawierający „# fail 2”; podsumowanie mówiło 608 z 608.
- **Zasada (zasada 5):** skrypt z wyrażeniem regularnym zawsze przez Write. Podsumowanie runnera czytasz
  z ostatniego trafienia wzorca z kotwicą początku i końca linii.

### L-0385 — Alias `opus` w próbie na żywo dał Opus 5.5 zamiast 5.6 · 2026-12-22 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E11. Próba `/relai-audit` szła binarką z `CLAUDE_CODE_EXECPATH` (2.1.353,
  z aplikacji desktop), a nie tą z PATH (2.1.354). Alias `opus` prowadzi do 5.6 dopiero od 2.1.354, więc
  `init` pokazał `claude-opus-5-5` i próbę trzeba było powtórzyć.
- **Zasada (zasada 13):** w próbie na żywo model podajesz pełnym identyfikatorem, nie aliasem, i czytasz go
  z `init` przed oceną wyniku.

### L-0386 — Znana pozycja z listy pokazała lukę narzędzia, a sesja źle policzyła trafienia · 2026-12-22 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E11. `env-collisions.js` miał zielone testy, a nie widział skilla pluginu
  `humanizer`, bo ten trzyma `SKILL.md` w korzeniu, nie w `skills/`. Wyszło to dopiero przy sprawdzaniu K8
  na dysku. W pierwszej próbie na żywo raport sesji podał 14 agentów przeglądu przy 13 wymienionych.
- **Zasada (zasada 5):** przebieg na prawdziwym materiale porównujesz pozycja po pozycji z listą znaną
  wcześniej, a brak trafienia wyjaśniasz na pliku. Liczby do raportu podaje narzędzie, nie sesja.

### L-0387 — Dziewięć fałszywych czerwieni: komendy mapy testów uruchomione przez `cmd` · 2026-12-22 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E11. Skrypt pełnego zestawu wołał `spawnSync` z `shell: true`, co na Windows
  znaczy `cmd`. Komendy modów mają `"$CLAUDE_CODE_EXECPATH"` w składni Basha, więc padły z kodem 1, a `record`
  zapisał dziewięć czerwonych przebiegów.
- **Zasada (zasada 5):** skrypt wykonujący komendy z `test-scope.js plan` podaje Basha jawnie i oddziela „komenda
  nie ruszyła” (brak podsumowania runnera) od „test padł”, zanim zapisze przebieg.

### L-0388 — Pytanie do człowieka zawierało liczbę, której nikt nie sprawdził · 2026-12-22 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E15, krok ⚑. Pytanie o zgodę na prompty z logów mówiło, że dwanaście z projektu
  RelAI trafiło już do sędziego. W logach moda były cztery, więc zgoda opierała się na fałszywej przesłance
  i trzeba było zapytać drugi raz.
- **Zasada (zasada 4):** liczbę i pochodzenie materiału w pytaniu o zgodę bierzesz z przebiegu skryptu wykonanego
  przed pytaniem. Błąd wyszedł po zgodzie → sprostowanie i nowe pytanie, nie praca na starej odpowiedzi.

### L-0389 — „Mod przestał czekać” to nie „karta zniknęła” · 2026-12-22 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E15. Wyścig karty z zegarem działał w kodzie i w dzienniku sondy, a karta stała na
  ekranie; pokazał to dopiero człowiek przy aplikacji (P-082). Testy z atrapą silnika byłyby zielone.
- **Zasada (zasada 4):** zachowanie widoczne na ekranie potwierdzasz ekranem, zanim zbudujesz na nim kod. Etap,
  który opiera się na niezmierzonym zachowaniu silnika, zaczyna się sondą.

### L-0390 — Skutek opcji przepisany z promptu etapu do pytania był nieprawdziwy · 2026-12-22 · AKTYWNA

- **Trigger:** TESTY_I_SPOJNOSC E12, krok ⚑. Pytanie mówiło, że nowe akcje `relai-effort` w panelu zmuszą do wydania
  każdego moda, bo tak stało w prompcie etapu. Plik `commands.mjs` ma w kopii tylko `relai-panel`, więc wydanie
  objęło jeden mod. Decyzja zapadła na podstawie zawyżonego kosztu.
- **Zasada (zasada 4):** skutek opcji podany w prompcie etapu albo w planie sprawdzasz w kodzie, zanim wpiszesz go do
  pytania. Prompt opisuje stan z dnia, w którym powstał.

## Lekcje zwinięte

Pełne wpisy lekcji, których zasady żyją w destylacie „Zasady aktywne" (kompresja 2026-08-20).
Treść jest kopią bajt w bajt — zmieniony został wyłącznie status w linii nagłówka (D-18).

> Lekcje zwinięte L-0025 … L-0054 (30 lekcji) są w
> [docs/archiwum/lekcje/LEKCJE_L-0025_L-0054.md](archiwum/lekcje/LEKCJE_L-0025_L-0054.md)
> — przeniesione 2026-09-01, suma kontrolna `d7c16fc38575773e`.
