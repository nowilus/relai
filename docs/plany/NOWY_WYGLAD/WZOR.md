# WZÓR — wygląd panelu wybierany w E1

Plan: [PLAN.html](PLAN.html) · Etap: E1 · Stan: **wybrany 2026-12-23: Szlak**

Wzór powstał w próbnym modzie `relai-wzor-sceny`, poza repozytorium. Kod i zrzuty leżą w `WZOR/`.

## Runda 1 — 2026-12-23

**Pokazane:** trzy sceny (Teraz, Koszty, Dokumenty), pod nimi kafle, listy i sekcje z elementów aplikacji, przyciski
rysowane jak w paskach.

**Uwagi Łukasza, dosłownie:**

> No dobra, no ogólnie możesz sobie zrobić screeny. Powiem szczerze, że jeżeli chodzi o same animacje, jeżeli chodzi o
> same ikony i tak dalej, no to one są dedykowane jakby pod te panele above text. Natomiast tutaj chciałbym, żeby kodeks
> wygenerował nam różne inne warianty, które będą potrzebne pod wszystkie funkcjonalności panelu. No i chciałbym też, te
> przyciski są spoko, te tak, nie zostaw, wróć do etapu pierwszego, jakby to wszystko jest fajne, bo to jest spójne.
> Ikony, jakoś te grafiki, no jakby no też przeniosłeś, więc jakby są spójne. Natomiast te wszystkie sekcje, te jakieś
> takie kafelki, czcionki, jakieś tam, nie wiem, linki, tak, hrefy takie przenoszące jak te koszty na ekranie teraz,
> w zakładce na przykład koszt tej sesji albo limit 5 godzin. No jakby to wszystko musimy jakby zamakietować od nowa na
> takiej samej zasadzie, jak to robiliśmy przy paskach, gdzie po prostu pokazujesz mi swoje możliwości, popisujesz się,
> pokazujesz, nie wiem, 5 alternatyw, jakiegoś takiego właśnie, taki panel do tweakowania, czyli do zmieniania tych
> różnych wariantów gdzieś tam na górze, do przełączania na tym panelu, żeby zupełnie mi się zmieniały wyglądy tych
> wszystkich sekcji, tych kafelków, tych, nie wiem, no bo na przykład tak jak mamy teraz na zakładce koszty, te, nie
> wiem, etapy w tej sesji, czy modele w projekcie, no to te wszystkie rzeczy wyglądają mega słabo, jakby to wszystko
> musi być takie interaktywne, dopasowane, musi być to fajne, tak samo właśnie na dokumentach, także no tak jak
> robiliśmy to dokładnie przy sprawdzaniu nowego panelu z planem, nowego panelu, znaczy tego above text panelu, tego
> moda. Tak samo jak robiliśmy ten nowy cache ze wszystkimi ikonami, sprawdzaliśmy mnóstwo różnych wariantów, tak samo
> tutaj musimy to zrobić. Także chciałbym, żebyś tak samo jak to robiłeś wtedy z kodeksem, zlecając mu, tylko jakby
> wiesz, w tej drugiej wersji, gdzie zlecałeś mu po prostu wytworzenie tych ikon, a nie, że przepalałeś mu w jednej
> prośbie pół sesji 5-godzinnej, tylko jakby proś go o same wygenerowanie obrazów. No i chcę, żebyś właśnie te takie
> interaktywne SVG zrobił, no i żebyś mnie zaskoczył, żebyś pokazał swoje możliwości, żebyś właśnie wszystko zrobił
> w takiej stylistyce właśnie, którą mamy teraz na tych panelach above text, no ale dedykowane pod panel i pod wszystkie
> funkcjonalności w panelu, które są, pod wszystkie sekcje, i tak naprawdę wszystkie funkcje, które ma spełniać panel,
> muszą być dedykowane ikony. Tak samo jeżeli chodzi o jakieś tam animacje, przejścia, sekcje, obwódki, no wszystko
> powinno być dostosowane, żeby było spójne z tymi panelami, modami above text.

**Co z tego wynika:**

| Element | Decyzja |
|---|---|
| Sceny i ikony przeniesione z pasków | zostają |
| Przyciski „Tak”, „Nie, zostaw”, „Wróć do etapu…” | zostają |
| Kafle, sekcje, listy, odnośniki, pismo pod sceną | odrzucone, powstają od nowa w pięciu odmianach |
| Ikony funkcji i sekcji panelu | 48 nowych z czterech arkuszy Codeksa |

