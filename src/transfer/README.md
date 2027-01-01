# Edition links

`links.mjs` uses only standard JS and the WHATWG `URL` API. The host supplies the
absolute current URL, an authored destination (not a redirect query parameter),
and the other edition's scene IDs. For offline HTML, bundle or inline the code
in each page if the browser blocks module imports from `file:` URLs.

```js
import { makeLink, readLink } from './links.mjs';

const ids = ['opening', 'part-2'];
const href = makeLink('file:///C:/My%20Book/Long.html', 'Short.html?lang=en',
  { id: 'part-2', fraction: 0.375, fallback: 'opening' }, ids);
// file:///C:/My%20Book/Short.html?lang=en&progress=0.375#part-2
readLink(href, ids); // { id: 'part-2', fraction: 0.375, fallback: null }
```

## Wire format

- The fragment is `#` followed by a scene ID. IDs are unique lowercase ASCII
  slugs matching `[a-z0-9]+(?:-[a-z0-9]+)*`. The reader decodes the fragment
  once and requires an exact match in the receiving page's list. Order, pixel
  positions and total page heights are not shared between editions.
- `progress` is reserved, case-sensitive and occurs once on generated links.
  Its value is the fraction **within that scene**, a finite JS number from 0
  through 1 inclusive. Use `String(fraction)` without rounding (e.g. `0.375`,
  `1e-8`, `1`). The reader requires this canonical spelling after query decoding;
  e.g. `0.50`, blank values, duplicates and out-of-range values are invalid.
  A missing parameter means zero, so a plain anchor works.
- The writer replaces any destination fragment and `progress` values. Other
  destination parameters are preserved as names and values, including repeats;
  native `URLSearchParams` may change escaping, e.g. `%20` to `+`. No source
  query is copied. A missing primary scene uses its explicit available fallback
  ID at zero; the fallback itself is never serialized. All three functions return
  `null` for unusable input rather than guessing a scene or clamping progress.

## Host behavior

### Default policy: `makeLink`

Supply absolute HTTP(S) or local `file:` URL strings without credentials. Web
routes must resolve to the same origin. Use a root-relative route instead of
`..` to change web directories. Offline, supply one sibling filename, optionally
prefixed by `./`, not a filesystem path or an absolute URL. Both modes allow a
destination query. Parent segments, backslashes and escaped separators in the
path are rejected before they can change the target. Use normal URL escaping,
not a second layer of decoding. These checks concern URLs, not filesystem links
or server redirects.

### Opt-in trust boundary: `makePageLink(currentURL, destination, mark, targetIds)`

Use this export only when the generator owns both pages of the nested disk
build. It delegates ordinary links to `makeLink`, with **no change to web
routes**. On local `file:` URLs it additionally trusts these two authored edges:

| Current page | Exact `destination` string | Resolved page |
| --- | --- | --- |
| `<book>/index.html` | `./short/index.html` | `<book>/short/index.html` |
| `<book>/short/index.html` | `../index.html` | `<book>/index.html` |

The `short/index.html` suffix identifies the short page, so it cannot descend
into another `short/`. Only that page can use the parent step. Pass the literal
from the build template, never a value from the reader's query or fragment.
Do not resolve it first, change case, substitute separators, percent-encode it,
or append a query or fragment. The current URL may have a query and fragment;
neither is carried over. Mark validation, fallback, precision and `readLink`
are unchanged. Keep using `makeLink` for sibling-only disk builds.

### Ordinary anchor jumps

**Consume progress before handling ordinary anchors.** Changing just the hash
keeps the old query, so `?progress=0.375#opening` followed by `#part-2` would
incorrectly apply `0.375` to `part-2`. Save the initial `readLink` result, then
delete `progress` from a `new URL(currentURL)` via `searchParams.delete` and
replace the current history entry with the cleaned href, preserving history
state. If history replacement is unavailable or the original bookmark must
stay intact, give ordinary anchors explicit cleaned URLs with the new hash
instead of hash-only hrefs. Apply the saved fraction using the receiving
scene's own dimensions after layout. Use `makeLink` to generate fresh bookmarks.

Run the Node tests from the project root: `node --test src/transfer/links.test.mjs`.
