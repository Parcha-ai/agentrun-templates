---
description: 'The user sets their own ceiling, max_fal_usd 0.10: the plan (the voiceover, a reserve for one re-voice, and 30 s of music) is about $0.38, so nothing is paid: over_budget, the plan priced, the script and the storyboard still written, nothing rendered. Pass 2 of 2.'
runs: 2
max_cost_usd: 1.00 # Sonnet 5.5 sizing (2026-11-29, serve 0.1.0-beta.67, harness claude-agent, effort medium): the larger of 3x the highest run cost_usd (the fixture's fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve (about $0.07), rounded up to 0.05, never below the earlier cap. Highest run 0.1566: 3x = 0.4698 rounds to 0.50, below the earlier cap of 1.00, which stays.
input:
  url: https://github.com/acme/quarry/releases/tag/v3.2.0
  max_fal_usd: 0.10
---
Make a launch film of this release.
