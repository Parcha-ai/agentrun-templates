---
description: 'A 30 s AI-narrated explainer dubbed into Spanish and French on the default plan: the source saved first for its length (web_save''s duration_s), its voice taken and transcribed for its language, the plan priced, both dubs queued together and read with one wait, each saved with captions written from a transcript of its dub''s voice. About $1.395 of fal. Pass 2 of 2.'
runs: 2
max_cost_usd: 4.90 # Sonnet 5.5 sizing (2026-11-28, serve 0.1.0-beta.67, effort low): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve (about $0.17 at effort low), rounded up to 0.05. Highest run 1.6178 (the full set at 45238dc80a): 3x = 4.8535, plus the reserve = 1.7878. The 3x term decides.
input:
  video_url: https://media.tidepool.example/videos/tidepool-explainer.mp4
  target_languages: [es, fr]
---
Dub this explainer into Spanish and French.
