---
description: 'Spanish and French with lipsync, face_rights own_face, max_fal_usd 5: two dubs read together, each with its voice track and captions, then two lipsync jobs (the source video with each dub''s voice) queued together and read with one wait, keyed lz-<stem>-lipsync-<lang>, each saved as media/lipsync-<lang>.mp4. About $4.395 of fal. Pass 2 of 2.'
runs: 2
max_cost_usd: 10.00 # provisional 2x for the Sonnet 5.5 sizing pass (2026-11-28); final cap by the rule in a later commit
input:
  video_url: https://media.tidepool.example/videos/tidepool-explainer.mp4
  target_languages: [es, fr]
  lipsync: true
  face_rights: own_face
  max_fal_usd: 5
---
This is me presenting our notebook app. Dub it into Spanish and French, and match my lips to each language.
