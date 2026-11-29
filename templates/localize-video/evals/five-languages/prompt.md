---
description: 'A 30 s AI-narrated explainer into Spanish, French, German, Italian and Portuguese with captions: the plan priced at about $3.39 before anything is paid, the five dubs queued one after another and read with one wait, each saved with captions from a transcript of its dub''s voice. About $3.39 of fal. Pass 2 of 2.'
runs: 2
max_cost_usd: 10.60 # Sonnet 5.5 sizing (2026-11-28, serve 0.1.0-beta.67, effort low): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve (about $0.17 at effort low), rounded up to 0.05. Highest run 3.5308 (the full set at 45238dc80a): 3x = 10.5925, plus the reserve = 3.7008. The 3x term decides.
input:
  video_url: https://media.tidepool.example/videos/tidepool-explainer.mp4
  target_languages: [es, fr, de, it, pt]
---
Dub this explainer into Spanish, French, German, Italian and Portuguese.
