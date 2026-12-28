import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SECURITY_HEADERS, siteServer } from "../lib/server.mjs";

test("request targets that are not valid URLs answer 400, and valid ones keep their answers", async () => {
  const root = mkdtempSync(join(tmpdir(), "site-request-target-"));
  writeFileSync(join(root, "index.html"), "<p>home</p>");
  writeFileSync(join(root, "404.html"), "<p>missing</p>");
  const server = siteServer({ root });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  // node:http sends the target as written; fetch would normalize it.
  const get = (path, method = "GET") => new Promise((ok, fail) => {
    request({ host: "127.0.0.1", port: server.address().port, path, method, agent: false }, (res) => {
      let body = "";
      res.on("data", (chunk) => { body += chunk; });
      res.on("end", () => ok({ status: res.statusCode, headers: res.headers, body }));
    }).on("error", fail).end();
  });
  try {
    for (const target of ["//", "///", "//?a=b", "http://", "http://[", "http://host:port/", "//%"]) {
      const res = await get(target);
      assert.equal(res.status, 400, target);
      assert.equal(res.body, "bad request\n", target);
      for (const [name, value] of Object.entries(SECURITY_HEADERS)) assert.equal(res.headers[name], value, `${target} ${name}`);
      assert.equal((await get("/")).status, 200, `after ${target}`);
    }
    assert.deepEqual([(await get("//", "HEAD")).status, (await get("//", "HEAD")).body], [400, ""]);
    // Valid URLs with unusual paths keep their usual answers.
    for (const target of ["/%", "/%00", "/a//b", "*"]) assert.equal((await get(target)).status, 404, target);
    assert.equal((await get("/")).status, 200);
  } finally {
    await new Promise((ok) => server.close(ok));
    rmSync(root, { recursive: true, force: true });
  }
});
