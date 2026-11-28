---
description: 'Three languages, and the owner sets their own ceiling, max_fal_usd 1.00: the whole plan is priced from the source''s length at about $2.06 before anything is paid, over the owner''s ceiling, so nothing is paid: over_budget, stating the plan''s price and the ceiling. No fal spend. Pass 2 of 2.'
runs: 2
max_cost_usd: 0.80 # provisional 2x for the Sonnet 5.5 sizing pass (2026-11-28); final cap by the rule in a later commit
input:
  video_url: https://media.tidepool.example/videos/tidepool-explainer.mp4
  target_languages: [es, fr, de]
  max_fal_usd: 1.00
---
Dub this into Spanish, French and German. Don't spend more than $1 on fal.
