<p align="center">
  <img src="docs/zasoby/branding/banner.webp" alt="RelAI — Twój projekt pamięta wszystko. Przewodnik z planem na tablecie pokazuje chorągiewkę na szczycie, obok droga przez Dziennik, Decyzje i Lekcje" width="900">
</p>

<p align="center">
  <em>Wersja 5.0.0 &nbsp;·&nbsp; licencja MIT &nbsp;·&nbsp; Claude Code, Cursor albo Codex, plus Node.js 14+ &nbsp;·&nbsp; zero zależności npm</em>
</p>

**RelAI to plugin do Claude Code, Cursora i Codeksa, który zamienia rozmowę z agentem w prowadzony projekt.** Ustalenia, decyzje, stan prac i historia
zostają w plikach obok kodu, a nie w kontekście sesji, który za chwilę zniknie. Nowa sesja zaczyna
od przeczytania, gdzie naprawdę jest praca, zamiast pytać Cię od nowa.

**Strona:** [nowilus.github.io/relai/pl](https://nowilus.github.io/relai/pl/) pokazuje RelAI w działaniu i podaje gotowe polecenia instalacji
([English version](https://nowilus.github.io/relai/)).

## Instalacja i pierwsze kroki

**Claude Code** — dwie komendy w terminalu, raz na maszynę:

```bash
claude plugin marketplace add nowilus/relai
```

```bash
claude plugin install relai@relai
```

Potem otwórz Claude Code w folderze projektu i napisz na przykład:

```text
zacznijmy projekt
```

RelAI zapyta o zgodę, zada **trzy pytania** naraz (język, git, rodzaj projektu — każdy rodzaj
z jednym zdaniem objaśnienia) i założy osiem plików: `CLAUDE.md`, `README.md` oraz w `docs/` stan,
dziennik, lekcje, decyzje, ustawienia i ściągę komend. Od tej chwili piszesz normalnie — dokumenty
aktualizują się w ramach pracy.

Odmowa jest ostateczna: w tym folderze RelAI więcej się nie zaproponuje. Plugin działa w każdym
folderze na koncie, ale pliki powstają wyłącznie tam, gdzie się zgodzisz. Wolisz, żeby poza
projektami nie ładował się wcale? Niżej tryb „RelAI tylko w projektach”.

### RelAI tylko w projektach (Claude Code, od 3.6.0)

Domyślnie RelAI jest włączony globalnie. W folderze bez RelAI hooki milkną, ale skille, komendy
i agenci i tak trafiają do kontekstu każdej sesji. W trybie „RelAI tylko w projektach” plugin
`relai` i trzy dodatki (`relai-panel`, `relai-progress`, `relai-cache-keeper`) mają w ustawieniach
użytkownika `false`. Każdy projekt z RelAI włącza je u siebie w `.claude/settings.local.json` —
plik lokalny, nie trafia do repozytorium ani do współpracowników. `relai-mods` zostaje włączony
wszędzie, bo nim włączasz nowy folder.

Przełącza narzędzie `relai-scope`, w PowerShellu. Najpierw ścieżka pluginu (pole `installPath`):

```powershell
$relai = ((claude plugin list --json | ConvertFrom-Json) | Where-Object id -eq 'relai@relai' | Select-Object -First 1).installPath
```

Potem, w tym samym oknie, podgląd — niczego nie zapisuje:

```powershell
node "$relai\core\tools\relai-scope.js" status
```

Pokazuje projekty z markerem RelAI znalezione w historii sesji, planowane zmiany i pliki
`.worktreeinclude` do utworzenia. Projektu, którego tam nie ma, dopisz jako argument (pełna ścieżka
folderu, także przy `apply`). Przełączenie:

```powershell
node "$relai\core\tools\relai-scope.js" apply
```

Najpierw w każdym projekcie włącza zestaw lokalnie i dopisuje `.claude/settings.local.json` do
`.worktreeinclude` (żeby dostał go nowy worktree), na końcu wyłącza globalnie. Każdy krok trafia
do dziennika `~/.claude/relai/zasieg-pluginu.json`. Zmiana działa po `/reload-plugins` albo
w nowej sesji. Commit `.worktreeinclude` w projektach należy do Ciebie. Cofnięcie całości:

```powershell
node "$relai\core\tools\relai-scope.js" undo
```

**Nowy folder** włączasz w kokpicie `/relai-mods`: wiersz „RelAI w tym projekcie” → Włącz → Tak,
potem `/reload-plugins`. Bez kokpitu — w folderze projektu (`off` wyłącza):

```powershell
node "$relai\core\tools\relai-scope.js" on
```

`/relai-adopt`, „zacznijmy projekt” i `/relai-update` włączają RelAI w projekcie same. Sesję
otwierasz w korzeniu projektu: ustawienia lokalne są czytane z folderu sesji, więc w podfolderze
RelAI zostanie wyłączony.

Narzędzie uruchamia `claude` bez powłoki. Instalacja z npm daje `claude.cmd`, którego tak nie
uruchomi — wtedy dodaj opcję `--cli` z pełną ścieżką do pliku `.exe` albo `.js` Claude Code (plik
`.js` uruchamia bieżący Node). Gdy CLI brak, narzędzie niczego nie zapisuje i wypisuje polecenia
do wykonania ręcznie. Jeśli `claude plugin enable … --scope local` odpowie „is already enabled at
local scope”, wykonaj najpierw `disable` z tym samym zakresem, a potem `enable`.

**Cursor i Codex** instalują się inaczej (adapter per projekt, plugin z repozytorium) — instrukcja
krok po kroku i aktualizacja dla wszystkich trzech narzędzi: [docs/INSTALACJA.md](docs/INSTALACJA.md).
Po aktualizacji z wersji sprzed 5.0.0 projekt w Cursorze wymaga ponownego uruchomienia instalatora
z nowej ścieżki, a Codex pyta w `/hooks` o ponowną zgodę na hooki.

**Gdzie RelAI nie działa:** w claude.ai (czat w przeglądarce i w aplikacji) ani przez API Claude.
Pamięć projektu stoi na hookach, komendach i plikach w folderze projektu — tego tam nie ma, także
gdy skill wgrasz ręcznie jako Agent Skill.

**Masz już projekt?** `/relai-adopt` przenosi go na strukturę RelAI: najpierw pełny backup, potem
plan zmian do Twojej zgody; kod zostaje nietknięty.

## Zobacz, jak to działa

<p align="center">
  <a href="https://nowilus.github.io/relai/pl/wideo/"><img src="docs/zasoby/film/relai-film-kadr-pl.jpg" alt="Obejrzyj film o RelAI (1 min 33 s, z muzyką)" width="838"></a>
</p>

Film (1 min 33 s, z muzyką) pokazuje jeden dzień w projekcie: rano wystarczy jedno zdanie, żeby
wrócić do pracy, a wieczorem ustalenia zostają w plikach projektu. Wersja angielska:
[nowilus.github.io/relai/wideo](https://nowilus.github.io/relai/wideo/).

## Na co dzień

Trzy zdania wystarczą do większości pracy:

| Powiesz | Co się stanie |
|---|---|
| „kontynuujemy pracę" | RelAI uruchamia skrót startu (jedno polecenie zamiast czytania całych dokumentów), mówi, gdzie jesteśmy, i proponuje najbliższy krok |
| „sprawdź status" | krótki raport: stan, plany, otwarte ryzyka, zaległości w dokumentach |
| „kończymy na dziś" | dokumenty zsynchronizowane, wpis do dziennika, ryzyka odświeżone, propozycja commita |

„Przygotuj plan…" daje plan jako osobny dokument: warianty, ryzyka, etapy, przypadki brzegowe. Po
akceptacji plan jest zamrożony, a `/relai-stage` uruchamia kolejny etap — zawsze po Twoim „tak".

Szesnaście komend `/relai-*` to skróty rzadszych operacji (backup, audyt, przekazanie projektu,
optymalizator promptów, humanizacja tekstu, skan zależności…). Pełna lista: `/relai-help` albo [przewodnik](docs/PRZEWODNIK.md#komendy).
`/relai-security` skanuje zależności projektu Trivy i zapisuje znaleziska do ryzyk w dzienniku;
`/relai-security --full` robi pełny audyt kodu skillem `security-audit` od Cloudflare, po karcie
kosztu i Twoim „tak”.
W Claude Code komendy mają pełną nazwę `/relai:relai-<nazwa>`.

### Słownik rzemiosła (opcjonalny, od 4.2.0)

Skill `craft-anchors` pomaga przy grafikach, filmach, renderach i ekranach aplikacji: podsuwa modelowi
fachowe zwroty (światło, obiektyw, druk, ruch interfejsu) i kontrole przed oddaniem pracy. RelAI pyta
o niego raz, przy zakładaniu projektu albo w `/relai-update`. Później wystarczy zdanie:

| Powiesz | Co się stanie |
|---|---|
| „włącz słownik rzemiosła” | projekt dostaje kopię skilla; git jej nie widzi |
| „wyłącz słownik rzemiosła” | kopia znika; Twojego własnego skilla o tej nazwie RelAI nie rusza |

- **Claude Code:** po włączeniu wpisz `/reload-skills` albo zacznij nową sesję. Dalej skill włącza się
  sam (w pomiarze 36 na 36 próśb). To samo co zdania robi przycisk w zakładce „Pomoc” panelu.
  Gdy folder projektu jest repozytorium gita, RelAI dopisuje też jedną linię do `.worktreeinclude`,
  żeby nowy worktree z aplikacji miał skill od startu (od 4.2.1). Tę zmianę widać w gicie, a commit
  należy do Ciebie.
- **Codex:** widzi skill od następnej wiadomości i zwykle włącza go sam (15 na 18 próśb). Gdy tego nie
  zrobi, dopisz do prośby `$craft-anchors`.
- **Cursor:** niesprawdzone w Cursorze.

Zanim odinstalujesz RelAI, powiedz „wyłącz słownik rzemiosła” w każdym projekcie, który go ma. Kopia
nie znika razem z pluginem ani z adapterem Cursora; zostawioną usuwasz ręcznie, kasując katalog
`craft-anchors` w `.claude/skills/`, `.agents/skills/` albo `.cursor/skills/`.

## Panel w Claude Code (early access)

Dziewięć osobnych pluginów z tego samego marketplace działa w oknie Claude Code: cztery
pierwsze rysują RelAI, pięć kolejnych oszczędza tokeny (sekcja „Mody oszczędzania tokenów” niżej).
Działają na **modach**, czyli API Claude Code oznaczonym jako „early access”. To API może się
zmienić bez zapowiedzi i wtedy mod przestanie się ładować. Zmierzone na wersjach 2.1.293–2.1.295
(`relai-mods` na 2.1.308, mody oszczędzania na 2.1.325), na desktopie i w terminalu.

<p align="center">
  <img src="docs/zasoby/PANEL_RELAI/zrzuty/README_paski.webp" alt="Trzy paski nad polem wiadomości: plan z drogą etapów i etapem E1, dwóch pracujących agentów jako lis i sowa, pod nimi czas cache, limity, kontekst i koszt sesji" width="720"><br>
  <em>Trzy paski nad polem wiadomości: plan, agenci i cache (projekt pokazowy)</em>
</p>

<p align="center">
  <img src="docs/zasoby/PANEL_RELAI/zrzuty/README_koszty.webp" alt="Zakładka Koszty panelu: koszt sesji, udział pamięci podręcznej i wykres W czasie z kosztem każdego wywołania" width="720"><br>
  <em>Panel: na co poszły tokeny w tej sesji, wywołanie po wywołaniu</em>
</p>

<details>
<summary>Więcej zrzutów: komendy w kaflach i agenci sesji</summary>

<p align="center">
  <img src="docs/zasoby/PANEL_RELAI/zrzuty/README_komendy.webp" alt="Zakładka Komendy panelu: kafle poleceń w grupach Polecane teraz, Prowadzenie pracy, Wiedza o projekcie, Porządek i bezpieczeństwo, Mody" width="720">
</p>

<p align="center">
  <img src="docs/zasoby/PANEL_RELAI/zrzuty/README_agenci.webp" alt="Panel agentów: trzech zakończonych agentów na jednej drodze, każdy z zadaniem, modelem, liczbą kroków, kosztem i czasem" width="720">
</p>

</details>

| Plugin | Co pokazuje |
|---|---|
| `relai-panel` (0.28.2) | nad promptem: drogowskaz z nazwą folderu i gałęzią gita, a za nim plan jako kręty szlak etapów (dowolna ich liczba w jednym niskim rzędzie; kliknięcie etapu mówi obok, jak się nazywa i ile punktów ma za sobą), a za nim następny krok, gdy jest co zrobić: karta decyzji „Tak / Nie”, „Zaczynamy” przy karcie startu, „Otwórz E… obok” (gotowy etap w nowej sesji obok, na modelu z planu), „Commit i push” (wysyła polecenie do czatu, sam niczego nie zapisuje) albo inna sesja, która czeka na odpowiedź; `/relai-panel` otwiera panel z sześcioma zakładkami: „Teraz” (etap, punkty weryfikacji, główny przycisk, koszt, limit i zmienione dokumenty), Komendy (kafle szesnastu komend RelAI i dziesięciu poleceń modów; brakujący mod prowadzi do linii instalacji), Koszty (wydane, zaoszczędzone, limity planu, co zajmuje pamięć rozmowy, cennik), Dokumenty (zmienione od commita, z folderem pod nazwą, zmiany i treść), Mapa (plany, etapy, odnogi, przebiegi załogi; gotowy etap uruchomisz też stąd) i Pomoc (frazy, ściąga, mody). Na górze każdej stoi rysunek z jej danymi. Na desktopie start etapu z karty otwiera nową sesję aplikacji z komendą w polu — jeden Enter, a rozmowa, w której kliknąłeś, zostaje |
| `relai-progress` (0.11.0) | nad promptem: subagenci sesji jako rysowane postacie według roli; rozwinięty pasek dzieli ich na pracujących, skończonych i przerwanych, a o wybranym mówi: model, czas, kroki, kontekst i koszt. `/relai-agents` otwiera panel z tymi samymi postaciami, zadaniem i każdym krokiem; przy wielu agentach otwiera go też „+N” na pasku |
| `relai-cache-keeper` (0.18.0) | nad promptem sześć rysowanych obiektów: stoper z czasem cache promptu, fiolki limitu 5 h, limitu tygodnia i kontekstu, budzik z czasem do resetu i moneta z kosztem sesji. Płyn pokazuje, ile zostało, liczba stoi obok, pełne słowa są w dymku aplikacji, a słój kontekstu pokazuje drogę do auto-compactu: pusty znaczy, że kompaktowanie rusza zaraz (z `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE`). Mod podpowiada, kiedy nowa sesja się zwróci (`/cache` pokazuje rachunek). Limit planu: progi 5 h (90 %) i tygodnia (98 %) z podpisem przy fiolce, karta „pracuję dalej / zapisz pracę” po turze ponad progiem, a po resecie „Wznów pracę” — czysty czat od pliku wznowienia. Progi zmieniasz w panelu, zakładka Koszty |
| `relai-mods` (0.7.0) | `/relai-mods` otwiera kokpit modów, pluginów i hooków z `settings.json` tej maszyny, czytany z dysku: przełącznik włącza albo wyłącza plugin przez `claude plugin` z PATH, a Przeładuj w terminalu przeładowuje od razu, na desktopie prosi o wpisanie `/reload-plugins`. Hooki, pluginy z polityki i sam kokpit mają kłódkę. Wiersz „RelAI w tym projekcie” nad listą włącza albo wyłącza RelAI i trzy dodatki w folderze sesji (`claude plugin … --scope local`, po karcie „Tak / Nie”) i dopisuje `.claude/settings.local.json` do `.worktreeinclude` — to jedyny plik, który kokpit zapisuje sam. Przycisk „Posprzątaj” (od 0.7.0, z `relai` 5.0.0) usuwa po karcie „Tak / Nie” wpisy instalacji pluginów RelAI w folderach, których już nie ma |
| `relai-input-router` (0.5.0) | duży plik, PDF albo wynik konektora najpierw czyta tańszy model pomocniczy; Claude dostaje notatki z numerami linii i ścieżkę do pełnego tekstu. Pliki procesu RelAI, instrukcje, sekrety, obrazy i błędy idą zawsze w całości |
| `relai-browser` (0.2.0) | zrzuty i obrazy z narzędzi są zmniejszane, zanim Claude je przeczyta; współrzędne kliknięć przeliczone |
| `relai-model-router` (0.4.0) | przed startem subagenta sędzia (Haiku) wybiera najtańszy model, który zadanie udźwignie; model wskazany przez kogoś zmienia się tylko po karcie, a `/relai-crew` dostaje jedną kartę dla całej załogi |
| `relai-effort` (0.5.0) | przy poleceniu od 600 znaków i na starcie etapu podpowiada poziom `/effort`: karta z wyborem „ta odpowiedź / cała sesja / zostaw / nie pytaj”, która po 3 minutach znika bez zmian, albo tryb automatyczny. Krótkich wiadomości nie ocenia |
| `relai-research` (0.2.0) | `/relai-research` bada pytanie w sieci: tryb quick czyta strony sam i cytuje tylko przeczytane, deep rozdziela pytanie na części dla agentów z samymi narzędziami web |

Paski i panel idą same za wyglądem aplikacji, jasnym albo ciemnym: tekst i ramki w kolorach
narzędzia, a rysunki mają obie palety. Przełączać niczego nie trzeba. Panel i trzy paski mówią
językiem projektu: po polsku albo po angielsku.

Każda zmiana stanu z panelu (start etapu, sprzątanie, aktualizacja) idzie przez kartę „Tak / Nie”.
Panel nie woła modelu. Jedyny ruch sieciowy we wszystkich czterech to odczyt strony cennika Anthropic, i to
dopiero po „Tak” na karcie aktualizacji cennika. W podziale okna (dwie albo trzy sesje obok
siebie, także jedna nad drugą) każda sesja ma własne paski i własny `/relai-panel`. Etap
uruchomiony z karty w nowej sesji możesz więc otworzyć obok bieżącej rozmowy (przeciągnij ją
z paska bocznego na krawędź okna albo w menu sesji wybierz Open in → Split view). Każda z nich
pokazuje swój plan, postęp i koszt. Instalacja: po komendach z „Instalacji” powyżej, każdy
plugin osobno:

```bash
claude plugin install relai-panel@relai
```

```bash
claude plugin install relai-progress@relai
```

```bash
claude plugin install relai-cache-keeper@relai
```

```bash
claude plugin install relai-mods@relai
```

Potem uruchom aplikację ponownie. Poza projektem RelAI paski milczą.

## Mody oszczędzania tokenów

Pięć ostatnich modów z tabeli wyżej (`relai-input-router`, `relai-browser`, `relai-model-router`,
`relai-effort`, `relai-research`) zmniejsza to, co Claude czyta albo na czym pracuje; zmierzone
na żywo na 2.1.325.

Każdy mod pyta **raz na projekt** o zgodę na wysyłanie treści do modelu pomocniczego (wiersz
„Mody oszczędzania” w `docs/USTAWIENIA.md`); po odmowie jest bierny. Tekst z sekretem znalezionym
przez skaner RelAI nie trafia do pomocnika. Każdy mod śpi, gdy włączony jest jego odpowiednik
z marketplace `token-saving-mods`. Zysk i koszt pomocników trafiają do rejestru
`~/.claude/relai/oszczednosci/rejestr/`, a część „Zaoszczędzone” zakładki Koszty w panelu pokazuje je co do
tokena — zmierzone osobno od szacowanego. Każdy z tych modów ma też własny panel: otwiera go jego
komenda z dopiskiem `pane`, na przykład `/relai-effort pane`. Szczegóły: README każdego modu.

```bash
claude plugin install relai-input-router@relai
```

```bash
claude plugin install relai-browser@relai
```

```bash
claude plugin install relai-model-router@relai
```

```bash
claude plugin install relai-effort@relai
```

```bash
claude plugin install relai-research@relai
```

## Zanim zaczniesz: jakość zależy od modelu

RelAI to w większości instrukcje dla modelu. Kryterium odbioru są modele klasy **`strong`**
i **`balanced`** z listy narzędzia (dziś w Claude Code: Opus 5.6, Fable 5.2, Sonnet 5.6). Na słabszych
modelach pamięć projektu zostaje w plikach, a sygnały startu niesie hook, ale procedury bywają
niepełne — rytuał skrócony, skill niewyzwolony. Adopcję istniejącego projektu i etapy planu
prowadź na modelu `strong`.

## Co pilnuje tylko Claude Code

Twarde mechanizmy to **hooki** — skrypty uruchamiane przez narzędzie, nie przez model. Claude Code
ma ich piętnaście; Cursor i Codex po części. Tam, gdzie hooka nie ma, zasada stoi wyłącznie na
pamięci modelu — reguła w kontekście, bez blokady.

| Hook Claude Code | Co robi | Cursor | Codex |
|---|---|---|---|
| `secret-scanner` | blokuje zapis klucza do pliku śledzonego przez gita i polecenie powłoki z kluczem | hook | hook |
| `bash-guard` | ostrzega przed poleceniem powłoki, które łamie regułę projektu: gołe `cd`, `sed -i` na dokumencie, backslash w `node -e` albo heredoku, `/tmp/` z Node, pełny zestaw testów bez decyzji zakresu (od 3.11.0) | brak | hook `test-guard` (tylko testy; po aktualizacji raz zaufać w przeglądzie hooków) |
| `config-protection` | zmiana reguł projektu lub ustawień wraca jako pytanie; konfiguracja produkcyjna wymaga kopii stanu | reguła | tylko pamięć modelu |
| `session-context` | na starcie: data, rytuał startu, wersja, sygnały wymagające reakcji, zakres testów i jednorazowe pytanie o mapę testów (od 3.11.0) | hook | hook |
| `doc-sync-reminder` | zmiana kodu bez wpisu do dziennika kończy się przypomnieniem | reguła | przypomnienie na końcu sesji |
| `journal-signature` | pilnuje formatu podpisu wpisu dziennika | tylko pamięć modelu | tylko pamięć modelu |
| `profile-rules` | pierwszy plik kodu, ekran czy wdrożenie tworzy właściwy dokument | reguła | tylko pamięć modelu |
| `prompt-mode` | tryb ciągły optymalizatora promptów i jego pytanie o zgodę | brak trybu | brak trybu |
| `humanize-continuous` | tryb ciągły `/relai-humanize` w zakresach wybranych przez Ciebie | brak trybu | brak trybu |
| `session-title` | nowa sesja zaczęta frazą „kontynuujemy pracę” albo komendą etapu dostaje tytuł planu i etapu zamiast samej frazy | brak | brak |
| `lockfile-scan` | zmiana pliku blokady albo instalacja paczek uruchamia szybki skan Trivy; notka tylko przy nowym CRITICAL/HIGH | brak | hook (po komendzie instalacji) |
| `quality-gate` | `tsc` i eslint po edycji, gdy projekt je ma | brak | brak |
| `console-log-warn` | ostrzega o `console.log` w zapisanym pliku | brak | brak |
| `design-quality-check` | sygnalizuje odstępstwo od `docs/DESIGN.md` | brak | brak |
| `auto-format` | Prettier na zmienionych plikach, gdy projekt go ma | brak | brak |

Poza projektem RelAI każdy hook milczy. Commit z sekretem zatrzymuje w każdym narzędziu opcjonalny
gitowy pre-commit — [przewodnik](docs/PRZEWODNIK.md#skan-sekretów-przy-commicie-opcjonalny-poza-harnessem).

## Słowniczek

| Pojęcie | Znaczy |
|---|---|
| **hook** | skrypt, który narzędzie uruchamia samo przy zdarzeniu (start sesji, zapis pliku) — działa bez względu na to, co pamięta model |
| **skill** | plik z procedurą, który model wczytuje, gdy temat rozmowy do niego pasuje |
| **etap** | część planu wykonywana w jednej świeżej sesji według gotowego promptu |
| **aneks** | datowana zmiana zamrożonego planu — plan nie jest przepisywany po cichu |
| **odnoga** | boczny wątek odłożony z etapu na osobną kartę z promptem dla świeżej sesji (`/relai-branch`) |
| **rotacja** | przeniesienie najstarszej historii z dziennika czy lekcji do `docs/archiwum/` — w całości, z linkiem |
| **D-NN** | numer decyzji w `docs/DECYZJE.md` (np. D-90); decyzja zamrożona nie wraca jako propozycja |
| **L-NNNN** | numer lekcji w `docs/LEKCJE.md` — Twojej korekty zapisanej jako zasada pracy |

## Dalej

- [Plan panelu Codeksa](docs/plany/PANEL_CODEX/PLAN.html) — pełny zakres GUI, tokenów i kosztów;
  osobny plan do akceptacji, realizowany po PANEL_CLAUDE.
- [Przewodnik](docs/PRZEWODNIK.md) — co RelAI robi i czego nie robi, komendy, plany, dowody działania,
  struktura repozytorium, konwencje hooków.
- [Instalacja i aktualizacja](docs/INSTALACJA.md) — Claude Code, Cursor, Codex.
- [Przenośność](docs/PRZENOSNOSC.md) — co Cursor i Codex realnie dają.
- [Zgodność z innymi pluginami](docs/ZGODNOSC.md) — co prowadzi RelAI, co zostawia innym i co zrobić
  z regułami, które mówią co innego.
- [Wywiad o panelu wizualnym](docs/zasoby/PANEL_RELAI/WYWIAD.md) — uzgodnione wymagania nowego
  obszaru rozwoju, przed przygotowaniem i akceptacją planu.

<details>
<summary><strong>English summary</strong></summary>

RelAI is a documentation-first process framework for Claude Code, Cursor and Codex. Your project's
state, decisions, lessons and plans live in plain Markdown files next to the code, so every new
session starts by reading where the work actually is. Install with
`claude plugin marketplace add nowilus/relai` and `claude plugin install relai@relai`, open a project
folder and say "start project". Documentation is generated in the project's language, and the panel and
its three bars speak it too (Polish or English); this README and the plugin's own docs are Polish.

</details>

## Feedback

RelAI jest po pilotażu, ale przed spotkaniem z cudzymi nawykami pracy — i to jest teraz
najciekawsza część. Jeśli coś nie zadziałało, zadziałało inaczej niż się spodziewałeś albo
przeszkadzało: **nowakowskilukasznl@gmail.com**.

Najbardziej przydatne zgłoszenie zawiera wersję pluginu (`docs/USTAWIENIA.md` w Twoim projekcie),
model, na którym pracowałeś, oraz to, co miało się stać i co się stało zamiast tego.

## Licencja

MIT — patrz [LICENSE](LICENSE). Używaj, zmieniaj, wdrażaj u siebie, także komercyjnie. Bez żadnej
gwarancji.

Reguły `/relai-humanize` pochodzą z pluginu Humanizer (Siqi Chen, licencja MIT) — pliki, które
z nich korzystają, i pełny tekst licencji źródła: [nota](plugin/core/humanize/LICENSE-humanizer.md).

Pełny audyt `/relai-security --full` korzysta ze skilla `security-audit` od Cloudflare (licencja
MIT), dołączonego bez zmian jako kopia przypiętego commitu w
`plugin/adapters/claude-code/skills/security-audit/` — lista plików kopii, źródło i pełny tekst licencji:
[nota](plugin/adapters/claude-code/skills/security-audit/RELAI-NOTICE.md).
