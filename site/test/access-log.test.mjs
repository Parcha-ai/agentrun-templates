import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { siteServer } from "../lib/server.mjs";

test("each request writes one access line, without its query string or other headers", async () => {
  const root = mkdtempSync(join(tmpdir(), "site-access-log-"));
  writeFileSync(join(root, "index.html"), "<p>home</p>");
  writeFileSync(join(root, "404.html"), "<p>missing</p>");
  const lines = [];
  let wake = () => {};
  const server = siteServer({ root, log: (line) => { lines.push(line); wake(); } });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = async (path, init) => {
    const written = new Promise((ok) => { wake = ok; });
    await (await fetch(base + path, init)).arrayBuffer();
    await written;
    return JSON.parse(lines.at(-1));
  };
  try {
    const home = await request("/?email=private-query", {
      headers: { "cf-connecting-ip": "203.0.113.7", authorization: "Bearer private-key", cookie: "session=private-cookie", referer: "https://example.com/private-referer" },
    });
    assert.deepEqual(Object.keys(home), ["time", "method", "path", "status", "ms", "client_ip"]);
    assert.ok(!Number.isNaN(Date.parse(home.time)));
    assert.ok(home.ms >= 0);
    assert.deepEqual([home.method, home.path, home.status, home.client_ip], ["GET", "/", 200, "203.0.113.7"]);

    const missing = await request("/nope/", { headers: { "cf-connecting-ip": "2001:db8::7" } });
    assert.deepEqual([missing.path, missing.status, missing.client_ip], ["/nope/", 404, "2001:db8::7"]);

    const posted = await request("/", { method: "POST", body: "private-body", headers: { "cf-connecting-ip": "private text" } });
    assert.deepEqual([posted.method, posted.status, posted.client_ip], ["POST", 405, null]);

    assert.equal((await request("/")).client_ip, null);
    assert.equal(lines.length, 4);
    assert.doesNotMatch(lines.join("\n"), /private|\n.*\n.*\n.*\n/);
  } finally {
    await new Promise((ok) => server.close(ok));
    rmSync(root, { recursive: true, force: true });
  }
});
