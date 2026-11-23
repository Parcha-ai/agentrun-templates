---
name: fal-audio
description: Make speech, two-voice dialogue, music and transcripts with fal.ai through its MCP server (the `fal` server, tools named mcp:fal/<tool>). Covers picking a voice, music or speech-to-text model, writing a script ElevenLabs v3 reads well (audio tags, pacing, voice settings), running several jobs at once without paying twice, a podcast's cover art, joining the audio into one episode file, saving the audio into the run's files, and the errors fal returns. Use whenever a task asks for narration, a voiceover, a podcast or dialogue, background music or a sting, or a transcript of a recording.
---

# Making audio with fal

fal serves text-to-speech, music and speech-to-text models behind the same queue as its image models. You reach it
through the `fal` MCP server, which holds the owner's fal key: you never see it and never ask for it. Every generation
bills the owner's fal account.

The calls are the same as for images: `get_pricing` and `get_model_schema` cost nothing; `run_model` and
`submit_job` bill; `wait_for_jobs` (a job's outcome and result, by its handles) and `get_submission` (a lost reply,
by its key) follow a job without billing again.

**A second `run_model` or `submit_job` is a second bill**, unless it carries the same `submission_key` and the exact
same request, which recovers the first job. Make one random `submission_key` per generation (a UUID works), send it
with the paid call as its own argument, beside `endpoint_id` and `input` (never inside `input`), and keep it for
every retry. When `run_model` answers `processing`, never call it again: read the
job with `wait_for_jobs` `{"jobs": [{"index": 0, "endpoint_id", "request_id", "status_url", "response_url"}]}`. Copy each handle exactly as fal returned it, character for character: never build, shorten or extend a URL.
Wait the `poll_after_seconds` it gives between reads; the completed result comes in its answer. After a timeout or a
lost reply, call `get_submission` with the same key before anything else. `not_found` or `submission_unknown` never
authorizes a new paid generation: say so and stop.

## The steps

