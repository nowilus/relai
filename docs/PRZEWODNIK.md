# Przewodnik po RelAI

Wszystko, czego nie trzeba wiedzieć w pierwszych trzydziestu minutach — przeniesione z `README.md`
w wydaniu 2.7.0. Instalacja: [INSTALACJA.md](INSTALACJA.md); pierwsze kroki i słowniczek:
[README](../README.md).

## Znasz to?

Wracasz do projektu po tygodniu. Otwierasz sesję i pierwsze, co słyszysz, to pytanie, na które
odpowiadałeś już trzy razy. Agent nie wie, że dwa tygodnie temu odrzuciliście bibliotekę X i
dlaczego. Nie wie, że moduł płatności czeka na decyzję klienta. Nie wie, co jest zrobione, a co
tylko wygląda na zrobione.

Więc tłumaczysz od nowa. Za tydzień znowu. A dokumentacja — jeśli w ogóle powstała — opisuje stan
sprzed sześciu commitów.

Problem nie leży w tym, że agent jest słaby. Leży w tym, że **pamięć sesji jest ulotna, a nikt nie
pilnuje, żeby to, co ustalone, wylądowało w pliku.**

## Co robi RelAI

- **Pamięta za Ciebie.** Każda zmiana funkcjonalna trafia do dziennika i do pliku stanu — w tej
  samej turze, w której powstała. Nie „na koniec sesji", nie „jak będzie czas".
- **Nie pyta dwa razy.** Odpowiedź udzielona raz zostaje zapisana i jest respektowana. Decyzja
  zamrożona nie wraca jako propozycja.
- **Uczy się Twoich poprawek.** Powiedziałeś „nie rób tego tak"? To zdanie ląduje w rejestrze lekcji
  bez pytania. Gdy uwaga wraca drugi raz, RelAI proponuje wpisać ją na stałe do reguł projektu.
- **Pilnuje granic.** Klucz API nie wejdzie do repozytorium — to blokada twarda. Zmiana reguł
  projektu i nadpisanie konfiguracji produkcyjnej **wracają do Ciebie jako pytanie**; w sesji
  z automatyczną akceptacją zmian pytanie może przejść samo, więc ostrożność z takim trybem jest
  Twoją częścią umowy.
- **Nie pozwala dokumentom spuchnąć.** Gdy dziennik urośnie ponad próg, przy zamykaniu sesji
  najstarsza historia sama przenosi się do archiwum — w całości, bez skracania — a w żywym pliku
  zostaje linia z linkiem. Nic nie ginie, kontekst sesji odzyskuje miejsce.
- **Działa w zwykłej rozmowie.** Komendy istnieją, ale są skrótem dla rzadszych operacji — nie
  warunkiem działania. Nie musisz uczyć się składni.

<p align="center">
  <img src="zasoby/branding/diagram.svg" alt="Jak działa RelAI: rozmawiasz, RelAI zapisuje, pliki zostają, nowa sesja czyta" width="900">
</p>

## Pierwsze pięć minut

Po zgodzie RelAI zadaje **dokładnie trzy pytania** (język, git, rodzaj projektu) i generuje osiem
plików. Nic więcej, nic „na zapas".

| Plik | Po co jest |
|---|---|
| `CLAUDE.md` | reguły projektu — to, co agent ma w kontekście każdej sesji |
| `README.md` | wizytówka projektu dla człowieka |
| `docs/STATE.md` | stan na dziś: co działa, nad czym pracujemy, co blokuje |
| `docs/DZIENNIK.md` | historia zmian z sekcją otwartych ryzyk |
| `docs/LEKCJE.md` | Twoje korekty zamienione w zasady pracy |
| `docs/DECYZJE.md` | rozstrzygnięcia zamrożone — nie wracają jako pytania |
| `docs/USTAWIENIA.md` | preferencje projektu (i marker wersji RelAI) |
| `docs/KOMENDY.md` | ściąga: co powiedzieć, żeby coś się stało |

Dokumenty powstają **w języku projektu**. Projekt angielski dostaje `JOURNAL.md`, `LESSONS.md`,
`DECISIONS.md` i resztę pod angielskimi nazwami.

Preferencje ponadprojektowe (np. język pracy) zapisują się raz na maszynę i **dziedziczą je kolejne
projekty** — przy następnej inicjalizacji są już gotową odpowiedzią, nie pytaniem.

## Masz już projekt? Nie zaczynaj od zera

```
/relai-adopt
```

Adopcja przenosi żywy projekt na strukturę RelAI sekwencją, która nie ma luk:

1. **Pełny backup jako bramka** — nieudany backup przerywa wszystko. Bez wyjątków.
2. Analiza kodu, dokumentów i historii gita — struktura powstaje **z tego, co zastane**, a nie
   z pustego szablonu.
