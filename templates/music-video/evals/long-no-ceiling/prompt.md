---
description: 'No ceiling set, and a plan over $12: 90 s asked of an 80 s song, so the song whole in 16 shots on bar lines, priced at $14.213 and made in full (16 stills, 16 silent Kling clips, the lyrics captioned). Nothing is refused for price. Pass 2 of 2.'
runs: 2
# The run cap counts the fake fal the fixture books plus the model: 80/60 min x ($0.10 + $0.03) = $0.173, 16 stills x
# $0.15 = $2.40, 81 s of clips x $0.14 = $11.34, so $13.913 sent ($14.213 with both remakes), plus the model (about
# $0.4 to $2 a run at 12 shots; 16 shots take more turns). On Sonnet 5.5 the model took $0.89 and $1.16 a run.
max_cost_usd: 45.25 # Sonnet 5.5 sizing (2026-11-29, serve 0.1.0-beta.67, effort medium): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve, rounded up to 0.05. Highest run 15.0743 (the sizing pass at 2c1632cff9): 3x = 45.2230. The 3x term decides: no run met serve's reserve, which would have to exceed 2x the highest run to change this cap.
input:
  song_url: "https://media.tidewater-static.example/masters/night-ferry.wav"
  song_rights: "own"
  cut_seconds: 90
  style: "cut paper with soft shadows, deep teal and amber, harbor lights at night"
---
Make a music video of this whole song.
