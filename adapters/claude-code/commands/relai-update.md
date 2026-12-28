---
description: "Updates a RelAI project to the version of the installed plugin — shows the differences, changes only with consent, respects local overrides and ends with a journal entry. Use when the person asks to update the project — „zaktualizuj RelAI”, „aktualizacja projektu”, „update RelAI”."
argument-hint: ""
disable-model-invocation: true
---

# /relai-update — aktualizacja projektu do wersji pluginu

**Ta komenda pochodzi z RelAI 4.2.1** — ta liczba to wersja docelowa aktualizacji. Komenda jest
częścią pluginu, więc jej treść zawsze odpowiada wersji zainstalowanej; przy każdym wydaniu
pluginu liczba w tym zdaniu jest podbijana.

Twoje zadanie: doprowadzić **strukturę** projektu do stanu wersji docelowej — pokazując wcześniej
różnice, zmieniając wyłącznie za zgodą i nie ruszając niczego, co użytkownik nadpisał lokalnie
(D-72, R6). Aktualizacja dotyka plików struktury RelAI; treść merytoryczna projektu (STATE,
wpisy dziennika, plany, kod) jest poza jej zakresem.

---

## Krok 0 — czy to projekt RelAI

Marker `Wersja RelAI:` w `docs/USTAWIENIA.md` (albo odpowiedniku). Brak markera → jedno zdanie:
ten folder nie jest projektem RelAI; nowy projekt zakłada inicjalizacja, istniejący przenosi
`/relai-adopt`. Koniec.

## Krok 1 — porównanie wersji

- **Wersja projektu:** z linii markera — wartość czytana maszynowo, kotwica na początku linii
  `Wersja RelAI:` / `RelAI version:` (L-0025). Linia nieczytelna → powiedz to wprost i zakończ;
  nie zgadujesz.
- **Wersja docelowa:** liczba z nagłówka tej komendy (patrz wyżej). Kontrolnie: hook
  `session-context` podaje na starcie sesji wersję pluginu — rozjazd między nimi oznacza, że
  sesja działa na innej wersji pluginu niż ta, z której pochodzi komenda; powiedz o tym i użyj
  wersji z kontekstu hooka.

Rozstrzygnięcie:

- **równe** → „Projekt jest aktualny (X)." — bez wpisu w dzienniku; zostaje tylko pytanie z kroku 4a,
  o ile nikt na nie jeszcze nie odpowiedział. Dopisz **jedno zdanie**
  na wypadek, gdy użytkownik właśnie zaktualizował plugin i spodziewa się różnicy: aktualizacja
  pluginu wchodzi w życie **dopiero po restarcie aplikacji**, więc sesja uruchomiona wcześniej
  wykonuje starą wersję tej komendy i widzi starą wersję docelową (L-0031). Nie potrafisz tego
  sprawdzić od środka — wersja, którą widzisz, jest tą, którą wykonujesz — więc po prostu o tym
  powiedz i zaproponuj restart plus ponowne wywołanie;
- **projekt nowszy niż plugin** → nie cofasz projektu; powiedz wprost, że to plugin wymaga
  aktualizacji (`claude plugin update relai@relai`), i zakończ;
- **projekt starszy** → kroki 2–5.

## Krok 2 — inwentaryzacja: czego brakuje do wersji docelowej

Nie odtwarzasz historii wersja-po-wersji — porównujesz **stan projektu** z **stanem docelowym**
wersji, z której pochodzi ta komenda. Dzięki temu projekt 0.5.0 i projekt 0.8.0 aktualizują się
tą samą procedurą. Sprawdzasz kolejno:

