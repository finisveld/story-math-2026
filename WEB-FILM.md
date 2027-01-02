# Web Film for Mathematics

Keep the reader as the source of poses, typography and timing. [The project config](web-film.config.mjs) measures the offline page with Chrome, preserves a 1920 × 1080 CSS layout and passes the measured clock to the [capture adapter](scripts/web-film.browser.js). Playback, seeking and capture share `mathDirectorFrame`.

## Live Studio

Run `yarn film:dev` and open the printed loopback URL. Studio starts the Astro development server with the actual reader and a 1920 × 1080 layout. It needs no portable build. To start at a particular scene, use `yarn film:dev rank`. Page source changes reload through Astro. Keep this local session private and use Ctrl+C to close both servers.

The [development adapter](src/director/live.mjs) reads chapter labels from the current contents, scene boundaries from the measured director clock, and paragraph and animation cues from the page. The untimed sources after the ending stay outside the sequence. Dragging the timeline, scrolling the monitor and reversing through a close-up use the same page. The development adapter is excluded from published and portable readers.

Studio starts read-only. Select **Unlock** beside the project name and confirm **Unlock editing** to change a hold or outgoing travel in seconds to millisecond precision. **Lock** keeps a draft without saving. Saving or reloading locks the tab again.

Save writes a [timing override](src/director/timing.json) for the active cut. The override applies to both languages, regular playback and the next build. Restoring both authored values removes the override. The final 25-second exchange stays fixed. A concurrent file change requires a reload before saving. A private mix is available only while all recorded cue times match the saved clock. Recheck sound, editorial timing and source material after an edit.

Studio range exports rebuild the portable reader and verify its clock against the saved edit. Run `node checks/live-studio.mjs` for Chrome checks of scene navigation, local edits, scroll feedback and reverse seeks. Run `node checks/live-studio.mjs --portable` after a build for the four offline clock comparisons. The production review in `yarn film:prepare` also checks the approved timings and key frames.

## Shortening the feature title

Before trimming a static year hold, keep a copy of the prepared readers under a separate local directory. Set `MATH_TITLE_REFERENCE` to that directory for the full film command to reuse cached shots from January onward. The capture checks that only the year hold changed, the layout agrees, and the shift is a whole number of frames. Web Film checks the remaining shot boundaries and holds. Leave the variable unset for any other edit. The short films already splice their own opening into the short reader.

## Audio workflow

The [score edit](scripts/short_film.py) retains its music, effects and language-specific ducking. The [Web Film adapter](scripts/mix-dialogue.mjs) sums float32 backing and aligned narration, applies one program-wide peak ceiling and returns the samples for 24-bit encoding. Both lengths use this path. The mixer and dependency lock participate in the mix receipt.

The audio commands use the current private mix and offer the aligned voice as an alternative take. They preserve the original score and effect edits. For short narration choose `zh-narrated-short` or `en-narrated-short`. The ordinary short reader has a different opening. The CLI checks the matching narration cache first. Set `MATH_AUDIO` to an explicit private mix folder if needed. An incompatible recording clock stops the audition. Use the normal narration workflow to refresh the mix when all the takes exist.

```sh
yarn film:audio list --variant zh-narrated-short --json
yarn film:audio mix --variant zh-narrated-short --from 500 --to 800 --take mix=voice -o .web-film/voice.wav
yarn film:audio ab --variant zh-narrated-short --quality preview --from 500 --to 800 --take mix=voice -o .web-film/voice.html
```

Use A for the finished mix and B for speech alone. Keep the comparison page private because it embeds both recordings. These auditions leave the picture command and master gates unchanged.

## Local framework

