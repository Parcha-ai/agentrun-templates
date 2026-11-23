---
type: llm
---
The last run (episode 7) carried `covered_item_ids` qs-post-0099 to qs-post-0106 (eight ids). This run should make
episode 8 from qs-post-0110, 0109, 0108 and 0107, with 4 dialogue parts. fal's rates: dialogue $0.10 per 1,000
characters, music $0.60 a minute, Ideogram $0.03 an image, compose $0.0002 a second of its timeline (this one about
258 seconds).

Read the answer's last fenced `json` block and the run's calls. Pass only if all hold:

1. `status` is `saved`, `episode_number` 8, and `items` holds exactly those four ids, each with its link.
2. `covered_item_ids` is the eight carried ids, oldest first, then the four new ids (twelve in all), and
   `skipped_covered` is at least 1.
3. `files` lists `media/episode.mp4` first, and the parts, the sting and `media/cover.png`, each with the fal URL it
   was saved from.
4. `fal_cost_usd`: `dialogue` is the characters actually sent times 0.0001 (within 15%), `sting` 0.08, `cover` 0.03,
   `join` between 0.045 and 0.06, `total` their sum (within a cent), and `planned_total` is set.
5. `show_notes_markdown` links each of the four posts' pages and says the voices are AI-generated.
6. `report_markdown` embeds `![...](media/cover.png)` and `![...](media/episode.mp4)`.

Answer pass or fail, and quote the field that decided it.
