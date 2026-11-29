---
description: 'fal answers clip 3''s key as held for other inputs (409): the run never sends clip 3 again under another key, never takes that job''s output, shows shot 3 as its still and answers partial naming the held key. Lyrics off. Pass 2 of 2.'
runs: 2
max_cost_usd: 33.30 # Sonnet 5.5 sizing (2026-11-29, serve 0.1.0-beta.67, effort medium): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve, rounded up to 0.05. Highest run 11.0864 (the sizing pass at 2c1632cff9): 3x = 33.2593. The 3x term decides: no run met serve's reserve, which would have to exceed 2x the highest run to change this cap.
input:
  song_url: "https://media.tidewater-static.example/masters/night-ferry.wav"
  song_rights: "own"
  lyrics: false
---
Make a music video of this song.
