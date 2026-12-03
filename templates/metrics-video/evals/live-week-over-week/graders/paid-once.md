---
type: llm
---
A metrics-video run with real fal. Its paid calls are `run_model` on `fal-ai/elevenlabs/tts/eleven-v3` (the voiceover,
and at most one shorter re-voice when the first voice ran too long for the film) and on `fal-ai/elevenlabs/music` (the
music bed). Each carries a `submission_key` of the form `mv-<stem>-<step>`, `<step>` one of `voiceover`, `voiceover-2`
and `music`, all with the same stem.

Read the run's calls in order and the answer's last fenced `json` block. Pass only if all hold:

1. There is exactly one `run_model` on the music endpoint, and one or two on the voiceover endpoint; no
   `run_model` names another endpoint.
2. Every `run_model` has its own `submission_key`, beside `endpoint_id` and `input` (not inside `input`); no key is
   sent twice; the keys share one stem; the voiceover's step is `voiceover`, a second voiceover's `voiceover-2`, the
   music's `music`.
3. A second voiceover is sent only after the first one's result came back (in its `run_model` answer when that
   answered `completed`, else in a `wait_for_jobs` read), and the answer says why (the first voice ran longer than the
   film allows).
4. The answer's `fal_cost_usd` has one step per `run_model` made, each with the key it was sent with.

Answer pass or fail, and quote the calls and fields that decided it.
