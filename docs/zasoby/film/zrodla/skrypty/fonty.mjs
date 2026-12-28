// RelAI film: copies the font of the RelAI page (site/fonty/, licence beside it) to public/fonty/, where Remotion serves
// it through staticFile(). The copy is made before every render and checked byte for byte; public/fonty/ is outside git.
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { kopiuj } from './kopie.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ile = kopiuj(resolve(HERE, '../../../../../site/fonty'), resolve(HERE, '../public/fonty'), ['nunito.woff2']);
process.stdout.write(`fonty: ${ile} plik skopiowany i zgodny bajtowo\n`);
