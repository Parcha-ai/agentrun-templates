---
description: 'web_save saves the source but can''t read its length (the mp4''s header states none): the run prices nothing from a transcript or a guess, makes no paid call and answers failed at the source step, saying why. No fal spend. Pass 2 of 2.'
runs: 2
max_cost_usd: 0.20 # Sonnet 5.5 sizing (2026-11-28, serve 0.1.0-beta.67, effort low): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve (about $0.17 at effort low), rounded up to 0.05. Highest run 0.0249 (the full set at 45238dc80a): 3x = 0.0746, plus the reserve = 0.1949. The reserve term decides (0.20, the earlier cap too).
input:
  video_url: https://media.tidepool.example/videos/tidepool-explainer.mp4
---
Make a Spanish version of this video.
