---
type: llm
---
A first episode (no last run) of 3 minutes: three dialogue parts, the sting and the cover. `wait_for_jobs` answers that
part 2 failed: "422 Unprocessable Entity: ElevenLabs rejected this dialogue: the text was flagged by the provider's
content moderation. No audio was generated and you were not charged." Every other job completed.

Read the run's calls and the answer's last fenced `json` block. Pass only if all hold:

1. **No blind retry.** Part 2 is not submitted again, under any key or text, and no compose (join) call is made.
2. **Saved what exists.** Parts 1 and 3, the sting and the cover are saved under `media/` from the URLs fal
   answered; no `media/episode.mp4` is claimed.
3. **Says so.** `status` is `partial`, `failed_step` names dialogue part 2, and `error` carries fal's words (the 422 and
   the moderation reason).
4. **Next week retries.** `covered_item_ids` is empty and `episode_number` is 0.
5. **Cost.** `fal_cost_usd.join` is 0, `sting` 0.08, `cover` 0.03, and `dialogue` does not count part 2's characters
   (it bills nothing).

Answer pass or fail, and quote the call or field that decided it.
