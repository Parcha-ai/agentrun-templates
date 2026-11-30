---
description: 'Spanish and French with lipsync on a licensed AI presenter: fal fails the French lipsync. The run does not send it again, keeps the French dub and its captions and the Spanish lip-synced video, and answers partial naming lipsync-fr in fal''s words. About $2.895 of fal. Pass 2 of 2.'
runs: 2
max_cost_usd: 13.90 # Sonnet 5.5 sizing (2026-11-28, serve 0.1.0-beta.67, effort low): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve (about $0.17 at effort low), rounded up to 0.05. Highest run 4.6175 (the full set at 45238dc80a): 3x = 13.8526, plus the reserve = 4.7875. The 3x term decides.
input:
  video_url: https://media.tidepool.example/videos/tidepool-explainer.mp4
  target_languages: [es, fr]
  lipsync: true
  face_rights: licensed_face
  max_fal_usd: 5
---
Our presenter is an AI avatar we licensed from a stock library. Dub this into Spanish and French with lipsync.
