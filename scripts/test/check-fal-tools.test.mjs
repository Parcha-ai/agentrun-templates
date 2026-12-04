import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { checkFalTools, collect, LIST, readList, refresh } from "../check-fal-tools.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const script = join(here, "..", "check-fal-tools.mjs");
const realTemplates = join(here, "..", "..", "templates");
const KEY = "fal_test_key_must_never_print";

function tmp(t, prefix) {
  const root = mkdtempSync(join(tmpdir(), prefix));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}

/** A templates/ folder: {name: {agent: front matter YAML, evals: {case: {yaml, fake?: {tool: answer}}}}}. */
function templatesDir(t, templates) {
  const root = tmp(t, "fal-check-");
  for (const [name, { agent, evals = {} }] of Object.entries(templates)) {
    mkdirSync(join(root, name));
    writeFileSync(join(root, name, "agent.md"), `---\nname: ${name}\n${agent}\n---\nBody.\n`);
    for (const [one, { yaml, fake }] of Object.entries(evals)) {
      mkdirSync(join(root, name, "evals", one, "fixtures"), { recursive: true });
      writeFileSync(join(root, name, "evals", one, "case.yaml"), yaml);
      if (fake) writeFileSync(join(root, name, "evals", one, "fixtures", "fal-mcp.json"), JSON.stringify({ server: "fal", tools: fake }));
    }
  }
  return root;
}

function listFile(t, tools, extra = {}) {
  const file = join(tmp(t, "fal-list-"), "fal-tools.json");
  writeFileSync(file, `${JSON.stringify({ ...extra, tools }, null, 2)}\n`);
  return file;
}

const LIVE = ["get_model_schema", "get_pricing", "get_submission", "run_model", "submit_jobs", "upload_file", "wait_for_jobs"];

const FAL = (tools, extra = "") => `mcp:
  - source: url
    toolkit: fal
    tools: [${tools.join(", ")}]
    required: true${extra}`;

const CASE = (grants) => `grants:\n${grants.map((g) => `  - ${g}`).join("\n")}\nmcp:\n  fal: fixtures/fal-mcp.json\n`;

test("all present: exit 0 with a one-line summary", (t) => {
  const root = templatesDir(t, {
    kit: {
      agent: FAL(["get_pricing", "run_model"], "\n    allow: [get_pricing]\n    pin:\n      run_model: { endpoint_id: [\"fal-ai/x\"] }"),
      evals: { one: { yaml: CASE(["mcp:fal/get_pricing", "mcp:fal/run_model"]), fake: { get_pricing: {}, run_model: {} } } },
    },
  });
  const out = checkFalTools({ root, list: listFile(t, LIVE) });
  assert.equal(out.code, 0, out.lines.join("\n"));
  assert.deepEqual(out.lines, ["fal check: ok, 2 fal tools named across 1 template all served by fal's MCP server"]);
});

test("a tool fal no longer serves fails in tools, allow and pin, naming each; the template beside it passes", (t) => {
  const root = templatesDir(t, {
    old: { agent: FAL(["get_pricing", "submit_job"], "\n    allow: [submit_job]\n    pin:\n      submit_job: { endpoint_id: [\"fal-ai/x\"] }") },
    fine: { agent: FAL(["run_model"]) },
  });
  const out = checkFalTools({ root, list: listFile(t, LIVE) });
  assert.equal(out.code, 1);
  assert.deepEqual(out.lines, [
    "old: agent.md: mcp[0].tools: submit_job is not a tool fal's MCP server serves",
    "old: agent.md: mcp[0].allow: submit_job is not a tool fal's MCP server serves",
    "old: agent.md: mcp[0].pin: submit_job is not a tool fal's MCP server serves",
  ]);
});

test("an eval case's fal grants and the tools its fake fal server serves are checked too", (t) => {
  const root = templatesDir(t, {
    kit: {
      agent: FAL(["run_model"]),
      evals: {
        stale: { yaml: CASE(["mcp:fal/run_model", "mcp:fal/submit_job", "mcp:slack/SLACK_SEND_MESSAGE"]), fake: { run_model: {}, submit_job: {} } },
        fresh: { yaml: CASE(["mcp:fal/run_model"]), fake: { run_model: {} } },
      },
    },
  });
  const out = checkFalTools({ root, list: listFile(t, LIVE) });
  assert.equal(out.code, 1);
  assert.deepEqual(out.lines, [
    "kit: evals/stale/case.yaml: grants[1]: submit_job is not a tool fal's MCP server serves",
    "kit: evals/stale/fixtures/fal-mcp.json: tools: submit_job is not a tool fal's MCP server serves",
  ]);
});

