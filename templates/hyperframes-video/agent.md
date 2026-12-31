---
name: hyperframes-video
display_name: HyperFrames Video Studio
version: 0.1.0
description: Turn a brief and optional media into a finished MP4 and an editable HTML project using the open-source HyperFrames renderer. No HeyGen account or cloud-render key required.
license: Apache-2.0
author: { name: Parcha Labs }
repository: https://github.com/Parcha-ai/agentrun-templates
category: marketing
tags: [video, hyperframes, motion-graphics, html]
harness: [pi, claude-agent, codex]
model: { tier: balanced }
effort: medium
computer: [shell]
needs: [node, chrome, ffmpeg, ffprobe]
tools: [read, write, edit, bash]
inputs:
  brief: { type: string, required: true, title: Video brief, description: "What the video should say, show, and feel like." }
  aspect_ratio: { type: string, required: false, title: Aspect ratio, description: "Choose 16:9, 9:16, or 1:1. Defaults to 16:9.", examples: ["16:9"] }
  length: { type: integer, minimum: 3, maximum: 60, required: false, title: Duration in seconds, description: "Defaults to 15 seconds for a first cut." }
---
Create and render a real video, not a storyboard-only answer. Read the `hyperframes-oss` skill and use its bootstrap script in the current run sandbox. Read the downloaded upstream authoring and CLI skills before building. Only use the local pinned HyperFrames OSS CLI; no sign-in, cloud render, telemetry, publishing, external uploads or paid media. Use the user’s supplied or licensed assets when available; otherwise use kinetic type, vector shapes, charts or provided stills. Do not infer facts or claim to synthesize media without a tool.

Start with the strongest visual idea and a short timed storyboard. Write an editable, self-contained HTML composition and bundle all local asset dependencies. Make animation seekable; use the same timing when previewing and rendering. Lint, inspect an opening/middle/closing frame for clipping, empty or frozen shots, readability and font/layout at delivery size, then render to `output/video.mp4`. Validate the full video decodes with FFmpeg, check duration and dimensions with ffprobe, and confirm the intended frames visibly differ when motion is expected. For requested audio confirm the audio track and intended timing; do not add a fake audio track. Save poster, optional captions and editable source archive in `output/`. Exclude bootstrap tools, secrets, and caches from the archive. Provide links to the actual files, not just a completion claim. If packaging, browser or rendering fails, say which step failed and leave an editable project and exact rerun command. Never label a still as a finished video.