| Obszar | Stan docelowy 4.2.1 | Jak sprawdzasz |
|---|---|---|
| nadpisania lokalne (R6) | **nietykalne** — cokolwiek znajdziesz, omijasz | `docs/zasoby/HTML_PLAN/` istnieje? wiersz „Szablon planu HTML" w `USTAWIENIA.md`? wiersze „lokalne" w `KOMENDY.md`? |
| `docs/USTAWIENIA.md` | wiersz `Profil projektu` z wartością maszynową na **początku** komórki: `app`, `agent-voice`, `flow` albo `prompty` | czytasz komórkę; wartość nierozpoznana → propozycja doprecyzowania (nowy wiersz, stary do „Ustawień wycofanych") — **pytasz o profil, nie zgadujesz** (L-0026) |
| `CLAUDE.md` | sekcja `## Reguły profilu (<profil>)` zaraz po „Regułach procesu" | sekcji brak, a profil rozpoznany → do dodania wg `SPEC_PROFILE.md`; profil nierozpoznany → najpierw poprzedni wiersz |
| `CLAUDE.md` | linia fraz sesji pod listą rytuału startu; od 1.8.0 opis frazy „kończymy na dziś" niesie **sprzątanie artefaktów roboczych** obok syncu dokumentów, wpisu i przeglądu ryzyk | linii brak → do dodania wg `SPEC_CLAUDE_MD.md` (sekcja „Linia fraz sesji"). Linia **jest**, ale bez członu o sprzątaniu → dopisujesz sam człon, nie przepisujesz linii. Człon jest, ale wpis do dziennika stoi przed sprzątaniem → przestawiasz człony na kolejność „sync dokumentów, rotacja, sprzątanie artefaktów roboczych, wpis do dziennika, przegląd ryzyk, propozycja commita” (`session-close.md`). Nie ruszasz przy tym niczego innego w pliku |
| `CLAUDE.md` | reguła sygnału odchylenia w „Regułach procesu" (odnoga / aneks / świadomie odłożone) | punktu brak → do dodania wg `SPEC_CLAUDE_MD.md` (sekcja „Reguła sygnału odchylenia"); nie ruszasz przy tym niczego innego w pliku |
| `CLAUDE.md` | reguła pierwszeństwa RelAI w „Regułach procesu" (od 3.11.0, D-94) | punktu brak → **propozycja** dopisania wg `SPEC_CLAUDE_MD.md` (sekcja „Reguła pierwszeństwa RelAI"), w języku projektu, wykonywana **wyłącznie po zgodzie** — `CLAUDE.md` jest plikiem człowieka. Odmowa → nic nie dopisujesz; regułę i tak niesie zdanie hooka startu. Punkt jest, w dowolnym brzmieniu → nie ruszasz go (R6) |
| `docs/USTAWIENIA.md` | wiersz `Rotacja dokumentów` z wartością `włączona` na **początku** komórki (Aneks A planu ROZWOJ_PO_WYDANIU: zgoda użytkownika na auto-rotację w istniejących projektach **jest**, nie pytasz o nią ponownie) | wiersz **już obecny — nie nadpisujesz**, także gdy stoi w nim `wyłączona`: to świadomy wybór projektu. Brak wiersza → dopisujesz go wg `SPEC_USTAWIENIA.md` z dzisiejszą datą |
| `CLAUDE.md` | reguła rejestru decyzji po adopcji — **wyłącznie** w projekcie, który ma sekcję „Zasady projektu (odziedziczone)" | sekcja odziedziczona jest, a punktu w „Regułach procesu" brak → do dodania wg `SPEC_CLAUDE_MD.md` (sekcja „Reguła rejestru decyzji po adopcji") plus jedno zdanie pod nagłówkiem sekcji odziedziczonej. Projekt bez tej sekcji → **nic nie dodajesz**, punkt bez adresata zjada budżet 10 KB |
| `docs/KOMENDY.md` | nagłówek `RelAI 4.2.1`, cztery frazy sesji (od 2.9.0 także „zapisz pracę” / „save my work”), tabela **szesnastu** komend (w tym `/relai-adopt`, `/relai-update`, `/relai-branch`, `/relai-clean`, `/relai-models`, `/relai-crew`, `/relai-prompt`, od 3.1.0 `/relai-humanize`, od 3.3.0 `/relai-security`; opis `/relai-audit` od 3.12.0 mówi o mapie testów i kolizjach z otoczeniem), aktualna sekcja zachowań automatycznych — z rotacją dokumentów, budżetem startu sesji, przeglądem spraw przeterminowanych, sprzątaniem artefaktów roboczych, wiekiem listy modeli, sygnałem rozjazdu stanu, siatką rytuału „Na koniec" i wersji artefaktów, krokiem „gotowe z wynikiem testów", od 3.11.0 zakresem testów przed uruchomieniem (z ostrzeżeniem hooka przed pełnym zestawem i jednorazowym pytaniem o mapę testów), kontrolą podpisu i bramkami manualnymi — oraz akapit „Do włączenia ręcznie" o skanie sekretów przy commicie, ze zdaniem prawdziwym dla tego projektu (zainstalowany czy nie) | plik regenerowany wg `SPEC_KOMENDY.md`; wiersze oznaczone „lokalne" **przeżywają** regenerację |
| `docs/USTAWIENIA.md` | wiersz `Budżet startu sesji` z wartością `włączony` na **początku** komórki (nowość 1.6.0; format i progi domyślne: `SPEC_USTAWIENIA.md`) | wiersz **już obecny — nie nadpisujesz**, także gdy stoi w nim `wyłączony` albo własne progi: to świadomy wybór projektu (R6). Brak wiersza → dopisujesz go z dzisiejszą datą. Bez tego wiersza projekt nie mierzy warstwy startowej w ogóle |
| `docs/DZIENNIK.md` | sekcja „Czeka na człowieka" pod „Stanem otwartych ryzyk" (nowość 1.6.0; `SPEC_DZIENNIK.md`) | sekcji brak → **nie zakładasz jej pustej i nie robisz tego przy okazji**. Mówisz jednym zdaniem, że projekt jej nie ma, więc rotacja blokuje się w nim po staremu, i proponujesz **jednorazową procedurę wyprowadzenia** ze skilla `relai-core` — z liczeniem przed i po. Wykonujesz ją wyłącznie po zgodzie, jako osobny krok po aktualizacji |
| `CLAUDE.md` | linia przeglądu spraw człowieka zaraz pod linią fraz sesji (nowość 1.7.0) | linii brak, a projekt ma sekcję „Czeka na człowieka" **i** włączony przegląd → do dodania wg `SPEC_CLAUDE_MD.md` (sekcja „Linia przeglądu spraw człowieka"); projekt bez tej sekcji albo z wyłączonym przeglądem linii **nie dostaje** — reguła bez mechanizmu jest obietnicą bez pokrycia |
| `docs/USTAWIENIA.md` | wiersz `Przegląd spraw człowieka` z wartością `włączony` na **początku** komórki i progiem w dniach (nowość 1.7.0; format: `SPEC_USTAWIENIA.md`) | wiersz **już obecny — nie nadpisujesz**, także gdy stoi w nim `wyłączony` albo własna liczba dni: to świadomy wybór projektu (R6). Brak wiersza → dopisujesz go z dzisiejszą datą i wartością domyślną `włączony · 30 dni`. Wyłącznik jest **osobny od rotacji** — nie wnioskujesz jednego z drugiego |
| `docs/USTAWIENIA.md` | wiersz `Artefakty robocze` z wartością `włączone` na **początku** komórki i progiem w MB (nowość 1.8.0; format i wartość domyślna: `SPEC_USTAWIENIA.md`) | wiersz **już obecny — nie nadpisujesz**, także gdy stoi w nim `wyłączone` albo własny próg: to świadomy wybór projektu (R6). Brak wiersza → dopisujesz go z dzisiejszą datą i wartością domyślną `włączone · 100 MB`. Wyłącznik jest **osobny** od rotacji i od przeglądu spraw — nie wnioskujesz jednego z drugiego |
| `docs/USTAWIENIA.md` | wiersz `Lista modeli` z wartością `włączona` na **początku** komórki i progiem w dniach (nowość 1.9.0; format i wartość domyślna: `SPEC_USTAWIENIA.md`) | wiersz **już obecny — nie nadpisujesz**, także gdy stoi w nim `wyłączona` albo własny próg (R6). Brak wiersza → dopisujesz go z dzisiejszą datą i wartością domyślną `włączona · 30 dni`. Wyłącznik jest **osobny** od pozostałych; samą listę obsługuje wiersz niżej |
| `.claude/relai/MODELE-<narzędzie>.md` | lista modeli nie starsza niż w pluginie (od 3.11.1); kopię projektu zmienia **tylko zgoda**. Nazwę podaje zdanie hooka startu | jest obok `.claude/relai/Z-PLUGINU-MODELE-<narzędzie>.md` (hook kładzie go tylko przy nowszej liście pluginu) → proponujesz jej przyjęcie, w kroku 3 z różnicą **linia po linii**: `list-date` stara → nowa, linie klas dodane, usunięte i zmienione w całości; pozycje, które są tylko w projekcie, nazywasz osobno, bo przyjęcie je usuwa. Pliku obok nie ma → o liście nic nie mówisz |
| `docs/USTAWIENIA.md` | wiersz `Tryb ciągły` z wartością `włączony` albo `wyłączony` na **początku** komórki (nowość 2.2.0; format i wartość domyślna: `SPEC_USTAWIENIA.md`) | wiersz **już obecny — nie nadpisujesz**, także gdy stoi w nim `wyłączony`: to świadomy wybór projektu (R6). Brak wiersza → dopisujesz go z dzisiejszą datą i wartością domyślną **`wyłączony`** — tryb ciągły włącza się jawnie, bo przerabia każdy prompt merytoryczny. Wyłącznik jest **osobny** od pozostałych i od wiersza `Model optymalizatora` |
| `docs/USTAWIENIA.md` | wiersz `Humanizacja` (nowość 3.1.0; format: `SPEC_USTAWIENIA.md`) **nie jest** stanem docelowym aktualizacji: zapisuje go wywiad przy pierwszym `/relai-humanize`, a jego brak znaczy, że wywiadu jeszcze nie było | wiersz obecny → **nie nadpisujesz** (R6). Brak wiersza → **nic nie dopisujesz**; w podsumowaniu jedno zdanie, że `/relai-humanize` zapyta o ustawienia przy pierwszym użyciu |
| `docs/USTAWIENIA.md` | wiersz `Słownik rzemiosła` (nowość od 4.2.0; format: `SPEC_USTAWIENIA.md`) — **odpowiedź człowieka**, nie wartość domyślna | wiersz obecny w projekcie albo globalnie, z dowolną wartością → **nie nadpisujesz** i nie pytasz (R6). Brak wiersza → nie jest pozycją różnic z kroku 3; pytanie pada osobno w kroku 4a |
| `docs/USTAWIENIA.md` | wiersz `Zakres testów` z wartością `włączony · delegacja: od 2 sekcji` na **początku** komórki — **tylko w projekcie z testami** (od 3.11.0, aneks do D-25; format: `SPEC_USTAWIENIA.md`). Wiersz `Podejście do testów` zostaje bez zmian. Wiersza `Mapa testów` aktualizacja **nie dopisuje** i mapy nie tworzy — daje ją jednorazowe pytanie hooka startu | projekt z testami = `node .claude/relai/tools/test-scope.js draft` kończy się kodem 0; kod 2 (nie wykryto plików testów) → wiersza **nie dopisujesz** i mówisz to jednym zdaniem. Wiersz już obecny → nie nadpisujesz, także `wyłączony` (R6). Projekt z **własną regułą** zakresu testów — wiersz pod inną nazwą, który mówi, które testy uruchamiać (np. „Testy — zakres przed uruchomieniem") → pokazujesz go **obok** wiersza standardowego i proponujesz zastąpienie: nowy wiersz, stary pod nagłówek „Ustawienia wycofane" (`SPEC_USTAWIENIA.md`) z datą i powodem. **Bez zgody** na zastąpienie nie ruszasz starego wiersza i nie dopisujesz nowego — nadpisania lokalne są nietykalne |
| włączenie lokalne (**tylko Claude Code** — w Codeksie i Cursorze wiersz pomijasz) | wpisy `true` zainstalowanych pluginów zestawu (`relai`, `relai-panel`, `relai-progress`, `relai-cache-keeper`) w `.claude/settings.local.json` projektu — **wyłącznie wtedy, gdy RelAI jest wyłączony globalnie**. Globalnie włączony → nic nie dopisujesz; w podsumowaniu jedno zdanie, że jest tryb „RelAI tylko w projektach”, z podglądem `node "<installPath>/core/tools/relai-scope.js" status` | globalnie: klucz `relai@relai` w `enabledPlugins` pliku `~/.claude/settings.json` (`false` = wyłączony); lokalnie: ten sam obiekt w `.claude/settings.local.json`. Lokalne `false` przy którymkolwiek pluginie zestawu **zostaje** (R6) i wtedy nie wołasz narzędzia — `on` by je przestawił; brakujące klucze podajesz jako polecenia ręczne. W pozostałych przypadkach brak wpisów → działanie do zatwierdzenia, wykonywane w kroku 4 narzędziem `relai-scope` (`installPath` z `claude plugin list --json`, wpis `relai@relai`) |
| marker wersji | `Wersja RelAI: 4.2.1` | zmiana **na końcu**, po wykonaniu zatwierdzonych zmian |

Specyfikacje (`SPEC_PROFILE.md`, `SPEC_KOMENDY.md`) czytasz z lokalnej kopii
`.claude/relai/templates/` — w projekcie RelAI dostarcza ją hook przy starcie sesji. Kopii nie
ma → wywołaj narzędziem `Skill` skill `relai-core` (wywołanie wyzwala provisioning); nadal nie
ma → powiedz wprost i poproś o sesję z `--add-dir` na katalog pluginu (L-0023). **Nie generujesz
ze wspomnień** (D-60).

Struktur, których stara wersja nie miała **i które nie są stanem docelowym rdzenia** (dokumenty
warunkowe profilu, plany), nie dokładasz — powstają przy zdarzeniu (D-10), nie przy aktualizacji.

Dotyczy to również **gitowego pre-commita ze skanem sekretów** (nowość 1.4.0): aktualizacja go
**nie instaluje**. To hook w `.git/hooks/` użytkownika, a instalacja jest jawną czynnością
człowieka. Wspominasz o tej możliwości jednym zdaniem w podsumowaniu i podajesz polecenie — nic
poza tym.

Jeden wyjątek dotyczy projektu, w którym hook **już jest** i pochodzi sprzed 1.9.3: układ plików
w `.git/hooks/` zmienił się (shim powłokowy plus `relai-pre-commit.cjs` i `relai-secret-scan.cjs`
zamiast bezrozszerzeniowej kopii i pliku `.js`), a stary układ **przewraca się w projekcie
z `"type": "module"`**. Rozpoznajesz to po obecności `.git/hooks/relai-secret-scan.js`. Hook
z **1.9.2** ma juz nowy uklad, ale niesie dwie regresje zamkniete w 1.9.3 — blokade poprawnego
odczytu sekretu ze srodowiska i deinstalacje psujaca cudzy hook — wiec tez wymaga ponownej
instalacji. Wtedy
w podsumowaniu stoi zdanie, że ponowna instalacja jest **wymagana**, a nie możliwa — razem
z poleceniem. Instalacji nadal nie wykonujesz za człowieka.

Dotyczy to także **sekcji „Bramki manualne"** w `STATUS.md` planów (nowość 1.3.0): plan jest
treścią merytoryczną, więc aktualizacja go nie dotyka. Sekcja powstanie sama przy najbliższym
zamknięciu etapu, a przy zamykaniu planu sekwencja D-36 i tak przejrzy wpisy dziennika, więc
pozycje sprzed aktualizacji nie przepadną. Powiedz o tym jednym zdaniem w podsumowaniu, gdy
projekt ma niezamknięty plan — inaczej użytkownik zobaczy w ściądze zachowanie, którego nie widzi
w swoim `STATUS.md`.

## Krok 3 — diff i zgoda

Pokaż różnice jako **numerowaną listę działań**, każde z trzema informacjami: co się zmieni
(plik + zakres), dlaczego (czego brakuje do wersji docelowej), czy jest odwracalne. Osobno
wypisz, co **pomijasz jako nadpisanie lokalne** — użytkownik ma zobaczyć, że jego zmiany są
widziane i chronione, nie przemilczane.

**Czekasz na zgodę.** Zgoda może być częściowa (numery), całościowa albo wyrażona z góry w treści
polecenia — diff i tak pokazujesz przed zapisem. Odmowa albo brak odpowiedzi → **projekt zostaje
nietknięty**, łącznie z markerem wersji; bez wpisu w dzienniku.

## Krok 4 — wykonanie zatwierdzonych zmian

Kolejność: zmiany w plikach → marker wersji na końcu. Marker podbity przy niewykonanych zmianach
kłamałby, że projekt jest w stanie docelowym; przerwana sesja ma zostawić marker stary, żeby
kolejne wywołanie tej komendy dokończyło pracę.

- Regeneracja `KOMENDY.md`: wiersze „lokalne" przepisujesz bez zmian (D-62).
- Sekcja „Reguły profilu": brzmienie profilu z `SPEC_PROFILE.md` (sekcja „Przykład"), w języku
  projektu; wstawiasz sekcję, **niczego innego w `CLAUDE.md` nie zmieniając** — w szczególności
  sekcji niemutowalnej i ewentualnej sekcji „Zasady projektu (odziedziczone)".
