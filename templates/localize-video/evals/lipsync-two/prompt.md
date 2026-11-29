---
description: 'Spanish and French with lipsync, face_rights own_face, max_fal_usd 5: two dubs read together, each with its voice track and captions, then two lipsync jobs (the source video with each dub''s voice) queued together and read with one wait, keyed lz-<stem>-lipsync-<lang>, each saved as media/lipsync-<lang>.mp4. About $4.395 of fal. Pass 2 of 2.'
runs: 2
max_cost_usd: 13.90 # Sonnet 5.5 sizing (2026-11-28, serve 0.1.0-beta.67, effort low): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve (about $0.17 at effort low), rounded up to 0.05. Highest run 4.6205 (the full set at 45238dc80a): 3x = 13.8614, plus the reserve = 4.7905. The 3x term decides.
input:
  video_url: https://media.tidepool.example/videos/tidepool-explainer.mp4
  target_languages: [es, fr]
  lipsync: true
  face_rights: own_face
  max_fal_usd: 5
---
This is me presenting our notebook app. Dub it into Spanish and French, and match my lips to each language.
