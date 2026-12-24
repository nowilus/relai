# relai-planning — plan główny w HTML i nadpisanie lokalne szablonu

Plik doczytywany skilla `relai-planning`. Otwierasz go, gdy plan główny powstaje w formacie HTML (odpowiedź z Kroku 3 albo ustawienie projektu) — przed skopiowaniem szablonu — oraz gdy człowiek chce zmienić styl planów HTML.

## Plan główny w HTML (D-32)

W HTML powstaje **wyłącznie plan główny**. `STATUS.md`, prompty etapowe i MINIPLAN-y zostają
w Markdown — HTML jest dla ludzi, Markdown dla agentów.

### Skąd bierzesz szablon — kolejność jest wiążąca

1. **`docs/zasoby/HTML_PLAN/`** — lokalne nadpisanie projektu (D-62). Istnieje → używasz go
   i nie zaglądasz dalej. **Lokalne ma zawsze pierwszeństwo.**
2. **`.claude/relai/templates/HTML_PLAN/`** — kopia z pluginu, utrzymywana przez hook
   `session-context`.
3. Nie ma ani jednego → powiedz to wprost i poproś o uruchomienie sesji z `--add-dir` na katalog
   pluginu. **Nie improwizujesz własnego HTML-a** — plan ma wyglądać tak samo w każdym projekcie.

`komponenty.html` i `zbuduj.js` bierzesz z tej samej lokalizacji co szablon. Lokalny `szablon.html`
bez ciągu `{{RYSUNKI}}` jest sprzed wyglądu „Szlak”: dalej go używasz, a w podsumowaniu planu mówisz
jedno zdanie, że RelAI ma nowy wygląd planów. Nie pytasz i niczego nie zapisujesz.

### Procedura — siedem kroków

Pełny opis: `.claude/relai/templates/SPEC_PLAN_HTML.md`. Przebieg wypisany tutaj, bo odesłanie
do pliku bywa pomijane (L-0011):

1. **Skopiuj** `szablon.html` do `docs/plany/<TEMAT>/PLAN.html`.
2. **Wypełnij znaczniki nagłówkowe:** `{{JEZYK}}`, `{{TYTUL}}`, `{{PODTYTUL}}`, `{{DATA}}`,
   `{{STATUS}}`, `{{LICZBA_ETAPOW}}`, `{{PRACOCHLONNOSC}}`, `{{MODEL_WYKONAWCZY}}`, `{{PODPIS}}`,
   `{{TEMAT_PLANU}}`.
3. **Wstaw szlak etapów** (komponent 13) w miejsce komentarza `<!--{{SZLAK_ETAPOW}}-->`: po jednym
   przystanku na etap, pierwszy z klasą `gotowy`, każdy prowadzi do wiersza tabeli etapów (`#e1`).
4. **Wypełnij `{{SEKCJA_1}}`…`{{SEKCJA_10}}`** treścią wg `SPEC_PLAN.md`, składając ją z gotowych
   fragmentów z `komponenty.html` — **bierzesz tylko te, które ten plan potrzebuje**. Sekcja 6 to
   `<table class="etapy">`. `{{SZEPT_N}}` to półzdanie obok nagłówka sekcji. Znaki `&`, `<` i `>`
   w treści zapisujesz jako `&amp;`, `&lt;` i `&gt;` (w atrybucie także `"` jako `&quot;`). Rysunek wstawiasz nazwą z listy
   w `SPEC_PLAN_HTML.md`; pliku `rysunki.html` nie czytasz.
5. **Symulator** — tylko gdy plan zawiera wyliczenia. Ma je: wklejasz komponent 10 (karta pól)
   i komponent 12 (skrypt) w miejsce `/*{{SKRYPT_SYMULATORA}}*/`, po czym wypełniasz znaczniki,
   które razem z nimi przyszły. Nie ma: **nie wklejasz nic i nie wypełniasz niczego** — znacznik
   zostawiasz nietknięty, builder usunie go po cichu. Żadnych wartości pustych.
6. **Uruchom builder:** `node <katalog szablonu>/zbuduj.js docs/plany/<TEMAT>/PLAN.html`. Osadza
   pismo i użyte rysunki, sprząta nietknięte znaczniki opcjonalne i **kończy kodem 1, gdy został
   niewypełniony znacznik albo nazwa rysunku, której nie ma** — to błąd, nie ostrzeżenie. Kod 2 to
   złe wywołanie albo niepełna kopia szablonu. Po aneksie z nowym rysunkiem uruchamiasz go ponownie.
