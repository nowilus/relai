// Loads the film's font from public/fonty/ (copied from site/fonty/ by skrypty/fonty.mjs) before the first frame is taken.
// One file carries Polish and English. No network request.
import { cancelRender, continueRender, delayRender, staticFile } from 'remotion';

const handle = delayRender('font z public/fonty');

/** Resolves once the face is in document.fonts: layout measured before this is measured wrong. */
export const fontsReady: Promise<void> = (async () => {
  const face = new FontFace('Nunito', `url(${staticFile('fonty/nunito.woff2')}) format('woff2')`, { weight: '200 1000' });
  await face.load();
  document.fonts.add(face);
})()
  .then(() => continueRender(handle))
  .catch((err: unknown) => cancelRender(new Error(`the film's font did not load: ${err instanceof Error ? err.message : String(err)}`)));
