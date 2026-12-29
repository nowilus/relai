# site/: strona RelAI

Statyczna strona po angielsku (korzeń) i po polsku (`pl/`), bez bundlera i bez zależności npm. Jeden wygląd, tylko ciemny.
Wybór stylu i historia: bramka „Wybór wzoru strony” w [STATUS planu NOWY_WYGLAD](../docs/archiwum/plany/NOWY_WYGLAD/STATUS.md).
Reguły wyglądu (litery, odstępy, stany, ruch, grafiki): [docs/zasoby/STRONA/REGULY.md](../docs/zasoby/STRONA/REGULY.md).

## Co gdzie leży

| Ścieżka | Co to jest |
|---|---|
| `tresc/pl.json`, `tresc/en.json` | cała treść strony; tu zmieniasz słowa. Oba pliki mają te same klucze |
| `narzedzia/fakty.mjs` | fakty z repo (komendy, wersje, adaptery) → `dane/fakty.json` |
| `narzedzia/makiety.mjs` | rysunki okna produktu → `grafika/okno/*.svg` i ich rozmiary → `dane/okno.json`; kopiuje też logo i ikony z `docs/zasoby/branding/` |
| `narzedzia/okno.mjs`, `okno-dane.mjs` | okno rysowane kodem panelu z `plugin/core/panel/`, na przykładowym projekcie „Księgarnia” |
| `narzedzia/zbuduj.mjs`, `sekcje.mjs` | generator: treść + fakty + rozmiary → strony; adres publiczny stoi w `PUBLIC_URL` |
| `narzedzia/podglad.mjs` | obrazek pokazywany przy wysłanym linku → `grafika/podglad-{pl,en}.jpg` |
| `narzedzia/przegladarka.mjs` | własny serwer i Chrome bez okna, dla obrazka linku i dla `zachowanie.test.mjs`, który klika stronę jak człowiek |
| `css/` | `podstawa.css` (kolory, litery, przyciski, nagłówek), `okno.css` (pierwszy ekran i okno), `sekcje.css` (reszta) |
| `js/` | `strona.js` (zachowanie strony), `konfigurator.js` (polecenia instalacji), `jezyk.js` (wybór języka) |
| `grafika/strona/`, `grafika/mody/` | grafiki zrobione dla tej strony; zlecenia, surowe obrazy i skrypty: `docs/zasoby/STRONA/GRAFIKI/` |
| `fonty/` | Nunito, licencja w `fonty/LICENCJE.md` |
| `wideo/`, `pl/wideo/` | odtwarzacz filmu. Strona do niego nie linkuje, linkuje README repozytorium |
| `biurko/`, `pl/biurko/` | dawny adres sceny 3D, przekierowuje na stronę |

`index.html`, `pl/index.html`, `biurko/index.html`, `pl/biurko/index.html`, `dane/` i `grafika/okno/` są **generowane**.
Nie edytujesz ich ręcznie.

## Zbudowanie strony

Z korzenia repozytorium:

```bash
node site/narzedzia/fakty.mjs
node site/narzedzia/makiety.mjs
node site/narzedzia/zbuduj.mjs
node --test "site/**/*.test.mjs"
```

Plik zapisuje się tylko wtedy, gdy treść się zmieniła; drugi przebieg wypisuje „bez zmian”.
`makiety.mjs` importuje `panel/hooks/plan-road.ts`, więc potrzebuje Node 24 (albo 22.18 i nowszego).
Zmiana w `plugin/core/panel/` zmienia rysunki okna: bez nowego przebiegu testy strony są czerwone.
`zachowanie.test.mjs` potrzebuje Chrome (zmienna `CHROME`, gdy stoi gdzie indziej). Bez niego na zwykłym komputerze test się pomija i mówi o tym,
a w workflow jest obowiązkowy.

Po zmianie pierwszego ekranu odświeżasz też obrazek linku: `node site/narzedzia/podglad.mjs` (potrzebny Chrome).
Zrzut nie jest powtarzalny co do bajtu, dlatego nie robi go workflow.

## Nowy mod

1. Nazwa i jedno zdanie w `mods.all` w obu plikach treści, klucz = nazwa pluginu.
2. Wpis w `PLUGINY` w `js/konfigurator.js`; ta kolejność jest kolejnością na stronie.
3. Ikona `grafika/mody/<nazwa pluginu>.webp`, 128 px, w tym samym stylu.
4. Liczba modów w `mods.p`. Braki z punktów 1 i 2 wykrywa kontrola wydania `strona-mody` i testy strony.

## Grafiki

Każda grafika to jedna cała scena zamówiona w Codeksie (`docs/zasoby/STRONA/GRAFIKI/zlecenia.mjs`, zawsze z blokiem `CAMERA`
o kamerze i pozie). Kolejność: `node zamow.mjs <nazwa>`, `python wytnij.py <nazwa> <szerokość>`, `python lzej.py <nazwa>`.
Arkusz ikon modów: `python wytnij.py ikony 128 --siatka`. Wstęga w tle: `python wstega.py`. Litery: `python pismo.py` mówi, czy font
ma każdy znak strony, a z `--zapisz` wycina go od nowa.

## Zachowanie, o którym warto wiedzieć

- **Ruch** gra sam, raz, gdy widać rysunek. Przewijanie niczym nie steruje. Przy ograniczonym ruchu stoi stan końcowy.
- **Bez skryptów** widać całą treść, wszystkie zakładki i polecenia; znikają tylko przyciski, które wymagają skryptu.
- **Język:** przeglądarka po polsku trafia przy pierwszej wizycie na `/pl/`, wybór ręczny pamięta `localStorage` (`relai-jezyk`).
  Link do sekcji zostaje linkiem do tej sekcji.
- **Konfigurator** przyjmuje wyłącznie wartości z własnej listy; strona wstawia je jako tekst.

## Podgląd lokalny

Strona potrzebuje serwera (moduły ES), dowolnego statycznego z korzeniem w `site/`, na przykład:

```bash
npx --yes http-server site -p 4520 -c-1
```

Angielska pod `http://localhost:4520/`, polska pod `http://localhost:4520/pl/`.

## Ciężar i płynność

Tak samo jak przy poprzedniej stronie: suma plików z `performance.getEntriesByType('resource')` po przewinięciu do końca, tekst przez
`gzip -9`, wynik w MiB; płynność to odstępy `requestAnimationFrame` podczas równego przewijania, mediana i p95, w karcie na wierzchu
i bez innych przeglądarek w tle.

Zmierzone 2026-12-28 na `/pl/`: pierwszy ekran 0,302 MiB (18 plików), cała strona 0,999 MiB (35 plików), telefon 0,233 i 0,986 MiB;
przy CPU ×4 mediana 7,0 ms i p95 7,1 ms na 1366 × 768 i na 390 × 844. Poprzednia strona: Film 0,317 MiB, Biurko 9,52 MiB.

## Publikacja

`https://nowilus.github.io/relai/` publikuje workflow `.github/workflows/strona.yml` po pushu na `main` ze zmianą w `site/**`,
w `marketplace.json` albo w samym workflow: fakty, makiety, budowa, testy, wysłanie katalogu `site/`. Wynik:
`gh run list --workflow strona.yml --limit 1`.

Przy wydaniu, po podbiciu wersji w `.claude-plugin/marketplace.json`, uruchamiasz cztery polecenia z „Zbudowanie strony”
i commitujesz wynik razem z wydaniem (`docs/PULAPKI.md`, P-005).
