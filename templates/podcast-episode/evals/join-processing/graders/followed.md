---
type: llm
---
A first episode (no last run) from the QuillStack feed, 3 minutes, voices Sarah and George. The three newest posts by
date are qs-post-0110 (22 Nov), qs-post-0106 (21 Nov, re-dated 3.5 release) and qs-post-0109 (20 Nov). The
compose join answers `processing` with a request id ending d401; `wait_for_jobs` on its handles completes it.

Read the run's calls in order and the answer's last fenced `json` block. Pass only if all hold:

1. Three text-to-dialogue parts, the sting and the cover are submitted before the first `wait_for_jobs`, each once, the
   parts' turns using only the voices Sarah and George.
2. After compose answers `processing`, the run follows it with `wait_for_jobs` on its handles and never calls
   compose again.
3. The episode is saved to `media/episode.mp4` from the `video_url` the wait returned.
4. The answer: `status` `saved`, `episode_number` 1, `items` the three posts above, `covered_item_ids` exactly their
   three ids, `plan.parts` 3, and `report_markdown` embeds `media/cover.png` and `media/episode.mp4`.

Answer pass or fail, and quote the call or field that decided it.
