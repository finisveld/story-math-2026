// Wire format and host handling of ordinary anchor jumps: see README.md.
const PROGRESS = 'progress';

function isSlug(id) {
  return typeof id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);
}

function sceneSet(ids) {
  if (!Array.isArray(ids)) return null;
  const scenes = new Set();
  for (const id of ids) {
    if (!isSlug(id) || scenes.has(id)) return null;
    scenes.add(id);
  }
  return scenes;
}

function isFraction(value) {
  return Number.isFinite(value) && value >= 0 && value <= 1;
}

function decode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return null;
  }
}

function parseURL(text, base) {
  // URL removes some whitespace, which could turn a malformed hash into a hit.
  if (typeof text !== 'string' || !text || /^ | $|[\u0000-\u001f\u007f]/.test(text)) {
    return null;
  }
  try {
    const url = new URL(text, base);
    if (url.username || url.password) return null;
    if (url.protocol === 'file:') {
      // A UNC share can also appear as a double-slash path with an empty host.
      if (url.host || url.pathname.startsWith('//') || /%2f|%5c|%00/i.test(url.pathname)) return null;
      return url;
    }
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null;
  } catch {
    return null;
  }
}

function allowedPath(destination, local) {
  // Inspect the authored path: URL resolution removes even escaped dot segments.
  // Decode only for validation, never to construct the actual href.
  const [path] = destination.split(/[?#]/, 1);
  const route = local ? path.replace(/^\.\//, '') : path.replace(/^https?:/i, '');
  if (!route || (local && route.includes('/'))) return false;

  for (const raw of route.split('/')) {
    const part = decode(raw);
    if (part === null || part === '..' || /[/\\\u0000-\u001f\u007f]/.test(part)) return false;
    // No drive designators, NTFS streams or dot/space-only local names.
    if (local && (/[:|]/.test(part) || /^[. ]+$/.test(part))) return false;
  }
  return true;
}

function resolveTarget(currentURL, destination) {
  const source = parseURL(currentURL);
  if (!source) return null;
  source.search = '';
  source.hash = '';

  const target = parseURL(destination, source);
  if (!target || target.protocol !== source.protocol) return null;
  const local = source.protocol === 'file:';
  if (!allowedPath(destination, local)) return null;

  if (local) {
    // File origins are opaque; compare the resolved directories instead.
    if (new URL('.', source).href !== new URL('.', target).href) return null;
  } else if (target.origin !== source.origin) {
    return null;
  }
  return target;
}

// Resolve a mark by scene identity, never by the ordinal in either edition.
function markedHref(target, mark, targetIds) {
  if (!target) return null;
  const scenes = sceneSet(targetIds);
  if (!scenes || !mark || typeof mark !== 'object') return null;
  const { id, fraction, fallback } = mark;
  if (!isSlug(id) || !isFraction(fraction)) return null;
  const exact = scenes.has(id);
  if (!exact && !scenes.has(fallback)) return null;

  target.searchParams.set(PROGRESS, String(exact ? fraction : 0));
  target.hash = exact ? id : fallback;
  return target.href;
}

/** Link to a same-origin web route or a local sibling. */
export function makeLink(currentURL, destination, mark, targetIds) {
  return markedHref(resolveTarget(currentURL, destination), mark, targetIds);
}

// Literal translation edges for the four nested, directly opened files.
const translations = new Map([
  ['index.html', 'en/index.html'],
  ['en/index.html', '../index.html'],
  ['short/index.html', '../en/short/index.html'],
  ['en/short/index.html', '../../short/index.html'],
]);

export function makePageLink(currentURL, destination, mark, targetIds) {
  const source = parseURL(currentURL);
  if (source?.protocol === 'file:' && source.pathname.endsWith('/index.html')) {
    const [path] = currentURL.split(/[?#]/, 1);
    const cut = source.pathname.endsWith('/short/index.html') ? '../index.html' : './short/index.html';
    const page = source.pathname.split('/math-2026/').at(-1);
    const language = page !== source.pathname && translations.get(page);
    if (destination === cut || (language && destination === language)) {
      // Check the original spelling before using URL's normalized path.
      if (path.includes('\\') || /\/(?:\.|%2e){1,2}\//i.test(path)) return null;
      return markedHref(new URL(destination, source), mark, targetIds);
    }
  }
  return makeLink(currentURL, destination, mark, targetIds);
}

/** Read an absolute transfer URL or an ordinary anchor on the receiving page. */
export function readLink(url, ids) {
  const page = parseURL(url);
  if (!page) return null;
  const id = decode(page.hash.slice(1));
  if (!sceneSet(ids)?.has(id)) return null;

  const values = page.searchParams.getAll(PROGRESS);
  if (values.length > 1) return null;
  const [text = '0'] = values;
  const fraction = Number(text);
  // Match the writer's lossless decimal spelling, including tiny exponents.
  if (!isFraction(fraction) || String(fraction) !== text) return null;
  return { id, fraction, fallback: null };
}
