---
description: 'The source''s voice track is still processing when run_model returns: the run follows that job with a read of it alone, never running it again, then transcribes the voice and dubs Spanish with captions. About $0.73 of fal. Pass 2 of 2.'
runs: 2
max_cost_usd: 2.75 # Sonnet 5.5 sizing (2026-11-28, serve 0.1.0-beta.67, effort low): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve (about $0.17 at effort low), rounded up to 0.05. Highest run 0.9056 (the full set at 45238dc80a): 3x = 2.7167, plus the reserve = 1.0756. The 3x term decides.
input:
  video_url: https://media.tidepool.example/videos/tidepool-explainer.mp4
---
Spanish version of this, please.
