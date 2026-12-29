# Film o RelAI — źródła i sposób budowania

Film „Jeden dzień w projekcie”: 1 min 33 s (2790 klatek, 1920×1080, 30 kl./s), z muzyką i napisami,
bez lektora, w dwóch wersjach — polskiej i angielskiej. Zrobiony od zera w planie
[NOWY_WYGLAD](../../archiwum/plany/NOWY_WYGLAD/STATUS.md) (E7, grudzień 2026) dla każdego, kto pierwszy raz
słyszy o RelAI. Poprzedni film (plan FILM_PREZENTACYJNY, wydania 3.0.0 i 3.4.0) zostaje w historii
gita i w zasobach tamtych wydań.

MP4 nie wchodzą do gita. Są zasobami wydania RelAI pod nazwami `relai-film-pl.mp4`
i `relai-film-en.mp4`, a gra je odtwarzacz strony (`site/pl/wideo/`, `site/wideo/`). `README.md`
repozytorium pokazuje kadr `relai-film-kadr-pl.jpg` z odnośnikiem do odtwarzacza. Strona główna
do filmu nie prowadzi.

## Co widać

Osiem scen, w kolejności i z czasami z `zrodla/src/scenariusz.ts`:

| Scena | Sekundy | O czym jest |
|---|---|---|
| `poranek` | 6,5 | nowy dzień, nowa rozmowa; zwykły czat nie pamięta wczorajszych ustaleń |
| `start` | 16 | jedno zdanie „kontynuujemy pracę” i projekt przypomina, na czym stanęło |
| `praca` | 13 | paski nad polem wiadomości: etap, pomocnicy, limity |
| `zgoda` | 15 | etap zamknięty, mapa idzie dalej, następny etap rusza po „Tak” na karcie |
| `panel` | 10,5 | komendy i koszty w panelu |
| `limit` | 10 | karta limitu i zapis pracy, zanim limit się skończy |
| `wieczor` | 11 | „kończymy na dziś” i zmienione dokumenty |
| `jutro` | 11 | obraz wieczoru, znak, adres strony |

Projekt w kadrze to księgarnia ze strony RelAI. Jest przykładowy i okno mówi o tym podpisem
„projekt przykładowy”.

## Co gdzie leży

| Ścieżka | Co to jest | W gicie |
|---|---|---|
| `zrodla/` | projekt Remotion: `package.json` z wersjami przypiętymi dokładnie, lockfile, `src/` | tak |
| `zrodla/src/scenariusz.ts` | sceny i ich sekundy; długość filmu to ich suma | tak |
| `zrodla/src/przebieg.ts` | co dzieje się w oknie, sekunda po sekundzie: stan pasków, zakładka, rozmowa, karty, kliknięcia, kamera, napisy | tak |
| `zrodla/src/teksty.ts` | wszystkie słowa filmu, PL i EN, pod tymi samymi kluczami | tak |
| `zrodla/src/dane/dzien.mjs` | dzień przykładowego projektu: osiem chwil z liczbami | tak |
| `zrodla/src/dane/okno.json` | spis rysunków okna z wymiarami i sumami, listy komend i zakładek, słowa kart — wynik `skrypty/dzien.mjs` | tak |
| `zrodla/src/dane/manifest.json` | fakty o RelAI (wersja, komendy, narzędzia, paski) ze źródłem — wynik `skrypty/manifest.mjs` | tak |
| `zrodla/src/dane/kotwica.json` | commit, z którego liczą się dane i rysunki | tak |
| `zrodla/src/okno/`, `zrodla/src/sceny/`, `zrodla/src/ruch.ts` | okno z rysunkami, sceny, sposób poruszania się | tak |
| `zrodla/skrypty/` | generatory danych, kopie fontu i obrazów, muzyka, kontrola przepełnień | tak |
| `zrodla/testy/` | testy danych, przebiegu, okna i muzyki | tak |
| `obrazy/` | dwa obrazy filmu (`poranek.webp`, `wieczor.webp`), treść zleceń i skrypt zamówienia | tak |
| `muzyka/` | utwór (CC BY 4.0) i `ZRODLO.md`: źródło, suma, licencja, kredyt | tak |
| `zrodla/node_modules/`, `zrodla/out/`, `zrodla/public/` | zależności, rendery, kopie fontu i obrazów, rysunki okna, ścieżka dźwiękowa | nie |

## Jak wyrenderować

Raz, po sklonowaniu repozytorium (pakiety z Chrome Headless Shell zajmują 718 MB, zmierzone 2026-12-28):

```bash
npm --prefix docs/zasoby/film/zrodla ci
```

Film polski do `zrodla/out/film.mp4` i angielski do `zrodla/out/film-en.mp4`:

```bash
npm --prefix docs/zasoby/film/zrodla run film
```

```bash
npm --prefix docs/zasoby/film/zrodla run film:en
```

Oba polecenia najpierw odświeżają dane, font, obrazy i muzykę (`npm run przygotuj`). Podgląd na żywo:
`npm run studio`; szybki szkic PL w połowie wielkości z bieżącego drzewa, bez kotwicy: `npm run szkic` (na świeżym
klonie najpierw raz `npm run przygotuj`).