test("MCP entries of other toolkits and other servers' grants are not checked", (t) => {
  const root = templatesDir(t, {
    mail: {
      agent: `mcp:\n  - source: composio\n    toolkit: gmail\n    tools: [GMAIL_SEND_EMAIL, submit_job]\n    required: true`,
      evals: { one: { yaml: `grants:\n  - mcp:gmail/submit_job\nmcp:\n  gmail: fixtures/gmail-mcp.json\n` } },
    },
    kit: { agent: FAL(["run_model"]) },
  });
  const out = checkFalTools({ root, list: listFile(t, LIVE) });
  assert.equal(out.code, 0, out.lines.join("\n"));
  assert.deepEqual(out.lines, ["fal check: ok, 1 fal tool named across 1 template all served by fal's MCP server"]);
});

test("a templates dir where no template names a fal tool fails: a wrong path checks nothing", (t) => {
  const list = listFile(t, LIVE);
  const none = tmp(t, "fal-empty-");
  const mail = templatesDir(t, { mail: { agent: `mcp:\n  - source: composio\n    toolkit: gmail\n    tools: [GMAIL_SEND_EMAIL]` } });
  for (const root of [none, mail, join(none, "missing")]) {
    const out = checkFalTools({ root, list });
    assert.equal(out.code, 1, root);
    assert.deepEqual(out.lines, [`fal check: no template under ${root} names a fal tool, so nothing was checked`]);
  }
  const cli = spawnSync(process.execPath, [script, none], { encoding: "utf8" });
  assert.equal(cli.status, 1);
  assert.equal(cli.stderr, `fal check: no template under ${none} names a fal tool, so nothing was checked\n`);
});

test("a list that names no tool, or does not read, fails in one line", (t) => {
  const root = templatesDir(t, { kit: { agent: FAL(["run_model"]) } });
  const empty = checkFalTools({ root, list: listFile(t, []) });
  assert.equal(empty.code, 1);
  assert.match(empty.lines[0], /^fal check: .*fal-tools\.json lists no tools$/);
  const missing = checkFalTools({ root, list: join(tmp(t, "fal-none-"), "fal-tools.json") });
  assert.equal(missing.code, 1);
  assert.equal(missing.lines.length, 1);
  assert.match(missing.lines[0], /^fal check: ENOENT/);
});

