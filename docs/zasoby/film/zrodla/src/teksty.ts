// Every word the film says itself, Polish and English. No digit stands here: a figure comes in by a marker ({komendy}) that
// fakty.ts fills from src/dane/manifest.json or from the film's day (FAKTY in src/dane/dzien.mjs). The words of the panel, the bars and
// the two cards are not here: the product's own code says them (src/dane/okno.json). No imports with values: Node loads this file as is.

import type { Jezyk } from './fakty';

/** A sentence over the window: what it says, and what follows in the quieter colour. */
export type Zdanie = readonly [string, string];

export type Slownik = {
  /** The sentences by scene, in the order przebieg.ts shows them. */
  napisy: {
    poranek: readonly Zdanie[], start: readonly Zdanie[], praca: readonly Zdanie[], zgoda: readonly Zdanie[],
    panel: readonly Zdanie[], limit: readonly Zdanie[], wieczor: readonly Zdanie[], jutro: readonly Zdanie[],
  },
  okno: { projekt: string, przyklad: string, pole: string },
  /** The chat: what the person writes and what RelAI answers. */
  rozmowa: Readonly<Record<IdWypowiedzi, string>>,
  final: { haslo: readonly [string, string], czym: string, adres: string },
};

export type IdWypowiedzi =
  | 'kontynuujemy' | 'gdzie' | 'ustalenie' | 'propozycja'
  | 'zacznij' | 'pomocnicy' | 'odrzucona' | 'zamkniety'
  | 'etapDalej' | 'zapisz' | 'zapisane' | 'konczymy' | 'dziennik' | 'jutro';

const PL: Slownik = {
  napisy: {
    poranek: [['Nowy dzień, nowa rozmowa.', 'Zwykły czat nie pamięta, co ustaliliście wczoraj.']],
    start: [['Z RelAI wystarczy jedno zdanie.', ''], ['Projekt pamięta,', 'na czym stanęło i co ustaliliście.']],
    praca: [['Widać, co robią pomocnicy AI', 'i ile punktów etapu jest gotowych.']],
    zgoda: [['Duże zadanie idzie etapami.', 'Następny rusza dopiero po Twoim „Tak”.']],
    panel: [['{komendy} {komendy|komenda|komendy|komend} pod ręką.', 'Każdą uruchomisz z panelu.'], ['Koszt też widać od razu:', 'tej sesji i całego projektu.']],
    limit: [['Limit Claude Cię nie zaskoczy.', 'Zanim się skończy, RelAI proponuje zapisać pracę.']],
    wieczor: [['Koniec dnia to też jedno zdanie.', 'Ustalenia zostają w zwykłych plikach projektu.']],
    jutro: [['Jutro zaczniesz tam,', 'gdzie dziś skończysz.']],
  },
  okno: { projekt: 'Księgarnia', przyklad: 'projekt przykładowy', pole: 'Napisz wiadomość…' },
  rozmowa: {
    kontynuujemy: 'kontynuujemy pracę',
    gdzie: 'Jesteśmy w etapie **{etap}, Płatności kartą**. Gotowe są {gotowe} z {punkty} punktów.',
    ustalenie: 'Wczoraj ustaliliśmy, że rabat liczy się od ceny z podatkiem. Zapisałem to w decyzjach.',
    propozycja: 'Zostało sprawdzić, co widzi klient, gdy bank odrzuci kartę. Zacząć od tego?',
    zacznij: 'tak, zacznij od tego',
    pomocnicy: 'Pomocnicy szukają i czytają, a ja sprawdzam odrzuconą kartę.',
    odrzucona: 'Klient widzi teraz jasny komunikat i może zapłacić jeszcze raz.',
    zamkniety: 'Kwota na karcie zgadza się z koszykiem. **Etap {etap} zamknięty.**',
    etapDalej: 'Zaczynam etap **{etapDalej}, Zwroty**. Najpierw zwrot całego zamówienia.',
    zapisz: 'zapisz pracę',
    zapisane: 'Praca zapisana. Po odnowieniu limitu wrócimy dokładnie tutaj.',
    konczymy: 'kończymy na dziś',
    dziennik: 'Dzień jest w dzienniku, a nowe ustalenia w decyzjach.',
    jutro: 'Jutro zaczniemy od tego, co klient widzi przy zwrocie.',
  },
  final: { haslo: ['Twój projekt', 'pamięta wszystko.'], czym: 'Darmowa wtyczka dla narzędzi {narzedzia}.', adres: 'nowilus.github.io/relai/pl' },
};

const EN: Slownik = {
  napisy: {
    poranek: [['A new day, a new chat.', 'An ordinary chat forgets what you agreed yesterday.']],
    start: [['With RelAI, one sentence is enough.', ''], ['Your project remembers', 'where you stopped and what you agreed.']],
    praca: [['See what the AI helpers are doing', 'and how much of the stage is done.']],
    zgoda: [['Big jobs are done in stages.', 'The next one starts only after your “Yes”.']],
    panel: [['{komendy} {komendy|command|commands} at hand.', 'Run any of them from the panel.'], ['The cost is in plain sight too:', 'this session and the whole project.']],
    limit: [['The Claude limit won’t catch you out.', 'Before it runs out, RelAI offers to save your work.']],
    wieczor: [['Ending the day takes one sentence too.', 'What you agreed stays in plain project files.']],
    jutro: [['Tomorrow starts', 'where today ends.']],
  },
  okno: { projekt: 'Bookshop', przyklad: 'sample project', pole: 'Write a message…' },
  rozmowa: {
    kontynuujemy: 'let’s continue',
    gdzie: 'We are in stage **{etap}, Card payments**. {gotowe} of {punkty} checks are done.',
    ustalenie: 'Yesterday we agreed that discounts are calculated on the price with tax. It is in the decision log.',
    propozycja: 'Next is what the customer sees when the bank declines a card. Shall I start there?',
    zacznij: 'yes, start there',
    pomocnicy: 'The helpers are searching and reading while I check the declined card.',
    odrzucona: 'The customer now sees a clear message and can pay again.',
    zamkniety: 'The charge matches the cart total. **Stage {etap} is closed.**',
    etapDalej: 'Starting stage **{etapDalej}, Refunds**. First, a refund of the whole order.',
    zapisz: 'save my work',
    zapisane: 'Your work is saved. Once the limit resets, we pick up right here.',
    konczymy: 'wrapping up',
    dziennik: 'Today is in the journal, and what we agreed is in the decision log.',
    jutro: 'Tomorrow we start with what the customer sees during a refund.',
  },
  final: { haslo: ['Your project', 'remembers everything.'], czym: 'A free plugin for {narzedzia}.', adres: 'nowilus.github.io/relai' },
};

export const SLOWNIKI: Readonly<Record<Jezyk, Slownik>> = { pl: PL, en: EN };
