# Mathematics in 2026

[Open in your preferred language](https://story.finisveld.com/math-2026/) or read the interactive editions in [English](https://story.finisveld.com/en/math-2026/) or [简体中文](https://story.finisveld.com/zh-Hans/math-2026/). The short editions are available in [English](https://story.finisveld.com/en/math-2026/short/) and [简体中文](https://story.finisveld.com/zh-Hans/math-2026/short/).

The [MIT license](LICENSE) covers original software. See [source and rights notes](NOTICE.md) for editorial material and assets. The [series guide](https://github.com/finisveld/story-principles) explains how the stories are made.

Finisveld Story 02 · 31 December 2026 · Chinese and English interactive editions

**2026 年的数学 · 合成算术上同调与 Shtuka** opens with an unfinished sum, 1946 + 80. The short and full editions share questions and diagrams. An addition problem becomes a word problem. The two slice counts trade places while the correct answer stays on the page. That is the reason to inspect the working. Compare [OpenAI’s small 2021 study](https://openai.com/index/solving-math-word-problems/) and [the documented 2022 answer in Table 9](https://arxiv.org/pdf/2201.11903#page=26). The full edition interleaves additional material. See the [original reading guide](READING.zh-Hans.md), [screenplay](SCREENPLAY.md) and [camera transitions](src/camera/README.md).

Both editions replay the opening title at [inbox-return](http://127.0.0.1:4398/math-2026/#inbox-return). Fifteen different [earlier voices](src/lib/doubts.ts) precede the [Numberphile interview](https://www.youtube.com/watch?v=bAnwMdfcMVw&t=1106s) and an editorial reply. The “35 days” intertitle quotes [a contemporary post](https://tbpn.substack.com/p/ai-capability-progresses-as-market). The archive lists both publication dates, 36 calendar days apart. At [riemann](http://127.0.0.1:4398/math-2026/#riemann), the original announcement precedes the selected reactions from James Maynard and Yu Deng in both manual and automatic playback. See the [full list of responses](src/lib/dispatches.ts) and linked sources for the other voices.

## Research edition

[Edition v1](exports/math-2026.v1.json) is the standalone data interface for derivative work. Run `yarn sources:export` after editing the annual catalogue, manuscript lists or [edition facts](src/catalog/edition-facts.json). Run `yarn sources:check` and `yarn test` before committing. Pin the commit containing the export in each consumer. Never import a reader checkout while rendering.

The snapshot distinguishes the December 30 bar cutoff from December 31 event coverage. Page counts are physical PDF pages for group 387, recorded in the [source guide](research/README.md). Citation keys follow the [chronology](research/notes/2026-longlist.md). Preserve existing keys and units in v1. Use a new versioned file for breaking changes. Each consumer owns its own selection, scoring and timeline.

## Web release

Use Node.js 26 and Yarn 4.18. Run `yarn install --immutable`, `yarn test` and `yarn build:web v1.0.5`. The last command writes four readers with four matching manuscripts, versioned shared assets and their SHA-256 manifest to `.release/math-2026/v1.0.5/`. Choose a new version for changed files. Follow the [Story website release steps](https://github.com/finisveld/story-website#story-integration-contract) to test, upload or activate the directory. Git pushes do not deploy.

The web reader draws frames locally and requests music on interaction. It needs no private recordings, rendering tools or production credentials. The film sections below describe optional local production workflows. Run `yarn build:offline` with Python installed for portable reading files.

## Manuscript

Open **Read the manuscript** from Settings or Contents. The [full manuscript](http://127.0.0.1:4398/math-2026/manuscript/) opens at the current scene when entered from the reader. Switch to [continuous narration](http://127.0.0.1:4398/math-2026/manuscript/?read=1) to read the spoken text alone. The [short cut](http://127.0.0.1:4398/math-2026/short/manuscript/) and both English editions have their own pages. Links such as [the horizon](http://127.0.0.1:4398/math-2026/manuscript/#censorship) work directly. Return to the film paused.

## Local development

Use Node.js 26, Yarn 4.18, Astro 7.5.4 and Playwright Core 1.66.1 with this repository's own lockfile. After installation, run `yarn dev` and open the [full edition](http://127.0.0.1:4398/math-2026/) or [short edition](http://127.0.0.1:4398/math-2026/short/). The [English full edition](http://127.0.0.1:4398/math-2026/en/) and [English short edition](http://127.0.0.1:4398/math-2026/en/short/) share the same scene IDs and timing. Open the gear, select the globe and choose English or 中文 to change languages at the current scene. The same link is available in Contents. Run `yarn check:dev` in another terminal for transitions, playback, keyboard, pointer and layout checks. No offline build is needed for development.

Open the [director preview](http://127.0.0.1:4398/math-2026/?play) to start the reader's Play control at the opening. Append `?play` to any edition or `?play=cohomology` to start at a named scene. An anchor or reduced motion keeps the page under manual control. Run `node checks/opening.cjs --dev` to verify the opening on the local server.

Both cuts introduce [two products](http://127.0.0.1:4398/math-2026/?play=tensor) and [odd zeta values](http://127.0.0.1:4398/math-2026/?play=powers) before [group 387](http://127.0.0.1:4398/math-2026/?play=cohomology). The changing headline is an editorial transition. The caption names the method after the word “Toward” leaves. [A theory of everything?](http://127.0.0.1:4398/math-2026/#everything) is a silent question after the two manuscripts. It leaves their relationship open.

## Opening rehearsal

Start at the pie problem in the [full cut](http://127.0.0.1:4398/math-2026/?play=words) or the [short cut](http://127.0.0.1:4398/math-2026/short/?play=words). The [sentence and drawing cues](src/lib/lesson.mjs) use milliseconds from the start of each scene. The question precedes the plus sign. Both study results are readable by 13.7 seconds and stay still through 15.44 seconds. In the next problem the labels trade places while the equation stays correct.

Run `node --test tests/lesson.test.mjs` for cue order and copy continuity. After `yarn build`, run `node checks/lesson.cjs` for both languages, reverse seeks and static reading. Run `node checks/projection.cjs` to refresh the reader clocks before recording.

With Chrome, FFmpeg, Python and NumPy installed, prepare the film with `yarn film:prepare` and run `python scripts/lesson_preview.py --cut full` and `python scripts/lesson_preview.py --cut short`. The private V3 rehearsal needs `math-2026-opening-zh-voice.wav` and `subtitles/math-2026-opening-zh.srt` under `.renders/moss-opening-v3/` or `--source`. The rehearsal checks each V3 take against the current cut before rendering. An overlong take stops the export to preserve the recorded speech and the reading pause. The full rehearsal includes the proof interlude. The short rehearsal ends on the grid. The reader itself keeps its optional score.

## Film masters

Follow the [Story film settings](https://github.com/finisveld/story-principles/blob/main/production.md#film-masters). The default for both languages and both cuts is **3840 × 2160 at 30 fps**. Chrome draws the same 1920 × 1080 composition at twice the pixel density. The [capture settings](scripts/film-profile.json) also govern canvas detail, frame caches and the [export checks](scripts/film_profile.py). Check the pixel dimensions of an actual frame, then verify the encoded picture, sound, subtitles, chapter stops and ending in the local player.

After a reader or timing change run `yarn film:prepare` once. This builds the [Web Film](WEB-FILM.md) editions and checks their projection sheets. The narration commands use these offline pages and their clocks. Run them from the feature root with Chrome, FFmpeg, ffprobe and the workstation Python environment (Python 3.11 or newer, NumPy, SciPy, SoundFile and pyloudnorm).

```powershell
yarn film zh short --candidate
yarn film en full
```

Choose one language (`zh` or `en`) and one cut (`short` or `full`). The [Story command](scripts/narrate.mjs) checks the recordings and their spacing, mixes the score, captures the picture if needed and finishes a local 4K film. The short command also finishes the 54-second opening. The [shared workflow](scripts/narrated_film.py) checks the picture, audio, chapter marks and embedded captions before replacing the files in `.renders/`. If only the voice changes, it verifies the previous movie and copies its video stream without re-encoding. A change to the reader, edit or capture profile invalidates that shortcut.

| Option | Behavior |
| --- | --- |
| `--candidate` | Finish a separate 4K review under `.web-film/screenings/<lang>-<cut>/`. |
| `--workers 2` | Use two Web Film capture workers, the default. |
| `--prepare` | Write the recording inputs and list missing takes offline. Stop there. |
| `--submit` | Submit only missing takes through MOSS. This costs credits. Continue to the film automatically after the last take. |
| `--listen-only` | Stop after making the audition, captions and mix under the edition's private `audio/` cache. Can be combined with `--submit`. |
| `--preview` | Render a 1920 × 1080 rehearsal under the edition's cache. Keep the local player on the finished master. |
| `--encoder x264` | Encode with libx264 on a machine without NVENC. |

Without `--submit`, missing takes stop the run before any paid request. If a request fails, check provider usage and the matching `.request` marker before retrying. Preserve original recordings and resolve any text mismatch before replacing a take. Keep recordings, credentials and intermediate files private. Check the pronunciation of names and numbers separately from their printed spelling.

The command uses the Python environment under `.cache/tts/` when present. Select another with `--python PATH`. The existing `scripts/short_voice.py` and `scripts/full_voice.py` commands still work directly. They accept `--record` for paid synthesis and `--audio-only` for a listening copy. Checked mixes are reused automatically when recordings and timing match.

Run `node --test tests/narrate.test.mjs` and `.cache/tts/Scripts/python.exe -X utf8 tests/test_narrated_film.py` to test the workflow offline. Run `node scripts/short-review.cjs 4418` to start the local player and Ctrl+C to stop it. The standalone `node scripts/epilogue.mjs --preview` clips and the lesson rehearsals also stay under `.cache/`.

With the local player running, use `node checks/film-player.cjs full-en` to verify a single master or `node checks/film-player.cjs` to verify all four. It checks the decoded dimensions, timing, caption text and subtitle positions after a change of orientation. The player uses the measured scene marks to keep subtitles clear of the printed explanations. A standalone MP4 and SRT pair still plays without the mix folder.

## Narrated short films

The [Mandarin](narration/zh-Hans.json) and [English](narration/en.json) short scripts use 64 and 59 paragraphs respectively. The film opens on the same unfinished sum as the reader. The [54-second edit](scripts/short-opening.cjs) keeps the first action at 1.5 seconds, puts the correct answer ahead of the mistaken reading and shows the special case before 2016. It cuts from silver to the mail and then gold. Both web editions give the opening problems more time. The AIME sheet and the sphere demonstration appear only in the full cut. The zero opens onto 2026. [Daybreak](src/assets/daybreak.flac), an original stereo effect generated with OpenAI Sound, swells with the iris. Hold the complete year for 1.2 seconds at 00:51.600 in the shorts and 03:12.340 in the features. The six settles onto the January rule at 00:54 in both narrated shorts.

The [speech marks](scripts/short_cues.py) are relative to the shot after January begins. The [Mandarin](http://127.0.0.1:4418/math-2026/zh/) and [English](http://127.0.0.1:4418/math-2026/en/) players serve the finished films and switchable captions on loopback. The MP4 and SRT follow the director clock. The MP3 and WAV under `.renders/math-2026-short-{zh,en}-moss.*` are continuous listening copies. The aligned voice and mix stay in `.cache/moss-short-48/{zh,en}/`. Check the two name changes, the silent question after Shtuka and the last exchange before approving an export.

## Narrated features

The [Mandarin feature](narration/zh-Hans.json) has 153 takes and the [English feature](narration/en.json) has 135. Use the same reader build, projection check, Python environment and private MOSS workflow as the short films. Each language has its own [speech marks](scripts/full_cues.py) on the full projection, including the prologue and two detail holds. Keep pronunciation changes in the recording inputs and the original spelling in the subtitles.

The mixer uses the source WAVs in `.cache/moss-full-{zh,en}/`. Rerun it after any recording or timing changes. The [English](http://127.0.0.1:4418/math-2026/en/full/) and [Mandarin](http://127.0.0.1:4418/math-2026/zh/full/) players use the MP4 and SRT in `.renders/math-2026-full-{zh,en}-moss.*`. The companion WAV and MP3 close the long visual pauses for listening. Check the 722 sheets, the two distances of the pentagon, the three finite-field diagrams and the final silent exchanges on the picture master.

## Static and offline editions

```powershell
yarn install --immutable
yarn build
yarn preview
```

The [Astro route](src/pages/math-2026/%5B...edition%5D.astro) and [edition order](src/lib/edition.ts) generate both cuts locally. The full cut has 112 scenes and plays for 22 min 27.5 s. The short cut has 54 scenes and plays for 10 min 45.4 s. Both include transitions and two interaction holds. Reduced motion uses static illustrations. The offline build is separate from the web release.

After installation builds work offline. Open [the full file](.renders/math-2026-reader.html) or [the short file](.renders/math-2026-short.html). Keep these beside the [English full file](.renders/math-2026-reader-en.html) and [English short file](.renders/math-2026-short-en.html) for offline edition and language switching. The [dist entry](dist/math-2026/index.html) also opens directly. Each embeds paper, fonts, music and interaction code. External citations need a connection.

The gear opens playback, contents, the manuscript, languages, editions and music. Check that manual input interrupts playback and that switching from a full-only scene lands at the start of the preceding shared scene. Contents supports 12 explicit bookmarks and an automatic return position. Blocked storage limits persistence to the current page. Local file storage varies by browser. Check music opt-out, position transfer when session storage is shared, background pause and silent frame review. The [reading score](src/assets/fifth-line.mp3) combines three Sound instrumentals into an 8 min 03 s loop. The [solo piano](src/assets/workbooks.mp3) enters during the unit-distance demonstration and returns with the two workbooks. The [offline archive](.renders/math-2026-offline.zip) contains four readers and their four manuscripts. Extract all eight files together.

## Browser checks

Run with Chrome or set `BROWSER_PATH`. Screenshots stay in the ignored `.checks/` directory.

```powershell
yarn test
node checks/reels.cjs
node checks/overflow.cjs
yarn check:reader
yarn check:arrival
yarn check:beats
yarn check:english
node checks/beats.cjs --en
```

Unit tests cover shot order, citations, contents, playback, geometry, bookmarks and cross-page positioning. Browser checks cover four viewports, mouse, keyboard, reverse scrolling, pause, replay, reduced motion and rotation. Cross-page checks start and stop Astro preview and exercise hosted and local entries with scripts disabled or storage blocked. Review timing and explanation manually.

## Shared edit

Open [2026](http://127.0.0.1:4398/math-2026/?play=year-2026) to see the uninterrupted cut to the first pages. [Play the ending](http://127.0.0.1:4398/math-2026/?play=last-line) to see the series signature. Each 25-second epilogue fades to black before the silent 1.6-second drawing at 23.400. It replaces the former text signature. Static reading keeps the settled mark above the sources. See [series direction](https://github.com/finisveld/story-principles/blob/main/direction.md#series-signature).

Run `yarn film:prepare` to check the studio clocks. The year proof, epilogue, rehearsal and archival film use the same Web Film reader. The archival command renders the three original credit cards separately, then joins the verified streams. For a silent proof of the year transition run `node scripts/year-proof.mjs`. To refresh the two ending clips use the command below. The [picture](scripts/film_picture.py), [sound](scripts/film_sound.py), [subtitles and chapters](scripts/film_export.py) follow the same scene positions without adding frames. Credits start after the final reader frame. Use a matching Mandarin recording manifest before mastering `math-2026-zh-<cut>-shared.mp4`. The earlier recordings use a different clock.

## Epilogue

Open [1967 in Chinese](http://127.0.0.1:4398/math-2026/#last-line) or [1967 in English](http://127.0.0.1:4398/math-2026/en/#last-line). Press Play or scrub either way. The 25-second ending shares one [camera](src/film/epilogue.mjs) and one [typing schedule](src/lib/epilogue.mjs) between both cuts and languages. The exchanges are fictional. The paper reply is “没有。” or “No.”. In 2027, “No” holds for 1.5 seconds before becoming “Not yet.” in silence. Static and reduced-motion reading show both exchanges in full.

Run `node --test tests/epilogue.test.mjs` for timing and copy checks. After `yarn build`, run `node scripts/epilogue.mjs` with Chrome and FFmpeg to render the [Chinese](.renders/math-2026-epilogue-zh.mp4) and [English](.renders/math-2026-epilogue-en.mp4) endings in 4K. These use a short excerpt from Workbooks and locally synthesized key sounds.

Run `node checks/ending.cjs` after the build. It checks the dates on Nelson’s desk, then compares the visible page with the closing canvas on both sides of the 2027 transition. It covers both cuts and languages, portrait and landscape, reverse seeks and reduced motion.

## Narration

Edit each scene in [narration](narration/README.md). Run `node narration/script.mjs` to export four UTF-8 recording scripts to `.renders/narration/`. Blank lines separate takes. The [cue sheet](SCREENPLAY.md#voice-cues) follows those paragraphs. The web editions play without recorded speech.

After rebuilding and running the projection check, use `python scripts/voice_windows.py --planned` to check the planned entrances without any audio. Use `--planned --write` to refresh the table before recording. With all four mixes present, run `python scripts/voice_windows.py` to compare the scripts and recorded timings with the director’s cue sheet. After a change, review the paragraph groups and run `python scripts/voice_windows.py --write` to refresh both the screenplay and the [recording copy](.renders/math-2026-voice-cues.md).

For a listening session, run `node checks/projection.cjs --dev` against the local reader. Use `STORY_PREVIEW` to select another local origin if port 4398 is occupied. Run the four narration commands with `--listen-only` and compare their clocks using `python scripts/voice_windows.py --audition`. Adding `--write` in audition mode updates only the screenplay. The audio stays in each private recording directory under `audio/`.

## Reader and film timing

[The October notice](http://127.0.0.1:4398/math-2026/?play=closed) begins at 11:03.830. Allow 3.86 seconds for the question and 0.64 for the turn. The English line starts half a second before the page arrives. The [short cut](http://127.0.0.1:4398/math-2026/short/?play=withdrawn) goes from the three withdrawals back to the needle. [Reading copy](src/lib/reading.ts) keeps the longer explanations with the source links. Preserve the full motion of the ruler, the manuscript pullback and the [two notebooks](src/film/notebooks.mjs).

Recording filenames in the speech marks stay with their original words when the edit moves a paragraph. New pickups use descriptive filenames. Display numbers in the [screenplay](SCREENPLAY.md#voice-cues) follow the current scripts.

[December 31](research/notes/december-31.md) enters at 18:30.210 in [full Play](http://127.0.0.1:4398/math-2026/?play=seven), 07:53.900 in [short Play](http://127.0.0.1:4398/math-2026/short/?play=seven) and 06:44.100 in the narrated short. From the ruler to the two notebooks, allow 109.320 seconds in the full cut and 70.760 in the short cut. Both languages share an edit. Scene holds and short overrides live in [the reading book](narration/scenes.json). [Joins and detail shots](src/director/projection.mjs) are independent of display height and sentence length.

The planned picture lengths for narration are 22:27.500 in the feature and 09:35.600 in the short. Both cuts hold the February mail headline for 1.6 seconds. In the narrated short the turn to the scorecard begins at 00:31.650 and completes at 00:33.000. The first line of the February callback is scheduled at 21:25.770 and 08:41.780 respectively. The final 25 seconds are shared.

The [page camera](src/reader.mjs) uses the same composition for reading, playback and recording. [The clock](src/director/clock.mjs) maps pinned holds and eased travel to reversible page positions. [Article illustrations](src/film/theatre.mjs) remain in the page during a handoff. The apple-pie example uses an editorial addition problem followed by a documented reversal of the quantities in a subtraction problem. Read [the source note](research/notes/2026-questions.md) and compare the label under 26 before and after the reveal. In the [year-end questions](http://127.0.0.1:4398/math-2026/?play=last-a) and [strong cosmic censorship](http://127.0.0.1:4398/math-2026/?play=censorship), follow the underlined dates to scope notes and sources. The [short version](http://127.0.0.1:4398/math-2026/short/?play=censorship) shares the opening thought experiment and closing question with the feature. Let the star trails collapse into one instant before comparing the two tidal readings. The manuscript explains the scope of the claim. The [paragraph entrances](src/reader/passages.mjs) use elapsed time on the illustration clock. Static and reduced-motion reading show the passage in order. Run `node checks/passages.cjs` for the four offline editions, or add `--dev` for the local site.

[Theatre](src/film/theatre.mjs) draws the same camera view for automatic playback, reverse seeks and offline capture. Each take is a function of elapsed time. The two editions can use different routes across the same desk. [Screen copy](src/film/copy.mjs) pairs English and Chinese. The underlying [close-ups](src/lib/closeups.mjs) and [reading editions](src/edition.mjs) keep their own text.

| Full film | Subject and cut |
| --- | --- |
| 00:00.000 | [Opening ledger](src/film/ledger.mjs). Start with the unfinished sum. |
| 05:00.900 | [Unit distance](src/film/distance.mjs). Keep all four sides fixed in length. Follow the fifth edge as the grid grows around it. |
| 08:44.480 | [Manuscripts](src/film/archive.mjs). Match the spoken count to the last of 722 sheets at 08:52.000. Hold the positions of all 722 sheets, enter group 032 and come back out with three red stamps. The positions and the sign example are illustrative. |
| 13:26.430 | [December](src/film/december.mjs). Interrupt the falling manuscripts with the institute statement, then hold the question. |
| 16:11.770 | [The sound of a surface](src/film/year-end.mjs). Follow with a frame and a hundred-step walk. |
| 17:47.130 | [The four-sphere](http://127.0.0.1:4398/math-2026/?play=last-f). First measure a meridian, then change the metric under a fixed Ricci condition. |
| 18:30.210 | [The last release](src/film/returns.mjs). Bring back the ruler, flow and critical line. Follow a citation to the first volume. |
| 18:55.290 | [Strong cosmic censorship](src/film/censorship.mjs). Keep the same observer and reference axis across both solutions. |
| 20:19.530 | [Two notebooks](src/film/notebooks.mjs). Count the points, include the point at infinity and match the trace to the coefficient of q⁵. |
| 21:25.410 | [Workbooks](src/film/desk.mjs). Start with Nelson grading the second problem in February. Turn the desk to reveal the two December workbooks. |
| 22:02.500 | [Epilogue](src/film/epilogue.mjs). Let the blue iris fill the frame before 2027 moves into place. |

## Frame review

Run `yarn film:dev` to open the current reader in [Web Film Studio](WEB-FILM.md#live-studio). Play, scroll the page, seek by chapter or adjust a scene's hold and travel on the same director clock. No offline build or prior export is needed.

For silent MP4 and PNG exports from current source, run `yarn film:prepare`, then `yarn film:picture render --variant zh-full --shot rank --incremental`. See [Web Film](WEB-FILM.md) for setup, verification and the separate 54-second narrated opening.

Run `yarn check:studio` for key frames and `.checks/reader-timing.json` and `.checks/short-timing.json`. The schedules include two interaction close-ups each, for 114 and 56 holds. Compare forward and reverse samples, including two instants in the unit-distance and manuscript overview transitions. Use the same Chrome, viewport and software rendering.

Append `?studio` to a local file for frame rehearsal. The legacy `?studio&film` URL uses the same timeline and composed page. `yarn check:projection` writes both `.checks/projection-*.json` schedules, compares language editions and checks diagram continuity, the fixed-length rotation, score reveals and reverse seeks. `yarn check:typesetting` measures Mandarin line breaks at six sizes after font loading. Studio hides the transport and leaves personal bookmarks alone. Ordinary reading retains continuous scrolling.

```js
const { cues } = window.mathTiming()
const cut = cues.find(cue => cue.id === 'unit-distance-detail')
await window.mathDirectorFrame(cut.ms - 1000)
await window.mathDirectorFrame(cut.ms)
```

## Sources and assets

[Question sources](research/notes/2026-questions.md), [annual selections](research/notes/2026-longlist.md), [the final week](research/notes/2026-last-week.md), [386 manuscript groups](research/notes/2026-openai-index.md) and [December research](research/README.md) inform the [editions](src/edition.mjs). Each cut credits its own sources. Keep the 2027 calendar as a preview and distinguish publication, machine checking and scholarly acceptance. The two opening letters are editorial reconstructions. Bilibili entries retain titles and attribution without embedding videos.

The [scene list](narration/scenes.json) keeps the measured holds. Localized scripts own the questions and replies. The source table controls order, dates, names and citations. After storyboard changes run `python -X utf8 research/tools/question_cut.py`. Add `--fetch` for missing fixed catalogues or `--check` to verify 81 timeline entries, 38 year-end supplements and three catalogues. Regular builds use the stored records without research originals.

For new characters install FontTools and Brotli and run `python scripts/type.py C:\Windows\Fonts\NotoSerifSC-VF.ttf` or supply another local path to the variable font. Rebuild and retain the [SIL OFL](public/press/OFL.txt). Paper comes from the first story's `public/press/paper.webp` and the signature from the Story brand. Generate diagrams locally from data and geometry.

Keep research originals, proofs and builds out of Git. Review each scene, edition notice and asset permission before release.

## Earlier proposals

The [previous text](STORY.md), [design](DESIGN.md) and [research draft](research/YEAR.md) document earlier discussions. The old illustrated reader is frozen. Use the current question storyboard and generated editions for implementation.