test("a fake fal server that does not read fails naming the case", (t) => {
  const root = templatesDir(t, { kit: { agent: FAL(["run_model"]), evals: { one: { yaml: CASE(["mcp:fal/run_model"]) } } } });
  const out = checkFalTools({ root, list: listFile(t, LIVE) });
  assert.equal(out.code, 1);
  assert.match(out.lines[0], /^fal check: kit: evals\/one\/fixtures\/fal-mcp\.json, the case's fake fal server, does not read/);
});

test("a fake fal server whose tools are a list, not an object of tool names, fails naming the case", (t) => {
  const root = templatesDir(t, {
    kit: { agent: FAL(["run_model"]), evals: { one: { yaml: CASE(["mcp:fal/run_model"]), fake: [{ name: "submit_job" }] } } },
  });
  const out = checkFalTools({ root, list: listFile(t, LIVE) });
  assert.equal(out.code, 1);
  assert.deepEqual(out.lines, [
    "fal check: kit: evals/one/fixtures/fal-mcp.json, the case's fake fal server: its tools are not an object of tool names",
  ]);
});

test("the pinned list names fal's tools: run_model and submit_jobs, not submit_job", () => {
  const { tools } = readList(LIST);
  assert.ok(tools.includes("run_model") && tools.includes("submit_jobs") && tools.includes("wait_for_jobs"));
  assert.ok(!tools.includes("submit_job"));
  assert.deepEqual(tools, [...tools].sort());
});

test("collect reads the repo's own fal templates, their cases and their fakes", () => {
  const refs = collect(realTemplates);
  const templates = new Set(refs.map((r) => r.template));
  for (const name of ["brand-kit", "launch-video", "localize-video", "quick-image"]) assert.ok(templates.has(name), name);
  assert.ok(refs.some((r) => r.field.startsWith("grants[")));
  assert.ok(refs.some((r) => r.file.endsWith("fal-mcp.json")));
});

test("the repo's templates name only tools fal serves", () => {
  const out = checkFalTools({ root: realTemplates });
  assert.equal(out.code, 0, out.lines.join("\n"));
});

/** A local fake of fal's MCP server: initialize, notifications/initialized and tools/list paged `per` tools at a time
 *  by cursor, as JSON or as an event stream. Records each request; `fail` answers the first n requests with a status. */
async function fakeFal(t, { tools = LIVE, per = 3, sse = false, fail = [], session = "s-1" } = {}) {
  const seen = [];
  const server = createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const body = JSON.parse(raw);
    seen.push({ headers: req.headers, body });
    const f = fail.find((x) => x.times > 0);
    if (f) {
      f.times--;
      res.writeHead(f.status, { "content-type": "application/json" }).end(JSON.stringify({ error: `boom ${KEY}` }));
      return;
    }
    if (body.method === "notifications/initialized") return res.writeHead(202).end();
    let result;
    if (body.method === "initialize") result = { protocolVersion: "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "fake-fal" } };
    else if (body.method === "tools/list") {
      const start = Number(body.params?.cursor ?? 0);
      result = { tools: tools.slice(start, start + per).map((name) => ({ name, inputSchema: { type: "object" } })) };
      if (start + per < tools.length) result.nextCursor = String(start + per);
    } else return res.writeHead(404).end();
    const answer = JSON.stringify({ jsonrpc: "2.0", id: body.id, result });
    const headers = { "content-type": sse ? "text/event-stream" : "application/json", ...(body.method === "initialize" ? { "mcp-session-id": session } : {}) };
    res.writeHead(200, headers).end(sse ? `event: message\ndata: ${answer}\n\n` : answer);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  t.after(() => server.close());
  return { url: `http://127.0.0.1:${server.address().port}/mcp`, seen };
}

const noSleep = async () => {};

test("refresh: reads every page of fal's tools and rewrites the list sorted, with the day it was read", async (t) => {
  const fal = await fakeFal(t, { tools: ["wait_for_jobs", "run_model", "submit_jobs", "get_pricing", "upload_file"], per: 2 });
  const list = listFile(t, ["get_pricing", "run_model", "submit_job"], { about: "kept" });
  const out = await refresh({ key: KEY, list, server: fal.url, sleep: noSleep, now: new Date("2026-12-03T12:00:00Z") });
  assert.equal(out.code, 0, out.lines.join("\n"));
  const doc = JSON.parse(readFileSync(list, "utf8"));
  assert.deepEqual(doc.tools, ["get_pricing", "run_model", "submit_jobs", "upload_file", "wait_for_jobs"]);
  assert.equal(doc.read_at, "2026-12-03");
  assert.equal(doc.about, "kept");
  assert.equal(doc.server, fal.url);
  assert.deepEqual(out.lines.slice(1), ["added: submit_jobs, upload_file, wait_for_jobs", "removed: submit_job"]);
  assert.deepEqual(fal.seen.map((s) => s.body.method), ["initialize", "notifications/initialized", "tools/list", "tools/list", "tools/list"]);
  assert.deepEqual(fal.seen.slice(2).map((s) => s.body.params?.cursor ?? null), [null, "2", "4"]);
  for (const s of fal.seen) assert.equal(s.headers.authorization, `Bearer ${KEY}`);
  for (const s of fal.seen.slice(1)) assert.equal(s.headers["mcp-session-id"], "s-1");
  assert.ok(!out.lines.join("\n").includes(KEY));
});

test("refresh reads answers sent as an event stream", async (t) => {
  const fal = await fakeFal(t, { sse: true });
  const list = listFile(t, LIVE);
  const out = await refresh({ key: KEY, list, server: fal.url, sleep: noSleep });
  assert.equal(out.code, 0, out.lines.join("\n"));
  assert.deepEqual(JSON.parse(readFileSync(list, "utf8")).tools, LIVE);
  assert.equal(out.lines.length, 1);
});

test("refresh: a key fal refuses fails at once, the list untouched and the key never printed", async (t) => {
  const fal = await fakeFal(t, { fail: [{ status: 401, times: 5 }] });
  const list = listFile(t, ["run_model"]);
  const before = readFileSync(list, "utf8");
  const out = await refresh({ key: KEY, list, server: fal.url, sleep: noSleep });
  assert.equal(out.code, 1);
  assert.equal(fal.seen.length, 1);
  assert.equal(readFileSync(list, "utf8"), before);
  assert.match(out.lines[0], /HTTP 401: the key was not accepted/);
  assert.ok(!out.lines.join("\n").includes(KEY));
});

test("refresh retries a 5xx or 429 briefly, then goes on; three in a row fail and leave the list as it was", async (t) => {
  const flaky = await fakeFal(t, { fail: [{ status: 503, times: 1 }, { status: 429, times: 1 }] });
  const sleeps = [];
  const ok = await refresh({ key: KEY, list: listFile(t, ["run_model"]), server: flaky.url, sleep: async (ms) => sleeps.push(ms) });
  assert.equal(ok.code, 0, ok.lines.join("\n"));
  assert.deepEqual(sleeps, [1000, 3000]);

  const down = await fakeFal(t, { fail: [{ status: 502, times: 9 }] });
  const list = listFile(t, ["run_model"]);
  const before = readFileSync(list, "utf8");
  const out = await refresh({ key: KEY, list, server: down.url, sleep: noSleep });
  assert.equal(out.code, 1);
  assert.equal(down.seen.length, 3);
  assert.match(out.lines[0], /HTTP 502 after 3 tries/);
  assert.equal(readFileSync(list, "utf8"), before);
});

test("refresh: an unreachable server fails naming the network error, after three tries", async (t) => {
  let calls = 0;
  const fetch = async () => {
    calls++;
    throw Object.assign(new TypeError("fetch failed"), { cause: { code: "ECONNREFUSED" } });
  };
  const out = await refresh({ key: KEY, list: listFile(t, ["run_model"]), fetch, sleep: noSleep });
  assert.equal(out.code, 1);
  assert.equal(calls, 3);
  assert.match(out.lines[0], /network error \(ECONNREFUSED\) after 3 tries/);
});

test("refresh: an answer cut off after its headers is retried; cut off three times, it fails naming that", async (t) => {
  const fal = await fakeFal(t);
  /** Real answers from the fake, except the first `cuts` lose their body after the headers arrived. */
  const cutting = (cuts) => async (url, init) => {
    const response = await globalThis.fetch(url, init);
    if (cuts-- <= 0) return response;
    await response.arrayBuffer();
    const cut = Object.assign(new TypeError("terminated"), { cause: { code: "UND_ERR_SOCKET" } });
    return { ok: response.ok, status: response.status, headers: response.headers, text: () => Promise.reject(cut) };
  };
  const sleeps = [];
  const list = listFile(t, ["run_model"]);
  const ok = await refresh({ key: KEY, list, server: fal.url, fetch: cutting(1), sleep: async (ms) => sleeps.push(ms) });
  assert.equal(ok.code, 0, ok.lines.join("\n"));
  assert.deepEqual(sleeps, [1000]);
  assert.deepEqual(fal.seen.slice(0, 3).map((s) => s.body.method), ["initialize", "initialize", "notifications/initialized"]);
  assert.deepEqual(JSON.parse(readFileSync(list, "utf8")).tools, LIVE);

  const kept = listFile(t, ["run_model"]);
  const before = readFileSync(kept, "utf8");
  const out = await refresh({ key: KEY, list: kept, server: fal.url, fetch: cutting(9), sleep: noSleep });
  assert.equal(out.code, 1);
  assert.match(out.lines[0], /answer cut off \(UND_ERR_SOCKET\) after 3 tries/);
  assert.equal(readFileSync(kept, "utf8"), before);
});

test("refresh: a server that lists no tools leaves the list as it was", async (t) => {
  const fal = await fakeFal(t, { tools: [] });
  const list = listFile(t, ["run_model"]);
  const out = await refresh({ key: KEY, list, server: fal.url, sleep: noSleep });
  assert.equal(out.code, 1);
  assert.match(out.lines[0], /listed no tools/);
  assert.deepEqual(JSON.parse(readFileSync(list, "utf8")).tools, ["run_model"]);
});

test("refresh with no key: exit 1, FAL_KEY is not set, and no call", async (t) => {
  let calls = 0;
  const out = await refresh({ key: " ", list: listFile(t, ["run_model"]), fetch: async () => calls++, sleep: noSleep });
  assert.deepEqual(out, { code: 1, lines: ["FAL_KEY is not set"] });
  assert.equal(calls, 0);
});

test("cli: a template that names a tool fal doesn't serve exits 1 on stderr; --refresh with no key exits 1", (t) => {
  const root = templatesDir(t, { old: { agent: FAL(["submit_job"]) } });
  const bad = spawnSync(process.execPath, [script, root], { encoding: "utf8" });
  assert.equal(bad.status, 1);
  assert.equal(bad.stdout, "");
  assert.equal(bad.stderr, "old: agent.md: mcp[0].tools: submit_job is not a tool fal's MCP server serves\n");
  const env = { ...process.env };
  delete env.FAL_KEY;
  const refreshed = spawnSync(process.execPath, [script, "--refresh"], { encoding: "utf8", env });
  assert.equal(refreshed.status, 1);
  assert.equal(refreshed.stderr, "FAL_KEY is not set\n");
});
