#!/usr/bin/env node
// Checks that site/hosted-console.json lists exactly the templates AgentRun Cloud installs in one click, so a page never
// offers an install Cloud refuses and never hides one it has.
//
// Production Cloud answers which those are: GET /v2/marketplace/templates lists this marketplace's templates, and an
// entry whose `here` is the template's own name is one Cloud ships and can run. (`here` with any other id is a package
// the key's workspace imported for itself.) Only names in this checkout's index count, so a pull request can drop one.
// A template that uses an app in site/cloud-apps-not-offered.json doesn't count either: Cloud would refuse its install.
//
//   AGENTRUN_API_KEY=... node scripts/check-cloud-templates.mjs            exit 1 with one line per difference
//   AGENTRUN_API_KEY=... node scripts/check-cloud-templates.mjs --write    write Cloud's list to the file
//
// The key needs only the research:read scope. It is sent only to Cloud's API, as a header, and never printed.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cloudAppsNotOffered, composioApps } from "../site/lib/cloud.mjs";
import { frontMatter } from "../site/lib/yaml.mjs";

const CLOUD_LIST = "https://api.agentrun.ai/v2/marketplace/templates";

/** The names in `index` that Cloud installs, sorted, from its answer, less those `refused` names. An answer that read
 *  no list throws. */
export function cloudInstalls(answer, index, refused = []) {
  if (!["read", "stale"].includes(answer?.state) || !Array.isArray(answer.templates) || !answer.templates.length) {
    throw new Error(`AgentRun Cloud has no marketplace list to compare (state: ${answer?.state ?? "none"})`);
  }
  return answer.templates.filter((t) => t.here === t.name && index.includes(t.name) && !refused.includes(t.name)).map((t) => t.name).sort();
}

/** One line per name the two lists don't share. */
export function differences(listed, cloud) {
  return [
    ...listed.filter((n) => !cloud.includes(n)).map((n) => `${n}: listed, but AgentRun Cloud doesn't install it, so its Install button would fail`),
    ...cloud.filter((n) => !listed.includes(n)).map((n) => `${n}: AgentRun Cloud installs it, but it isn't listed, so its page doesn't offer Cloud`),
  ];
}

export async function readCloud(key, fetchImpl = fetch) {
  if (!key) throw new Error("AGENTRUN_API_KEY is not set");
  const res = await fetchImpl(CLOUD_LIST, { headers: { authorization: `Bearer ${key}` }, redirect: "error", signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`AgentRun Cloud answered ${res.status} for its marketplace list`);
  return res.json();
}

async function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const file = join(root, "site", "hosted-console.json");
  const json = (path) => JSON.parse(readFileSync(path, "utf8"));
  const entries = json(join(root, ".agentrun", "marketplace.json")).templates;
  // The templates whose install Cloud would refuse for an app it doesn't offer yet. Only this repository's own
  // templates are read: Cloud ships no other source that uses Composio.
  const notOffered = cloudAppsNotOffered(root);
  const refused = entries.filter((t) => String(t.source).startsWith("./")).filter((t) => {
    const { data } = frontMatter(readFileSync(join(root, t.source, "agent.md"), "utf8"));
    return composioApps(data ?? {}).some((app) => notOffered.includes(app));
  }).map((t) => t.name);
  const cloud = cloudInstalls(await readCloud(process.env.AGENTRUN_API_KEY), entries.map((t) => t.name), refused);
  if (process.argv.includes("--write")) {
    writeFileSync(file, `${JSON.stringify(cloud, null, 2)}\n`);
    console.log(`site/hosted-console.json: ${cloud.length} templates`);
    return;
  }
  const problems = differences(json(file), cloud);
  if (problems.length) {
    console.error([...problems, "Fix: AGENTRUN_API_KEY=... node scripts/check-cloud-templates.mjs --write"].join("\n"));
    process.exitCode = 1;
  } else console.log(`site/hosted-console.json matches AgentRun Cloud: ${cloud.length} templates`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`check-cloud-templates could not run: ${error.message}`);
    process.exitCode = 1;
  });
}
