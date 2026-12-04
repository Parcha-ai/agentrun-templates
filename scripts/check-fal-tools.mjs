#!/usr/bin/env node
// Checks that every fal MCP tool a template grants, allows, pins or fakes is one fal's MCP server still serves, so a
// tool fal renamed or removed fails here instead of at an owner's deploy ("The MCP server fal has no tool submit_job;
// its tools are ..."). It reads only the fields below: a tool named in prose alone (agent.md's body, a skill, a kit's
// output) is not checked.
//
// What it reads, under each templates/<name>/:
//   agent.md front matter, mcp[i] with toolkit: fal    the tool names in tools, allow and the keys of pin
//   evals/<case>/case.yaml                             each grant mcp:fal/<tool>, and its fake fal server (mcp.fal, a
//                                                      fixture file): each tool that fake serves
// Each is checked against fal's tool list pinned in scripts/fal-tools.json. Offline: no key, no network.
//
//   node scripts/check-fal-tools.mjs [templates-dir]
//
// The pinned list is refreshed from fal's MCP server: initialize, then tools/list by cursor, with the key sent only as
// a bearer header and never printed. fal's server asks for a key even to list its tools.
//
//   FAL_KEY=... node scripts/check-fal-tools.mjs --refresh
//
// Exit 0 with one summary line when every tool exists; exit 1 with one line per tool fal doesn't serve, or one line
// saying why the check could not run: a file that does not read, a fake fal server whose tools are not an object of
// tool names, or a templates dir where no template names a fal tool (a wrong path checks nothing).

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { frontMatter, parseYaml } from "../site/lib/yaml.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
export const LIST = join(HERE, "fal-tools.json");
const SERVER = "https://mcp.fal.ai/mcp";
const PROTOCOL = "2025-06-18";
const MAX_PAGES = 20;
const TRIES = 3;
const BACKOFF_MS = [1000, 3000];
const TIMEOUT_MS = 30_000;

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const nameOf = (v) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const dirsOf = (at) => (existsSync(at) ? readdirSync(at).filter((n) => statSync(join(at, n)).isDirectory()).sort() : []);

/** Every fal tool the templates under `root` name: {template, file, field, tool}, `file` relative to the template. */
export function collect(root) {
  const refs = [];
  for (const name of dirsOf(root)) {
    const file = join(root, name, "agent.md");
    if (!existsSync(file)) continue;
    const add = (where, field, tool) => {
      const t = nameOf(tool);
      if (t) refs.push({ template: name, file: where, field, tool: t });
    };
    let data;
    try {
      ({ data } = frontMatter(readFileSync(file, "utf8")));
    } catch (error) {
      throw new Error(`${name}: agent.md front matter does not parse: ${error.message}`);
    }
    (Array.isArray(data.mcp) ? data.mcp : []).forEach((need, i) => {
      if (!isObject(need) || nameOf(need.toolkit)?.toLowerCase() !== "fal") return;
      for (const tool of Array.isArray(need.tools) ? need.tools : []) add("agent.md", `mcp[${i}].tools`, tool);
      for (const tool of Array.isArray(need.allow) ? need.allow : []) add("agent.md", `mcp[${i}].allow`, tool);
      for (const tool of isObject(need.pin) ? Object.keys(need.pin) : []) add("agent.md", `mcp[${i}].pin`, tool);
    });
    for (const one of dirsOf(join(root, name, "evals"))) {
      const at = join(root, name, "evals", one);
      const caseFile = join(at, "case.yaml");
      if (!existsSync(caseFile)) continue;
      const where = `evals/${one}/case.yaml`;
      let spec;
      try {
        spec = parseYaml(readFileSync(caseFile, "utf8"));
      } catch (error) {
        throw new Error(`${name}: ${where} does not parse: ${error.message}`);
      }
      if (!isObject(spec)) continue;
      (Array.isArray(spec.grants) ? spec.grants : []).forEach((grant, i) => {
        const m = typeof grant === "string" ? /^mcp:fal\/(.+)$/.exec(grant.trim()) : null;
        if (m) add(where, `grants[${i}]`, m[1]);
      });
      const fake = isObject(spec.mcp) ? nameOf(spec.mcp.fal) : undefined;
      if (!fake) continue;
      const fakeWhere = `evals/${one}/${fake}`;
      let served;
      try {
        served = JSON.parse(readFileSync(join(at, fake), "utf8")).tools;
      } catch (error) {
        throw new Error(`${name}: ${fakeWhere}, the case's fake fal server, does not read: ${error.message}`);
      }
      // A fake's tools are an object keyed by tool name; any other shape would leave them unchecked.
      if (!isObject(served)) {
        throw new Error(`${name}: ${fakeWhere}, the case's fake fal server: its tools are not an object of tool names`);
      }
      for (const tool of Object.keys(served)) add(fakeWhere, "tools", tool);
    }
  }
  return refs;
}

