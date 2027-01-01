# Film covers

Open [index.html](index.html) locally for Chinese or [index.html?lang=en](index.html?lang=en) for English. Both editions use the reader’s StorySong font subset and the system Times New Roman. The three marked points echo the December sequence. The knot is a cover illustration.

Run `node cover/render.mjs` from the feature root with the existing Playwright Core dependency and Chrome. Set `BROWSER_PATH` to select another Chromium executable. The offline export writes both languages to `.renders/covers/` as 3840 × 2160 PNG masters and 1920 × 1080 JPEG thumbnails.

Run `node cover/render.mjs short` for the [Chinese](index.html?cut=short) and [English](index.html?lang=en&cut=short) overview covers. Their filenames end in `-short` before the extension so both cuts can share the output directory.
