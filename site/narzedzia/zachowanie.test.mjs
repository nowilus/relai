// The page in a real Chrome: the scripts load, the controls do what they say, and without scripts nothing is hidden.
// A page with a broken script looks fine as HTML, so only this test keeps it from being published.
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { zbudujKomendy } from "../js/konfigurator.js";
import { findChrome, startBrowser, wait } from "./przegladarka.mjs";
import { READY } from "./zbuduj.mjs";

const words = Object.fromEntries(["en", "pl"].map((lang) => [lang, JSON.parse(readFileSync(new URL(`../tresc/${lang}.json`, import.meta.url), "utf8"))]));
const chrome = findChrome();
// on a computer without Chrome the test says so and steps aside; the workflow that publishes always has to run it
const skip = !chrome && !process.env.CI ? "no Chrome on this computer (set CHROME)" : false;
let browser;
before(async () => { if (!skip) browser = await startBrowser(chrome); });
after(async () => { await browser?.close(); });

/** Opens a page and waits until it stands. `languages`: what the browser of the visitor prefers. */
async function open(path, { saved = null, languages = "en-US", withScripts = true, media = "no-preference" } = {}) {
  const tab = await browser.tab();
  await tab.send("Emulation.setDeviceMetricsOverride", { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  await tab.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: media }] });
  await tab.send("Network.setUserAgentOverride", { userAgent: "RelAI test", acceptLanguage: languages });
  if (saved) await tab.send("Page.addScriptToEvaluateOnNewDocument", { source: `localStorage.setItem("relai-jezyk","${saved}")` });
  await tab.send("Page.addScriptToEvaluateOnNewDocument", { source: "Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text) => { window.copied = text; } } })" });
  if (!withScripts) await tab.send("Emulation.setScriptExecutionDisabled", { value: true });
  await tab.send("Page.navigate", { url: browser.base + path });
  for (let i = 0; i < 100; i += 1) { // a redirect replaces the page, so ask until one stands with its scripts done
    await wait(50);
    if (await tab.run("document.readyState === 'complete' && location.href !== 'about:blank'").catch(() => false)) { await wait(150); if (await tab.run("document.readyState === 'complete'").catch(() => false)) break; }
  }
  const press = async (selector) => {
    const { x, y } = await tab.run(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); el.scrollIntoView({ block: "center", behavior: "instant" }); const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
    for (const type of ["mousePressed", "mouseReleased"]) await tab.send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
    await wait(60);
  };
  const problems = () => tab.events.flatMap(({ method, params }) => {
    if (method === "Runtime.exceptionThrown") return [params.exceptionDetails.exception?.description ?? params.exceptionDetails.text];
    if (method === "Log.entryAdded" && params.entry.level === "error") return [`${params.entry.text} ${params.entry.url ?? ""}`];
    if (method === "Network.responseReceived" && params.response.status >= 400) return [`${params.response.status} ${params.response.url}`];
    return [];
  });
  return { ...tab, press, problems };
}
const PAGE = { en: "", pl: "pl/" };
const shown = (selector) => `[...document.querySelectorAll(${JSON.stringify(selector)})].filter((el) => el.checkVisibility()).map((el) => el.id)`;
const commands = "[...document.querySelectorAll('[data-komendy] > span')].map((line) => line.textContent)";

