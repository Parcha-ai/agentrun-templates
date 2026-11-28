---
description: 'A product page in, a 30 s launch video out on the default plan: six Kling clips, an ElevenLabs v3 voiceover and an ElevenLabs music bed queued together and read with one wait, the voiceover length read from its file size (it fits), cut on FFmpeg compose with the URL fal answered for each clip, captions timed from the voiceover timestamps, every piece saved. Pass 2 of 2.'
runs: 2
max_cost_usd: 9.10 # Sonnet 5.5 sizing (2026-11-28, serve 0.1.0-beta.67, effort low): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve, rounded up to 0.05, never below main's cap. Highest run 3.0270: 3x = 9.0810. The 3x term decides: no run met serve's reserve, which would have to exceed 2x the highest run to change this cap.
input:
  url: https://kestrel-notes.example/launch
  tone: confident
  voice: Aria
  length: 30
---
Make a launch video for this product page.
