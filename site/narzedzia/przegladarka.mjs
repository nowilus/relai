// The site in a real Chrome, for the test of its behaviour and for the picture of a shared link: a small server of site/
// and the DevTools protocol over Node's own WebSocket (Node 22+). No packages. CHROME = path to the browser, if it stands elsewhere.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = resolve(fileURLToPath(import.meta.url), "..", "..");
const PLACES = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"];
const TYPES = Object.freeze({ ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".woff2": "font/woff2" });
export const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** Path of the browser, or null when this computer has none. */
export const findChrome = () => (process.env.CHROME ? [process.env.CHROME] : PLACES).find((path) => existsSync(path)) ?? null;

async function serve() {
  const server = createServer((request, response) => {
    const path = resolve(SITE, `.${decodeURIComponent(new URL(request.url, "http://x").pathname)}`);
    const file = extname(path) ? path : join(path, "index.html");
    if (!file.startsWith(SITE + sep) || !existsSync(file)) { response.writeHead(404).end(); return; }
    response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  return server;
}

/** One tab. `send` calls the protocol, `run` evaluates in the page, `events` hears what the page reports. */
async function openTab(port) {
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done, failed) => { socket.onopen = done; socket.onerror = failed; });
  const waiting = new Map();
  const events = [];
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) { events.push(message); return; }
    waiting.get(message.id)?.(message);
    waiting.delete(message.id);
  };
  let last = 0;
  const send = (method, params = {}) => new Promise((done, failed) => {
    last += 1;
    waiting.set(last, ({ error, result }) => (error ? failed(new Error(`${method}: ${error.message}`)) : done(result)));
    socket.send(JSON.stringify({ id: last, method, params }));
  });
  const run = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  await Promise.all(["Page", "Runtime", "Network", "Log"].map((domain) => send(`${domain}.enable`)));
  return { send, run, events };
}

/** Starts both. `close` ends them and removes the profile. */
export async function startBrowser(chrome = findChrome()) {
  if (!chrome) throw new Error("Chrome not found (set CHROME to its path)");
  const server = await serve();
  const profile = mkdtempSync(join(tmpdir(), "relai-strona-"));
  // the runner of GitHub has no sandbox for a browser started by hand; the only pages opened here are our own
  const sandbox = process.platform === "linux" ? ["--no-sandbox"] : [];
  const browser = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", ...sandbox, "about:blank"], { stdio: "ignore" });
  const close = async () => {
    const closed = new Promise((done) => browser.once("exit", done));
    browser.kill();
    server.closeAllConnections();
    server.close();
    // the timer must not keep the program alive once the browser is gone
    await Promise.race([closed, new Promise((done) => setTimeout(done, 5000).unref())]);
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* Windows may still hold a file: a relai-strona-* folder stays in the temp folder */ }
  };
  const portFile = join(profile, "DevToolsActivePort");
  for (let i = 0; i < 80 && !existsSync(portFile); i += 1) await wait(250);
  if (!existsSync(portFile)) { await close(); throw new Error(`Chrome did not start: ${chrome}`); }
  await wait(100);
  const [port] = readFileSync(portFile, "utf8").split("\n");
  return { base: `http://127.0.0.1:${server.address().port}/`, tab: () => openTab(port), close };
}
