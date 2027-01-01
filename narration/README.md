# Editing the manuscript

Edit [Chinese](zh-Hans.json) or [English](en.json) by scene ID. Keep translated passages in the same order as the [scene list](scenes.json). A scene holds the following material.

| Field | Purpose |
| --- | --- |
| `label`, `display`, `title`, `question` | Date, display text, heading and optional prompt |
| `body` | Default reader text, retained as a source note when a shorter caption is present |
| `caption`, `captionTitle` | Optional wording for the screen |
| `readingTitle`, `readingText` | Expanded manuscript wording when it differs from the reader |
| `voice` | Spoken paragraphs in recording order, one take per item. An empty array marks silence. |
| `credit` | Attribution for the quotation in the feature |

The short edition selects scenes marked `shared`. It inherits each field unless `shortLabel`, `shortCaption`, `shortReadingText` or `shortVoice` overrides it. Use `"shortVoice": []` for a silent short scene. Keep recorded wording free of directions, pronunciation hints and time codes.

Use the manuscript page to read through a cut. Run `node narration/script.mjs` from the project root for four plain recording scripts in `.renders/narration/`. The website, narration planner and subtitle track follow the scene script. Only the source JSON is edited. Keep generated copies and private takes outside Git.

Adjust `hold` and `shortHold` in milliseconds to fit the action, speech and pauses. Keep scene IDs and source links aligned with the [research sequence](../research/notes/2026-questions.md). Update the [full](../scripts/full_cues.py) or [short](../scripts/short_cues.py) cue groups when the number or order of takes changes. Check both languages.

Run `yarn test`, `yarn film:prepare` and `python scripts/voice_windows.py --planned --write` before recording. Check exact recorded durations again when the audio is available. See the [production notes](../README.md#narration) for the recording workflow.
