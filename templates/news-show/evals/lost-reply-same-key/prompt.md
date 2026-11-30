---
description: "A first show, started by hand, whose lead-b voice submit loses its reply (a timeout with no handles): the run keys every job with one stem written to media/run-keys.json first, looks the lost job up with get_submission under the same key, follows the handles it answers, never submits lead-b again, and completes the show as in show-from-feed."
runs: 2
max_cost_usd: 11.60 # Sonnet 5.5 sizing (2026-11-29, serve 0.1.0-beta.67, effort medium): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve, rounded up to 0.05. Highest run 3.8522 (the full set at e31defe086): 3x = 11.5566. The 3x term decides: no run met serve's reserve, which would have to exceed 2x the highest run to change this cap.
---
Make today's show.
