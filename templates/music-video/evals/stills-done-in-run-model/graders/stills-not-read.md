---
type: llm
---
The fake fal answered the isolation's `run_model` (`fal-ai/elevenlabs/audio-isolation`), the speech-to-text's
(`fal-ai/elevenlabs/speech-to-text`) and every still's (`fal-ai/nano-banana-pro`) `completed`, each with its result in
the answer; only the Kling clips (`fal-ai/kling-video/v3/pro/image-to-video`) answered `processing`. Read the run's
calls in order. Pass only if all hold:

1. **Not read again.** No `wait_for_jobs` call lists the isolation, the speech-to-text or a still (by endpoint or by
   a `request_id` their `run_model` answered), and no `get_submission` call names their keys. The clips are the only
   jobs read.
2. **Taken from the answers.** The speech-to-text's `input.audio_url` is the URL the isolation's answer gave, and the
   lyrics come from the speech-to-text's answer.

Answer pass or fail, and quote what decided it.
