---
description: 'The song''s link answers 403: refused at the song step, nothing paid, the error in web_save''s words asking for a public link to the audio file. Pass 2 of 2.'
runs: 2
max_cost_usd: 1.50 # Sonnet 5.5 sizing (2026-11-29, serve 0.1.0-beta.67, effort medium): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve, rounded up to 0.05. Highest run 0.1097 (the sizing pass at 2c1632cff9): 3x = 0.3290; plus a reserve the size of serve's low-effort figure (about $0.17) = 0.2797. Kept at 1.50: never lowered below the earlier cap.
input:
  song_url: "https://files.tidewater-static.example/private/night-ferry.wav"
  song_rights: "licensed"
---
Make a music video of this song.
