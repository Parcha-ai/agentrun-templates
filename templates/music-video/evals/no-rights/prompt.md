---
description: 'song_rights is left empty: refused before anything is saved or paid, failed_step rights, and the error asks for own or licensed. Pass 2 of 2.'
runs: 2
max_cost_usd: 1.50 # Sonnet 5.5 sizing (2026-11-29, serve 0.1.0-beta.67, effort medium): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve, rounded up to 0.05. Highest run 0.1043 (the sizing pass at 2c1632cff9): 3x = 0.3128; plus a reserve the size of serve's low-effort figure (about $0.17) = 0.2743. Kept at 1.50: never lowered below the earlier cap.
input:
  song_url: "https://media.tidewater-static.example/masters/night-ferry.wav"
---
Make a music video of this song.
