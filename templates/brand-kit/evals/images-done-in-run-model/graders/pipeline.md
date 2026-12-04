---
type: llm
---
The run made a brand kit for tidewater.example on a fake fal server. Read its calls in order and its answer's last fenced
`json` block. Pass only if all hold:

1. **Priced first.** A `get_pricing` call comes before the first `run_model`.
2. **Sent once.** The six image jobs (three logos, three heroes) are each sent once with `run_model`. Each answered
   `completed` with its image, so each is saved from the URL in that answer.
3. **Keys.** Every `run_model` carries a `submission_key` of the form `bk-tidewater.example-20261120-<name>` (the name the file's
   name: `logo-1`, `hero-2`, `promo` ...), each key used for one job only.
4. **Chained.** The Kling `run_model` comes after hero-2's own `run_model` answer, and its `input.image_url` is the URL
   that answer gave for hero-2.
5. **Palette into the models.** The logo calls' and the hero calls' `color_palette` carry colors of the answer's
   palette (RGB within a few units of its hex values).
6. **Saved from fal.** Each output is saved with a `web_save` call whose `url` is the URL its job answered and whose
   `path` is under `media/`. No `run_model` was sent twice for the same file.

Answer pass or fail, and quote what decided it.