### Zmieniło się to, co film pokazuje

Dane i rysunki okna liczą się w `git worktree` commitu z `kotwica.json`, nigdy z bieżącego drzewa
(wyjątek: `npm run dzien` i `npm run szkic`, do pracy nad filmem). Zmiana panelu po kotwicy nie
psuje testów filmu. Kiedy ma do filmu trafić:

1. zacommituj zmianę,
2. przesuń kotwicę: `node skrypty/kotwica.mjs --nowa` w `docs/zasoby/film/zrodla`,
3. uruchom `npm run przygotuj`, testy i kontrolę przepełnień, wyrenderuj oba filmy.

Wersja RelAI z manifestu filmu musi się zgadzać z tagiem w adresie obu odtwarzaczy; pilnuje tego
kontrola `strona-film` raportu wydania. Sam film numeru wersji nie pokazuje.

## Skąd liczby i słowa w kadrze

Na ekranie nie ma liczby, której nie da się wskazać w repozytorium.

- **Okno** (paski, zakładki panelu) rysuje kod produktu: `plugin/core/panel` przez `site/narzedzia/okno.mjs`,
  ten sam co na stronie. Film podaje mu dane z `dzien.mjs`.
- **Liczby projektu** (etapy, limity, koszty, pliki) stoją w `dzien.mjs` i w próbce strony
  `site/narzedzia/okno-dane.mjs`. Nie pochodzą od żadnej prawdziwej osoby ani projektu.
- **Karta startu etapu** to `stageCard()` z `plugin/core/panel`, a **karta limitu** to `cardDue()`
  z `cache-keeper/hooks/limit.ts`. Próg 90 % jest wartością domyślną produktu.
- **Fakty o RelAI** w napisach (liczba komend, nazwy narzędzi) wchodzą do tekstu znacznikiem
  i są liczone z repozytorium przez `skrypty/manifest.mjs`.

## Kontrole

| Co | Polecenie w `zrodla/` | Czego pilnuje |
|---|---|---|
| testy | `npm test` (po `npm run przygotuj`) | źródło każdej liczby w tekstach, te same klucze PL i EN, prywatność kadru, czas czytania napisów, rysunki okna równe kodowi z kotwicy, suma i długość muzyki |
| typy | `npm run typy` | TypeScript w trybie ścisłym |
| przepełnienia | `npm run kontrola` | Chromium układa klatki obu wersji i mierzy teksty filmu (napisy, rozmowa, karty, finał): czy mieszczą się w swoim polu i w kadrze, a napis nie wchodzi na okno. Tekstów wewnątrz rysunków paneli i pasków nie mierzy; pilnują ich testy rdzenia panelu |
| raport wydania | `node plugin/core/tools/release-check.js --tylko film-komendy,film-zakladki,film-paski,film-narzedzia,strona-film` (z korzenia) | film mówi to samo co bieżący produkt, odtwarzacz ma właściwy czas i adres |

Kontrola przepełnień ma kontrolę pozytywną: `node skrypty/kontrola.mjs FilmPL --podloz` podkłada
za długi tekst i musi go zgłosić.

## Obrazy

`poranek.webp` i `wieczor.webp` powstały 2026-12-28 na modelu `gpt-6.2-sol` w Codeksie, po zgodzie
Łukasza na każde zlecenie osobno. Pełna treść zleceń leży w `obrazy/zlecenia.mjs`. Wieczór powstał
z porankiem jako wzorem, więc osoba, biurko i pokój są te same.

## Muzyka

„daylight hour” — snoozy beats, licencja **CC BY 4.0**. Plik
[`muzyka/daylight-hour.mp3`](muzyka/ZRODLO.md) ma obok siebie źródło, sumę sha256 i warunki licencji
w `muzyka/ZRODLO.md`. Kredyt, o który prosi autor:

> 🎵(free) lofi type beat "daylight hour" by snoozy beats

`skrypty/muzyka.mjs` dekoduje plik, przycina go do długości filmu, ścisza (poziom 0,42) i wycisza
na ostatnich 4 sekundach. Gdy film jest dłuższy niż 93,738 s, utwór przechodzi w tym samym miejscu
taktu na początek części rytmicznej; dzisiejszy film mieści się w pierwszym przebiegu.

## Font i sieć

Font to Nunito strony RelAI (`site/fonty/nunito.woff2`, licencja OFL obok pliku), kopiowany przed renderem do
`zrodla/public/`. Źródła filmu nie wykonują żadnego żądania sieciowego.

## Licencja Remotion

Remotion 4.0.535 na **Remotion Free License** — Łukasz działa jako osoba prywatna / firma do trzech
osób; warunki z remotion.dev/docs/license/faq odczytane 2026-10-12. Film raz wyrenderowany nie
zależy od licencji przyszłych wersji. Zależność dotyczy wyłącznie narzędzia filmu, nie pluginu RelAI.
