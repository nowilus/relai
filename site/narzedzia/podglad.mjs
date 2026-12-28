// The picture a chat or a social site shows next to a link to the page: the first screen of the page itself, 1200 x 630,
// one per language, into site/grafika/podglad-<lang>.jpg. A shot is not the same byte for byte, so it runs by hand only.
// node site/narzedzia/podglad.mjs   (needs Chrome, see przegladarka.mjs)
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { startBrowser, wait } from "./przegladarka.mjs";

const PICTURES = resolve(fileURLToPath(import.meta.url), "..", "..", "grafika");
const SIZE = { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false };
/** The picture is small on a phone: the headline stays, what does not fit goes. */
const LAYOUT = ".gora,.czym,.start .guziki{display:none!important}.start{padding-top:64px!important}h1{font-size:84px!important}";

const browser = await startBrowser();
try {
  for (const lang of ["en", "pl"]) {
    const { send, run } = await browser.tab();
    await send("Emulation.setDeviceMetricsOverride", SIZE);
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    // the saved language, so the page of one language never sends this visitor to the other
    await send("Page.addScriptToEvaluateOnNewDocument", { source: `localStorage.setItem("relai-jezyk","${lang}")` });
    await send("Page.navigate", { url: `${browser.base}${lang === "pl" ? "pl/" : ""}` });
    await wait(1500);
    await run(`document.head.insertAdjacentHTML("beforeend", ${JSON.stringify(`<style>${LAYOUT}</style>`)}); document.fonts.ready.then(() => 1)`);
    await wait(500);
    const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
    writeFileSync(join(PICTURES, `podglad-${lang}.jpg`), Buffer.from(data, "base64"));
    console.log(`zapisano site/grafika/podglad-${lang}.jpg`);
  }
} finally {
  await browser.close();
}
process.exit(0);