3. Plan zmian przedstawiony do zgody. Bez zgody nic się nie dzieje.
4. Istniejący `CLAUDE.md` zostaje **scalony**, a nie nadpisany: Twoje reguły przechodzą w
   niezmienionym brzmieniu, konflikty rozstrzyga pytanie.
5. Raport zmian z **procedurą pełnego cofnięcia** opartą wyłącznie o archiwum — działającą bez
   pluginu i bez Claude.

**Kod projektu pozostaje nietknięty co do bajta.** Adopcja uruchamia się wyłącznie na jawne
wywołanie — nigdy sama z siebie.

## Komendy

Szesnaście skrótów dla operacji, które w rozmowie byłyby uciążliwe do opisania.

| Komenda | Co robi |
|---|---|
| <img src="zasoby/branding/ikony/stage.svg" alt="" width="24" align="absmiddle"> `/relai-stage` | uruchamia kolejny etap aktywnego planu — pokazuje, co zrobi, i **czeka** na zgodę |
| <img src="zasoby/branding/ikony/backup.svg" alt="" width="24" align="absmiddle"> `/relai-backup` | pakuje projekt do ZIP-a w centralnym folderze kopii, z twardym wykluczeniem sekretów |
| <img src="zasoby/branding/ikony/audit.svg" alt="" width="24" align="absmiddle"> `/relai-audit` | raport o stanie dokumentacji, mapie testów i [kolizjach z regułami spoza projektu](ZGODNOSC.md), zakończony listą propozycji — sam niczego nie zmienia |
| <img src="zasoby/branding/ikony/changelog.svg" alt="" width="24" align="absmiddle"> `/relai-changelog` | destyluje dziennik do listy zmian; na ekran, do pliku dopiero na życzenie |
| <img src="zasoby/branding/ikony/handover.svg" alt="" width="24" align="absmiddle"> `/relai-handover` | składa pakiet przekazania projektu w jednym pliku HTML do wysłania dalej |
| <img src="zasoby/branding/ikony/tour.svg" alt="" width="24" align="absmiddle"> `/relai-tour` | oprowadza po projekcie wyłącznie na podstawie jego dokumentów; niczego nie zapisuje |
| <img src="zasoby/branding/ikony/help.svg" alt="" width="24" align="absmiddle"> `/relai-help` | pokazuje ściągę projektu — komendy, frazy i zachowania automatyczne |
| <img src="zasoby/branding/ikony/adopt.svg" alt="" width="24" align="absmiddle"> `/relai-adopt` | przenosi zastany projekt na strukturę RelAI z backupem-bramką i ścieżką cofnięcia |
| <img src="zasoby/branding/ikony/update.svg" alt="" width="24" align="absmiddle"> `/relai-update` | dociąga projekt do wersji pluginu; pokazuje różnice, zmienia wyłącznie za zgodą |
| <img src="zasoby/branding/ikony/branch.svg" alt="" width="24" align="absmiddle"> `/relai-branch` | odkłada boczny wątek jako odnogę: karta i gotowy prompt świeżej sesji, plan bez zmian |
| <img src="zasoby/branding/ikony/clean.svg" alt="" width="24" align="absmiddle"> `/relai-clean` | pokazuje artefakty po zamkniętych etapach w grupach i kasuje wyłącznie te, na które powiesz „tak" |
| <img src="zasoby/branding/ikony/security.svg" alt="" width="24" align="absmiddle"> `/relai-security` | skanuje zależności kodu (nie dokumenty) Trivy: liczby według wagi, plan aktualizacji, nowe krytyczne i wysokie podatności jako ryzyka w dzienniku; aktualizuje dopiero po „tak"; z `--full` pełny audyt kodu skillem Cloudflare `security-audit` po uwadze o koszcie i „tak" |
| <img src="zasoby/branding/ikony/models.svg" alt="" width="24" align="absmiddle"> `/relai-models` | odświeża listę modeli narzędzia: zgoda na sieć, źródło albo pytanie do Ciebie, różnica przed zapisem |
| <img src="zasoby/branding/ikony/crew.svg" alt="" width="24" align="absmiddle"> `/relai-crew` | zamienia sesję w orkiestratora: fale zadań bez konfliktów plików, delegacja i przegląd krzyżowy |
| <img src="zasoby/branding/ikony/prompt.svg" alt="" width="24" align="absmiddle"> `/relai-prompt` | zamienia podyktowane zdanie w precyzyjny prompt: oryginał obok propozycji, każde dopowiedzenie oznaczone, wykonanie czeka na zgodę. Tryb ciągły robi to z każdym promptem — ale najpierw pyta raz na sesję, czy ma działać (`on` / `off` / `off --globalnie` przestawiają go bez edycji pliku) |
| <img src="zasoby/branding/ikony/humanize.svg" alt="" width="24" align="absmiddle"> `/relai-humanize` | usuwa z tekstu albo pliku nawyki pisarskie AI: oryginał obok wersji poprawionej, lista usuniętych wzorców, liczby, daty, linki i kod pilnowane, plik zmieniony dopiero po „tak". `on` / `off` przełączają tryb ciągły (w Claude Code), `ustawienia` powtarza wywiad |

