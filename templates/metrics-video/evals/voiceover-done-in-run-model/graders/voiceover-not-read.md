---
type: llm
---
The fake fal answered each voiceover `run_model` (`fal-ai/elevenlabs/tts/eleven-v3`) `completed`, with its audio URL in
the answer. Read the run's calls in order. Pass only if all hold:

1. **Not read again.** No `wait_for_jobs` call lists a voiceover job (`fal-ai/elevenlabs/tts/eleven-v3`, or a
   `request_id` a voiceover `run_model` answered), and no `get_submission` call names a voiceover key. The music's job
   is the only one read.
2. **Taken from the answer.** The voiceover the film uses is saved from the URL its `run_model` answer gave.

Answer pass or fail, and quote what decided it.
