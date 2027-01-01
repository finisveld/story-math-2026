# Reading controls

The bottom-right aside in `Settings.astro` uses the same disclosure as the Sonnet reader. Mount it with `connectMenu(root, {pause, isPlaying})`. The host owns playback, edition navigation and bookmarks. Call `close()` when playback starts and `dispose()` on teardown.

- Only `[data-toggle]` is visible at rest. It pauses during playback.
- `[data-actions]` stacks play, book, manuscript, language, edition and soundtrack icons. The globe opens the Chinese and English list with the active language marked. The toolbar and contents links share the same chapter and edition transfer. Mouse hover previews the controls. Native click, touch and keyboard activation pin them.
- `#manuscript` and the Contents link `#read-manuscript` open the same edition at the current scene. Returning from the manuscript keeps playback paused. Preserve the shared scene when changing cuts.
- `[data-book]` opens `[data-chapters]`. The `[data-editions]` icon opens `[data-options]` to its left. The current edition is plain text with `aria-current`. The other edition is the `[data-edition]` button. Navigation carries the reading position. The footer link is a fallback when scripts are unavailable.
- Left enters the edition choices. Right returns to the icon. Escape closes the inner panel before the toolbar and restores focus one level at a time. Tab stays native. Outside presses and focus leaving the aside close the controls.

- The score switch reflects the stored preference. A live status describes playback independently. Switching cuts carries a one-way quiet flag, removed on arrival. The time only transfers through shared session storage. The studio has no player.

Run `node --test src/reader/menu.test.mjs` for disclosure state and cleanup. Run `yarn check:reader` after building to cover the original pages, bookmarks, playback and edition transfer.