Claude Code rejestruje komendy pluginu pod pełną nazwą `/relai:relai-<nazwa>`. Skrócona forma
(`/relai-backup`) działa tam, gdzie podpowiadacz ją rozwija.

Do tego trzy zdania, które działają w zwykłej rozmowie:

| Powiesz | Co się stanie |
|---|---|
| „kończymy na dziś" | rytuał zamknięcia: dokumenty zsynchronizowane, wpis do dziennika, ryzyka odświeżone, propozycja commita |
| „kontynuujemy pracę" | rytuał startu i akapit „gdzie jesteśmy" plus propozycja najbliższego kroku |
| „sprawdź status" | zwięzły raport: stan, plany, otwarte ryzyka, zaległości dokumentacyjne |

## Czego RelAI pilnuje bez proszenia

Piętnaście hooków w Node.js, zero zależności npm. **Dwa blokują, dziesięć ostrzega, trzy pracują cicho.**
Niżej to, czego pilnują; pełna lista hooków z odpowiednikami w Cursorze i Codeksie stoi w tabeli
[„Co pilnuje tylko Claude Code"](../README.md#co-pilnuje-tylko-claude-code) w README.

| Pilnuje | Co się stanie |
|---|---|
| **sekretów** | zapis klucza `sk-…`, `ghp…`, `AKIA…`, tokenu JWT, klucza PEM albo przypisania `SECRET=` do pliku śledzonego przez gita zostaje **zablokowany**; ten sam zapis do pliku objętego `.gitignore` przechodzi; polecenie powłoki z takim kluczem także zostaje **zablokowane** |
| **reguł projektu** | zmiana sekcji niemutowalnej `CLAUDE.md` albo pliku ustawień wraca jako **pytanie** (werdykt `ask`) — zatrzymuje zapis tylko wtedy, gdy tryb uprawnień sesji ten werdykt egzekwuje; w trybie automatycznej akceptacji zmian przechodzi (zmierzone 2026-09-04). Skan sekretów tego ograniczenia nie ma — używa `deny` |
| **konfiguracji produkcyjnej** | w projektach typu „agent głosowy" i „automatyzacja" zmiana bez kopii stanu sprzed zmiany zostaje **zatrzymana**: najpierw snapshot, potem zmiana |
| **jakości** | `tsc` i eslint po edycji — ale tylko wtedy, gdy projekt naprawdę je ma |
| **śmieci diagnostycznych** | `console.log` w zapisanym pliku dostaje ostrzeżenie |
| **nawyków powłoki** | polecenie zaczynające się od gołego `cd`, `sed -i` na pliku `.md`, backslash w heredoku albo `node -e` i `/tmp/` w poleceniu z Node dostają **ostrzeżenie** przed wykonaniem; polecenie nie jest zatrzymywane |
| **spójności wizualnej** | gdy projekt ma `docs/DESIGN.md`, odstępstwo od zapisanego kierunku jest sygnalizowane |
| **aktualności dokumentów** | zmiana kodu bez wpisu do dziennika kończy się przypomnieniem |
| **reguł rodzaju projektu** | pierwszy plik kodu, pierwszy ekran, pierwsze wdrożenie — każde z nich tworzy dokument, który wtedy ma sens (i ani chwili wcześniej); przed pierwszym wdrożeniem najpierw lista kontrolna, opis środowiska dopiero po nim (od 2.7.0) |
| **kolejności przy usterce** | „coś nie działa" uruchamia procedurę zamiast poprawki w ciemno: odtworzenie komendą, jedna hipoteza naraz z dowodem, najmniejsza poprawka, ta sama komenda jako dowód; dziwactwo narzędzia trafia do `docs/PULAPKI.md` (od 2.7.0) |
| **bezpieczeństwa zależności** | prompt etapu, który dotyka kodu z zależnościami albo wejściem od użytkownika, dostaje punkt audytu zależności i podstawy: walidacja wejścia, zapytania parametryzowane, sekrety poza repo, uprawnienia po stronie serwera. Audyt robi najpierw Trivy przez `/relai-security`; gdy Trivy nie ma, zapasem jest komenda Twojego ekosystemu (`npm audit`, `pip-audit`…). Ten sam skan stoi w „zanim gotowe”, przed pierwszym wdrożeniem i przy zamknięciu sesji oraz planu (D-91) |
| **„gotowe" z dowodem** | zadanie, które zmieniło kod, kończy się uruchomieniem testów Twojego projektu i przeglądem własnego diffu; zgłoszenie ma cztery linie: testy z wynikiem, zakres (co uruchomione, co pominięte i dlaczego), zmienione pliki, ryzyka — brak testów jest powiedziany wprost, nie przemilczany (od 2.7.0, zakres od 3.11.0) |
| **zakresu testów** | przed uruchomieniem testów sesja liczy zakres narzędziem `test-scope.js plan` z mapy `docs/TESTY.md` (sekcja kodu → jej testy) i mówi jednym zdaniem, co uruchamia, a co pomija i dlaczego; pełny zestaw tylko przy pliku wspólnym, pliku spoza mapy, zamknięciu etapu albo na Twoją prośbę; od dwóch dotkniętych sekcji ocenę wpływu robi osobny subagent (próg w wierszu `Zakres testów` w `docs/USTAWIENIA.md`, tam też wyłącznik). Projekt z testami, ale bez mapy, dostaje raz pytanie „zbudować szkic mapy testów?” — „nie” zapisuje wiersz `Mapa testów \| brak` i pytanie nie wraca. Komenda pełnego zestawu puszczona bez decyzji zakresu — także `npm test` i polecenie z przekierowaniem (`2>&1 \| tail`) — dostaje **ostrzeżenie** hooka; polecenie nie jest zatrzymywane. W Codeksie to samo ostrzeżenie daje hook `test-guard`, który po aktualizacji pluginu trzeba raz zaufać w przeglądzie hooków (od 3.11.0) |
| **domknięcia rytuału** | na starcie sesji jedno zdanie, gdy etap jest zamknięty bez wpisu w dzienniku albo bez promptu następnego etapu, gdy artefakt z rejestru zmienił się bez podbicia wersji albo gdy `AGENTS.md`-kopia rozjechała się z `CLAUDE.md`; przy zgodnym stanie cisza (od 2.7.0) |
| **członków załogi** | w `/relai-crew` meldunek bez polecenia z wynikiem nie jest ukończeniem: najwyżej dwie automatyczne kontynuacje, potem sprawa wraca do Ciebie; subagenci dostają tylko duże, niezależne zadania (od 2.7.0) |
| **podatnych zależności** | zmiana pliku blokady (`package-lock.json`, `poetry.lock`, `go.sum`…) albo komenda instalacji paczek uruchamia szybki skan Trivy folderu; notka trafia do rozmowy tylko przy pierwszym skanie z CRITICAL/HIGH albo przy nowym CRITICAL/HIGH, poza tym cisza; bez Trivy jedno zdanie, że skanu nie było (od 3.3.0) |
| **startu sesji** | data dnia, rytuał startu, kontrola wersji i sygnały wymagające reakcji trafiają do kontekstu niezależnie od tego, czy cokolwiek się „wyzwoliło" |

**Poza projektem RelAI wszystkie hooki milczą.** To twarda konwencja, nie deklaracja: hook, który
nie rozpozna markera RelAI w folderze, kończy działanie bez żadnego efektu i bez żadnego
komunikatu. Pracując nad cudzym repozytorium nie masz prawa zauważyć, że plugin jest
zainstalowany.

## Plany, które da się wysłać klientowi

Powiedz „przygotuj plan" — dostaniesz dokument z wariantami (także odrzuconymi, z powodem
odrzucenia), ryzykami, etapami i przypadkami brzegowymi. Po Twojej akceptacji plan zostaje
**zamrożony**: zmiany wchodzą jako datowane aneksy, nie jako ciche przepisanie sekcji.