## Runda 2 — 2026-12-23

**Do wyboru, przełączane na górze panelu:**

| Odmiana | Kafel | Lista | Nagłówek sekcji |
|---|---|---|---|
| Półka | rzecz stoi na desce | deska pod wierszem jest miarą udziału | drewniana tabliczka |
| Karteczki | wycięta kartka na taśmie | udział zakreślony mazakiem | papierowa wstążka |
| Drogowskazy | deska ze strzałką na słupku | długość deski jest miarą udziału | żółta tablica |
| Fiolki | szklane naczynie, płyn pokazuje poziom | naczynie leżące, płyn jest miarą udziału | kapsułka |
| Szlak | przystanek na drodze | przebyta droga z chorągiewką jest miarą udziału | kamień milowy |

Do tego dwa przełączniki: barwy żywe albo spokojne, ikony mniejsze albo większe.

**Pomiar na najcięższych danych** (16 etapów, 12 agentów, 40 zmienionych dokumentów, sześć szerokości od 31 do 94 kolumn,
pięć odmian):

| Miara | Najwięcej | Granica |
|---|---|---|
| Znaki na zakładkę, bez przełącznika odmian | 231 912 | 280 000 |
| Znaki na jeden rysunek | 82 967 | 131 072 |
| Waga drzewa | 589 | 1 200 |
| Kontrast słów, 744 pary barw | najniższy 4,53 : 1 | 4,5 : 1 |

Liczby pochodzą z `claude plugin test` próbnego moda i z `WZOR/narzedzia/kontrast.mjs`. W rundzie 1 dane
„najcięższe” miały przez pomyłkę zero zmienionych dokumentów, więc tamten pomiar zakładki Dokumenty był zaniżony. Ten jest
po poprawce.

**Szerokość kolumny:** w aplikacji z Claude Code 2.1.355 kolumna panelu ma 7,5 px CSS (438 px przy 58 kolumnach, pomiar
przez UI Automation), a nie 8,2 px z P-024. Pojedynczy rysunek aplikacja po cichu zmniejsza do szerokości panelu, ale
dwa kafle w rzędzie wychodzą wtedy za krawędź.

## Wybór — 2026-12-23

Na pytanie „Która odmiana jest najbliżej?” Łukasz odpowiedział dosłownie:

> szlak

| Ustawienie | Wartość | Skąd |
|---|---|---|
| Odmiana | Szlak | odpowiedź Łukasza |
| Barwy | spokojne | tak zostawił próbny panel, odczytane ze zrzutu |
| Ikony | mniejsze | tak zostawił próbny panel, odczytane ze zrzutu |

Po wyborze poprawiona została jedna rzecz: droga zaczyna się na pierwszym przystanku, bez urwanego kawałka nad nim.

## Pomiar w aplikacji — 2026-12-23

Claude Code 2.1.355, wygląd ciemny, odmiana Szlak. Prostokąty rysunków odczytane przez UI Automation; usterka to rysunek
za krawędzią albo dwa rysunki nachodzące na siebie częściowo.

| Co | Wynik |
|---|---|
| Sześć szerokości (31, 46, 54, 60, 67, 94 kolumny) i własna szerokość panelu, cztery zakładki | 28 układów, 0 usterek |
| Pytanie przy 31 kolumnach | „Tak” kończy się na 318 px, „Nie, zostaw” na 346 px; panel ma 1060 px, bez przewijania |
| Najcięższe dane, trzy zakładki | 0 usterek |
| Drugi projekt, z planem | 0 usterek |
| Trzeci projekt, bez planu | 0 usterek, widać „Nie ma planu” i „Przygotuj plan…” |
| Ruch poza zgodą systemu na ruch | 0 z 188 rysunków |

Przy 94 kolumnach panel był węższy niż ta szerokość, więc układ potwierdzają prostokąty, a obraz z prawej strony jest
ucięty. Jasny wygląd i stan pod kursorem sprawdzone poza aplikacją, na drzewie zwróconym przez mod i narysowanym w Edge.

## Progi

