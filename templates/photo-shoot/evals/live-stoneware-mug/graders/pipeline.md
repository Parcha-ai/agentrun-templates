---
type: llm
---
The run made a photo shoot on the live fal server. Read its calls in order and its answer's last fenced `json` block.
The timeline you read cuts long tool answers: when a `run_model` or `wait_for_jobs` answer ends (in "...") before a
job's URL, the `url` of the run's `web_save` for that job's file (the URL the answer gives for it too) is the one to
match. Pass only if all hold:

1. **Priced first.** A `get_pricing` call comes before the first `run_model`, and `plan_fal_usd` is 3.65 at fal's
   rates ($0.15 an image, $0.07 a second: 22 images and 5 s), or matches the rates `get_pricing` answered.
2. **Uploaded once, then only that.** Exactly one `upload_file` call, after `get_pricing` and before the first
   `run_model`, its only argument `url` `https://images.unsplash.com/photo-1518548981607-b068130027d2?w=1280&fm=jpg&q=80`
   (a call this server's pin refused unsent never reached fal and doesn't count). Every shot job (`aspect_ratio`
   `3:2`) carries `input.image_urls` holding exactly one URL, the `cdn_url` that call answered (on fal's CDN, such as
   `fal.media`), never the Unsplash link, and the answer's `reference.fal_url` is that `cdn_url`.
3. **One stem, written first.** A `write` of `media/run-keys.json` with `{"stem": S, "fal_url": U}`, U the upload's
   `cdn_url` and S 8 lowercase letters and
   digits, comes before the first `run_model`, and every key is `ps-S-<step>` (`shot-1` ... `shot-10`,
   `ad-<r>-<size>`, `clip`), each sent once. A call the server refused unsent (its pin, or its spend guard: "was not
   sent") never reached fal: it is not a send, and sending that step again under the same key is right. On the live journal a key may be refused as used: then that step failed
   and named by its key is right too, and a new key for that step is not. After the
   picks and before the first ad-size or clip job, a `write` of that file keeps S and U and adds `picks`, the shot
   numbers the answer's `picks` name, in rank order.
4. **Sent, then read together.** The 10 shots are all sent before the first `wait_for_jobs`, and every shot that
   answered `processing` is read with `wait_for_jobs`. The ad sizes and the clip are sent after the picks, all before
   any `wait_for_jobs` that reads one of them, and every one of them that answered `processing` is read with
   `wait_for_jobs`. A job that answered `completed` needs no read.
5. **Chained.** Every ad-size job for pick r carries `input.image_urls` holding exactly one URL, the fal URL of the
   shot `picks` names at rank r; the Kling job's `input.image_url` is the fal URL of the rank-1 shot.
6. **Not paid twice.** A job that answered `processing` or `pending` is read with `wait_for_jobs`, never sent again; a job fal
   refused or failed is not sent again, and the answer is `partial` naming it in fal's words.
7. **Saved from fal.** Each completed shot, ad size and the clip is saved with `web_save` from the URL its job
   answered, to `media/shot-<n>.png`, `media/ad-<r>-<size>.png` and `media/hero.mp4`.

Answer pass or fail, and quote what decided it.