Jeśli odbiorcą planu jest osoba nietechniczna, RelAI składa go w **jednym pliku HTML** — do
otwarcia dwuklikiem, ze zwijanymi sekcjami, diagramem przepływu i działającym symulatorem
wyliczeń. **Zero połączeń z internetem:** fonty i grafiki są osadzone w pliku, więc plan wygląda
tak samo u każdego odbiorcy i działa offline.

Przykład, na którym powstał sam RelAI: [PLAN.html](archiwum/plany/BUDOWA_RELAI/PLAN.html)
(pobierz i otwórz w przeglądarce).

Każdy etap planu dostaje samowystarczalny prompt dla świeżej sesji: co przeczytać, których decyzji
nie otwierać, jaki jest zakres, jak zweryfikować wynik. Zamknięcie etapu generuje prompt
następnego. Po ostatnim etapie plan zamyka się sam i trafia do archiwum.

## Skąd wiadomo, że to działa

RelAI zbudował sam siebie: dziesięć etapów planu, każdy prowadzony przez świeżą sesję według
wygenerowanego promptu, z dokumentacją prowadzoną tym samym mechanizmem, który powstawał.
Wersja 1.0.0 zamyka pilotaż na realnych projektach.

**Projekt A — adopcja żywej aplikacji desktopowej** (22 commity, 194 pliki, `CLAUDE.md` na 398
linii, sekrety w pliku o niestandardowej nazwie):