/** The pinned list: {tools: [...]} read from `file`. Throws when it does not read or names no tool. */
export function readList(file = LIST) {
  const doc = JSON.parse(readFileSync(file, "utf8"));
  const tools = Array.isArray(doc?.tools) ? doc.tools.filter((t) => nameOf(t)) : [];
  if (!tools.length) throw new Error(`${file} lists no tools`);
  return { ...doc, tools };
}

/** The check, offline. Returns {code, lines}; never throws. */
export function checkFalTools({ root, list = LIST }) {
  let refs;
  let live;
  try {
    live = new Set(readList(list).tools);
    refs = collect(root);
  } catch (error) {
    return { code: 1, lines: [`fal check: ${error.message}`] };
  }
  const lines = refs
    .filter((ref) => !live.has(ref.tool))
    .map((ref) => `${ref.template}: ${ref.file}: ${ref.field}: ${ref.tool} is not a tool fal's MCP server serves`);
  if (lines.length) return { code: 1, lines };
  if (!refs.length) return { code: 1, lines: [`fal check: no template under ${root} names a fal tool, so nothing was checked`] };
  const tools = new Set(refs.map((r) => r.tool)).size;
  const templates = new Set(refs.map((r) => r.template)).size;
  return { code: 0, lines: [`fal check: ok, ${plural(tools, "fal tool")} named across ${plural(templates, "template")} all served by fal's MCP server`] };
}

class FetchError extends Error {}

/** One JSON-RPC message's answer, from a body that is JSON or a server-sent event stream (the answer is the event
 *  whose data carries the request's id). */
function answerOf(text, contentType, id) {
  const messages = [];
  if (/text\/event-stream/i.test(contentType ?? "")) {
    for (const event of text.split(/\r?\n\r?\n/)) {
      const data = event.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trimStart()).join("\n");
      if (data) messages.push(JSON.parse(data));
    }
  } else messages.push(JSON.parse(text));
  const answer = messages.flat().find((m) => isObject(m) && m.id === id);
  if (!answer) throw new FetchError("answered without the request's reply");
  if (answer.error) throw new FetchError(`answered error ${answer.error.code ?? ""} ${answer.error.message ?? ""}`.trim());
  return answer.result;
}

/** One POST to the MCP server, retried on a network error, a timeout, an answer cut off after its headers, 429 or
 *  5xx; any other non-2xx fails at once. */
