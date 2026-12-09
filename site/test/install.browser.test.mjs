// The Install dialog in Chrome, on the fixture site, which offers AgentRun Cloud on every template page: site.js's own
// wiring of the saved-address keys, the dialog and the link it opens, which install.test.mjs can't reach. It drives
// Chrome through the DevTools protocol with Node's WebSocket, so it needs no package. Skipped where no Chrome is
// installed (the site's Docker build); CI's runner has one. CHROME_PATH names another binary.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "../build.mjs";
import { siteServer } from "../lib/server.mjs";
import { HOSTED_CONSOLE } from "../assets/install-address.js";

const here = dirname(fileURLToPath(import.meta.url));
const fixture = join(here, "fixtures", "repo");
const SHA = "0123456789abcdef0123456789abcdef01234567";
const SOURCE = `github:Parcha-ai/agentrun-templates/templates/sample-watch@${SHA}`;
const CHROME = [process.env.CHROME_PATH, "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => p && existsSync(p));

// A link the page opens in a new tab is recorded instead of followed, so no console is ever contacted. Everything
// else in site.js runs as it does for a reader.
const RECORD_OPENS = `window.__opened = [];
const click = HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click = function () { if (this.target === "_blank") window.__opened.push(this.href); else click.call(this); };`;

/** Starts headless Chrome on one blank page; `run` evaluates in that page, `key` presses a key in it. */
async function startChrome(profile) {
  // --password-store=basic: Linux Chrome otherwise waits on the desktop keyring over D-Bus before its first request,
  // 25 seconds where there is no keyring.
  const args = ["--headless=new", "--no-first-run", "--no-default-browser-check", "--disable-gpu", "--password-store=basic",
    `--user-data-dir=${profile}`, "--remote-debugging-port=0"];
  if (process.getuid?.() === 0) args.push("--no-sandbox");
  const proc = spawn(CHROME, [...args, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const endpoint = await new Promise((resolve, reject) => {
    let err = "";
    proc.stderr.on("data", (d) => {
      err += d;
      const m = /DevTools listening on (ws:\/\/\S+)/.exec(err);
      if (m) resolve(m[1]);
    });
    proc.on("exit", (code) => reject(new Error(`Chrome exited (${code}) before DevTools listened: ${err}`)));
  });
  const ws = new WebSocket(endpoint);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = () => reject(new Error(`no DevTools connection at ${endpoint}`)); });
  let next = 0;
  const pending = new Map();
  const waiting = [];
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
      return;
    }
    for (const w of [...waiting]) if (w.method === msg.method && w.sessionId === msg.sessionId) { waiting.splice(waiting.indexOf(w), 1); w.resolve(msg.params); }
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++next;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const page = (method, params) => send(method, params, sessionId);
  const event = (method) => new Promise((resolve) => waiting.push({ method, sessionId, resolve }));
  await page("Page.enable");
  await page("Page.addScriptToEvaluateOnNewDocument", { source: RECORD_OPENS });
  const run = async (expression) => {
    // userGesture: a click here is a reader's click, as a new tab needs.
    const { result, exceptionDetails } = await page("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  /** Waits until `expression` holds in the page, for up to five seconds. */
  const until = (expression) => run(`new Promise((ok, no) => { const t0 = Date.now(); (function tick() {
    if (${expression}) ok(true);
    else if (Date.now() - t0 > 5000) no(new Error(${JSON.stringify(`never true: ${expression}`)}));
    else setTimeout(tick, 20); })(); })`);
  return {
    run,
    until,
    async open(url) {
      const loaded = event("Page.loadEventFired");
      await page("Page.navigate", { url });
      await loaded;
      // site.js shows the Install button once it has read the saved address.
      await until(`document.querySelector("[data-install]")?.hidden === false`);
    },
    async key(key, code, keyCode) {
      for (const type of ["keyDown", "keyUp"]) await page("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: keyCode, ...(type === "keyDown" && key === "Enter" ? { text: "\r" } : {}) });
    },
    async close() {
      ws.close();
      if (proc.exitCode === null) await new Promise((resolve) => { proc.once("exit", resolve); proc.kill(); });
    },
  };
}

test("Install in Chrome: an older saved address waits for the reader's pick, which replaces it and opens the console", { skip: !CHROME && "no Chrome installed", timeout: 90_000 }, async () => {
  const root = mkdtempSync(join(tmpdir(), "site-browser-"));
  const out = mkdtempSync(join(tmpdir(), "site-dist-"));
  const cache = mkdtempSync(join(tmpdir(), "site-cache-"));
  const profile = mkdtempSync(join(tmpdir(), "site-chrome-"));
  let server, chrome;
  try {
    // The fixture template as it is: it uses GitHub, and its page still offers AgentRun Cloud.
    cpSync(fixture, root, { recursive: true });
    await build({ root, out, sha: SHA, offline: true, cacheDir: cache, log: () => {} });
    server = siteServer({ root: out });
    await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
    const url = `http://127.0.0.1:${server.address().port}/templates/sample-watch/`;
    chrome = await startChrome(profile);
    const { run } = chrome;
    const state = () => run(`({
      button: document.querySelector("[data-install]").textContent,
      dialog: document.querySelector("[data-install-dialog]").open,
      field: document.querySelector("#ar-address").value,
      focus: document.activeElement?.hasAttribute("data-install") ? "install" : document.activeElement?.hasAttribute("data-install-hosted") ? "hosted" : document.activeElement?.id || document.activeElement?.tagName,
      opened: window.__opened,
      saved: localStorage.getItem("agentrun.marketplace.console"),
      old: localStorage.getItem("agentrun.marketplace.address"),
    })`);
    const installUrl = (base) => `${base}/#/templates/install?src=${encodeURIComponent(SOURCE)}`;
    // The dialog's close event, which hands focus back to the Install button, runs after the click that closes it.
    const closed = () => chrome.until(`!document.querySelector("[data-install-dialog]").open && document.activeElement?.hasAttribute("data-install")`);

    // A reader whose browser saved an address that has no DNS record, under the older key.
    await chrome.open(url);
    await run(`localStorage.clear(); localStorage.setItem("agentrun.marketplace.address", "console.agentrun.com")`);
    await chrome.open(url);
    assert.deepEqual(await state(), { button: "Install on your AgentRun", dialog: false, field: "", focus: "BODY", opened: [], saved: null, old: "console.agentrun.com" });
    // Install asks first: the old address fills the field and has focus; nothing opens.
    await run(`document.querySelector("[data-install]").click()`);
    assert.deepEqual(await state(), { button: "Install on your AgentRun", dialog: true, field: "https://console.agentrun.com", focus: "ar-address", opened: [], saved: null, old: "console.agentrun.com" });
    // The reader picks AgentRun Cloud: it opens with the page's pinned source, is kept, and the old key is gone.
    await run(`document.querySelector("[data-install-hosted]").click()`);
    await closed();
    assert.deepEqual(await state(), { button: "Install on console.agentrun.ai", dialog: false, field: "https://console.agentrun.com", focus: "install", opened: [installUrl(HOSTED_CONSOLE)], saved: HOSTED_CONSOLE, old: null });
    // From then on Install opens it directly, after a reload too.
    await chrome.open(url);
    await run(`document.querySelector("[data-install]").click()`);
    assert.deepEqual(await state(), { button: "Install on console.agentrun.ai", dialog: false, field: "", focus: "BODY", opened: [installUrl(HOSTED_CONSOLE)], saved: HOSTED_CONSOLE, old: null });

    // A reader who confirms their own address with Enter: the typed address opens, not AgentRun Cloud.
    await run(`localStorage.clear(); localStorage.setItem("agentrun.marketplace.address", "localhost:7340")`);
    await chrome.open(url);
    await run(`document.querySelector("[data-install]").click()`);
    assert.equal((await state()).field, "http://localhost:7340");
    await chrome.key("Enter", "Enter", 13);
    await closed();
    assert.deepEqual(await state(), { button: "Install on localhost:7340", dialog: false, field: "http://localhost:7340", focus: "install", opened: [installUrl("http://localhost:7340")], saved: "http://localhost:7340", old: null });

    // A new reader: AgentRun Cloud is the suggested choice and has focus.
    await run(`localStorage.clear()`);
    await chrome.open(url);
    await run(`document.querySelector("[data-install]").click()`);
    assert.deepEqual(await state(), { button: "Install on your AgentRun", dialog: true, field: "", focus: "hosted", opened: [], saved: null, old: null });
    assert.equal(await run(`document.querySelector("[data-install-hosted]").textContent`), "Install on AgentRun Cloud");
    // Cloud's address typed into the field and submitted with Enter is taken like any other: Cloud's own install screen
    // decides what it installs. The field has focus, so Enter submits the form rather than pressing Cloud's button.
    await run(`const f = document.querySelector("#ar-address"); f.focus(); f.value = "console.agentrun.ai"`);
    assert.equal((await state()).focus, "ar-address");
    await chrome.key("Enter", "Enter", 13);
    await closed();
    assert.deepEqual(await state(), { button: "Install on console.agentrun.ai", dialog: false, field: "console.agentrun.ai", focus: "install", opened: [installUrl(HOSTED_CONSOLE)], saved: HOSTED_CONSOLE, old: null });
  } finally {
    await chrome?.close();
    if (server) await new Promise((ok) => server.close(ok));
    for (const d of [root, out, cache, profile]) rmSync(d, { recursive: true, force: true, maxRetries: 5 });
  }
});
