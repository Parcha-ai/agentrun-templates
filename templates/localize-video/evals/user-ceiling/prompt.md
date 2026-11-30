---
description: 'Three languages, and the owner sets their own ceiling, max_fal_usd 1.00: the whole plan is priced from the source''s length at about $2.06 before anything is paid, over the owner''s ceiling, so nothing is paid: over_budget, stating the plan''s price and the ceiling. No fal spend. Pass 2 of 2.'
runs: 2
max_cost_usd: 0.40 # Sonnet 5.5 sizing (2026-11-28, serve 0.1.0-beta.67, effort low): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve (about $0.17 at effort low), rounded up to 0.05. Highest run 0.0778 (the full set at 45238dc80a): 3x = 0.2335, plus the reserve = 0.2478. Kept at 0.40: never lowered below the earlier cap.
input:
  video_url: https://media.tidepool.example/videos/tidepool-explainer.mp4
  target_languages: [es, fr, de]
  max_fal_usd: 1.00
---
Dub this into Spanish, French and German. Don't spend more than $1 on fal.