async function post(body, { server, key, session, fetch, sleep }) {
  let last = "";
  for (let attempt = 1; attempt <= TRIES; attempt++) {
    let response;
    try {
      response = await fetch(server, {
        method: "POST",
        headers: {
          authorization: `Bearer ${key}`,
          "content-type": "application/json",
          accept: "application/json, text/event-stream",
          "mcp-protocol-version": PROTOCOL,
          ...(session ? { "mcp-session-id": session } : {}),
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.ok) return { response, text: await response.text() };
    } catch (error) {
      const what = response ? "answer cut off" : "network error";
      response = undefined;
      last = error?.name === "TimeoutError" ? `no answer in ${TIMEOUT_MS / 1000}s` : `${what} (${error?.cause?.code ?? error?.message ?? "fetch failed"})`;
    }
    if (response) {
      last = `HTTP ${response.status}`;
      if (response.status === 401 || response.status === 403) throw new FetchError(`${last}: the key was not accepted`);
      if (response.status !== 429 && response.status < 500) throw new FetchError(last);
    }
    if (attempt < TRIES) await sleep(BACKOFF_MS[attempt - 1] ?? BACKOFF_MS.at(-1));
  }
  throw new FetchError(`${last} after ${TRIES} tries`);
}

/** fal's tool names, read live from its MCP server. `server`, `fetch` and `sleep` are injectable for tests. Returns
 *  {code, lines, tools}; never throws, and never prints the key. */
export async function readLive({ key, server = SERVER, fetch = globalThis.fetch, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  key = typeof key === "string" ? key.trim() : "";
  if (!key) return { code: 1, lines: ["FAL_KEY is not set"] };
  const ctx = { server, key, fetch, sleep };
  try {
    const init = await post({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: PROTOCOL, capabilities: {}, clientInfo: { name: "agentrun-templates-fal-check", version: "1" } } }, ctx);
    answerOf(init.text, init.response.headers.get("content-type"), 1);
    ctx.session = init.response.headers.get("mcp-session-id") ?? undefined;
    await post({ jsonrpc: "2.0", method: "notifications/initialized" }, ctx);
    const tools = new Set();
    let cursor;
    for (let page = 0, id = 2; page < MAX_PAGES; page++, id++) {
      const { response, text } = await post({ jsonrpc: "2.0", id, method: "tools/list", params: cursor ? { cursor } : {} }, ctx);
      const result = answerOf(text, response.headers.get("content-type"), id);
      if (!isObject(result) || !Array.isArray(result.tools)) throw new FetchError("answered tools/list without a tools list");
      for (const tool of result.tools) if (isObject(tool) && nameOf(tool.name)) tools.add(tool.name.trim());
      cursor = nameOf(result.nextCursor);
      if (!cursor) {
        if (!tools.size) throw new FetchError("listed no tools");
        return { code: 0, lines: [], tools: [...tools].sort() };
      }
    }
    throw new FetchError(`still had more after ${MAX_PAGES} pages`);
  } catch (error) {
    const why = error instanceof FetchError ? error.message : `${error?.message ?? error}`;
    return { code: 1, lines: [`fal check: could not read fal's tools from ${server}: ${why.split(key).join("[key]")}`] };
  }
}

/** --refresh: read fal's tools live and rewrite `list` with them and today's date, keeping its other fields. */
export async function refresh({ key, list = LIST, server = SERVER, fetch, sleep, now = new Date() }) {
  const live = await readLive({ key, server, fetch, sleep });
  if (live.code) return live;
  let doc = {};
  try {
    doc = JSON.parse(readFileSync(list, "utf8"));
  } catch {}
  const before = new Set(Array.isArray(doc.tools) ? doc.tools : []);
  const added = live.tools.filter((t) => !before.has(t));
  const removed = [...before].filter((t) => !live.tools.includes(t)).sort();
  const read_at = now.toISOString().slice(0, 10);
  writeFileSync(list, `${JSON.stringify({ ...doc, server, read_at, read_by: "scripts/check-fal-tools.mjs --refresh", tools: live.tools }, null, 2)}\n`);
  const lines = [`fal check: wrote ${plural(live.tools.length, "tool")} to ${list} (read ${read_at})`];
  if (added.length) lines.push(`added: ${added.join(", ")}`);
  if (removed.length) lines.push(`removed: ${removed.join(", ")}`);
  return { code: 0, lines };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const { code, lines } = args[0] === "--refresh"
    ? await refresh({ key: process.env.FAL_KEY })
    : checkFalTools({ root: args[0] ? resolve(args[0]) : join(HERE, "..", "templates") });
  for (const line of lines) (code ? console.error : console.log)(line);
  process.exitCode = code;
}
