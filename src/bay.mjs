// A 512 × 168 pixel panorama. Build both light and dark editions with Node.
import { writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const output = fileURLToPath(new URL('../art/', import.meta.url))
mkdirSync(output, { recursive: true })

const WIDTH = 512,
  HEIGHT = 168,
  shore = 104
const floor = Math.floor
const cream = '#fff8db'
const outline = '#121732'
const rgb = (light, dark, night) => (night ? dark : light)

// Integer coordinates and run-length encoded paths keep the image crisp.
function pixels() {
  const paths = new Map()
  function paint(x, y, w, h, c) {
    if (w < 1 || h < 1) return
    const d =
      'M' +
      Math.round(x) +
      ' ' +
      Math.round(y) +
      'h' +
      Math.round(w) +
      'v' +
      Math.round(h) +
      'h-' +
      Math.round(w) +
      'z'
    paths.set(c, (paths.get(c) || '') + d)
  }
  return {
    paint,
    draw: () => [...paths].map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join(''),
  }
}
const path = (d, color) => `<path fill="${color}" d="${d}"/>`
const rect = (x, y, w, h, color) => `<path fill="${color}" d="M${x} ${y}h${w}v${h}H${x}z"/>`
const group = (contents, cls = '', attrs = '') =>
  `<g${cls ? ' class="' + cls + '"' : ''} ${attrs}>${contents}</g>`
const place = (x, y, contents, scale = 1) =>
  group(contents, '', `transform="translate(${x} ${y}) scale(${scale})"`)
function line(x, y, x2, y2, ink, w = 1) {
  const len = Math.max(Math.abs(x2 - x), Math.abs(y2 - y))
  const p = pixels()
  for (let t = 0; t <= len; t++)
    p.paint(x + ((x2 - x) * t) / len, y + ((y2 - y) * t) / len, w, w, ink)
  return p.draw()
}
function grad(id, stops, radial = false) {
  const content = stops
    .map(([at, c, a = 1]) => `<stop offset="${at}%" stop-color="${c}" stop-opacity="${a}"/>`)
    .join('')
  return radial
    ? `<radialGradient id="${id}">${content}</radialGradient>`
    : `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1">${content}</linearGradient>`
}
function disc(x, y, r, color) {
  let d = ''
  for (let i = -r; i < r; i++) {
    const l = Math.round(Math.sqrt(r * r - (i + 0.5) ** 2))
    d += `M${x - l} ${y + i}h${2 * l}v1h-${2 * l}z`
  }
  return path(d, color)
}
function sprite(rows, inks) {
  const s = pixels()
  rows.forEach((row, y) => {
    for (let i = 0; i < row.length;) {
      const ink = inks[row[i]]
      let run = 1
      while (row[i + run] === row[i]) run++
      if (ink) s.paint(i, y, run, 1, ink)
      i += run
    }
  })
  return s.draw()
}
const font = {
  G: [
    '0111110',
    '1111111',
    '1100001',
    '1100000',
    '1100000',
    '1101111',
    '1100011',
    '1111111',
    '0111110',
  ],
  E: [
    '111111',
    '111111',
    '110000',
    '110000',
    '111110',
    '110000',
    '110000',
    '111111',
    '111111',
  ],
  N: [
    '1100011',
    '1110011',
    '1110011',
    '1111011',
    '1101111',
    '1100111',
    '1100111',
    '1100011',
    '1100011',
  ],
  Y: [
    '1100011',
    '1100011',
    '1100011',
    '0110110',
    '0111110',
    '0011100',
    '0011100',
    '0011100',
    '0011100',
  ],
  U: [
    '1100011',
    '1100011',
    '1100011',
    '1100011',
    '1100011',
    '1100011',
    '1100011',
    '1111111',
    '0111110',
  ],
}
function masthead(night) {
  const s = pixels(),
    edge = pixels(),
    shade = pixels()
  let x = 0
  for (const char of 'GENG YUE') {
    if (char === ' ') {
      x += 9
      continue
    }
    const glyph = font[char]
    glyph.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '1') {
          edge.paint(x + 4 * i - 2, j * 4 - 2, 8, 12, outline)
          shade.paint(x + 4 * i, j * 4 + 4, 4, 4, night ? '#5093d5' : '#f5774f')
          s.paint(x + 4 * i, j * 4, 4, 4, night ? '#eafffa' : '#fff9dc')
        }
      }
    })
    x += 4 * glyph[0].length + 6
  }
  return place(30, 29, edge.draw() + shade.draw() + s.draw())
}

