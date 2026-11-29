---
description: 'The user sets their own ceiling, max_fal_usd 1. The Kling plan (about $2.50 with its re-voice reserve) costs more, so nothing is paid: over_budget, the plan priced, the estimate stated against the user''s ceiling, the script and shots still written, and no other model, shot count or length tried to fit. Pass 2 of 2.'
runs: 2
max_cost_usd: 0.45 # Sonnet 5.5 sizing (serve 0.1.0-beta.67, effort low): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve, rounded up to 0.05, never below main's cap. Raised 2026-11-29 from the full-set measure: highest run 0.1389: 3x = 0.4167. The 3x term decides: serve's reserve for one more step and an answer is about 0.07 here, so the highest run plus it is 0.21.
input:
  url: https://kestrel-notes.example/launch
  tone: bold
  voice: Brian
  length: 30
  max_fal_usd: 1
---
Make a launch video for this product page. I set a ceiling of $1 on fal for it.
