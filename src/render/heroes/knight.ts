import {curl, gem, gold, INK, mix, part} from '../detail'
import {glow, line, linear, mirror, oval, poly, type Ctx, type Point} from '../paint'
import type {Palette} from './common'

/** 鐵幕騎士：桶盔、羽飾、層疊肩甲與塔盾 */
export function knight(c: Ctx, p: Palette) {
  const x = 138
  // 布料、羽飾與盾面用點綴色
  const lit = mix(p.trim, '#ffffff', 0.12)
  const mid = mix(p.trim, '#12040c', 0.5)
  const deep = mix(p.trim, '#12040c', 0.74)
  const st = (a: number, b: number, d: number, e: number) => linear(c, a, b, d, e, mix(p.main, '#ffffff', 0.72), mix(p.main, '#ffffff', 0.16), mix(p.main, p.dark, 0.62), p.dark, mix(p.main, p.dark, 0.2))
  for (let i = 0; i < 6; i++) part(c, linear(c, x - 80 + i * 30, 0, x - 40 + i * 30, 0, deep, lit, mid), 1.6, [x - 36 + i * 14, 150], [x - 104 + i * 38, 230, x - 100 + i * 36, 302], [x - 58 + i * 36, 302], [x - 50 + i * 30, 220, x - 20 + i * 14, 150])
  part(c, st(200, 160, 70, 300), 2.4, [x - 52, 172], [x, 154, x + 52, 172], [x + 72, 236, x + 54, 302], [x - 54, 302], [x - 72, 236, x - 52, 172])
  line(c, INK, 2, [x, 176], [x + 6, 240, x, 302]); for (let i = 0; i < 3; i++) line(c, 'rgba(10,4,16,.6)', 2, [x - 58, 262 + i * 14], [x, 274 + i * 14, x + 60, 260 + i * 14])
  curl(c, x + 26, 212, .62, .15)
  mirror(c, x, () => {
    for (let i = 2; i >= 0; i--) { part(c, st(110, 160 + i * 18, 44, 220 + i * 18), 2.2, [38 + i * 3, 184 + i * 17], [62, 148 + i * 17, 94, 164 + i * 17], [116 - i * 3, 182 + i * 17, 114 - i * 3, 214 + i * 17], [82, 202 + i * 17, 44 + i * 3, 210 + i * 17]); line(c, '#d9a83c', 2.4, [46 + i * 3, 206 + i * 17], [82, 198 + i * 17, 112 - i * 3, 210 + i * 17]) }
    gem(c, 80, 180, 5, '#ff2f48')
  })
  // 護頸與頭盔
  part(c, st(180, 140, 100, 180), 2, [x - 34, 150], [x, 168, x + 34, 150], [x + 42, 178], [x, 196, x - 42, 178])
  for (let i = 0; i < 9; i++) part(c, linear(c, 0, 0, 0, 70, mix(p.trim, '#ffffff', 0.42), lit, deep), 1.3, [x - 4, 44], [x - 6 + i * 3, 4 + i * 1.5, x + 14 + i * 9, 3 + i * 7], [x + 22 + i * 7, 18 + i * 8], [x + 8 + i * 3, 24 + i * 5, x + 6, 54])
  part(c, st(182, 40, 96, 170), 2.6, [x - 38, 100], [x - 42, 42, x, 34], [x + 42, 42, x + 38, 100], [x + 34, 142], [x, 172], [x - 34, 142])
  part(c, gold(c, x + 10, 34, x - 10, 170), 1.8, [x - 5, 34], [x + 5, 34], [x + 7, 96], [x + 4, 170], [x - 4, 170], [x - 7, 96])
  poly(c, INK, [x - 35, 98], [x, 110, x + 35, 98], [x + 33, 111], [x, 122, x - 33, 111]); line(c, '#d9a83c', 2.4, [x - 37, 94], [x, 106, x + 37, 94])
  mirror(c, x, () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 3 - (i > 2 ? 1 : 0); j++) oval(c, INK, 13 + i * 5.6, 130 + j * 8 - i * 1.6, 1.8); oval(c, '#e6bf62', 34, 88, 3); glow(c, '#80d8ff', 12, () => oval(c, '#dff6ff', 15, 109, 5, 3)) })
  // 塔盾：雙層金框、浮雕十字與鉚釘
  const sh = (o: number): Point[] => [[10 + o, 138 + o], [40, 134 + o, 66, 118 + o], [92, 134 + o, 122 - o, 138 + o], [126 - o, 238, 66, 300 - o], [6 + o, 238, 10 + o, 138 + o]]
  part(c, gold(c, 122, 120, 10, 290), 2.6, ...sh(0)); part(c, st(120, 130, 16, 290), 2, ...sh(9)); part(c, linear(c, 110, 140, 20, 280, lit, mid, deep), 1.8, ...sh(17))
  part(c, gold(c, 90, 150, 40, 270), 2, [66, 142], [73, 180], [101, 190], [73, 201], [66, 272], [59, 201], [31, 190], [59, 180]); gem(c, 66, 190, 7, '#4a90ff')
  for (const [a, b] of [[19, 150], [113, 150], [18, 196], [114, 196], [32, 242], [100, 242], [66, 288]]) { oval(c, INK, a, b, 3.6); oval(c, '#ffe9a0', a, b, 2.2) }
}