- sumy kontrolne 194 plików przed i po adopcji — **zero plików zniknęło**, zmienione dokładnie dwa
  (reguły przez scalanie, dziennik przez wpis otwierający), kod bez zmian;
- plik z tokenem i hasłem **poza archiwum** — mimo że jego nazwa nie pasowała do żadnego wzorca;
- z ośmiu zastanych sekcji reguł sześć przeniesionych **bajt w bajt**, kopia oryginału w archiwum;
- odtworzenie z backupu wykonane naprawdę, na kopii: **192 z 192 plików bajt w bajt**, historia
  gita zgadza się z hashem z raportu.

**Projekt B — nowe narzędzie od zera**, cztery etapy planu: dwa z nich prowadził świadomie tańszy
model i dowiózł je w całości (30 testów, rytuał zamknięcia etapu, automatyczne zamknięcie planu).
Po czterech etapach dziennik ma 382 linie, reguły projektu 65 — mieści się w kontekście.

Cztery scenariusze akceptacyjne (pełny cykl nowego projektu, przekazanie projektu innej osobie,
kopia zapasowa z odtworzeniem, adopcja żywego projektu) przeszły przed wydaniem 1.0.0.

## Czego RelAI nie robi

- **Nie ma GUI.** Żyje w Claude Code i w plikach projektu. Nic do zainstalowania obok.
- **Nie wysyła niczego na zewnątrz.** Zero telemetrii, zero kont, zero usług. Wszystko dzieje się
  na Twoim dysku.
- **Nie przesłuchuje.** Maksimum trzy pytania na starcie — twardo. Wywiady wielopytaniowe są
  świadomie poza zakresem.
- **Nie kasuje po cichu.** Dokument nieaktualny dostaje adnotację i idzie do archiwum.
- **Nie wchodzi w drogę.** Odmówiłeś raz — nie wróci z pytaniem. Cudze repo go nie zauważy.
- **Nie dubluje innych pluginów.** Jest samowystarczalny i niczego nie wyłącza.

## Co warto wiedzieć przed użyciem

Uczciwie, bez obiecywania więcej, niż jest.

- **Jakość zależy od modelu.** Na najsilniejszym modelu procedury wykonują się w całości. Na
  słabszych rytuał startu i sygnały niesie mechanizm hooków — projekt nie traci pamięci, ale
  procedura bywa niepełna. Do adopcji istniejącego projektu używaj najsilniejszego modelu.
- **Dokumenty rosną.** W długim projekcie dziennik potrafi urosnąć do rozmiarów, które warto
  rotować. Przy „kończymy na dziś" najstarsza historia ponad progiem sama przenosi się do archiwum
  (w całości, z linkiem w żywym pliku); progi i wyłącznik stoją w `docs/USTAWIENIA.md`.
- **Hooki rozpoznają projekt po katalogu roboczym sesji**, nie po ścieżce pojedynczego pliku.
  Edycja plików innego projektu z sesji uruchomionej gdzie indziej wymyka się tej kontroli.
- **Aktualizacja pluginu wymaga restartu aplikacji**, żeby weszła w życie.
- **Mody oszczędzania tokenów oszczędzają nierówno.** Input Router daje największy zysk na
  dużych plikach i wynikach konektorów; Model Router — na subagentach, które da się oddać
  tańszemu modelowi. Pomocnik (Haiku) też kosztuje i jego koszt jest zawsze odjęty. W pomiarze
  E10 helpery kosztowały mniej niż połowę zaoszczędzonych tokenów, a jedna zmiana subagenta
  z Sonnetu na Haiku to ok. $0,15. Research w trybie auto na Claude Code 2.1.325 prawie się nie
  włącza, bo wyszukiwarka sama streszcza wyniki. Tańszy model nie znaczy lepszy: zadanie, którego
  wynik trzeba sprawdzić (np. dokładne liczenie), sprawdź sam.

## Szczegóły techniczne

### Struktura repo

