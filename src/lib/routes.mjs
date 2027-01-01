export function route(en, short, manuscript = false, hosted = false) {
  const base = hosted ? (en ? '/en/' : '/zh-Hans/') + 'math-2026/' : '/math-2026/' + (en ? 'en/' : '')
  return base + (short ? 'short/' : '') + (manuscript ? 'manuscript/' : '')
}
