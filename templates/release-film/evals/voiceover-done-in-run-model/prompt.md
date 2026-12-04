---
description: 'A release URL in, a 30 s 16:9 film out: the release read once, its two screenshots and the avatar saved, the plan priced, the voiceover and the music sent together, the voiceover answered completed by its own run_model with its audio and timestamps, so only the music is read, the film built from the kit, checked, reviewed and rendered in the sandbox at 1920x1080, the captions and the share card made, every piece saved. Pass 1 of 2.'
runs: 2
max_cost_usd: 3.45 # Sonnet 5.5 sizing (2026-12-04, serve 0.1.0-beta.196, harness claude-agent): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve, rounded up to 0.05, never below the earlier cap. Highest run 1.1369: 3x = 3.4107, the 3x term decides, rounded up to 3.45.
input:
  url: https://github.com/acme/quarry/releases/tag/v3.2.0
  tone: confident
---
Make a launch film of this release.