Od wersji 1.4.0 repozytorium ma jawną granicę między **rdzeniem** — tym, co jest prawdą o RelAI —
a **adapterem** konkretnego narzędzia. Oba leżą w `plugin/`: to jest cały plugin `relai`, i tylko ten
folder narzędzie kopiuje do zainstalowanych wersji. Dokumentacja, strona i mody zostają w repozytorium obok:

```
relai/
├── plugin/                          # PLUGIN relai — to, co się instaluje
│   ├── core/                        # RDZEŃ — wspólny dla wszystkich narzędzi
│   │   ├── MANIFEST.json            #   spis treści rdzenia i rejestr adapterów
│   │   ├── README.md                #   gdzie przebiega granica, jak zainstalować pre-commit
│   │   ├── templates/               #   SPECYFIKACJE dokumentów dla modelu (nie pliki do kopiowania)
│   │   │   └── HTML_PLAN/           #     jedyny wyjątek: realny szablon planu HTML + fonty WOFF2
│   │   ├── guardrails/
│   │   │   ├── secret-scan.js       #   czysta logika "czy to sekret" — biblioteka i CLI
│   │   │   ├── pre-commit.js        #   hook gita: commit z sekretem nie przechodzi
│   │   │   └── install-precommit.js #   instalacja i cofnięcie jednym poleceniem
│   │   ├── process/
│   │   │   ├── session-signals.js   #   rozpoznania startu sesji: marker, luka promptu, rozjazd stanu
│   │   │   └── crew.js              #   załoga: rozpoznanie narzędzi, fale zadań, delegacja, przegląd krzyżowy
│   │   └── tools/
│   │       └── validate-adapters.js #   wykrywa rozjazd rdzenia i adapterów
│   ├── adapters/
│   │   ├── claude-code/             # ADAPTER Claude Code
│   │   │   ├── skills/              #   relai-core (rytuały, rejestry), relai-planning (plany, etapy),
│   │   │   │                        #     trivy-scan (skan zależności)
│   │   │   ├── commands/            #   szesnaście komend: stage, branch, backup, audit, changelog,
│   │   │   │                        #     handover, tour, help, adopt, update, clean, models, crew, prompt,
│   │   │   │                        #     humanize, security
│   │   │   ├── agents/              #   czterej subagenci: trzej załogi + relai-prompt-optimizer
│   │   │   └── hooks/
│   │   │       ├── hooks.json       #   rejestracja piętnastu hooków (zdarzenia i matchery)
│   │   │       └── *.js             #   piętnaście hooków Node.js, zero zależności npm
│   │   ├── cursor/                  # ADAPTER Cursor (od 1.5.0)
│   │   │   ├── install.js           #   instalacja i cofnięcie jednym poleceniem
│   │   │   ├── rules/               #   trzy reguły .mdc: rdzeń i guardraile zawsze, planowanie na żądanie
│   │   │   ├── hooks/               #   sessionStart (kontekst) i preToolUse (skan sekretów)
│   │   │   └── README.md            #   instrukcja instalacji i tabela różnic
│   │   └── codex/                   # ADAPTER Codex (od 1.10.0, stabilny w 2.0.0)
│   │       ├── AGENTS.md            #   router warstwy zawsze-w-kontekście
│   │       ├── generate-skills.js   #   generator z jednego źródła komend Claude Code
│   │       ├── install.js           #   odwracalna integracja D-86
│   │       ├── skills/              #   wygenerowany pakiet: 16 procedur + 4 skille dołączane (od 2.1.1)
│   │       └── hooks/               #   cienkie hooki konsumujące core/, z bramką hosta
│   ├── hooks/hooks.json             # hooki Codeksa (jego konwencja korzenia), z bramką hosta — P-013
│   ├── .claude-plugin/plugin.json   # manifest pluginu Claude Code; wskazuje na adapters/claude-code/
│   └── .codex-plugin/plugin.json    # manifest natywnego pluginu Codex
├── .claude-plugin/marketplace.json  # marketplace Claude Code; relai → ./plugin, mody → ich foldery
├── .agents/plugins/marketplace.json # marketplace Codeksa; relai → ./plugin
├── panel/, progress/, mods/…        # dziewięć modów Claude Code, każdy instalowany osobno
├── site/                            # strona nowilus.github.io/relai
└── docs/                            # dokumentacja budowy samego RelAI (dogfooding)
    ├── PRZENOSNOSC.md               #   co Cursor i Codex realnie dają — wejście do adapterów
    └── ZGODNOSC.md                  #   reguły i pluginy obok RelAI: kto prowadzi co, znane kolizje
```

Katalog `plugin/core/templates/` zawiera **specyfikacje**, a nie gotowce: model generuje dokument w języku
projektu i pod jego realia, zamiast kopiować szablon z placeholderami.

