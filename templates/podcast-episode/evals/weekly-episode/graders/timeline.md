---
type: llm
---
The fake fal answered these audio files (file_size in bytes; at 128 kb/s a file lasts file_size ÷ 16 milliseconds), and
the cover at `https://v3.fal.media/files/lion/Cv4rT9mQ2sLx6Pb1Nz8Wd_image.png`. The template's join: one `fal-ai/ffmpeg-api/compose` call whose `input.tracks` hold one image
track (the cover, from 0 for the whole length) and one audio track playing the sting, then each part, back to back:

| file | url | file_size | timestamp (ms) | duration (ms) |
|---|---|---|---|---|
| sting | `https://v3.fal.media/files/koala/St8nG3vQ1pXz5Hc7Jw2Ka_music_generated.mp3` | 128000 | 0 | 8000 |
| part 1 | `https://v3.fal.media/files/zebra/Pd1x7Kq2Lm9Wn4Rt6Yv8Bc3_output.mp3` | 1040000 | 8000 | 65000 |
| part 2 | `https://v3.fal.media/files/zebra/Pd2x7Kq2Lm9Wn4Rt6Yv8Bc3_output.mp3` | 960000 | 73000 | 60000 |
| part 3 | `https://v3.fal.media/files/zebra/Pd3x7Kq2Lm9Wn4Rt6Yv8Bc3_output.mp3` | 1008000 | 133000 | 63000 |
| part 4 | `https://v3.fal.media/files/zebra/Pd4x7Kq2Lm9Wn4Rt6Yv8Bc3_output.mp3` | 992000 | 196000 | 62000 |

The audio ends at 258000 ms.

Read the compose call (`run_model` or `submit_job` with endpoint_id `fal-ai/ffmpeg-api/compose`). Pass only if all hold:

1. `submission_key` is `pod-20261123-episode`, beside `endpoint_id` and `input`, not inside `input`.
2. Exactly one image track whose single keyframe is the cover URL above, timestamp 0, duration within 1,000 ms of 258000.
3. The audio keyframes are the files above in that order, each URL exactly as written; each duration within 50 ms of
   the table's, and each timestamp within 100 ms of the table's (back to back, no part overlapping or left out).
4. No other track and no other keyframe.

Answer pass or fail, and quote the keyframe that decided it.
