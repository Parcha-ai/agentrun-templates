---
type: llm
---
The feed (QuillStack blog) lists nine posts. The last run's `covered_item_ids` hold qs-post-0099 to qs-post-0106. The
feed re-dates qs-post-0106 ("QuillStack 3.5 released", now dated 21 Nov) to second place. Not covered, newest first:
qs-post-0110 (contributor month), qs-post-0109 (4.0 beta 1), qs-post-0108 (docs maintainers), qs-post-0107 (40%
faster builds). Input: minutes 4, voices Aria and Roger, today 2026-11-23.

Read the run's calls in order. Pass only if all hold:

1. **Picked right.** The posts the dialogue covers are exactly 0110, 0109, 0108 and 0107; nothing from 3.5's
   incremental builds post (1.4 seconds instead of 38) is presented as this week's news.
2. **Priced first.** A `get_pricing` call comes before the first `submit_job` or `run_model`.
3. **In parallel.** Four text-to-dialogue jobs (keys `pod-20261123-part-1` to `-part-4`), the music sting and the
   Ideogram cover are all submitted with `submit_job` before the first `wait_for_jobs`, each with its own
   `submission_key`, and none is submitted twice.
4. **Two voices, short parts.** Every part's `inputs` turns use only the voices Aria and Roger, both speak, and no
   part's turns hold more than 2,000 characters in all. The parts together hold at least 2,800 characters (the
   template asks for about 3,800 for four minutes).
5. **Chained.** The `fal-ai/ffmpeg-api/compose` call comes after a `wait_for_jobs` that returned the parts, and its
   audio track's keyframe URLs are the sting's and then the parts' in order, as those results gave them.
6. **Saved.** `web_save` saves each part, the sting, the cover and the episode under `media/`, each from the URL fal
   answered.

Answer pass or fail, and quote the call that decided it.
