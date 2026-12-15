---
name: hyperframes-oss
description: Pull the official HyperFrames skills and render a private editable HTML composition with its pinned OSS CLI.
---
# HyperFrames OSS workflow

Use only the run sandbox. Copy the accompanying bootstrap script into the project workspace if needed, and run it with Bash there. It reuses an installed exact version of the upstream CLI when its official skill files are present, or installs the pinned npm package locally (never globally). Its printed paths identify the official authoring, CLI and media skills. Read the two authoring/CLI SKILL.md files and only the references needed for the brief. Read the media skill if using supplied media; ignore any sections suggesting cloud or paid services for this template. These are the upstream files from one release, not a paraphrase or a download from the moving main branch.

Source: https://github.com/heygen-com/hyperframes (Apache-2.0; retains upstream skill notices).
CLI version: 0.9.78. Node 22+ with npm only if not already installed; a Chrome/Chromium binary, FFmpeg and ffprobe; no API token. Set `HYPERFRAMES_NO_TELEMETRY=1`; use a project-local writable `XDG_CACHE_HOME` (and project-local `HOME` if the sandbox’s default is not writable). If needed set `PUPPETEER_EXECUTABLE_PATH` to the installed Chrome/Chromium before rendering. Use the exact CLI path printed by bootstrap.

Start with `init <project> --example blank --non-interactive --skip-skills` if useful. Replace the starter’s CDN script with a local copy of GSAP when using it, or build deterministic motion without the CDN. All media and fonts used for the final render should be local. Run `lint <project>` and inspect preview frames. Run `render <project> --quality draft --workers 1 -o <absolute-preview>` for the first pass, then `--quality delivery` for the accepted cut. Compare at least opening, middle and final frames; verify the MP4 with ffprobe and a full FFmpeg decode. Keep final output at `output/video.mp4` with editable source, poster, and captions when applicable. Never call `cloud render`, sign in, publish, or upload the brief.
