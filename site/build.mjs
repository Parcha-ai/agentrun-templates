#!/usr/bin/env node
// Builds marketplace.agentrun.ai into site/dist from the templates repo's index (.agentrun/marketplace.json) and the
// packages it lists. Usage: node site/build.mjs [--root <repo>] [--out <dir>] [--offline] [--base-url <url>]
//                                             [--repo <owner/name>] [--sha <commit>]

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { GitHub } from "./lib/github.mjs";
import { loadPackage, readIndex, SiteError } from "./lib/packages.mjs";
import { CATEGORY_TEXT, isFree, isTriggered, requirements, usesGithub } from "./lib/describe.mjs";
import { categoryPage, freePage, homePage, layout, listPage, notFoundPage, SITE_NAME, ollamaPage, templatePage, triggersPage } from "./lib/pages.mjs";
import { checkWebsite } from "./sync-website.mjs";
import { mdText } from "./lib/util.mjs";

const here = dirname(fileURLToPath(import.meta.url));
/** Self-host the website's typefaces and the weights this site uses. */
const FONTS = { "jetbrains-mono": [400, 500, 600], inter: [400, 500, 600] };

export async function build(options = {}) {
  checkWebsite();
  const root = resolve(options.root ?? join(here, ".."));
  const out = resolve(options.out ?? join(here, "dist"));
  const baseUrl = String(options.baseUrl ?? process.env.SITE_BASE_URL ?? "https://marketplace.agentrun.ai").replace(/\/+$/, "");
  const [repoOwner, repoName] = String(options.repo ?? process.env.SITE_REPO ?? "Parcha-ai/agentrun-templates").split("/");
  const log = options.log ?? ((msg) => process.stderr.write(`${msg}\n`));
  const gitRoot = (...args) => {
    try { return execFileSync("git", ["-C", root, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return ""; }
  };
  const sha = options.sha ?? process.env.SITE_SHA ?? (gitRoot("rev-parse", "HEAD") || process.env.GITHUB_SHA);
  if (!/^[0-9a-f]{40}$/.test(sha ?? "")) throw new SiteError("no commit to pin local templates to: build inside the templates repo's git checkout, or pass --sha");
  if (gitRoot("status", "--porcelain", "--", ".agentrun", "templates")) log("warn: the index or templates/ has uncommitted changes; install links pin HEAD, which does not have them");
  const lastmod = gitRoot("log", "-1", "--format=%cs") || new Date().toISOString().slice(0, 10);

  const github = new GitHub({ cacheDir: resolve(options.cacheDir ?? join(here, ".cache")), offline: !!options.offline, log });
  const index = readIndex(root);
  const ctx = { root, repo: { owner: repoOwner, name: repoName }, localSha: sha, github, log };

  const packages = [];
  for (const entry of index.templates) packages.push(await loadPackage(entry, ctx));
  // site/proven-live.json: {"<template>": "<date it was run live against real accounts>"}. A template not in it whose
  // tools come through Composio says so on its page.
  const provenFile = join(root, "site", "proven-live.json");
  const proven = existsSync(provenFile) ? JSON.parse(readFileSync(provenFile, "utf8")) : {};
  for (const [name, date] of Object.entries(proven)) {
    if (!packages.some((p) => p.name === name)) throw new SiteError(`site/proven-live.json names ${name}, which is not in the index`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date))) throw new SiteError(`site/proven-live.json: ${name} needs the date it was proven, as YYYY-MM-DD`);
  }
  for (const pkg of packages) pkg.provenLive = proven[pkg.name] ?? null;
  // site/hosted-console.json: ["<template>", ...], the templates AgentRun's hosted console installs, the packages
  // Parcha-ai/parcha pins in parcha-backend/docker/agentrun-server/marketplace-templates.json. Their Install dialog
  // offers that console; every other template asks for the reader's own AgentRun.
  const hostedFile = join(root, "site", "hosted-console.json");
  const hosted = existsSync(hostedFile) ? JSON.parse(readFileSync(hostedFile, "utf8")) : [];
  if (!Array.isArray(hosted)) throw new SiteError("site/hosted-console.json: a list of template names");
  for (const name of hosted) {
    const pkg = packages.find((p) => p.name === name);
    if (!pkg) throw new SiteError(`site/hosted-console.json names ${name}, which is not in the index`);
    if (!pkg.local) throw new SiteError(`site/hosted-console.json names ${name}, which is not in this repository's templates/: the hosted console installs only those`);
    if (usesGithub(pkg)) throw new SiteError(`site/hosted-console.json names ${name}, which uses GitHub: the hosted console refuses it`);
  }
  for (const pkg of packages) pkg.onHostedConsole = hosted.includes(pkg.name);
  const stats = new Map();
  for (const key of new Set(packages.map((p) => `${p.owner}/${p.repo}`))) {
    const [o, r] = key.split("/");
    stats.set(key, await github.repoStats(o, r));
  }

  const assetsDir = join(here, "assets");
  const assetFiles = readdirSync(assetsDir).sort();
  const assetVersion = createHash("sha256")
    .update(assetFiles.map((f) => readFileSync(join(assetsDir, f))).join("\0"))
    .update(readFileSync(join(here, "vendor/agentrun-website/source.json")))
    .digest("hex").slice(0, 10);
  const site = {
    baseUrl,
    url: (path) => `${baseUrl}${path}`,
    repo: { owner: repoOwner, name: repoName },
    repoUrl: `https://github.com/${repoOwner}/${repoName}`,
    sha,
    assetVersion,
  };

  const pages = [homePage(site, packages)];
  if (packages.some(isFree)) pages.push(freePage(site, packages));
  if (packages.some(isTriggered)) pages.push(triggersPage(site, packages));
  for (const pkg of packages) pages.push(templatePage(site, pkg, stats.get(`${pkg.owner}/${pkg.repo}`)));
  for (const cat of Object.keys(CATEGORY_TEXT)) {
    const inCat = packages.filter((p) => p.category === cat);
    if (inCat.length) pages.push(categoryPage(site, cat, inCat, packages));
  }
  pages.push(listPage(site));
  pages.push(ollamaPage(site, packages));
  const notFound = notFoundPage();

  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const write = (rel, text) => {
    const file = join(out, rel);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  };
  for (const page of [...pages, notFound]) {
    write(page.path.endsWith("/") ? `${page.path}index.html` : page.path, layout(site, page));
    if (page.mdPath) write(page.mdPath, page.md);
  }
  // Sample media sits beside its template's page, at the URL packages.mjs gave it (/templates/<t>/samples/<case>/<file>).
  for (const m of packages.flatMap((p) => p.examples.flatMap((ex) => ex.media))) {
    mkdirSync(join(out, dirname(m.url)), { recursive: true });
    copyFileSync(m.path, join(out, m.url));
  }
  mkdirSync(join(out, "assets", "fonts"), { recursive: true });
  cpSync(join(here, "vendor/agentrun-website/public"), out, { recursive: true });
  for (const f of assetFiles) copyFileSync(join(assetsDir, f), join(out, "assets", f));
  for (const [font, weights] of Object.entries(FONTS)) {
    const pkg = join(here, "node_modules", "@fontsource", font);
    for (const weight of weights) copyFileSync(join(pkg, "files", `${font}-latin-${weight}-normal.woff2`), join(out, "assets", "fonts", `${font}-latin-${weight}-normal.woff2`));
    copyFileSync(join(pkg, "LICENSE"), join(out, "assets", "fonts", `${font}-LICENSE.txt`));
  }
  write(".nojekyll", "");

  write("search.json", JSON.stringify(packages.map((p) => ({
    name: p.name, title: p.displayName, summary: p.summary, description: p.description, category: p.category, tags: p.tags, url: `/templates/${p.name}/`,
    // What it requires, in words, so a search for "slack" or "free" finds the templates that use it.
    needs: requirements(p).map((r) => r.text),
    // What installs it, pinned as its page's Install button pins it: an AgentRun console lists these templates and
    // installs one from here, without opening its page.
    source: p.installSource,
    // Its harness preference list (agent.md `harness`; empty for any), so a console draws its icon as it does its own.
    harness: p.harness,
  }))) + "\n");

  const priority = (path) => (path === "/" ? "1.0" : path.startsWith("/templates/") ? "0.8" : "0.6");
  write("sitemap.xml", [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.map((p) => `  <url><loc>${site.url(p.path)}</loc><lastmod>${lastmod}</lastmod><priority>${priority(p.path)}</priority></url>`),
    "</urlset>",
    "",
  ].join("\n"));
  write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${site.url("/sitemap.xml")}\n`);

  const byCat = Object.keys(CATEGORY_TEXT).filter((c) => packages.some((p) => p.category === c));
  write("llms.txt", [
    `# ${SITE_NAME}`,
    "",
    "> Templates for AgentRun, an open-source platform for running agents. Each template is a working agent (instructions, skills, tools, an output schema and eval cases) that installs with one command. Every page here has a Markdown twin at the same path with .md.",
    "",
    `Install any template with \`npx @parcha/agentrun template install <source> --trust\` (--trust: you trust its publisher, asked once per publisher), or open \`<your AgentRun address>/#/templates/install?src=<source>\`. The index these pages come from: ${site.repoUrl}/blob/main/.agentrun/marketplace.json`,
    "",
    ...byCat.flatMap((c) => [
      `## ${CATEGORY_TEXT[c].title}`,
      "",
      ...packages.filter((p) => p.category === c).map((p) => `- [${mdText(p.displayName)}](${site.url(`/templates/${p.name}.md`)}): ${mdText(p.description)}`),
      "",
    ]),
    "## Optional",
    "",
    `- [List your template](${site.url("/list-your-template.md")}): how to add a template to the index with a pull request`,
    `- [All templates as JSON](${site.url("/search.json")})`,
    "",
  ].join("\n"));

  return { out, pages: pages.length, packages: packages.length, files: pages.length * 2 + 1 };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({
    options: {
      root: { type: "string" }, out: { type: "string" }, offline: { type: "boolean" }, "base-url": { type: "string" },
      repo: { type: "string" }, sha: { type: "string" }, "cache-dir": { type: "string" },
    },
  });
  try {
    const result = await build({ root: values.root, out: values.out, offline: values.offline, baseUrl: values["base-url"], repo: values.repo, sha: values.sha, cacheDir: values["cache-dir"] });
    process.stdout.write(`built ${result.pages} pages (${result.packages} templates) into ${result.out}\n`);
  } catch (err) {
    process.stderr.write(`build failed: ${err instanceof SiteError ? err.message : err.stack ?? err}\n`);
    process.exit(1);
  }
}