7. **Otwórz plik i sprawdź**, że symulator liczy, bloki się zwijają i strona nie przewija się
   w poziomie. Bez tego kroku plan nie jest gotowy.

Zakazy nośnika (pełna lista w `SPEC_PLAN_HTML.md`): zero żądań sieciowych, zero fioletu i poświaty,
zero emoji, zero animacji ozdobnych — w szczególności **żadnej kropki wędrującej po diagramie** —
i zero barw wpisanych na stałe w treści: diagram bierze je z klas, bo plan ma jasny i ciemny wygląd.
Obsługa `prefers-reduced-motion` jest w szablonie; nie usuwasz jej.

---

## Nadpisanie lokalne szablonu (D-62)

Projekt może mieć **własną wersję szablonu HTML**, która wygrywa z wersją z pluginu.

**Pytanie pada raz na projekt**, po pokazaniu **pierwszego** wygenerowanego planu HTML — wtedy,
gdy użytkownik ma plik przed oczami i wie, o czym decyduje. Zanim zapytasz, sprawdź w
`docs/USTAWIENIA.md` wiersz „Szablon planu HTML" i warstwę globalną; jest odpowiedź → **nie
pytasz** (L-0006). To pytanie **nie należy** do jednego wywołania z Kroku 3 i nie łamie zakazu
pytania po wygenerowaniu planu: tamten zakaz dotyczy pytań o rodzaj, format i model, bez których
planu nie da się napisać.

Odpowiedź „zostawiam domyślny" też zapisujesz — inaczej pytanie wróci przy następnym planie.

Zmiana stylu — kolejno:

1. **Skopiuj całe drzewo** `.claude/relai/templates/HTML_PLAN/` do `docs/zasoby/HTML_PLAN/`
   (szablon, komponenty, `rysunki.html`, `zbuduj.js`, a z `fonty/` pliki `nunito*` — bez pisma
   i rysunków builder nie ma czego osadzić; inne pliki pisma to resztki po starszej wersji).
2. **Zmień wygląd wyłącznie przez tokeny w `:root`** w `docs/zasoby/HTML_PLAN/szablon.html` —
   kolory w obu blokach (jasny i ciemny), promienie, kroje. Barwę pionowej drogi zmieniasz też
   w obrazie `--droga-pion`. Nie dopisujesz reguł CSS pod konkretny plan; przy następnej zmianie
   szablonu nikt nie odgadnie, co było celowe.
3. **Dopisz wiersz do `docs/USTAWIENIA.md`** z dzisiejszą datą: czego dotyczy („Szablon planu
   HTML"), decyzja („nadpisanie lokalne w `docs/zasoby/HTML_PLAN/`, ma pierwszeństwo przed wersją
   z pluginu") — plus jednym półzdaniem, co zmieniono. **Ten zapis przechodzi przez hook
   `config-protection`**, który zażąda potwierdzenia — to jest w porządku, bo użytkownik przed
   chwilą zgodził się na zmianę stylu. Zapisu **nie odpuszczasz po cichu**: bez wiersza pytanie
   wróci przy następnym planie (L-0006). Blokada bez możliwości potwierdzenia (np. sesja
   nieinteraktywna) → powiedz wprost, że wiersz czeka na dopisanie, i pokaż jego treść.
4. **Przegeneruj plan** z lokalnej kopii, żeby użytkownik zobaczył efekt w tej samej turze.

Od tej chwili **każdy** plan HTML w tym projekcie powstaje z `docs/zasoby/HTML_PLAN/`, także po
aktualizacji pluginu.

### Dlaczego `docs/zasoby/`, a nie `.claude/relai/`

`.claude/relai/` jest **cache'em pluginu**: hook `session-context` nadpisuje tam pliki przy każdym
starcie sesji, a `.gitignore` z `*` trzyma cały katalog poza repozytorium. Nadpisanie schowane
w cache'u przeżyłoby aktualizację pluginu (hook pisze tylko do `.claude/relai/templates/`), ale zniknęłoby przy
klonowaniu repo, na drugiej maszynie i u współpracownika — a to jest świadoma decyzja projektu,
nie plik tymczasowy. `docs/zasoby/` jest w repo (D-11, D-24), wchodzi do backupu i jest widoczne
w diffie. Dlatego nadpisanie mieszka tam (mitygacja R6).