describe("page in a browser", { skip }, () => {
  for (const lang of ["en", "pl"]) {
    test(`${lang}: tabs, plan and installer work, and nothing goes wrong on the way`, async () => {
      const page = await open(PAGE[lang], { saved: lang, media: "reduce" });
      await page.press("#zakladka-costs");
      assert.deepEqual(await page.run(shown(".karta")), ["karta-costs"]);
      await page.press("#etap-4");
      assert.deepEqual(await page.run(shown(".punkty")), ["punkty-4"]);
      await page.press('[data-etap="1"]');
      assert.deepEqual(await page.run(shown(".punkty")), ["punkty-1"]);
      assert.equal(await page.run("document.activeElement.closest('[aria-hidden=true]')"), null, "focus stays inside a hidden drawing");

      const expected = (choice) => [...zbudujKomendy({ tryb: "instaluje", narzedzie: "claude", skladniki: [...READY], ...choice }, lang).linie];
      assert.deepEqual(await page.run(commands), expected({}));
      await page.press('label:has([value="aktualizuje"])');
      assert.deepEqual(await page.run(commands), expected({ tryb: "aktualizuje" }));
      await page.press('label:has([value="instaluje"])');
      await page.press('label:has([value="cursor"])');
      assert.deepEqual(await page.run(commands), expected({ narzedzie: "cursor" }));
      assert.equal(await page.run("document.querySelector('[data-komendy] mark').textContent"), `"${words[lang].setup.ui.folder}"`);
      assert.equal(await page.run("document.querySelector('[data-mody]').disabled"), true);
      await page.press("[data-kopiuj]");
      assert.equal(await page.run("window.copied"), expected({ narzedzie: "cursor" }).join("\n"));
      assert.equal(await page.run("document.querySelector('[data-kopiuj]').textContent"), words[lang].setup.ui.skopiowano);
      await page.press('label:has([value="claude"])');
      await page.press('label:has([value="research"])');
      assert.deepEqual(await page.run(commands), expected({ skladniki: [...READY, "research"] }));
      for (const key of [...READY, "research"]) await page.press(`label:has([value="${key}"])`);
      assert.equal(await page.run("document.querySelector('[data-komendy]').textContent"), words[lang].setup.ui.brakWyboru);
      assert.equal(await page.run("document.querySelector('[data-kopiuj]').disabled"), true);
      await page.press("[data-link]");
      assert.match(await page.run("window.copied"), new RegExp(`^${browser.base}${PAGE[lang]}#instalacja$`));
      assert.deepEqual(page.problems(), []);
    });
    test(`${lang}: without scripts every tab and stage is open, and nothing pretends to work`, async () => {
      const page = await open(PAGE[lang], { withScripts: false });
      assert.equal((await page.run(shown(".karta"))).length, 6);
      assert.equal((await page.run(shown(".punkty"))).length, 6);
      assert.deepEqual(await page.run(commands), [...zbudujKomendy({ tryb: "instaluje", narzedzie: "claude", skladniki: READY }, lang).linie]);
      assert.deepEqual(await page.run("[...document.querySelectorAll('.zakladki,.kopiuj,.telefon,[name=skladnik],[name=narzedzie],[name=tryb]')].filter((el) => el.checkVisibility()).length"), 0);
    });
  }
  test("with motion the answer in the window ends up whole", async () => {
    const page = await open(PAGE.pl, { saved: "pl" });
    const answer = () => page.run("[...document.querySelectorAll('[data-odpowiedz] p')].map((p) => getComputedStyle(p).opacity).join() + (document.querySelector('[data-okno]').classList.contains('gra') ? ' plays' : '')");
    assert.match(await answer(), / plays$/, "the answer plays after the page opens");
    for (let i = 0; i < 60 && (await answer()) !== "1,1,1"; i += 1) await wait(100);
    assert.equal(await answer(), "1,1,1");
    assert.deepEqual(page.problems(), []);
  });
  test("a Polish browser lands on the Polish page and keeps its section; the choice made by hand wins", async () => {
    const first = await open("#instalacja", { languages: "pl-PL,pl" });
    assert.equal(await first.run("location.href"), `${browser.base}pl/#instalacja`);
    await first.press("[data-jezyk]");
    await wait(600);
    assert.equal(await first.run("location.pathname + ' ' + localStorage.getItem('relai-jezyk')"), "/ en");
    await first.run("history.back()");
    await wait(600);
    assert.equal(await first.run("location.pathname"), "/pl/", "Back returns to the Polish page");
  });
  test("the old address of the desk ends on the page", async () => {
    const page = await open("pl/biurko/", { saved: "pl" });
    await wait(400);
    assert.equal(await page.run("location.href"), `${browser.base}pl/`);
  });
});