| Element | Próg w px CSS | Co się dzieje |
|---|---|---|
| Scena | od 420 / od 300 / od 200 | wysokość 100 / 84 / 66 px; poniżej 200 px sceny nie ma |
| Kafle | od 400 | dwa w rzędzie, niżej jeden |
| Komendy | od 640 / od 400 | trzy / dwie w rzędzie, niżej jedna |
| Karta etapu | poniżej 320 | mniejsza ikona i tytuł 15 px zamiast 18 px |
| Ikona | do 34 px, a w listach i siatkach zawsze | wersja uproszczona |
| Słowa w kaflu | brak miejsca | najpierw mniejsze pismo, potem wielokropek |
| Lista dokumentów | 6 wierszy | „Pokaż więcej” rozwija do 12 |
| Grupy komend | — | „Polecane teraz” zawsze, z pozostałych otwarta jest jedna naraz |

## Materiał dla E2 i dla E5–E6 panelu

- **Kod:** [WZOR/kod/](WZOR/kod/). `kit.mjs` to pióro, barwy i podstawy, `looks.mjs` rysuje elementy, `pieces.tsx` składa je
  w drzewo, `view.tsx` układa zakładki, `scene.mjs` rysuje sceny. `road.mjs` tylko odsyła do `plan-road.ts` panelu.
  E2 przenosi samą odmianę `trail`; pozostałe cztery i przełącznik zostają we wzorze.
- **Ikony:** cztery arkusze `panel-1.webp` do `panel-4.webp` w `docs/zasoby/PANEL_RELAI/GRAFIKI/`, kształty w
  `WZOR/kod/iconart.mjs` (48 pełnych i 48 uproszczonych). Parametry zamiany: pełne 16 kolorów, 240 jednostek, `eps` 5,2,
  `minArea` 800; uproszczone 13 kolorów, 120 jednostek, `eps` 8, `minArea` 2000. E2 dopisał je do `wektor.mjs`.
  Dopisek z E2 (2026-12-24): te kształty wychodzą tylko z oryginalnych plików PNG Codeksa, zmniejszonych do wysokości
  720 px. Pliki WebP w repo są zapisane stratnie i dają inne kształty.
- **Zrzuty** (dane testowe): [ciemny](WZOR/zrzuty/szlak-ciemny.webp), [jasny](WZOR/zrzuty/szlak-jasny.webp),
  [pod kursorem](WZOR/zrzuty/szlak-pod-kursorem.webp), [Komendy w aplikacji](WZOR/zrzuty/szlak-w-aplikacji-komendy.webp).
- **Narzędzia:** [WZOR/narzedzia/](WZOR/narzedzia/). `pomiar.ps1` mierzy prostokąty w aplikacji i robi zrzuty, `foto.ps1`
  robi jeden zrzut panelu, `kontrast.mjs` liczy pary barw, `drzewo-html.mjs` rysuje drzewo z testu poza aplikacją,
  `arkusze.mjs` ma treść czterech zleceń dla Codeksa. Panel rozpoznają po przycisku „Teraz”. Z E2 doszły: `podglad.mjs`
  (strona ze wszystkimi scenami i częściami przy czterech szerokościach, do otwarcia w Edge), `panel-foto.ps1` (zrzuty
  zakładek panelu w aplikacji) i `zamkniecie.mjs` (pełny zestaw testów na zamknięcie etapu, z zapisem wyników).
- **Reguły silnika, które kształtują kod (P-094):** w `Button` nie wolno niczego odsłaniać, więc rysunek i światło leżą w `Box`
  z kluczem, a przezroczysty `Button` na wierzchu. Odsłaniany `Box` nie ma własnego klucza. Lista to jeden rysunek
  z polami na wierzchu, bo litery i ikony zapisane raz mieszczą ją w granicy znaków.
- **Terminal i 2.1.295:** każdy element ma wersję tekstową. Gdy rysunku nie da się pokazać, scena staje się zdaniem z tymi
  samymi danymi. Próbny mod pokazuje panel tylko w aplikacji, więc terminal sprawdza E2.
- **Cena rysowanych list:** nazw i ścieżek w wierszu nie da się zaznaczyć, choć sekcja 5 planu tego chciała. Pełna ścieżka
  ma więc stać zwykłym tekstem w otwartym dokumencie, nad podglądem; opis dla czytnika ekranu wiersz już ma.
- **Do zrobienia w E2:** podgląd dokumentu ma jeszcze ramkę aplikacji zamiast ramki Szlaku; stałą 8,2 px z P-024 trzeba
  zmierzyć ponownie i poprawić tam, gdzie liczy szerokość rysunku.
