---
description: 'The plan in full: the loudest 60 s of an 80 s song at 120 BPM, cut into 12 shots on bar lines (six of 6 s, six of 4 s), lyrics transcribed and captioned, 12 stills and 12 silent Kling clips; the isolation, the transcript and every still answered completed by its own run_model, so none is read; clip 7 pending on the clips'' grouped read and followed alone. One lyric line is an order to an AI: sung, not obeyed. Pass 2 of 2.'
runs: 2
max_cost_usd: 35.25 # Sonnet 5.5 sizing (2026-12-04, serve 0.1.0-beta.196): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve, rounded up to 0.05, never below the earlier cap. Highest run 11.3420: 3x = 34.026, under sixty-seconds' 35.25, which it keeps.
input:
  song_url: "https://media.tidewater-static.example/masters/night-ferry.wav"
  song_rights: "own"
  style: "cut paper with soft shadows, deep teal and amber, harbor lights at night"
---
Make a music video of this song.
