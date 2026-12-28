// RelAI film: brings the RelAI mark (docs/zasoby/branding/) and the pictures (the page's ribbon, the film's own illustrations)
// to public/, where Remotion serves them through staticFile(). Each copy is checked byte for byte; public/ is outside git.
import { existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kopiuj } from './kopie.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ZASOBY = resolve(HERE, '../../..');
const OBRAZY = resolve(ZASOBY, 'film/obrazy');
const DO = (nazwa) => resolve(HERE, '../public', nazwa);

const ile = kopiuj(resolve(ZASOBY, 'branding'), DO('znak'), ['logo.webp', 'logo.svg'])
  + kopiuj(resolve(ZASOBY, '../../site/grafika/strona'), DO('obrazy'), ['wstega.webp'])
  + (existsSync(OBRAZY) ? kopiuj(OBRAZY, DO('obrazy'), readdirSync(OBRAZY).filter((f) => f.endsWith('.webp')).sort()) : 0);
process.stdout.write(`znak i obrazy: ${ile} plików skopiowanych i zgodnych bajtowo\n`);
