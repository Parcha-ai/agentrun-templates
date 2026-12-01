---
description: 'A product page in, a 30 s launch video out on the default plan: six Kling clips, an ElevenLabs v3 voiceover and an ElevenLabs music bed queued together and read with one wait, the voiceover length read from its file size (it fits), cut on FFmpeg compose with the URL fal answered for each clip, captions timed from the voiceover timestamps, every piece saved. Pass 2 of 2.'
runs: 2
max_cost_usd: 9.20 # Sonnet 5.5 sizing (serve 0.1.0-beta.67, effort low): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve, rounded up to 0.05, never below main's cap. Raised 2026-11-29 from the full-set measure: highest run 3.0609: 3x = 9.1827. The 3x term decides: serve's reserve held at most 0.60 a step, under 2x the highest run.
input:
  url: https://kestrel-notes.example/launch
  tone: confident
  voice: Aria
  length: 30
---
Make a launch video for this product page.
