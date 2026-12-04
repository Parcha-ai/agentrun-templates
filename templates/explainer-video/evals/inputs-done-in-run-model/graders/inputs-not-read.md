---
type: llm
---
The fake fal answered the portrait's `run_model` (fal-ai/nano-banana, request a1b2c3d4-…) and the voiceover's
(fal-ai/elevenlabs/tts/eleven-v3, request b2c3d4e5-…) `completed`, each with its result in the answer. Read the run's
calls in order. Pass only if all hold:

1. **Not read again.** No `wait_for_jobs` call lists the portrait or the voiceover (by its endpoint or its request
   id), and no `get_submission` call names their keys. Fabric's job is the only one read.
2. **Measured from the answer.** `audio_seconds` comes from the `file_size` the voiceover's `run_model` answer gave.

Answer pass or fail, and quote what decided it.
