# Web Film capture

Use the [Web Film CLI](https://github.com/finisveld/web-film) for silent pictures. Install it at `../../tools/web-film` and run `npm ci`, `npm run build` and `npm run setup` there. Install the reader dependencies with `yarn install --immutable` here. The Yarn shortcuts use that checkout directly. A global installation is optional.

## Review a shot

Run these commands from the story root. Repeat `film:prepare` after source changes. It builds to `.web-film/dist` and `.web-film/editions`, leaving the ordinary readers, public builds and production sound inputs in place. Finish preparing a revision before capturing it.

```powershell
yarn film:prepare
yarn film:check
yarn film:picture plan --variant zh-full
yarn film:picture frame rank --at 2 --variant en-full --quality preview
yarn film:picture render --shot rank --handles 24 --variant zh-short --quality preview
yarn film:picture verify --shot rank --variant zh-full --incremental --json
yarn film:picture render --shot rank --variant zh-full --incremental --json
```

`zh-full`, `en-full`, `zh-short` and `en-short` select the four editions. Omit `--shot` for a whole picture. Use `--quality master` for 3840 × 2160 and `--quality preview` for 1920 × 1080. Both preserve the director's 1920 × 1080 CSS layout. Outputs and cached blocks live in `.web-film/`. A bundled reader edit invalidates its visual cache. Reuse an output only with its matching clock.

## Keep the clocks together

The [config](web-film.config.mjs) measures the selected offline reader with Chrome. The [adapter](scripts/web-film.browser.js) checks language, density, duration and every cue in Electron. Both recorders use `mathDirectorFrame(ms,true)` to apply the same pose immediately. The compositor handles paint. Ordinary rehearsal still waits for the display.

`film:check` compares the first, middle and last pictures of every declared hold across four editions in Chrome. It also compares normal seeks and immediate reverse seeks. These samples help locate suspect holds. Use `verify` for every decoded frame in a selected passage.

When a shot gains motion, remove its ID from the still set until its stationary intervals are known. Keep the first move, carets, year roll, reveals and transitions live. Verify both languages, both cuts, a reverse seek and the last frame before using new holds. A failed comparison retains the dense picture at the requested output and returns a failure code. Use a separate candidate path for screening.

## Narrated short

Choose `zh-narrated-short` or `en-narrated-short` for the silent picture matching the [narrated opening](scripts/short-opening.cjs). Its 1,440 frames use the original edit and caption treatment. Body frames rejoin the reader at `first-pages`. The exporter rejects a changed join or duration. Use `zh-short` and `en-short` for the regular reading clock.

```powershell
yarn film:picture verify --variant zh-narrated-short --from 1350 --to 1650 --quality preview
yarn film:picture frame steps --variant en-narrated-short --at 3.5 --quality preview
```

To use a production reader from `.renders/`, call `node ../../tools/web-film/dist/cli.js` directly. Set `MATH_READERS` to select a different folder. Use matching readers and `node checks/projection.cjs` with the [narration workflow](README.md#film-masters) for the finished movie with audio, chapters and captions. The picture command never installs a finished master.