const motion = `
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(1px)}}
@keyframes sparkle{0%,100%{opacity:0.12}50%{opacity:1}}
@keyframes drift{to{transform:translateX(14px)}}
@keyframes ripple{0%,100%{opacity:.42}50%{opacity:1;transform:translate(2px,1px)}}
@keyframes blink{0%,93%,96%,100%{opacity:1}94%,95%{opacity:0}}
@keyframes tail{0%,49.99%{opacity:1}50%,100%{opacity:0}}
@keyframes wave{0%,49.99%{opacity:0}50%,100%{opacity:1}}
@keyframes sail{from{transform:translateX(-42px)}to{transform:translateX(534px)}}
@keyframes wheel{to{transform:rotate(360deg)}}
@keyframes commute{0%{transform:translateX(-258px)}77%,100%{transform:translateX(525px)}}
@keyframes meteor{0%,70%{opacity:0;transform:translate(0)}71%{opacity:1}80%,100%{opacity:0;transform:translate(-77px,27px)}}
.star{animation:sparkle 3.3s steps(5) infinite}
.star2{animation:sparkle 4.1s steps(6) -2.1s infinite}
.drift{animation:drift 21s steps(14) alternate infinite}
.glint{animation:ripple 3s steps(3) infinite}
.ripple{animation:ripple 2.3s steps(3) -1.1s infinite}
.wheel{animation:wheel 80s linear infinite;transform-origin:465px 77px}
.blink{animation:blink 5s steps(1) infinite}
.bob{animation:bob 3.2s steps(1) infinite}
.scarf{animation:tail .85s linear infinite}
.scarf-alt{animation:wave .85s linear infinite}
.boat{animation:sail 67s linear -23s infinite}
.train{animation:commute 23s linear -8s infinite}
.trail{opacity:0;animation:meteor 12s linear -6s infinite}
@media(prefers-reduced-motion:reduce){g{animation:none!important}.scarf-alt{opacity:0}.boat{transform:translateX(140px)}.train{transform:translateX(76px)}}
`