1. **Pick the endpoint** (the template's pin, when there is one; else the catalog below) and call `get_pricing`.
   Speech bills by characters, music by seconds, transcription by audio minutes.
2. **Read its schema** with `get_model_schema`. Voice fields differ between models (`voice`, `voice_id`,
   `language_code`). Never guess a field or a voice name: take one the schema lists.
3. **Write the script** (speech) or the brief (music), as below. Check its length before you send it: price grows
   with it.
4. **Run it** with `run_model`. Speech under a minute usually completes inside the wait; music often answers
   `processing`.
5. **Save the audio** with `web_save` (`url`, `path`) under `media/`, named for what it is: `media/narration.mp3`,
   `media/bed-30s.mp3`. The extension follows the answer's `content_type` (`audio/mpeg` → mp3, `audio/wav` → wav).
   fal's URLs expire, so a link alone is not a deliverable.
6. **Answer** with the saved path, the endpoint, the voice, the price and the exact text you sent.

The result comes back as `{"audio": {"url", "content_type", "file_size"}}` for speech and music, and `{"text",
"chunks": [{"text", "timestamp": [start, end]}]}` for a transcript. Read the actual answer; don't assume the shape.

## Model catalog (each id checked against fal's API on 2026-11-20; confirm with `get_pricing` and `search_models`)

### Text to speech
| endpoint | use it for |
|---|---|
| `fal-ai/elevenlabs/tts/eleven-v3` | the most natural English narration; reads audio tags (below) |
| `fal-ai/elevenlabs/text-to-dialogue/eleven-v3` | two or more voices in one take: a podcast, an interview |
| `fal-ai/elevenlabs/tts/turbo-v2.5` | fast and cheap; plain reading, no audio tags |
| `fal-ai/minimax/speech-2.6-turbo` | fast, good quality, many voices; a fallback |
| `fal-ai/minimax/speech-2.6-hd` | MiniMax's best quality, slower |
| `fal-ai/chatterbox/text-to-speech/multilingual` | non-English speech, 20+ languages |

### Music
| endpoint | use it for |
|---|---|
| `fal-ai/elevenlabs/music` | songs and instrumentals from a description |
| `fal-ai/minimax-music/v2` | full tracks, highest quality |
| `fal-ai/lyria2` | instrumentals |
| `fal-ai/ace-step` | short stingers and beds |

Keep music at 60 s or less: longer requests often time out in the queue.

### Speech to text
| endpoint | use it for |
|---|---|
| `fal-ai/whisper` | one speaker, 99 languages, segment timestamps |
| `fal-ai/elevenlabs/speech-to-text` | several speakers: who said what |

A transcript needs the audio at a public URL. An input the person gave as a file goes up with `upload_file` first.

## Writing for ElevenLabs v3

v3 reads inline `[tags]` as direction, not text. Use them where a person would actually change delivery; a few per
paragraph, never one per sentence.

- **Emotion:** `[excited]` `[calm]` `[curious]` `[serious]` `[warm]` `[sad]` `[frustrated]`
- **Reactions:** `[laughs]` `[sighs]` `[exhales]` `[clears throat]`
- **Delivery:** `[whispers]` `[softly]` `[cheerfully]` `[flatly]` `[deadpan]` `[playfully]` `[sarcastic]`
- **Pacing:** `[pauses]` `[hesitates]` `[rushed]` `[drawn out]`; an ellipsis (`...`) is a short hesitant pause, a dash
  (`—`) a shorter one.

Write for the ear:

- Short sentences. One idea each. Vary the length: short for weight, longer to explain.
- Spell out what is read aloud: "twenty twenty-six", "three point five percent", "A-P-I" or "the A P I".
- No headings, bullets, links, emoji or markdown: they are read out or dropped. Turn a list into a sentence.
- Start with the point. A listener can't skim back.
- About 150 words is a minute of speech.

On fal, `fal-ai/elevenlabs/tts/eleven-v3` takes `text`, `voice` (a voice name; the default is `Rachel`),
`stability` (default 0.5) and `language_code`, and answers mp3. `stability` 0.35 to 0.5 sounds alive (lower is more
expressive, less steady); 0.6 to 0.8 suits calm narration. Other models name more settings (`similarity_boost`,
`style`, `speed`): set them only when the schema lists them.

Example, a 20-second product note:

```
[warm] Here's what changed this week. [pauses] Exports are faster: a report that took a minute now takes about ten
seconds. [curious] And the part people asked for most... you can finally schedule them. [cheerfully] Pick a day, pick
a time, and it lands in your inbox.
```

## A two-host episode

Four models make a podcast episode; each id, field and limit below was read from fal's OpenAPI on 2026-11-20.

**Dialogue: `fal-ai/elevenlabs/text-to-dialogue/eleven-v3`**, $0.10 per 1,000 characters, tags and all. Input:
`inputs`, a list of turns `{"text", "voice"}` in speaking order (`voice` a name such as `Aria` or `Roger`), and
`stability`, which must be 0.0, 0.5 or 1.0 (0.5 is natural; others are rounded). ElevenLabs asks for at most 2,000
characters across all of a request's turns: longer requests can stop early or be refused. So split a script into
parts at turn boundaries, at most 1,800 characters each, one job a part, in order. Answer: `{"audio": {"url",
"content_type", "file_size"}, "seed"}`, mp3.

Write it as two people talking, not two people reading: short turns (one to four sentences), questions and reactions
("[laughs] wait, nine seconds?"), each host finishing the other's thought now and then. A tag or two a turn at most.
The facts are the material's: hosts don't add a claim, figure, date or opinion presented as fact, and they say whose
news it is ("the project's blog says..."). One listener can't skim back, so name each item before its details.

**Sting: `fal-ai/elevenlabs/music`**, $0.60 a minute: 8 s costs $0.08 (`fal-ai/stable-audio-25/text-to-audio`
bills $0.20 a clip, so music is the cheaper fit for a short sting). Input: `prompt` (up to 4,100 characters: genre,
mood, instruments, "short podcast intro sting, ends cleanly"), `music_length_ms` (3,000 to 600,000), and
`force_instrumental` true. Never name an artist or a song. Answer: `{"audio": {"url", "content_type", ...}}`, mp3.

**Cover: `fal-ai/ideogram/v3`**, $0.03 an image on `TURBO` ($0.06 `BALANCED`, $0.09 `QUALITY`). It sets text cleanly:
put the show's name in double quotes as the only words, and describe one visual idea, the layout and the palette.
`image_size` `square_hd` (1024×1024), `style` `DESIGN`, `num_images` 1, `enable_prompt_expansion` false so the
name is drawn as written. No logos, brand marks or real people, and don't name one to keep it out. Answer:
`{"images": [{"url", "width", "height", "content_type"}], "seed"}`.

**Joining: `fal-ai/ffmpeg-api/compose`**, $0.0002 a second of its timeline (a five-minute episode about $0.06). Input:
`tracks`, each `{"id", "type", "keyframes"}` with `type` `image`, `video` or `audio`, and each keyframe `{"url",
"timestamp", "duration"}` in milliseconds; exactly one visual track (an image or a video) and any number of audio
tracks. It answers a video, `{"video_url", "thumbnail_url"}` (mp4): for a podcast, the cover is the picture for the
whole length and the audio track plays each file back to back. Compose doesn't measure a file: you give each
keyframe's length. ElevenLabs answers mp3 at 128 kb/s, 16 bytes a millisecond, so a file's length in milliseconds is
its `file_size` ÷ 16, rounded down. `fal-ai/ffmpeg-api/merge-audios` joins mp3s into one mp3, but fal bills it by
compute seconds, which no one can know before it runs, so a run with a spend cap is refused it: don't use it.

**Priced before it is sent.** The server prices each paid job from what its input states, before fal sees it:
characters for dialogue, `music_length_ms` for music, `num_images` for the cover, the timeline's end for compose. A
job whose input leaves its size to a default can't be priced, and under a cap it is refused: always state them.

**Several jobs at once.** `submit_job` answers at once with `request_id`, `status_url` and `response_url`; send every
independent job in one turn, each with its own key, then read them all with one `wait_for_jobs` whose `jobs` list
holds each job's `index` (0, 1, ...), `endpoint_id`, `request_id`, `status_url` and `response_url` as submitted. Its
answer gives each job's `outcome` (`completed` with its `result`, `failed` with fal's error, or `pending`); read again
after `poll_after_seconds` only while one is pending. The join waits for the parts it joins: run it after they
completed, with the URLs their results gave.

## Errors

The template you run under decides how many paid calls a run may make, and its rule wins over this section:
when it says to call once and stop on a refusal or a failure, report fal's words and stop, with no retry and no new key.
What follows applies only where the template allows another paid call.

| fal answers | do this |
|---|---|
| 422 with a field name | the input is wrong (not billed): read the schema, fix that field, then run once with a new key |
| 422 or 400 naming content or safety | rewrite the text; don't send the same text again |
| 429 | wait 30 s, then `get_submission` with the key before you run anything new |
| a job `FAILED` | read its error in the `wait_for_jobs` answer; fix the input once (a new key), or stop and say why |
| a job still pending after 10 min | stop waiting; give its request id and say it may still finish |
| "audio format not supported" (speech to text) | the input must be mp3, wav, m4a or ogg at a public URL |

## Never

- Never send the person's private data (names, accounts, anything they marked private) in a script unless the task is
  to read exactly that text aloud.
- Never clone or imitate a real person's voice, and never pick a voice by a celebrity's name.
- Never present generated music as licensed for commercial use: say the model's license governs it.
- Never put the fal key, a request header or a signed URL in your answer.
