import {band, curl, fist, folds, gem, INK, mix, part, rod, studs, tones} from '../detail'
import {glow, line, linear, mirror, oval, poly, type Ctx} from '../paint'
import {flesh, face, lock, X, type Palette} from './common'

const ICE = ['#ffffff', '#a8e4ff', '#3c86c8'] as const
const flake = (c: Ctx, x: number, y: number, r: number) => { for (let k = 0; k < 3; k++) { const [a, b] = [Math.cos(k * 1.047) * r, Math.sin(k * 1.047) * r]; line(c, 'rgba(214,244,255,.9)', 1.8, [x - a, y - b], [x + a, y + b]) } oval(c, '#fff', x, y, 1.8) }

/** 霜鐘術士：結霜的尖帽、冰晶肩與凍住的鐘 */
export function mage(c: Ctx, p: Palette) {
  const t = tones(p.main, p.dark)
  const beard = ['#ffffff', '#c4dcf0', '#6f94bc'] as const
  // 背後冰晶
  mirror(c, X, () => { for (const [x, y, h, q] of [[96, 214, 66, 30], [78, 200, 78, 16], [58, 190, 60, 4]]) { part(c, linear(c, x - 8, y - h, x + 12, y, ...ICE), 1.8, [x - 13, y], [x - 9 + q * 0.6, y - h * 0.7], [x + q, y - h], [x + 11 + q * 0.5, y - h * 0.6], [x + 14, y]); line(c, 'rgba(255,255,255,.8)', 1.4, [x + q, y - h], [x + 1, y - 6]) } })
  folds(c, 9, [X - 44, X + 44, 170], [X - 104, X + 104, 306], t, {seed: 7})
  folds(c, 9, [X - 42, X + 42, 160], [X - 92, X + 92, 236], t, {seed: 31, rag: 5}); band(c, 3.6, [X - 92, 236], [X - 40, 250, X, 246], [X + 40, 250, X + 92, 236])
  mirror(c, X, () => { curl(c, 58, 214, 0.55, -0.3); for (let i = 0; i < 5; i++) part(c, linear(c, 0, 242, 0, 268, '#fff', '#8fd0f4'), 1, [18 + i * 17, 246 - i * 2], [28 + i * 17, 246 - i * 2], [23 + i * 17, 266 - i * 2 + (i % 2) * 8]) })
  face(c, '#b8cbe2', {iris: '#2f8ad0', brow: '#eef6ff'})
  mirror(c, X, () => { lock(c, beard, 33, 92, 48, 178, 9, -8); line(c, 'rgba(120,200,255,.4)', 3, [10, 124], [20, 130]) })
  for (const i of [-5, 5, -4, 4, -3, 3, -2, 2, -1, 1, 0]) lock(c, beard, X + i * 6.8, 140 - Math.abs(i) * 4, X + i * 7.4, 256 - Math.abs(i) * 15, 8, i * 1.8)
  line(c, '#4a5c7c', 3, [X - 8, 148], [X, 145, X + 8, 148]); mirror(c, X, () => { lock(c, beard, 2, 138, 38, 152, 7, -7); lock(c, beard, 8, 100, 32, 90, 5, -4) })
  part(c, linear(c, 0, 216, 0, 230, '#bfe6ff', '#4a90c8'), 1.6, [X - 12, 218], [X + 12, 218], [X + 9, 229], [X - 9, 229])
  // 尖帽
  part(c, linear(c, X + 70, 0, X - 40, 96, ...t), 2.6, [X - 42, 88], [X - 30, 46, X - 2, 22], [X + 22, 0, X + 62, 10], [X + 76, 20, X + 70, 34], [X + 56, 22, X + 38, 34], [X + 34, 56, X + 44, 88])
  for (const [a, b, d, e] of [[-14, 78, 6, 38], [14, 80, 24, 44], [28, 30, 54, 16]]) line(c, 'rgba(6,8,30,.5)', 2.4, [X + a, b], [X + (a + d) / 2 - 4, (b + e) / 2, X + d, e])
  flake(c, X - 4, 60, 7); flake(c, X + 20, 34, 5); studs(c, 4, [X + 69, 37])
  part(c, linear(c, X + 80, 80, X - 80, 110, ...t), 2.6, [X - 82, 100], [X - 50, 80, X, 82], [X + 50, 80, X + 82, 96], [X + 60, 112, X, 104], [X - 58, 116, X - 82, 100]); line(c, 'rgba(230,248,255,.85)', 3, [X - 78, 99], [X - 46, 84, X, 85], [X + 48, 84, X + 78, 95])
  part(c, linear(c, 0, 72, 0, 94, mix(p.trim, '#ffffff', 0.4), p.trim, mix(p.trim, p.dark, 0.5)), 2, [X - 43, 74], [X, 86, X + 41, 74], [X + 44, 90], [X, 102, X - 45, 90]); gem(c, X, 90, 8, '#60d0ff')
  for (let i = 0; i < 9; i++) part(c, linear(c, 0, 96, 0, 116, '#fff', '#9adcff'), 0.9, [X - 72 + i * 17, 103 - Math.abs(i - 4) * -0.4], [X - 65 + i * 17, 103], [X - 68 + i * 17, 112 + (i % 3) * 4])
  // 冰鐘杖
  rod(c, linear(c, 212, 0, 226, 0, '#cfe4f4', '#6f8cb0', '#2c4468'), 8, [218, 304], [218, 60]); line(c, INK, 8, [218, 66], [218, 32, 190, 38], [176, 44, 186, 58]); line(c, '#bcd8f0', 5, [218, 66], [218, 32, 190, 38], [176, 44, 186, 58])
  part(c, linear(c, 236, 110, 196, 190, '#ffffff', '#a8e0ff', '#3c86c8', '#7cc4f0'), 2.4, [210, 116], [226, 116], [230, 150, 248, 170], [188, 170], [206, 150, 210, 116]); line(c, INK, 5, [189, 164], [218, 172, 247, 164]); line(c, '#e8f8ff', 2.6, [189, 164], [218, 172, 247, 164]); glow(c, '#60d0ff', 16, () => oval(c, '#fff', 218, 178, 7)); line(c, 'rgba(255,255,255,.9)', 3, [226, 124], [230, 146, 238, 158])
  for (const [x, h] of [[196, 16], [208, 24], [230, 20], [241, 12]]) poly(c, '#d8f4ff', [x - 4, 171], [x + 4, 171], [x, 171 + h])
  part(c, linear(c, 214, 210, 180, 262, ...t), 2.2, [X + 56, 218], [X + 78, 204, 208, 220], [214, 250], [192, 266, X + 56, 256]); fist(c, 218, 236, 0.88, flesh('#a8c0dc'), -0.1)
  for (const [x, y, r] of [[36, 66, 9], [22, 140, 6], [62, 30, 5], [50, 104, 5]]) flake(c, x, y, r)
}
