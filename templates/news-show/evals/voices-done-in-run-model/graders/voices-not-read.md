---
type: llm
---
The fake fal answered the nine voices' `run_model` (`fal-ai/elevenlabs/tts/eleven-v3`, keys
`ns-<stem>-voice-<segment>`) and the still's (`fal-ai/nano-banana-pro`, key `ns-<stem>-anchor-image`) `completed`,
each with its result in the answer; only the five Fabric clips (`veed/fabric-1.0`) answered `processing`. Read the
run's calls in order (every argument the fake fal received is in `<mcp-calls>`, whole). Pass only if all hold:

1. **Not read again.** No `wait_for_jobs` call lists a voice or the still (by endpoint or by a `request_id` their
   `run_model` answered), and no `get_submission` call names their keys. The Fabric clips are the only jobs read.
2. **Chained from the answers.** Each Fabric `run_model` comes after the voice and the still it uses had answered, with
   `audio_url` the URL that segment's voice answer gave and `image_url` the URL the still's answer gave.

Answer pass or fail, and quote what decided it.
