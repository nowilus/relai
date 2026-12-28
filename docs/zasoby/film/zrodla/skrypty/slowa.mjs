// RelAI film: the words the product says in the app's own letters, not in a drawing: the card "Zaczynamy?" of a stage and the
// card of the plan limit. Both come from the functions that make them in the mods (stageCard in core/panel, cardDue in
// cache-keeper), fed with the film's day, so the frame cannot say what the product does not.
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const plik = (repo, ...parts) => import(pathToFileURL(join(repo, ...parts)).href);
/** The clock of the limit card; the reset stands `reset` minutes later. Local time, so every machine prints the same hour. */
const CHWILA = new Date(2026, 11, 28, 14, 52);
const MINUTA = 60_000;

/** The plan of the day in one language, with the column of prompts the card reads. */
function statusMd(dane, jezyk) {
  const { stages } = dane.NAMES[jezyk];
  return dane.SAMPLE_STATUS.split('\n').map((wiersz) => {
    const pola = wiersz.split('|');
    if (pola.length < 5) return wiersz;
    const id = pola[1].trim();
    const nr = /^E(\d+)$/.exec(id);
    const nazwa = nr && stages[id] ? ` ${stages[id]} ` : pola[2];
    const prompt = nr ? ` [PROMPT_ETAP_${nr[1]}.md](PROMPT_ETAP_${nr[1]}.md) ` : id === 'Etap' ? ' Prompt ' : '---';
    return ['', pola[1], nazwa, pola[3], prompt, ''].join('|');
  }).join('\n');
}

const PUNKTY = (n) => `## Weryfikacja\n\n${Array.from({ length: n }, (_, i) => `- [ ] punkt ${i + 1}`).join('\n')}\n`;

async function kartaStartu(repo, jezyk, dane) {
  const { stageCard } = await plik(repo, 'core', 'panel', 'decisions.mjs');
  const wynik = stageCard({
    id: 'film-start', statusMd: statusMd(dane, jezyk), statusPath: `docs/plany/${dane.NAMES[jezyk].plan}/STATUS.md`,
    promptText: PUNKTY(dane.PROGRESS.total), sessionModel: null, isActive: true, isFresh: false,
  });
  if (wynik.kind !== 'card') throw new Error(`słowa: karta startu nie powstała: ${wynik.reason}`);
  const { title, facts, question } = wynik.card;
  // The model is not a fact of a sample plan, and the working folder is a path nobody in the film needs
  return { tytul: title, fakty: [facts[2], facts[4], facts[5]].map(({ label, value }) => ({ label, value })), pytanie: question };
}

async function kartaLimitu(repo, dane) {
  const limit = await plik(repo, 'cache-keeper', 'hooks', 'limit.ts');
  const slowaZapisu = await plik(repo, 'cache-keeper', 'hooks', 'relai', 'words-keeper.mjs');
  const { language, translator } = await plik(repo, 'cache-keeper', 'hooks', 'relai', 'lang.mjs');
  const tr = translator({ ...slowaZapisu.EN, ...(await plik(repo, 'cache-keeper', 'hooks', 'relai', 'words-keeper-logic.mjs')).EN });
  const miara = (nazwa) => dane.MEASURES.find((m) => m.name === nazwa);
  const karta = limit.cardDue({
    limits: [{ kind: 'five_hour', percentUsed: parseInt(miara('five').value, 10), resetsAt: new Date(CHWILA.getTime() + miara('reset').minutes * MINUTA).toISOString() }],
    thresholds: limit.DEFAULTS, asked: { five: 0, week: 0 }, isMuted: false, isWorking: true, perTurn: null, now: CHWILA.getTime(), saveWords: '',
  });
  if (!karta) throw new Error(`słowa: karta limitu nie powstała (${language()})`);
  // The first two sentences: the limit and its reset. The rest of the card stands behind the buttons' words.
  const zdania = karta.question.split(/(?<=\.) (?=\p{Lu}|“|„)/u);
  return { naglowek: tr('Limit planu'), zdania: zdania.slice(0, 2), pytanie: zdania[zdania.length - 1], przyciski: limit.CARD_OPTIONS.map((o) => tr(o)) };
}

/** Both cards in both languages. @param {string} repo @param {typeof import('../src/dane/dzien.mjs').DZIEN} dzien */
export async function slowaKart(repo, dzien) {
  const panel = await plik(repo, 'core', 'panel', 'lang.mjs');
  const keeper = await plik(repo, 'cache-keeper', 'hooks', 'relai', 'lang.mjs');
  const ustaw = (jezyk) => { panel.setLanguage(jezyk); keeper.setLanguage(jezyk); };
  const out = {};
  try {
    for (const jezyk of ['pl', 'en']) {
      ustaw(jezyk);
      out[jezyk] = { start: await kartaStartu(repo, jezyk, dzien.gotowe), limit: await kartaLimitu(repo, dzien.limit) };
    }
  } finally { ustaw('pl'); }
  return out;
}
