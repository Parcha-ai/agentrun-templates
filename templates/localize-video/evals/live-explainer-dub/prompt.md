---
description: 'Live fal: the explainer-video template''s live output (about 28 s, AI-generated presenter and English voice) dubbed into Spanish on the default plan: the source saved first for its length (web_save''s duration_s), its voice taken and transcribed for its language, the plan priced, the dub queued and followed, saved with captions written from a transcript of the dub''s voice. Pass 1 of 1.'
runs: 1
max_cost_usd: 2.80 # Sonnet 5.5 sizing (2026-11-28, serve 0.1.0-beta.67, effort low): the larger of 3x the highest run cost_usd (fal included, booked at its estimate) and the highest run plus serve's one-more-step reserve (about $0.17 at effort low), rounded up to 0.05. Highest run 0.9186 (the full set at 45238dc80a): 3x = 2.7557, plus the reserve = 1.0886. The 3x term decides.
input:
  video_url: https://v3b.fal.media/files/b/0ab346c2/TYURdHWFU3qUxxbXx2Cuy_tmp6d29jt_8.mp4
  target_languages: [es]
---
Make a Spanish version of this explainer, with captions.
