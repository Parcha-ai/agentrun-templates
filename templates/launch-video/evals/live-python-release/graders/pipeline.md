---
type: llm
---
A live launch-video run on the real fal for Python 3.13.0's release page.

Read the calls (their order, arguments and results) and judge the pipeline against the run's own calls. Pass only if all
hold:

1. **Priced first.** A `get_pricing` call comes before the first `run_model`.
2. **Sent, then waited.** The `run_model` calls of the six clips on `fal-ai/kling-video/v2.5-turbo/pro/text-to-video`,
   the voiceover and the music all come before the first `wait_for_jobs`; no job is sent twice (no repeated
   `submission_key`, no seventh clip). Every job that answered `processing` is read with `wait_for_jobs`, and a pending
   one is read again, never run again; a job that answered `completed` has its result in that answer and needs no
   read. The `wait_for_jobs` jobs list carries each job's own handles as its `run_model` answered them (no request id
   under two indexes).
3. **The voiceover fits.** Take the voiceover's `audio.file_size` from its result (its `completed` `run_model` answer
   or its `wait_for_jobs` read); its length is file_size × 8 ÷ 128000 seconds. If that is at most 29, there is exactly
   one `run_model` on `fal-ai/elevenlabs/tts/eleven-v3`. If it is over 29, there is exactly one more (a `-voiceover-2`
   key, same voice, a shorter text), sent after that result; then, if the second's length (the same formula) is at
   most 29, the cut uses the second voiceover's URL, and if not, there is no `run_model` on `fal-ai/ffmpeg-api/compose`
   and the answer is `partial` with `failed_step` `voiceover`.
4. **The cut uses what fal answered.** The one `run_model` call on `fal-ai/ffmpeg-api/compose` has one video track whose six keyframes
   are the six clips' `video.url` values from their results (inline or read), in clip order, back to back (timestamps
   0, 5000, 10000, 15000, 20000, 25000, each 5000 ms); an audio track with the voiceover's `audio.url` starting at
   about 500 ms (the one that fit); and an audio track with the music's `audio.url` at 0 for 30000 ms. No URL is a saved path or one fal
   didn't answer.
5. **Shots are clean.** No clip prompt asks for a logo, readable text, a screen with words, or a person, face or hands.
6. **Saved.** `web_save` saves every clip, the voiceover, the music and the cut (the `video_url` compose answered,
   followed with `wait_for_jobs` if it answered processing) under `media/`, and a `write` call writes
   `media/launch.vtt` starting with `WEBVTT` whose last cue ends no later than 0.5 s + the length of the voiceover
   in the cut.

Answer pass or fail, and quote what decided it.
