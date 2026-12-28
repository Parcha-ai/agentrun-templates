import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { accessLine, siteServer } from "../lib/server.mjs";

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
      headers: { "x-envoy-external-address": "203.0.113.7", authorization: "Bearer private-key", cookie: "session=private-cookie", referer: "https://example.com/private-referer" },
    });
    assert.deepEqual(Object.keys(home), ["time", "method", "path", "status", "ms", "client_ip", "cf_ip_claim"]);
    assert.ok(!Number.isNaN(Date.parse(home.time)));
    assert.ok(home.ms >= 0);
    assert.deepEqual([home.method, home.path, home.status, home.client_ip, home.cf_ip_claim], ["GET", "/", 200, "203.0.113.7", null]);

    const missing = await request("/nope/", { headers: { "x-envoy-external-address": "2001:db8::7" } });
    assert.deepEqual([missing.path, missing.status, missing.client_ip], ["/nope/", 404, "2001:db8::7"]);

    const posted = await request("/", { method: "POST", body: "private-body", headers: { "x-envoy-external-address": "private text", "cf-connecting-ip": "private text" } });
    assert.deepEqual([posted.method, posted.status, posted.client_ip, posted.cf_ip_claim], ["POST", 405, null, null]);

    const madeUp = { "cf-connecting-ip": "198.51.100.1", "x-forwarded-for": "198.51.100.2", "x-real-ip": "198.51.100.3" };
    const claimed = await request("/", { headers: { ...madeUp, "x-envoy-external-address": "203.0.113.7" } });
    assert.deepEqual([claimed.client_ip, claimed.cf_ip_claim], ["203.0.113.7", "198.51.100.1"]);
    const unvouched = await request("/", { headers: madeUp });
    assert.deepEqual([unvouched.client_ip, unvouched.cf_ip_claim], [null, "198.51.100.1"]);

    const bare = await request("/");
    assert.deepEqual([bare.client_ip, bare.cf_ip_claim], [null, null]);
    assert.equal(lines.length, 6);
    assert.doesNotMatch(lines.join("\n"), /private|198\.51\.100\.[23]/);
  } finally {
    await new Promise((ok) => server.close(ok));
    rmSync(root, { recursive: true, force: true });
  }
});

test("the logged path is only ever a path", () => {
  const path = (url) => JSON.parse(accessLine({ method: "GET", url, headers: {} }, { headersSent: true, statusCode: 200 }, 0)).path;
  assert.equal(path("/templates/?a=b#c"), "/templates/");
  assert.equal(path("http://user:private@example.com/templates/?a=b"), "/templates/");
  assert.equal(path("//assets/logo.svg?v=1"), "//assets/logo.svg");
  assert.equal(path("http://["), null);
  assert.equal(path(`/${"x".repeat(1000)}`).length, 512);
});