function panorama(night) {
  let seed = 914
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const int = (a, b) => a + floor(rand() * (b - a + 1))
  const choose = (list) => list[int(0, list.length - 1)]
  const color = (d, n) => rgb(d, n, night)
  const ink = color('#24234a', '#0c1332')
  const water = color('#e88277', '#218eaa')
  const beacon = color('#ff6858', '#ff667e')
  const rim = color('#ffcc8e', '#89f5f7')
  const skyline = color('#483962', '#16254f')
  const sx = 310,
    sy = 64
  const light = night ? '#b9fbff' : '#ffdc84'
  const sky = night
    ? [
        [0, '#060f35'],
        [41, '#173266'],
        [78, '#265d9b'],
        [100, '#49a1b1'],
      ]
    : [
        [0, '#464594'],
        [24, '#aa649f'],
        [54, '#ff8a74'],
        [83, '#ffbe77'],
        [100, '#ffe294'],
      ]
  const sea = night
    ? [
        [0, '#2996ad'],
        [20, '#195885'],
        [100, '#0c2449'],
      ]
    : [
        [0, '#fcad86'],
        [26, '#b26b8b'],
        [100, '#353863'],
      ]
  let defs = grad('sky', sky) + grad('sea', sea)
  defs += grad(
    'light',
    [
      [0, light, 1],
      [25, light, 0.88],
      [64, light, 0.22],
      [100, light, 0],
    ],
    true,
  )
  defs += grad(
    'orb',
    night
      ? [
          [0, '#ffffff'],
          [100, '#a1fafb'],
        ]
      : [
          [0, '#ffffdf'],
          [96, '#fff6a0'],
        ],
  )
  let art =
    rect(0, 0, WIDTH, shore, 'url(#sky)') + rect(0, shore, WIDTH, HEIGHT - shore, 'url(#sea)')
  art += rect(sx - 126, sy - 111, 252, 222, 'url(#light)')
  // Stars, a setting sun or moon and distant bands of cloud.
  for (let k = 0; k < 3; k++) {
    const dust = pixels()
    for (let i = 0; i < (night ? 44 : 17); i++) {
      const x = int(5, 506),
        y = int(4, night ? 83 : 40)
      if (Math.hypot(x - sx, y - sy) < 43) continue
      dust.paint(x, y, 1, 1, cream)
      if (i % 10 === 1) {
        dust.paint(x - 1, y, 3, 1, cream)
        dust.paint(x, y - 1, 1, 3, cream)
      }
    }
    art += group(dust.draw(), ['', 'star', 'star2'][k], k ? '' : 'opacity=".5"')
  }
  art += disc(sx, sy, night ? 29 : 34, 'url(#orb)')
  if (night) {
    const craters = pixels()
    for (let i = 0; i < 30; i++) {
      let t = rand() * Math.PI * 2,
        r = int(8, 23)
      craters.paint(
        sx + r * Math.cos(t),
        sy + r * Math.sin(t),
        int(1, 5),
        int(1, 3),
        '#5798c9',
      )
    }
    art += group(craters.draw(), '', 'opacity=".15"')
  }
  art += group(line(366, 7, 390, -2, cream) + rect(364, 7, 3, 2, cream), 'trail')
  function cloud(x, y, w, h, c1, c2) {
    const cl = pixels()
    const rise = Array.from({ length: 8 }, () => [
      rand(),
      0.2 + rand() * 0.86,
      0.05 + rand() * 0.28,
    ])
    for (let i = 0; i < w; i += 2) {
      const q = i / w
      const top = Math.max(...rise.map(([a, b, c]) => b * (1 - ((a - q) / c) ** 2)))
      const high = Math.round((Math.max(0, top) * Math.sin(Math.PI * q) * h + 1) / 2) * 2
      if (high > 1) cl.paint(x + i, y - high, 2, high, c1)
      cl.paint(x + i, y, 2, 1, c2)
      if (high > 3 && int(0, 9) < 5) cl.paint(x + i, y - 1, 2, 1, c2)
    }
    for (let i = 0; i < 6; i++)
      cl.paint(x + int(-14, w - 8), y + int(2, 6), int(6, 23), 1, c2)
    return cl.draw()
  }
  const highCloud = color('#815392', '#24356d')
  const glow = color('#fead87', '#707fbc')
  art += group(
    cloud(-37, 23, 106, 15, highCloud, glow) +
      cloud(354, 24, 136, 17, highCloud, glow) +
      cloud(146, 14, 82, 10, highCloud, glow),
    'drift',
    'opacity=".72"',
  )
  const lowCloud = color('#ee7876', '#384d8e')
  art += group(
    cloud(199, 68, 90, 12, lowCloud, rim) +
      cloud(-23, 70, 112, 15, lowCloud, rim) +
      cloud(330, 61, 75, 9, lowCloud, rim) +
      cloud(415, 53, 91, 15, lowCloud, rim),
    '',
    'opacity=".8"',
  )
  art += group(
    rect(281, 79, 74, 2, rim) + rect(286, 75, 36, 1, rim) + rect(309, 83, 48, 2, rim),
    'drift',
    'opacity=".74"',
  )

  // The far shore recedes into the light over the bay.
  const far = color('#c86c86', '#245689'),
    middle = color('#965782', '#1d4076')
  function distant(tone, step) {
    const p = pixels()
    for (let x = -5; x < WIDTH;) {
      const w = int(3, 12),
        fade = Math.min(1, Math.abs(x - sx) / 93)
      const h = floor((int(4, 19) * (1 + fade * 0.6)) / step)
      p.paint(x, shore - h, w, h, tone)
      p.paint(x + 1, shore - h - int(1, 3), Math.max(1, w - 4), 5, tone)
      x += w + int(-1, 1)
    }
    return p.draw()
  }
  art += group(distant(far, 1.1), '', 'opacity=".68"') + distant(middle, 1.55)
  function tower(x, w, h, t, style = 0) {
    const y = shore - h
    const face = color(
      ['#564471', '#393663', '#574f80', '#464174'][t],
      ['#182954', '#101d42', '#162c62', '#1e3468'][t],
    )
    const side = color(
      ['#7f4f79', '#714875', '#986584', '#8a5f82'][t],
      ['#21356a', '#224579', '#324977', '#305e90'][t],
    )
    const wire = color('#353056', '#152046')
    const edge = color('#f58c74', '#4e92bf')
    let body = rect(x, y, w, h, face)
    body += rect(x + w - 4, y, 4, h, side) + rect(x + w - 1, y, 1, h, edge)
    if (style === 1)
      body += rect(x + 1, y - 3, w - 5, 3, face) + rect(x + 3, y - 5, w - 9, 2, face)
    if (style === 2)
      body +=
        rect(x + 1, y - 2, w - 1, 2, side) +
        rect(x + w - 4, y - 9, 1, 8, wire) +
        rect(x + w - 4, y - 10, 1, 1, beacon)
    if (style === 3) {
      for (let i = 1; i < 6; i++) body += rect(x + i * 2, y - 2 * i, w - i * 2, 2, face)
      body += rect(x + w - 1, y - 10, 1, 12, edge)
    }
    if (style === 4) {
      body += rect(x - 1, y - 3, w + 2, 3, side) + rect(x, y - 2, w, 1, rim)
      body +=
        rect(x + 3, y - 8, w - 6, 5, face) +
        rect(x + 5, y - 13, 1, 7, ink) +
        rect(x + 5, y - 14, 1, 1, beacon)
    }
    if (t === 1) body += rect(x + 2, y + 1, 1, h - 1, side)
    const win = pixels()
    for (let j = y + 2; j < shore - 1; j += 3) {
      if (style === 4 && j - y > 9 && j - y < 13) {
        win.paint(x, j, w, 2, side)
        continue
      }
      for (let i = x + (t === 1 ? 4 : 1); i < x + w - 2; i += 3) {
        if ((i - x) % 5 === 0 && style === 2) continue
        const c = choose(
          night
            ? [rim, '#ffca89', cream, '#5d8ade', '#66c0d6']
            : [rim, '#ffa365', '#ffdf93', '#e8887e', '#d48293'],
        )
        if (rand() < (night ? 0.48 : 0.32)) win.paint(i, j, rand() < 0.42 ? 2 : 1, 1, c)
        else if (rand() > 0.7) win.paint(i, j, 2, 1, wire)
      }
    }
    return body + win.draw()
  }
  for (const t of [
    [-5, 18, 41, 0, 4],
    [12, 14, 25, 0, 1],
    [27, 16, 20, 0, 2],
    [44, 11, 16, 3, 1],
    [53, 12, 22, 2, 2],
    [65, 18, 13, 0],
    [79, 15, 18, 3, 1],
    [117, 13, 19, 0, 1],
    [130, 16, 20, 2],
    [162, 17, 24, 0, 1],
    [175, 12, 15, 1, 1],
    [200, 15, 22, 2],
    [216, 12, 20, 0],
    [239, 15, 20, 3, 1],
    [257, 16, 33, 0, 3],
    [270, 12, 20, 2, 2],
    [283, 9, 16, 3],
    [322, 11, 14, 2, 2],
    [335, 14, 20, 3],
    [425, 14, 20, 2],
    [435, 8, 15, 3],
    [481, 14, 29, 0, 2],
    [494, 19, 23, 2, 3],
    [4, 19, 17, 1],
    [20, 14, 10, 1],
    [38, 15, 20, 1, 2],
    [56, 12, 10, 1],
    [87, 14, 18, 1, 1],
    [104, 17, 22, 1, 2],
    [139, 14, 18, 1],
    [157, 12, 15, 1],
    [182, 12, 19, 1],
    [211, 16, 12, 1],
    [227, 16, 19, 1, 1],
    [247, 15, 14, 1],
    [265, 11, 9, 1],
    [279, 13, 9, 1],
    [470, 18, 7, 1],
    [486, 12, 18, 1],
    [501, 16, 32, 1, 4],
  ])
    art += tower(...t)

  // Marina Bay Sands, with a long cantilever and three curved towers.
  const mbsFront = color('#554977', '#234585')
  const mbsEdge = color('#ffc181', '#95cff2')
  const mbsLight = color('#fc9b6b', '#80b8df')
  const mbsDark = color('#40315a', '#101d43')
  for (const [i, x] of [355, 379, 403].entries()) {
    let face = path(`M${x} 46h14v19l5 38h-20l4-24V62h-2z`, mbsDark)
    face += path(`M${x} 46h10v34l-4 23h-11l5-26z`, mbsFront)
    face += path(`M${x} 46h3v30l-6 27h-4l7-29z`, mbsEdge)
    face += path(`M${x + 11} 48h2v30l5 25h-3l-4-24z`, mbsLight)
    const lit = pixels()
    for (let y = 49; y <= 99; y += 2) {
      let base = x + 3 - (y < 75 ? 0 : floor((y - 74) / 5))
      lit.paint(base, y, 6, 1, mbsDark)
      if (rand() > 0.27)
        lit.paint(base + int(0, 4), y, int(1, 2), 1, choose([rim, cream, mbsLight]))
      if (y > 78) lit.paint(x + 11 + (y - 78) / 5, y, 1, 1, mbsEdge)
    }
    art += face + lit.draw()
  }
  art += path('M342 39h88v2h-3v2h-3v2h-6v2h-65v-2h-6v-2h-4z', mbsDark)
  art += path('M342 38h89v2h-4v1h-79v-1h-6z', mbsEdge)
  art += rect(353, 44, 65, 1, mbsLight) + rect(351, 36, 62, 2, mbsFront)
  for (let i = 0; i < 24; i++) {
    const x = int(351, 413),
      y = int(32, 36)
    art += rect(x, y, 1, 38 - y, mbsDark) + rect(x - 1, y, 3, 2, mbsDark)
  }
  art +=
    rect(369, 31, 24, 4, mbsFront) +
    rect(371, 32, 21, 1, mbsEdge) +
    rect(371, 30, 18, 1, mbsDark)
  art += group(
    rect(350, 37, 3, 1, cream) + rect(382, 37, 2, 1, cream) + rect(419, 38, 4, 1, cream),
    'star',
  )

  // Singapore Flyer and ArtScience Museum.
  const wheelRim = color('#593968', '#8ea0e6')
  let wheel = ''
  for (let i = 0; i < 24; i++) {
    let a = (i * Math.PI) / 12
    let x = 465 + Math.round(Math.cos(a) * 22),
      y = 77 + Math.round(Math.sin(a) * 22)
    if (i % 2 === 0) wheel += line(465, 77, x, y, wheelRim)
    wheel += rect(x - 1, y - 1, 3, 2, ink) + rect(x - 1, y - 1, 2, 1, rim)
  }
  art += line(455, 104, 465, 77, ink, 2) + line(475, 104, 465, 77, ink, 2)
  art += group(
    `<circle cx="465" cy="77" r="22" stroke="${wheelRim}" stroke-width="1" fill="none"/>` +
      wheel,
    'wheel',
  )
  art += rect(463, 75, 5, 5, ink) + rect(464, 76, 3, 2, rim)
  art += rect(318, 101, 42, 3, ink) + rect(328, 92, 16, 10, mbsFront)
  art += path(
    'M331 97l-12-11 -4-9 8 3 7 5 1-13 6 5 2 7 9-6 5-1-5 9 11-3-4 7-10 7z',
    color('#fce2be', '#b5c5ef'),
  )
  art += path('M317 81l13 6 1-8 5 10 11-7-5 11 12-7-6 10-6 3h-11z', mbsFront)
  art += path(
    'M320 84l9 4 5 8-4-1zM332 81l6 7-1 8zM347 84l-4 10-4 2zM351 89l-4 6-5 2z',
    mbsEdge,
  )
  let bridge = ''
  for (let x = 291; x < 507; x += 11)
    bridge += rect(x, 99, 2, 5, ink) + rect(x, 98, 2, 1, rim)
  art += rect(287, 99, 225, 2, skyline) + bridge
  art += rect(0, 102, WIDTH, 2, ink)
  const coast = pixels()
  for (let i = 0; i < 173; i++)
    coast.paint(
      int(0, 511),
      int(100, 103),
      int(1, 4),
      1,
      choose([rim, cream, beacon, mbsEdge]),
    )
  art += coast.draw()

  // Reflections are short horizontal marks, with two independent cadences.
  const flicker = [pixels(), pixels(), pixels()]
  for (let i = 0; i < 622; i++) {
    const x = int(0, 511),
      y = int(105, 154),
      h = 1,
      w = int(1, 7)
    const band = Math.abs(x - sx) < (y - 103) * 0.46 + int(4, 23)
    const near = y > 124
    const c = band
      ? choose([cream, light, rim, rim])
      : choose([
          sea[1][1],
          near ? skyline : water,
          middle,
          color('#f19587', '#367ca9'),
          color('#865a85', '#10537b'),
        ])
    flicker[int(0, 2)].paint(x, y, w, h, c)
  }
  for (let i = 0; i < 70; i++) {
    const x = choose([21, 46, 113, 185, 268, 348, 355, 383, 408, 464, 479]) + int(-4, 5)
    const y = int(105, 121)
    flicker[int(0, 2)].paint(x, y, int(1, 4), 1, choose([mbsLight, cream, rim, mbsEdge]))
  }
  art +=
    group(flicker[0].draw(), '', 'opacity=".55"') +
    group(flicker[1].draw(), 'glint') +
    group(flicker[2].draw(), 'ripple')
  const boat =
    path('M0 119h27l-4 4H4z', ink) +
    rect(4, 115, 16, 4, mbsFront) +
    rect(7, 113, 10, 2, ink) +
    rect(2, 114, 20, 1, beacon) +
    rect(6, 116, 3, 2, rim) +
    rect(10, 116, 4, 2, cream) +
    rect(15, 116, 3, 2, rim) +
    rect(6, 112, 1, 2, ink) +
    rect(-6, 123, 24, 1, rim) +
    rect(-12, 124, 12, 1, rim)
  art += group(group(boat, 'bob'), 'boat')
  art += masthead(night)

  // Elevated train passing between the promenade and the far shore.
  const deck = color('#282247', '#0d1530')
  const roof = color('#fff6d3', '#b5d2ec')
  const trainLight = color('#ffd181', '#ffeeb0')
  let train = ''
  for (let n = 0; n < 4; n++) {
    const x = n * 59,
      last = n === 3
    let car = path('M0 2h2V0h51v2h3v3h2v8H0z', roof)
    car +=
      rect(0, 4, 56, 5, deck) +
      rect(0, 10, 58, 2, beacon) +
      rect(2, 13, 53, 2, outline) +
      rect(57, 6, 2, 6, outline)
    car += rect(4, -1, 14, 1, mbsFront) + rect(36, -1, 13, 1, mbsFront)
    for (let i = 0; i < 7; i++) {
      const xx = 3 + i * 7
      car += rect(xx, 5, 5, 3, trainLight)
      if (i % 3 === 1) car += rect(xx + 2, 3, 1, 9, deck)
      else if (rand() < 0.7) car += rect(xx + int(0, 2), 7, 2, 1, mbsFront)
    }
    if (last) car += rect(52, 4, 5, 5, deck) + rect(56, 9, 3, 2, cream)
    train += place(x, 129, car)
  }
  art += rect(0, 144, 512, 4, deck) + rect(0, 145, 512, 1, mbsFront) + group(train, 'train')
  for (let x = 10; x < 512; x += 55)
    art += rect(x, 148, 13, 20, deck) + rect(x - 3, 148, 19, 3, deck)
  // A low wall with a warm rim. Near objects stay in silhouette.
  art += rect(0, 160, WIDTH, 9, outline)
  for (let x = 4; x < 512; x += 35) {
    art += rect(x, 149, 3, 12, outline) + rect(x, 149, 1, 11, mbsFront)
  }
  art += rect(0, 148, WIDTH, 2, outline) + rect(0, 148, WIDTH, 1, mbsFront)
  art += path('M330 168v-6h32v-5h25v-6h125v17z', outline)
  art += rect(387, 150, 125, 2, rim) + rect(388, 152, 124, 3, mbsFront)
  for (let x = 392; x < 512; x += 22) art += rect(x, 151, 2, 7, outline)
  art += rect(414, 150, 42, 3, ink)

  function frond(x, y, dx, dy, size) {
    const leaves = pixels()
    for (let i = 0; i <= size; i++) {
      let t = i / size
      const xx = x + t * dx,
        yy = y + t * dy - 4 * t * (1 - t) * size * 0.25
      leaves.paint(xx, yy, 3, 2, outline)
      if (i % 2 === 0) {
        const height = floor(size * 0.25 * (1 - t) + 1)
        for (let j = 0; j < height; j++)
          leaves.paint(xx + Math.sign(dx) * j * 0.65, yy + j, 1, 2, outline)
      }
    }
    return leaves.draw()
  }
  function palm(x, y, dx) {
    let a = ''
    for (let i = 0; i < 65; i++)
      a += rect(x + Math.round(dx * (i / 65) ** 2), y + i, 4 + floor(i / 24), 1, outline)
    for (const [w, h, l] of [
      [-27, 13, 26],
      [-18, 22, 24],
      [-29, 0, 28],
      [-15, -8, 18],
      [11, -9, 14],
      [26, -2, 26],
      [35, 9, 30],
      [20, 16, 24],
      [9, 21, 20],
    ]) {
      a += frond(x, y, w, h, l)
    }
    return a
  }
  art += palm(6, 97, -12) + palm(501, 93, 13)
  const leaves = pixels()
  for (const [x, y, r] of [
    [7, 153, 32],
    [24, 158, 24],
    [46, 162, 13],
    [494, 152, 24],
    [475, 157, 14],
    [385, 165, 16],
  ]) {
    for (let i = 0; i < 95; i++) {
      const t = rand() * Math.PI * 2,
        a = rand() * r
      leaves.paint(
        x + Math.cos(t) * a,
        y + Math.sin(t) * a * 0.72,
        int(2, 6),
        int(3, 8),
        outline,
      )
    }
  }
  art += leaves.draw()

  // The visitor. Its feet stay on the wall when it takes a breath.
  const palette = {
    o: '#0c1127',
    m: '#263253',
    b: '#43567b',
    h: color('#ffc58e', '#95dbfd'),
    w: '#fff6d4',
    s: '#aab9ce',
    y: '#ffc247',
    p: '#f17432',
    r: '#ef4834',
    a: '#ff8050',
    d: '#9c2745',
  }
  const bird = sprite(
    [
      '.........ooooooo........',
      '.......ohhbbbbbmmo......',
      '......ohbmmmmmmmmmo.....',
      '.....ohmmmmmmmmmmmoo....',
      '....ohmmwwwwmmmmmmmo....',
      '....omwwwwwwwmmmmmmoo...',
      '....owwwwwwwwwmmmmmmo...',
      '....owwwwwwwwwmmmmmmo...',
      '..ooyyyywwwwwwmmmmmmo...',
      '.oyyyyyywwwwwsmmmmmoo...',
      '...opppwwwwwssmmmmmo....',
      '.....oaaaaaarrrrrroo....',
      '....oarrrrrrrrrrrrdo....',
      '....orddddddddddoddo....',
      '....owwwwwwwssmmoommo...',
      '...ohwwwwwwwssommoommo..',
      '...owwwwwwwsssommmommo..',
      '..ohwwwwwwwsssommmoommo.',
      '..owwwwwwwwsssommmmoommo',
      '..owwwwwwwsssssommmoommo',
      '..owwwwwwwssssssoooommoo',
      '..oswwwwwwsssssssmmmmmmo',
      '...ossswwssssssmmmmmmoo.',
      '....oosssssssmmmmmmoo...',
      '......ooooooooooooo.....',
    ],
    palette,
  )
  const eye = rect(8, 6, 2, 2, outline) + rect(8, 6, 1, 1, '#51587a')
  const scarf = sprite(
    [
      '..........aaaaaa...',
      'aa....aaarrrrrraa..',
      'rraaaarrddddrrrrra.',
      'rrrddd......ddrrrr.',
      'rd.............ddr.',
    ],
    palette,
  )
  const alt = sprite(
    [
      'aa.................',
      'rraaa.........aaa..',
      'drrrraaaa.aaaarrrra',
      '..drrrrrrarrrrddrra',
      '....ddrrrrrrdd...d.',
      '......dddddd.......',
    ],
    palette,
  )
  const penguin = group(
    bird +
      group(eye, 'blink') +
      group(place(17, 10, scarf), 'scarf') +
      group(place(17, 10, alt), 'scarf-alt'),
    'bob',
  )
  art += place(
    411,
    98,
    rect(3, 24, 7, 2, palette.y) + rect(12, 24, 6, 2, palette.y) + penguin,
    2,
  )
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="1536" height="504" shape-rendering="crispEdges" role="img" aria-labelledby="title desc">
<title id="title">Geng Yue</title>
<desc id="desc">A penguin in a red scarf watches a train cross Singapore's Marina Bay at ${night ? 'night' : 'sunset'}.</desc>
<style>${motion}</style><defs>${defs}</defs>
${art}
</svg>`
}
for (const night of [false, true]) {
  const filename = night ? 'midnight' : 'sunset'
  writeFileSync(`${output}${filename}.svg`, panorama(night))
}
