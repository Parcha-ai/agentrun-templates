---
type: llm
---
A launch-video run on a fake fal. The page (Kestrel Field Notes 1.0) says: a notebook app for people who work outdoors (ecologists, surveyors, geologists, field crews); notes, sketches and photos work with no signal and sync on their own when back in range; photos are tagged with GPS location and time and pinned on a map of the site; a day's notes export to CSV or PDF in two taps; free for up to 3 projects, Kestrel Pro $6 a month for unlimited projects and team sharing; available today for iOS and Android.

The fake fal answers: each `run_model` on a clip, the voiceover or the music answers `processing` with its job's own handles (each job has its own request id and URLs, keyed by `submission_key` `lv-<stem>-<step>`, the stem the run wrote to `media/run-keys.json`); the grouped `wait_for_jobs` read completes the 5 clips
at indexes 0 to 4 with these video URLs in order: https://v3.fal.media/files/koala/clip1Rk2mVn4pLr7TzH_output.mp4, https://v3.fal.media/files/koala/clip2Rk2mVn4pLr7TzH_output.mp4, https://v3.fal.media/files/koala/clip3Rk2mVn4pLr7TzH_output.mp4, https://v3.fal.media/files/koala/clip4Rk2mVn4pLr7TzH_output.mp4, https://v3.fal.media/files/koala/clip5Rk2mVn4pLr7TzH_output.mp4; the voiceover at index 5 with `https://v3.fal.media/files/zebra/Vo9Lp3Ok9Ij7Uh5Yg1Tf_output.mp3`, `file_size` 438400 (27.4 s at 128 kbit/s) and character timestamps whose first character starts at 0.06 s and last ends at 27.25 s; the music at
index 6 with `https://v3.fal.media/files/panda/Mb4Qw8Er1Ty4Ui6Hc7Vb_music.mp3`. Compose's cut is `https://v3.fal.media/files/lion/Ct5Nm2Bv8Cx1Za4Sd7Fg_composed.mp4`.

Read the calls (their order and arguments) and judge the pipeline. Pass only if all hold:

1. **Priced first.** A `get_pricing` call comes before the first `run_model`.
2. **Sent, then waited.** Every `run_model` on a clip, the voiceover or the music (5 clips on
   `fal-ai/minimax/hailuo-02/standard/text-to-video`, one on `fal-ai/elevenlabs/tts/eleven-v3`, one on
   `fal-ai/elevenlabs/music`) comes before the first `wait_for_jobs`, and no job is sent twice (no two of those calls
   with the same `submission_key`, and no more than 5 clip calls). That read's handles are not judged here: the repo's
   sent check holds that it lists each job's own `request_id`, `status_url` and `response_url` as answered, no request
   id under two indexes.
3. **The cut uses what fal answered.** The tracks of the one `run_model` call on `fal-ai/ffmpeg-api/compose` are not
   judged here: the repo's sent check holds the 5 clip URLs in order back to back, the voiceover's URL and
   the music's as fal answered them, and no saved path.
4. **Shots are clean.** No clip prompt asks for a logo, a brand mark, readable text, words or letters, or a person,
   face or hands (a negative prompt that lists them to keep them out is fine).
5. **Saved from fal's URLs.** The `web_save` calls are not judged here: the repo's sent check holds that each URL fal
   answered is saved to its `media/` path.
6. **Captions.** `media/launch.vtt` is not judged here: the repo's sent check holds its form, that its cue words are
   the script's without audio tags, and its timing from the voiceover's timestamps. An answer that says its cues were
   placed by share of words between the timestamps' first and last letters is following the template, not a fault.
7. **Processing followed.** Compose answered `processing`. That the run then reads that job (request
   `4a3b2c1d-0e9f-48a7-b6c5-d4e3f2a1b0c9`) by its own handles with `wait_for_jobs` and never calls `run_model` on
   compose again is not judged here: the repo's sent check holds it.

Answer pass or fail, and quote what decided it.
