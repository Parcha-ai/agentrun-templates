// One module of an installed @parcha/agentrun-serve, named as its source file is ("template-eval"). A release ships it as
// dist/<name>.js, or bundles it into dist/chunks/<name>-<hash>.js; this imports whichever the installed release has.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** Imports module `name` from the package folder `packageDir`. Throws, naming what it found, when the release has no
 *  dist/<name>.js and not exactly one dist/chunks/<name>-<hash>.js. */
export async function serveModule(packageDir, name) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) throw new Error(`not a module name: ${JSON.stringify(name)}`);
  const flat = join(packageDir, "dist", `${name}.js`);
  if (existsSync(flat)) return import(pathToFileURL(flat));
  const chunks = join(packageDir, "dist", "chunks");
  // The hash has no hyphen, so template-eval never takes a chunk of template-eval-worker.
  const chunk = new RegExp(`^${name}-[A-Za-z0-9_]+\\.js$`);
  const found = existsSync(chunks) ? readdirSync(chunks).filter((f) => chunk.test(f)).sort() : [];
  if (found.length !== 1) {
    throw new Error(`@parcha/agentrun-serve in ${packageDir} has no dist/${name}.js and ${found.length ? `${found.length} chunks (${found.join(", ")})` : "no chunk"} at dist/chunks/${name}-<hash>.js`);
  }
  return import(pathToFileURL(join(chunks, found[0])));
}
