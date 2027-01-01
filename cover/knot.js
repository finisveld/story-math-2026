// A projected trefoil for the cover. Each strand winds around the centreline.
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d', {willReadFrequently: true})
const blue = '#0b329e'
const lime = '#e1ff18'
ctx.fillStyle = blue
ctx.fillRect(0, 0, canvas.width, canvas.height)
ctx.scale(canvas.width / 1672, canvas.width / 1672)

const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
path.setAttribute('d', `M1950 540 C1950 925 1590 853 1300 648
  C1110 514 984 476 984 306 C984 176 1105 75 1250 75
  C1450 75 1556 235 1556 446 C1556 707 1330 902 1058 902
  C930 902 855 866 855 764 C855 555 1271 325 1605 325
  C1790 325 1950 370 1950 540`)
const lengthPx = path.getTotalLength()
const samples = []
for (let s = 1; s < lengthPx - 1; s += 2) {
  const p = path.getPointAtLength(s)
  const a = path.getPointAtLength(s - 1)
  const b = path.getPointAtLength(s + 1)
  const angle = Math.atan2(b.y - a.y, b.x - a.x)
  const twist = s / 248 + .38 * Math.sin(s / 157)
  samples.push({x: p.x, y: p.y, nx: -Math.sin(angle), ny: Math.cos(angle), twist})
}

const radius = 105
function trace(points, r) {
  for (const p of points) {
    ctx.lineTo(p.x + r * p.nx, p.y + r * p.ny)
  }
}

function ribbon(points) {
  ctx.beginPath()
  trace(points, radius)
  trace(points.toReversed(), -radius)
  ctx.fillStyle = '#0a3095'
  ctx.fill()
  const strands = 88
  ctx.beginPath()
  for (let i = 0; i < strands; i++) {
    const phase = 2 * Math.PI * i / strands
    let drawing = false
    for (const p of points) {
      const theta = phase + p.twist
      if (Math.sin(theta) > 0) {
        drawing = false
        continue
      }
      const r = radius * Math.cos(theta)
      const x = p.x + r * p.nx, y = p.y + r * p.ny
      if (drawing) ctx.lineTo(x, y)
      else ctx.moveTo(x, y)
      drawing = true
    }
  }
  ctx.strokeStyle = 'rgba(242,248,255,.92)'
  ctx.lineWidth = 1.55
  ctx.stroke()
}

function highlight(d, dots, start, end) {
  const ink = ctx.createLinearGradient(start, 0, end, 0)
  ink.addColorStop(0, lime + '00')
  ink.addColorStop(.14, lime)
  ink.addColorStop(.86, lime)
  ink.addColorStop(1, lime + '00')
  ctx.strokeStyle = ink
  ctx.fillStyle = lime
  ctx.lineWidth = 4
  ctx.stroke(new Path2D(d))
  for (const [x,y] of dots) {
    ctx.beginPath()
    ctx.arc(x, y, 13, 0, Math.PI * 2)
    ctx.fill()
  }
}

// Paint in crossing order. Repeat the near arc to close the weave.
const crest = samples.indexOf(samples.reduce((a, b) => a.y < b.y ? a : b))
const left = samples.indexOf(samples.reduce((a, b) => a.x < b.x ? a : b))
const near = samples.findIndex(p => p.x < 1275)
const upper = 'M1535 209 C1460 45 1340 48 1256 71 C1066 123 921 300 1103 493 Q1170 564 1415 779'
ribbon(samples.slice(0, crest + 1))
highlight(upper, [], 920, 1535)
ribbon(samples.slice(crest, left + 1))
highlight('M938 921 Q1160 940 1365 837 Q1540 749 1610 563', [[1365,837]], 938, 1610)
ribbon(samples.slice(left))
ribbon(samples.slice(near, crest + 1))
ctx.save()
ctx.clip(new Path2D('M900 0 H1600 V460 H1280 V900 H900 Z'))
highlight(upper, [[1256,71],[1103,493]], 920, 1535)
ctx.restore()

// Fixed print grain keeps both translations on the same stock.
const frame = ctx.getImageData(0, 0, canvas.width, canvas.height)
let seed = 1946
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
for (let i = 0; i < frame.data.length; i += 4) {
  const grain = 12 * (random() + random() - 1)
  for (let c = 0; c < 3; c++) frame.data[i+c] += grain
}
ctx.putImageData(frame, 0, 0)
