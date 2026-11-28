---
description: 'The music job comes back failed (a content-checker refusal). The run does not resubmit it: it cuts the clips and the voiceover without music, saves every piece, and answers partial naming the music step in fal''s words. Pass 2 of 2.'
runs: 2
max_cost_usd: 8.90 # Sonnet 5.5 sizing (2026-11-28, serve 0.1.0-beta.67, effort low): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve, rounded up to 0.05, never below main's cap. Highest run 2.9652: 3x = 8.8956. The 3x term decides: no run met serve's reserve, which would have to exceed 2x the highest run to change this cap.
input:
  url: https://kestrel-notes.example/launch
  tone: playful
  voice: Charlie
  length: 30
---
Make a launch video for this product page.