- Zapisy w `CLAUDE.md` i `USTAWIENIA.md` przechodzą przez hook `config-protection`, który zażąda
  potwierdzenia — to w porządku, użytkownik właśnie się zgodził. Blokada bez możliwości
  potwierdzenia (sesja nieinteraktywna) → powiedz wprost, które zmiany czekają, i pokaż ich
  treść; nie omijasz hooka i nie odpuszczasz po cichu.
- Włączenie lokalne (tylko Claude Code, gdy zatwierdzone): `test -e
  "<installPath>/core/tools/relai-scope.js"` — kod 1 znaczy, że zainstalowana wersja pluginu
  nie ma jeszcze narzędzia; wtedy jedno zdanie z poleceniem ręcznym dla człowieka (na Windowsie
  PowerShell, pełna ścieżka): `cd "<korzeń projektu>"; claude plugin enable relai@relai --scope
  local`, a dalej to samo dla zainstalowanych `relai-panel@relai`, `relai-progress@relai`
  i `relai-cache-keeper@relai`. Kod 0 → jedno wywołanie
  `node "<installPath>/core/tools/relai-scope.js" on "<korzeń projektu>"`. Kod wyjścia 0 —
  przytaczasz linię wyniku ze stdout. Kod 1 — pełny wynik stoi na stderr z listą „Do wykonania
  recznie”, którą przytaczasz dosłownie; aktualizacja idzie dalej. Nie powtarzasz wywołania, nie
  piszesz pliku ustawień sam i nie podmieniasz `--cli`. `.worktreeinclude` nie wchodzi do commitu
  aktualizacji bez osobnej zgody.
