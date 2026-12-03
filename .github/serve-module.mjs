// One of @parcha/agentrun-serve's internal modules, by name, for the checks that call serve's own code (parse-evals,
// lint-caps, visibility-schema). Its package exports none of them. A release builds each module either as
// dist/<name>.js or, bundled, as one chunk dist/chunks/<name>-<HASH>.js under a hash that changes with every build. This
// finds it either way, and stops naming the files it saw when there is none or more than one.
import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

/** The file of serve's module `name` (such as "template-eval"), under the package whose package.json is `pkgJson`. */
export function serveModuleFile(pkgJson, name) {
  const dist = join(dirname(pkgJson), "dist");
  const flat = join(dist, `${name}.js`);
  if (existsSync(flat)) return flat;
  const chunks = join(dist, "chunks");
  const pattern = new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-[A-Za-z0-9_]+\\.js$`);
  const found = existsSync(chunks) ? readdirSync(chunks).filter((f) => pattern.test(f)) : [];
  if (found.length === 1) return join(chunks, found[0]);
  throw new Error(
    found.length
      ? `@parcha/agentrun-serve has ${found.length} chunks for ${name}: ${found.join(", ")}`
      : `@parcha/agentrun-serve has no ${name} module: neither dist/${name}.js nor dist/chunks/${name}-<hash>.js`,
  );
}

/** Serve's module `name`, imported. */
export async function serveModule(pkgJson, name) {
  return import(pathToFileURL(serveModuleFile(pkgJson, name)));
}
