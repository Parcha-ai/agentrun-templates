// What keeps AgentRun Cloud's one-click install off a template page, beyond Cloud's own list
// (scripts/check-cloud-templates.mjs).

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** site/cloud-apps-not-offered.json: the Composio apps (toolkit slugs) AgentRun Cloud doesn't offer yet. Cloud's list
 *  marks a template that uses one installable, but its install is refused ("AgentRun Cloud doesn't support X yet"), and
 *  Cloud's API has no read of the apps it offers. Remove an app here once Cloud offers it. */
export function cloudAppsNotOffered(root) {
  const file = join(root, "site", "cloud-apps-not-offered.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
}

/** The Composio apps a manifest uses, as tools (required or optional, since Cloud refuses both) or as a trigger. */
export function composioApps({ mcp, triggers }) {
  const apps = [
    ...(Array.isArray(mcp) ? mcp : []).filter((n) => n?.source === "composio").map((n) => n.toolkit),
    ...(Array.isArray(triggers) ? triggers : []).filter((t) => t?.source?.kind === "composio").map((t) => t.source.server),
  ];
  return [...new Set(apps.filter((a) => typeof a === "string").map((a) => a.toLowerCase()))].sort();
}
