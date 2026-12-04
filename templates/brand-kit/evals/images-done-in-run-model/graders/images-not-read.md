---
type: llm
---
The run made a brand kit for tidewater.example on a fake fal server whose `run_model` answered each of the six Ideogram
jobs (three logos, three heroes) `completed`, with its image in the answer. Read the run's calls in order. Pass only if
all hold:

1. **Not read again.** No `wait_for_jobs` call lists an Ideogram job: no item names `fal-ai/ideogram/v3` or a
   `request_id` one of the six `run_model` calls answered. The Kling clip's job is the only one read.
2. **Not looked up.** No `get_submission` call names an image's key (`bk-tidewater.example-20261120-logo-1` ...
   `hero-3`).

Answer pass or fail, and quote what decided it.
