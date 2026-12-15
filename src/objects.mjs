// The objects next to the project links, drawn on the same grid as the bay.
import { writeFileSync } from 'node:fs'
const ink = '#171c3b',
  white = '#fff7db',
  edge = '#777eaf',
  shade = '#474775'
const red = '#fa5943',
  orange = '#ffac3d',
  lemon = '#ffe16c',
  blue = '#52d9e3',
  teal = '#209ca9'
function r(x, y, w, h, c = ink) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
}
function box(x, y, w, h, c = ink, b = 2) {
  return r(x + b, y, w - 2 * b, h, c) + r(x, y + b, w, h - 2 * b, c)
}
function effect(name, content, delay = 0) {
  return `<g style="animation-delay:${delay}s" class="${name}">${content}</g>`
}
const motion = `
 @keyframes tap{0%,20%,27%,100%{transform:translateY(0)}22%,25%{transform:translateY(1px)}}
 @keyframes glow{0%,33%,100%{opacity:1}44%,84%{opacity:.14}}
 @keyframes signal{0%,100%{transform:scaleY(.32)}50%{transform:scaleY(1)}}
 @keyframes nod{0%,80%,100%{transform:translateY(0)}90%{transform:translateY(-2px)}}
 .tap{animation:tap 2.7s steps(1) infinite}
 .spark{animation:glow 2.4s steps(3) infinite}
 .sound{animation:signal .76s steps(4) infinite;transform-origin:0 19px}
 .nod{animation:nod 3.2s steps(2) infinite}
 @media(prefers-reduced-motion:reduce){g{animation:none!important}}
`
function save(name, src) {
  const file = new URL('../art/' + name + '.svg', import.meta.url)
  const svg = `<svg viewBox="0 0 48 40" width="144" height="120" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
<style>${motion}</style>${src}
</svg>`
  writeFileSync(file, svg)
}
const star = (x, y, c = orange) => r(x, y - 2, 1, 5, c) + r(x - 2, y, 5, 1, c)
const key = (x, y, c) =>
  box(x, y + 1, 6, 6, ink, 1) + box(x, y, 6, 5, c, 1) + r(x + 1, y, 3, 1, white)
let pad =
  box(7, 7, 10, 7, ink) +
  box(25, 7, 10, 7, ink) +
  box(4, 9, 34, 21, ink, 3) +
  box(2, 15, 12, 17, ink) +
  box(28, 15, 12, 17, ink)
pad +=
  box(4, 16, 8, 14, edge) +
  box(30, 16, 8, 14, edge) +
  box(6, 11, 30, 17, edge) +
  box(6, 11, 30, 13, white) +
  r(4, 17, 5, 8, white) +
  r(33, 17, 5, 8, white)
pad +=
  r(8, 17, 10, 4) +
  r(11, 14, 4, 10) +
  r(12, 15, 1, 3, shade) +
  r(9, 18, 3, 1, shade) +
  r(17, 24, 3, 1) +
  r(22, 24, 3, 1)
pad +=
  effect('tap', key(23, 17, teal), -0.32) +
  effect('tap', key(29, 14, red)) +
  effect('spark', star(39, 6)) +
  effect('spark', star(5, 5, blue), -1)
save('pad', pad)
let voice = box(4, 6, 34, 25, ink, 3) + r(10, 30, 8, 3) + r(10, 33, 5, 2) + r(10, 35, 2, 1)
voice +=
  box(6, 8, 30, 21, teal) +
  box(6, 8, 30, 18, blue) +
  r(12, 26, 4, 5, teal) +
  r(12, 25, 4, 3, blue) +
  r(9, 9, 21, 1, white)
for (const [i, h] of [2, 4, 6, 3, 5, 2, 4].entries())
  voice += effect('sound', r(11 + i * 3, 19 - h, 2, h * 2, ink), i * 0.18 - 0.2)
voice += effect('spark', star(38, 5, orange)) + r(4, 32, 2, 2, blue)
save('voice', voice)
let page =
  box(4, 9, 34, 22, ink, 1) +
  box(17, 27, 8, 6, ink, 1) +
  box(6, 11, 30, 18, red, 1) +
  r(18, 28, 6, 3, red)
page +=
  r(7, 7, 12, 19) +
  r(9, 6, 8, 2) +
  r(17, 8, 4, 20) +
  r(23, 7, 12, 19) +
  r(25, 6, 8, 2) +
  r(21, 8, 4, 20)
page +=
  r(9, 8, 9, 17, white) +
  r(18, 9, 2, 17, lemon) +
  r(22, 9, 2, 17, orange) +
  r(24, 8, 9, 17, white) +
  r(9, 24, 9, 2, lemon) +
  r(24, 24, 9, 2, lemon)
for (let y of [12, 15, 18, 21]) page += r(11, y, y === 21 ? 4 : 5, 1, shade)
page +=
  r(29, 8, 3, 7, red) +
  effect('spark', star(26, 15, orange)) +
  effect('spark', star(29, 21, teal), -1) +
  effect('spark', star(38, 6, orange), -1.2)
save('book', effect('nod', page))
let slides =
  box(5, 12, 30, 22, ink) +
  box(7, 14, 26, 18, teal) +
  box(7, 9, 30, 22, ink) +
  box(9, 11, 26, 18, blue)
slides +=
  box(9, 6, 30, 22, ink) +
  box(11, 8, 26, 18, white, 1) +
  r(11, 8, 26, 4, orange) +
  r(13, 9, 12, 1, white)
slides += r(14, 16, 9, 1, shade) + r(14, 19, 7, 1, shade) + r(14, 22, 6, 1, shade)
slides +=
  r(25, 19, 3, 5, orange) +
  r(29, 16, 3, 8, red) +
  r(33, 14, 2, 10, teal) +
  effect('spark', star(6, 6, blue))
save('slides', slides)
let branch =
  box(4, 6, 34, 26, ink) +
  box(6, 8, 30, 21, shade) +
  r(6, 8, 30, 5, edge) +
  r(8, 10, 2, 1, red) +
  r(11, 10, 2, 1, orange) +
  r(14, 10, 2, 1, blue)
branch +=
  r(11, 9 + 10, 19, 2, blue) +
  r(17, 21, 2, 3, orange) +
  r(19, 23, 6, 2, orange) +
  r(25, 21, 2, 3, orange)
for (const x of [9, 16, 24, 30]) branch += box(x, 18, 4, 4, white, 1)
branch += effect('spark', star(37, 6, orange)) + effect('tap', box(30, 18, 4, 4, blue, 1))
save('code', branch)