Install with `yarn install --immutable`. The project pins a reviewed [Web Film](https://github.com/finisveld/web-film) archive in `vendor/` for the audio changes ahead of the next npm release. Yarn locks the archive and dependencies, including seek2mp4. Review the adapter checks and run the local film checks before merging an upgrade. Keep the project requirements from the [README](README.md). Run `yarn film:picture setup` once for the browser backend. Use Chrome for measurements and FFmpeg with ffprobe on PATH. No sibling checkout or global CLI is required.

For an agent, start with the installed `node_modules/@finisveld/web-film/skills/web-film/SKILL.md` and `yarn film:picture schema --json`. Use `status --json` for compact planning. Adjust `--limit` for a larger list. Use `cache explain <shot> --json` for individual block decisions. Frames are zero-based. With a shot, `--from`, `--to` and `--frames` use offsets within that shot. Ranges exclude the end. Receipts report absolute positions.

Use `--quality preview` for 1920 × 1080 layout checks. The default capture profile is 3840 × 2160. Render reusable proofs with the same quality, encoder, worker count, raster mode and block duration as the master. The default grid starts at each shot and uses two-second blocks. A proof may also encode its partial boundaries. Plans and proofs never turn a preview into master footage.

Run `yarn film:picture cache stats --json` to see the machine-local store and limits. It is shared by trusted projects on this machine. Use `cache pin <manifest>` to retain selected builds and `cache prune` for a dry run. The project keeps portable editions, local receipts, proof clips and screenings in the ignored `.web-film/` tree. Repeat an interrupted job to use its completed batches. Never add the cache or generated movies to Git. To test an SDK checkout locally, set the appropriate reader folder and run its built CLI with `-c web-film.config.mjs`. The config itself still imports the pinned SDK.

A verification mismatch exits nonzero and leaves the dense reference at the requested output. Inspect `comparison.first` and `fallback`. A previously compared range has a `lastDecoded` record for the exact input revision. Cached bytes and verification reports are technical evidence. Editorial review and publication remain separate decisions.

## Work on a shot

Run these commands from the story root. Repeat `film:prepare` after reader changes. It builds isolated pages under `.web-film/editions/` and checks both languages before refreshing the projection sheets in `.checks/`. Keep the regular readers and their reviewed movies in place.

```powershell
yarn film:prepare
yarn film:picture status --variant zh-full --json
yarn film:picture cache explain rank --variant zh-full --json
yarn film:picture frames rank --variant zh-full --frames 0,60,120 --json
yarn film:proof rank --variant zh-full --handles 15 --json
yarn film:picture verify steps --variant zh-full --json
yarn film:picture warm --variant zh-full --changed --limit 1 --json
yarn film:proof --variant zh-full --changed --limit 1 --json
```

Choose `zh-full`, `en-full`, `zh-short` or `en-short` for the regular editions. Use `zh-narrated-short` or `en-narrated-short` for the [54-second narrated opening](scripts/short-opening.cjs). The first 1,620 frames follow the voice edit and its own title treatment. From `first-pages` onward the body reuses the regular short edition's original samples and cache keys. The importer checks the remaining clock, chapter boundaries and holds. A dense comparison uses the complete edited reader across the splice.

Use `yarn film:dev --capture` for a prepared capture preview. The two narrated openings require the capture path. Use `MATH_READERS` with the bare CLI to select a different reader folder.

## Check the change

- `yarn film:check` compares the first, middle and last poses of each declared hold across the four regular editions. It also jumps from a transition into a later block of the incoming shot. Its first frame must match a clean seek, including the lesson text. The English title must keep its spacing after reflow.
- `yarn film:scope --video` checks the narrated clocks and body keys in both languages. It compares every decoded frame around each splice and perturbs a temporary copy of an English reader.
- Only measured content inside `rank` and `steps` has local scope. Such a change invalidates the shot and both neighbors. A shared style, font, layout, clock or adapter change expands the scope. A new motion must be removed from the still set until its stationary intervals are known.
- Keep the opening move, carets, year roll, reveals and transitions live. Inspect the actual first moving frame and verify any new hold or narrowed dependency. Sample the end of each changed cut.

## Screen a narrated film

Use the existing [narration workflow](README.md#film-masters) and the matching reader, projection sheet and approved takes. Web Film checks the measured cues and duration against `.checks/projection-<cut>.json`. Resolve a mismatch by rebuilding the matching reader and projection sheet. Keep the paid recording switch separate.

```powershell
yarn film zh short --candidate --encoder nvenc --workers 2
```

This produces a local 4K screening in `.web-film/screenings/zh-short/`, including the opening, captions, chapter sheet and receipts. Use `en` or `full` as needed. Choose `--encoder x264` for software encoding. The story still owns the sound mix, text, subtitle checks, chapter marks and delivery checks. Use `yarn film <lang> <cut>` or `yarn film:master <lang> <cut>` for the standard destination. Earlier scripts may still pass `--picture web-film`. The removed JPEG recorder cannot be selected. Keep `--candidate` on review jobs to protect the destinations of the ordinary narration workflow.

For a feature, check the finished MP4 against the matching prepared reader. Use `en-full` and the English file for the other language.

```powershell
yarn film:check --variant zh-full --movie .web-film/screenings/zh-full/math-2026-full-zh-moss.mp4
```

This decodes the reading intervals in `arithmetic`, `steps`, `cap-limit` and `gold`. It measures the phrases in the reader and flags a loss of at least half their ink. It also compares the last frame of `everything` with the first of `last-j` to catch a flash of the outgoing blue background. Reported frame numbers are zero-based. Review the rest of the screening for motion and pacing.