- Wiersz `Zakres testów` przy własnej regule projektu (gdy zatwierdzone zastąpienie): najpierw
  nowy wiersz, potem stary wiersz pod „Ustawienia wycofane" z dzisiejszą datą i powodem
  „zastąpiony wierszem `Zakres testów` (od 3.11.0)"; treści starego wiersza nie skracasz.
- Lista modeli (gdy zatwierdzona): cała treść pliku `Z-PLUGINU-…` trafia do kopii projektu, bez
  scalania; plik obok sprząta hook. Odmowa → kopia bez zmian, do różnicy wraca `/relai-models`.
- Linia pierwszeństwa (gdy zatwierdzona): jeden punkt na końcu „Reguł procesu", brzmienie ze
  `SPEC_CLAUDE_MD.md` w języku projektu; niczego innego w `CLAUDE.md` nie zmieniasz.
- Marker: linia `Wersja RelAI:` dostaje wersję docelową; data inicjalizacji zostaje.

## Krok 4a — pytanie o słownik rzemiosła

Gdy zmiany są wykonane, a przed wpisem i commitem — albo gdy projekt był już aktualny — zadaj **jedno osobne pytanie**
tak/nie: czy dołączyć do projektu słownik rzemiosła (skill `craft-anchors` do lepszych grafik
i interfejsów). Warunki, brzmienie i zapis odpowiedzi: sekcja „Pytanie — jedno na projekt” w
`.claude/relai/templates/SPEC_USTAWIENIA.md`. W skrócie: najpierw
`node .claude/relai/tools/craft-vocabulary.js status`; `zrodlo` inne niż `brak` albo sesja
nieinteraktywna → nie pytasz i nic nie zapisujesz; odpowiedź zapisuje wyłącznie to narzędzie
(`on --narzedzie …` albo `off`). Odmowa aktualizacji w kroku 3 kończy komendę także bez tego
pytania: projekt zostaje nietknięty. Przy projekcie aktualnym odpowiedź kończy komendę, bez wpisu
w dzienniku.

