// serveModule reads a module of @parcha/agentrun-serve from either layout a release ships: dist/<name>.js, or a bundled
// dist/chunks/<name>-<hash>.js. A release with neither, or with two chunks of one name, stops the check by name.
// Run: node --test .github/serve-module.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { serveModule } from "./serve-module.mjs";

/** A package folder holding `files` ({"dist/x.js": "<source>"}). */
const pkg = (files) => {
  const dir = mkdtempSync(join(tmpdir(), "serve-module-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return dir;
};
/** The package.json serveModule is given for package folder `dir`. */
const json = (dir) => join(dir, "package.json");

test("a module ships flat or as one bundled chunk, and is read from either", async () => {
  const dirs = [
    pkg({ "dist/template-eval.js": "export const readCases = () => 'flat';" }),
    pkg({ "dist/chunks/template-eval-CMPAI72N.js": "export const readCases = () => 'chunk';", "dist/chunks/template-eval-worker-AB12CD34.js": "export const readCases = () => 'worker';" }),
    // A release that ships both reads the flat file.
    pkg({ "dist/template-eval.js": "export const readCases = () => 'flat';", "dist/chunks/template-eval-CMPAI72N.js": "export const readCases = () => 'chunk';" }),
  ];
  try {
    assert.deepEqual(await Promise.all(dirs.map(async (d) => (await serveModule(json(d), "template-eval")).readCases())), ["flat", "chunk", "flat"]);
  } finally {
    for (const d of dirs) rmSync(d, { recursive: true, force: true });
  }
});

test("a release with no such module, or two chunks of it, stops with what it found", async () => {
  const none = pkg({ "dist/chunks/answer-json-ACRMN5P5.js": "export {};" });
  const two = pkg({ "dist/chunks/template-eval-AAAA1111.js": "export {};", "dist/chunks/template-eval-BBBB2222.js": "export {};" });
  try {
    await assert.rejects(serveModule(json(none), "template-eval"), /no template-eval module: neither dist\/template-eval\.js nor dist\/chunks\/template-eval-<hash>\.js/);
    await assert.rejects(serveModule(json(two), "template-eval"), /has 2 chunks for template-eval: (?=.*template-eval-AAAA1111\.js)(?=.*template-eval-BBBB2222\.js)/);
  } finally {
    for (const d of [none, two]) rmSync(d, { recursive: true, force: true });
  }
});
