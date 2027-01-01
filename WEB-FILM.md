# Web Film capture

Use the [Web Film CLI](https://github.com/finisveld/web-film) to render the director's silent picture, including the short and full reader edits in each language. The browser page, music controls, voice pipeline and approved movies stay independent. Build the CLI with `npm ci`, `npm run build` and `npm run setup` in its checkout. The commands below assume the CLI is linked with `npm link`. An unlinked checkout works with `node ../../tools/web-film/dist/cli.js` instead of `web-film` in this workspace.

## Review a shot

Run the commands from the story root with the portable readers available. `yarn build` writes them to `.renders/`. To use a separate build, point `MATH_READERS` at the folder containing its four HTML files.

```powershell
web-film plan --variant zh-full
web-film frame rank --at 2 --variant en-full --quality preview
web-film render --shot rank --handles 24 --variant zh-short --quality preview
web-film verify --shot rank --variant zh-full --incremental --json
web-film render --shot rank --variant zh-full --incremental --json
```

`zh-full`, `en-full`, `zh-short` and `en-short` select the four editions. Omit `--shot` for a whole picture. Use `--quality master` for 3840 × 2160 and `--quality preview` for 1920 × 1080. Both preserve the director's 1920 × 1080 CSS layout. Outputs and cached blocks live in `.web-film/`. A bundled reader edit invalidates its visual cache. Reuse an output only with its matching clock.

## Keep the clocks together

The [config](web-film.config.mjs) measures the exact offline reader with Chrome. It records shot boundaries and only permits declared still illustrations that also pass the layout check. The [browser adapter](scripts/web-film.browser.js) checks the language, density, duration and every cue in Electron. The producer should use the same input for checking, rendering and finishing. Rebuild the portable readers and run `node checks/projection.cjs` before matching a new picture to narration. The narrated short has a separate opening. The reader's short edit cannot replace that assembled film directly.

When a shot gains motion, remove its ID from the still set until its stationary intervals are known. Keep the first move, carets, year roll, reveals and transitions live. Verify both languages, both cuts, a reverse seek and the last frame before using new holds. A failed comparison retains the dense picture at the requested output and returns a failure code. Use a separate candidate path for screening.

## Isolated build

To review current source while a previous portable edition is still in use, choose a fresh folder under `.checks/`. This leaves the current reader and the narration inputs alone.

```powershell
$root = $PWD.Path
$out = Join-Path $root ('.checks/web-film-' + [guid]::NewGuid())
node node_modules/astro/bin/astro.mjs build --outDir "$out/dist"
if ($LASTEXITCODE) { throw 'Build failed' }
Push-Location $out
try { node "$root/scripts/portable.mjs" } finally { Pop-Location }
if ($LASTEXITCODE) { throw 'Portable build failed' }
$env:MATH_READERS = Join-Path $out '.renders'
web-film verify --variant zh-full --shot rank --incremental
```

Clear `MATH_READERS` to return to the normal readers. Use the [narration workflow](README.md#film-masters) for the finished movie with audio, chapters and captions.