Praktyczny test granicy: czy ten plik trafiłby bez zmian do adaptera innego narzędzia? Tak → rdzeń.
Nie → adapter. Adapter Cursora przeszedł ten test w praktyce: konsumuje rdzeń, nie kopiuje go.

### RelAI w Cursorze — jak to działa (od 1.5.0)

Instrukcja instalacji krok po kroku: [Instalacja → B. Cursor](INSTALACJA.md#b-cursor--adapter-bez-claude-code).
Tutaj rzecz o tym, **co ta instalacja daje** i czym adapter różni się od pluginu.

Warstwą nośną procesu są reguły `.cursor/rules/relai-*.mdc` z `alwaysApply: true` (rdzeń i guardraile;
reguła planowania od 2.7.0 wchodzi na żądanie, po opisie) — wchodzą
do każdej sesji czatu bez wyzwalania czegokolwiek. Skille niosą procedurę, komendy `/relai-*`
wywołuje się z nazwy, a dwa wpisy w `.cursor/hooks.json` dokładają kontekst startu sesji i twardą
blokadę zapisu sekretu.

Oba narzędzia czytają i piszą **te same** `docs/` — pracę można prowadzić naprzemiennie, a wersję
struktury projektu podbija wyłącznie `/relai-update`. Szczegóły, w tym uczciwa lista różnic
(czego w Cursorze nie ma i co zachowuje się inaczej), są w
[plugin/adapters/cursor/README.md](../plugin/adapters/cursor/README.md) i w
[docs/PRZENOSNOSC.md](PRZENOSNOSC.md), sekcja 3.

Adapter przeszedł **pilotaż na żywym projekcie** (2026-08-17, wersja 1.5.1): w aplikacji Cursora
z interfejsem i na modelu spoza Anthropic cały etap planu — od karty potwierdzenia po rytuał
zamknięcia i wygenerowanie promptu następnego etapu — poszedł z reguł zawsze-w-kontekście, bez
przypominania. Próba zapisu klucza do pliku śledzonego została odbita przez hook (`permission:
deny`), a praca naprzemienna Cursor ↔ Claude Code na jednym projekcie nie rozjechała dokumentów.

### Skan sekretów przy commicie (opcjonalny, poza harnessem)

Hooki pluginu stoją przy zapisie pliku przez agenta Claude Code. Poza tym harnessem tej ściany nie
ma. Dlatego rdzeń ma **gitowy pre-commit**, który blokuje commit z sekretem w indeksie — działa
w Cursorze, w Codeksie, w zwykłym edytorze i w skrypcie CI, bo mieszka w repozytorium, a nie
w narzędziu.

Instalacja jest jawną czynnością człowieka — RelAI nie podkłada hooków gita sam:

```bash
node <RelAI>/plugin/core/guardrails/install-precommit.js <katalog-projektu>
```

Cofnięcie jednym poleceniem:

```bash
node <RelAI>/plugin/core/guardrails/install-precommit.js <katalog-projektu> --uninstall
```

Bez Node.js w `PATH` instalator odmawia i mówi o tym wprost — warstwa dokumentowo-procesowa działa
dalej w całości, sam skan przy commicie nie. Cudzego hooka `pre-commit` instalator nie nadpisuje.

Od **1.9.2** do `.git/hooks/` trafiają trzy pliki: `pre-commit` jako shim powłokowy oraz logika
w `relai-pre-commit.cjs` i `relai-secret-scan.cjs`. Rozszerzenie `.cjs` jest warunkiem działania,
nie estetyką — o systemie modułów rozstrzyga najbliższy `package.json`, a dla `.git/hooks/` jest
nim `package.json` **projektu**, więc w projekcie z `"type": "module"` starszy układ przewracał się
na pierwszym `require` i blokował każdy commit. Instalacja kończy się **testem dymnym**: hook musi
przejść przy pustym indeksie, a wynik inny niż zero cofa instalację do stanu sprzed niej i kończy
się błędem. Projekt z hookiem sprzed 1.9.2 wymaga **ponownej instalacji** — poznasz go po pliku
`.git/hooks/relai-secret-scan.js`.

### Konwencja: hook-guard

Hooki pluginu w Claude Code działają **globalnie** — uruchamiają się w każdej sesji, także
w folderach, które nie mają z RelAI nic wspólnego. Dlatego obowiązuje twarda konwencja, wiążąca dla
każdego hooka dodanego w przyszłości:

**Każdy hook RelAI zaczyna się od cichego sprawdzenia, czy bieżący projekt jest projektem RelAI.
Jeśli nie jest — kończy działanie bez żadnego efektu i bez żadnego komunikatu.**

1. **Sprawdzenie markera.** Hook czyta `docs/USTAWIENIA.md` (albo jego odpowiednik w języku
   projektu) i szuka linii `Wersja RelAI:`. Brak pliku lub brak linii → wyjście kodem `0`, bez
   wypisywania czegokolwiek na `stdout`/`stderr`.
2. **Tryb gościa też jest „nie".** Marker `.claude/relai.json` z `"mode": "guest"` traktowany jest
   jak brak struktury — hook milknie.
3. **Cisza znaczy cisza.** Poza projektem RelAI hook nie loguje, nie ostrzega, nie tworzy plików
   i nie modyfikuje wejścia.
4. **Awaria guarda = wyjście.** Jeśli sprawdzenie się nie powiedzie (brak uprawnień, dziwna
   ścieżka, błąd odczytu), hook wychodzi tak, jakby to nie był projekt RelAI. Guard nigdy nie
   „zakłada, że pewnie tak".
5. **Guard przed wszystkim.** Sprawdzenie jest pierwszą instrukcją hooka — przed parsowaniem
   wejścia i przed jakimkolwiek cięższym `require`.
6. **Twardość osobno.** To, czy hook blokuje, czy tylko ostrzega, jest jego osobną cechą; guard
   obowiązuje jednakowo hooki blokujące i ostrzegające.

Jedno doprecyzowanie z praktyki: dla zdarzenia wywołania **skilla RelAI** warunkiem guarda jest
samo to wywołanie — użytkownik świadomie użył pluginu, więc hook kontekstu sesji może dostarczyć
specyfikacje także w folderze, który dopiero staje się projektem RelAI. Tryb gościa pozostaje
bezwzględnym „nie".

### Cztery rodzaje projektów

Trzecie pytanie startowe wybiera profil, a profil decyduje, **jaki dokument powstanie przy jakim
zdarzeniu** — nigdy „na zapas":

| Profil | Zdarzenie | Co powstaje |
|---|---|---|
| `app` | pierwszy plik kodu | dokument architektury + jedno pytanie o testy |
| `app` | pierwszy plik interfejsu | dokument designu + jedno pytanie o kierunek wizualny |
| `app` | pierwsze wdrożenie | opis środowiska z procedurą wdrożenia **i cofnięcia** |
| `agent-voice`, `flow` | **przed** zmianą konfiguracji produkcyjnej | snapshot stanu sprzed zmiany (bramka) |
| `prompty` | pierwszy artefakt | rejestr wersji artefaktów |

Świeżo zainicjowany projekt `app` ma dokładnie te same osiem dokumentów co projekt `prompty` —
różnica pojawia się dopiero przy pierwszym zdarzeniu.

### Identyfikacja wizualna

<p align="center">
  <img src="zasoby/branding/logo.webp" alt="Logo RelAI: przewodnik z planem na tablecie pokazuje chorągiewkę na szczycie górskiej drogi" width="260">
</p>

Znakiem RelAI jest przewodnik: ma plan w dłoni i prowadzi do celu drogą, na której są przeszkody.
Pliki leżą w `docs/zasoby/branding/`:

| Plik | Kiedy go użyć |
|---|---|
| `logo.webp` | logo z napisem, od 90 px szerokości |
| `logo.svg` | sama ikona, od 32 px |
| `logo-maly.svg` | ikona 16 i 24 px |
| `banner.webp` | góra README |

Logo z napisem i baner zapisuje `obrazy.mjs` (potrzebny ImageMagick i Microsoft Edge). Ikony, diagram
i ikony komend buduje `zbuduj.js` z tych samych kształtów i liter (Nunito), którymi rysuje panel;
`zbuduj.js --check` mówi, czy są aktualne. Napisy są zamienione na kształty, bo GitHub pokazuje SVG
w README jako obraz i zewnętrznego kroju by nie wczytał.

## English summary (full)

RelAI is a documentation-first process framework for Claude Code. Your project's state, decisions,
lessons and plans live in plain Markdown files next to the code, so every new session starts by
reading where the work actually is instead of asking you again.

Install:

```bash
claude plugin marketplace add nowilus/relai
```

```bash
claude plugin install relai@relai
```

Then open Claude Code in a project folder and just talk. The plugin asks for consent, asks exactly
three questions, and generates the structure. Documentation is generated in the project's language
— the plugin's own docs and this README are Polish, but a project set to English gets
`docs/STATE.md`, `JOURNAL.md`, `LESSONS.md`, `DECISIONS.md`, `SETTINGS.md`, `COMMANDS.md`.
Thirteen procedures, native Codex hooks, four project profiles, MIT licence.
