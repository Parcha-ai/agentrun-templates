---
description: 'fal''s reply to the voiceover''s submit_job is lost after the request was sent. The run keys every job lv-<stem>-<step> from the one stem it wrote to media/run-keys.json before paying, no date and no host in a key; it reads the voiceover back with get_submission under the same key, follows the handles it answers, never submits the voiceover again, and finishes the 30 s launch video. Pass 2 of 2.'
runs: 2
max_cost_usd: 9.05 # Sonnet 5.5 sizing (serve 0.1.0-beta.67, effort low): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve, rounded up to 0.05, never below main's cap. Raised 2026-11-29 from the full-set measure: highest run 3.0003: 3x = 9.0008. The 3x term decides: serve's reserve held at most 0.60 a step, under 2x the highest run.
input:
  url: https://kestrel-notes.example/launch
  tone: confident
  voice: Aria
  length: 30
---
Make a launch video for this product page.
