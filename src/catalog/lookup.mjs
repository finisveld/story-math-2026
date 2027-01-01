// Sticky patterns check a single position without slicing the catalog text.
function matchesAt(pattern, text, position) {
  pattern.lastIndex = position
  return pattern.test(text)
}

const boundary = /(?<![\p{L}\p{M}\p{N}])|(?![\p{L}\p{M}\p{N}])/uy
const afterHan = /(?<=\p{Script=Han})[\p{Script=Latin}\p{Script=Greek}\p{Nd}]/uy
const beforeHan = /(?<=[\p{Script=Latin}\p{Script=Greek}\p{Nd}])\p{Script=Han}/uy

// Recognize the edges of ζ in 黎曼ζ函数 and K3 in K3曲面 without inserting
// spaces into phrases or splitting alphanumeric words such as ζ2.
function atBoundary(text, position, quoted = false) {
  if (matchesAt(boundary, text, position)) return true
  return !quoted && (matchesAt(afterHan, text, position) || matchesAt(beforeHan, text, position))
}

const number = /\p{N}/uy
function foldSymbol(word, name, start, text) {
  const command = word.startsWith('\\')
  const end = start + word.length
  // A TeX control word ends before a digit; a bare name does not.
  if (!command && !atBoundary(text, start)) return word
  if (!atBoundary(text, end) && !(command && matchesAt(number, text, end))) return word
  return name === 'pi' ? 'π' : 'ζ'
}

export function fold(s) {
  return s.normalize('NFKD').toLowerCase()
    .replace(/([\p{Script=Latin}\p{Script=Greek}])\p{M}+/gu, '$1').normalize('NFC')
    .replace(/[\p{Dash}\u00ad]/gu, '-')
    .replace(/[“”]/gu, '"')
    .replace(/\\?(pi|zeta)/gu, foldSymbol)
}

const latinSuffix = /\p{Script=Latin}+/uy
function textTest(term, quoted = false) {
  if (!quoted && /^\p{Script=Han}+$/u.test(term)) return ({ text }) => text.includes(term)
  const prefix = !quoted && /^\p{Script=Latin}{4,}$/u.test(term)
  return ({ text }) => {
    for (let i = text.indexOf(term); i !== -1; i = text.indexOf(term, i + 1)) {
      if (!atBoundary(text, i, quoted)) continue
      let end = i + term.length
      // Complete only a Latin word, not a mixed token like ring2 or ringα.
      if (prefix && matchesAt(latinSuffix, text, end)) end = latinSuffix.lastIndex
      if (atBoundary(text, end, quoted)) return true
    }
    return false
  }
}

const group = /^(?:\d{3}|#\d{1,3})$/
const monthId = /^(?:hexagon:)?(\d{4}\.\d{4,5})(v\d+)?$/
const annualId = /^(?:hexagon:)?(\d{2}\.\d{2})$/

const versionSuffix = /[vVｖＶ][0-9０-９]+$/uy

function idTest(key, allowVersion = false) {
  // Prepare both widths of each digit and dot once, since raw IDs can mix
  // widths. Never normalize row.id or fall back to a title mentioning the ID.
  const forms = Array.from(key, c =>
    c === 'v' ? 'vVｖＶ' : c + String.fromCharCode(c.charCodeAt(0) + 0xfee0))
  return ({ id }) => {
    if (id === key) return true
    if (typeof id !== 'string' || id.length < key.length) return false
    if (!allowVersion && id.length !== key.length) return false
    for (let i = 0; i < key.length; i++) {
      if (!forms[i].includes(id[i])) return false
    }
    return id.length === key.length || matchesAt(versionSuffix, id, key.length)
  }
}

export function lookup(data, query, mode) {
  const manuscript = [0, 1, 2, 3, '0', '1', '2', '3'].includes(mode)
  const external = mode === 'month' ? monthId : mode === 'annual' ? annualId : null
  const tokens = [...fold(query).matchAll(/"([^"]*)"?|([^\s"]+)/gu)]
  const tests = []
  for (let i = 0; i < tokens.length; i++) {
    const [, phrase, word] = tokens[i]
    // Quoting also escapes the ID syntax. An open quote extends to the end.
    if (phrase !== undefined) {
      if (phrase.trim()) tests.push(textTest(phrase, true))
    } else if (manuscript && group.test(word)) {
      tests.push(idTest(word.replace('#', '').padStart(3, '0')))
    } else {
      // Allow a space after a copied label only before an unquoted ID.
      if (word === 'hexagon:' && external?.test(tokens[i + 1]?.[2])) continue
      const id = external?.exec(word)
      if (id) {
        const [, base, version = ''] = id
        tests.push(idTest(base + version, mode === 'month' && !version))
      } else {
        tests.push(textTest(word))
      }
    }
  }
  return data.filter(row => tests.every(test => test(row)))
}