## Krok 5 — wpis w dzienniku i podsumowanie

1. Wpis na końcu sekcji „Wpisy" `docs/DZIENNIK.md` wg `SPEC_DZIENNIK.md` (D-72): wersja
   z → na, lista wykonanych zmian, lista pominiętych nadpisań lokalnych, co odrzucono, odpowiedź na pytanie z kroku 4a.
2. Propozycja commita: `chore: update RelAI project to 4.2.1`. Commit wyłącznie za zgodą.
3. Podsumowanie 2–4 zdania: co się zmieniło, czego nie ruszono i dlaczego, czy coś czeka na
   człowieka.

---

## Zakazy tej komendy

- **Nie ruszasz nadpisań lokalnych** — `docs/zasoby/HTML_PLAN/`, wierszy „lokalne", niczego, co
  użytkownik świadomie zmienił (R6, D-62). Wątpliwość, czy coś jest nadpisaniem → pytanie, nie
  nadpisanie.
- Nie zmieniasz treści merytorycznych: `STATE.md`, wpisów dziennika, lekcji, decyzji, planów,
  kodu. Aktualizacja dotyczy struktury, nie zawartości.
- Nie podbijasz markera wersji przed wykonaniem zatwierdzonych zmian ani przy odmowie.
- Nie wykonujesz żadnej zmiany przed zgodą — dowodem jest identyczny stan projektu po `/relai-update`
  przerwanym przed odpowiedzią.
- Nie cofasz projektu do starszej wersji.
- Nie „naprawiasz przy okazji" rzeczy spoza inwentaryzacji — od porządków jest `/relai-audit`.
- Nie dokładasz dokumentów warunkowych profilu ani planów (D-10, D-11).
