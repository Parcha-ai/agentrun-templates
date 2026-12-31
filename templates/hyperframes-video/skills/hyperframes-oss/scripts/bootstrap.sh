#!/usr/bin/env bash
set -euo pipefail
version=0.9.78
root="$PWD/.hyperframes-runtime"
export HYPERFRAMES_NO_TELEMETRY=1
mkdir -p "$root"
read_package_root() {
  node -e 'const fs = require("node:fs"), path = require("node:path"); let p = path.dirname(fs.realpathSync(process.argv[1])); while (p !== path.dirname(p)) { try { const j = JSON.parse(fs.readFileSync(path.join(p,"package.json"),"utf8")); if (j.name === "hyperframes" && j.version === process.argv[2]) { console.log(p); process.exit(0); } } catch {} p = path.dirname(p); } process.exit(1);' "$1" "$version"
}
has_skills() {
  [[ -n "$1" && -f "$1/dist/skills/hyperframes/SKILL.md" && -f "$1/dist/skills/hyperframes-cli/SKILL.md" && -f "$1/dist/skills/media-use/SKILL.md" ]]
}
cli="$(command -v hyperframes || true)"
package=""
if [[ -n "$cli" ]]; then package="$(read_package_root "$cli" 2>/dev/null || true)"; fi
if ! has_skills "$package"; then
  command -v npm >/dev/null || { echo "HyperFrames $version not present; npm is required for local setup." >&2; exit 1; }
  npm --cache "$root/npm-cache" install --prefix "$root" --registry https://registry.npmjs.org --ignore-scripts --no-fund --no-audit --save-exact "hyperframes@$version" >&2
  cli="$root/node_modules/.bin/hyperframes"
  package="$(read_package_root "$cli")"
fi
has_skills "$package" || { echo "Official skills missing from the pinned package." >&2; exit 1; }
printf 'HYPERFRAMES_CLI=%s\nHYPERFRAMES_SKILLS=%s\n' "$cli" "$package/dist/skills"
