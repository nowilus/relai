# Reguły strony RelAI (Linear + Raycast + Notion, zmierzone 2026-12-28)

## Skąd co bierzemy
- Linear: para „nagłówek jasny, dalszy ciąg szary”, spokój, stany bez teatru, najechanie natychmiast, zejście 150 ms.
- Raycast: jedna mocna wstęga koloru na ciemnym tle, karty z żywym wnętrzem, wciśnięcie `scale(.98)`.
- Notion: rysunek w środku schematu, drobne kroki 180–320 ms w oknie produktu, krzywa `.22,1,.36,1`.

## Litery (Nunito)
| Rola | Rozmiar / wiersz | Grubość | Światło |
|---|---|---|---|
| h1 | 42–80 / 1,02 | 800 | −.035em |
| h2 | 33–54 / 1,08 | 800 | −.03em |
| h3 karty | 22 / 28 | 800 | −.01em |
| wstęp | 18–21 / 1,5 | 500 | 0 |
| tekst | 17 / 26 | 500 | 0 |
| drobny | 15 / 22 | 600 | 0 |
Nic poniżej 15 px (na telefonie też). Wiersz tekstu do 62 znaków.

## Odstępy
Skala 4, 8, 12, 16, 24, 32, 48, 64, 96, 144. Sekcja: 144 px między sekcjami (telefon 88). Nagłówek → treść 56 (telefon 32).
Wnętrze karty 32 (telefon 20). Szpara siatki 20 (telefon 16). Szerokość 1240, brzeg 24 (telefon 16).

## Promienie
Pole i mały guzik 11, guzik 14, karta 20, duża karta i okno 24. Element w karcie ma promień mniejszy o jej wnętrze.

## Stany
- Najechanie: natychmiast (0 ms), zejście 150 ms. Zmienia się tło albo kolor, nigdy położenie karty.
- Wciśnięcie: `scale(.98)` w 100 ms.
- Fokus z klawiatury: obwódka 2 px niebieska (`--fokus`), odstęp 3 px, wszędzie ta sama; pomarańczowa znaczy „zaznaczone”.
- Wybrane: obwódka i znak, nigdy sam kolor.
- Cel dotyku co najmniej 44 px.

## Ruch
- Krzywe: wejście `cubic-bezier(.22,1,.36,1)`, zmiana stanu `cubic-bezier(.25,.46,.45,.94)`.
- Czasy: stan 150, krok w rysunku 180–320, wejście 350–600.
- Jeden ruch na sekcję, gra raz, gdy widać połowę rysunku. Przewijanie niczym nie steruje, treść nie czeka na ruch, aby się pokazać.
- `prefers-reduced-motion`: stan końcowy od razu.

## Grafiki
Tylko zrobione dla tej strony: gruby ciemny kontur, 4–5 twardych tonów, granat i pomarańcz, człowiek o naturalnej twarzy.
Każda to jeden cały obraz, bez doklejek. Logo tylko w pasku, w odpowiedzi RelAI i w stopce.

### Kamera i poza (Łukasz, 2026-12-28, L-0433)
Kadr jak zdjęcie kogoś, kto coś robi i nie pozuje. Rzecz jest zwrócona do tego, kto jej używa, my widzimy ją z boku, w skrócie albo od tyłu.
Rzecz odłożona leży płasko. Do sprawdzenia przy każdym obrazie: linia od oczu, chwyt, ciężar, fałdy, skala. Blok zlecenia: `CAMERA` w `GRAFIKI/zlecenia.mjs`.
