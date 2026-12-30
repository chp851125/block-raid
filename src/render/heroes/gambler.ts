import {band, curl, folds, gem, gold, INK, mix, part, studs, tones} from '../detail'
import {box, glow, line, linear, mirror, oval, poly, ring, type Ctx} from '../paint'
import {face, flesh, lock, X, type Palette} from './common'

/** 命運賭徒：高禮帽、單片眼鏡、翹鬍子與一手好牌 */
export function gambler(c: Ctx, p: Palette) {
  const t = tones(p.main, p.dark)
  const silk = tones(p.trim, mix(p.trim, '#1a0610', 0.6))
  const skin = '#e2b48e'
  folds(c, 7, [X - 44, X + 44, 180], [X - 96, X + 96, 306], t, {seed: 4})
  // 肩膀
  mirror(c, X, () => part(c, linear(c, 90, 160, 30, 306, ...t), 2.4, [18, 166], [82, 172, 92, 214], [98, 306], [52, 306], [50, 230, 18, 166]))
  // 背心、領巾與翻領
  part(c, linear(c, X + 34, 180, X - 34, 306, ...silk), 2, [X - 26, 176], [X + 26, 176], [X + 46, 306], [X - 46, 306]); for (let i = -3; i <= 3; i++) line(c, 'rgba(255,240,220,.2)', 1.6, [X + i * 8, 190], [X + i * 13, 306]); studs(c, 3.4, [X, 246], [X, 268], [X, 290])
  mirror(c, X, () => { part(c, linear(c, 60, 170, 10, 270, mix(p.main, '#ffffff', 0.32), p.main, p.dark), 2.2, [16, 166], [50, 176], [66, 206], [50, 212], [56, 226], [10, 290], [22, 226, 16, 166]); band(c, 2, [50, 178], [64, 206], [50, 212], [55, 226], [13, 284]) })
  for (const [d, y] of [[-1, 0], [1, 0], [0, 6]]) part(c, linear(c, X + 20, 170, X - 20, 226, '#ffffff', '#e2d8cc', '#8f8290'), 1.6, [X - 9 + d * 5, 168], [X + 9 + d * 5, 168], [X + 22 + d * 12, 204 + y, X + 8 + d * 14, 226 + y], [X + d * 8, 214 + y], [X - 8 + d * 14, 226 + y], [X - 22 + d * 12, 204 + y, X - 9 + d * 5, 168])
  part(c, '#f4ecdc', 1.6, [X - 26, 158], [X, 170, X + 26, 158], [X + 24, 176], [X, 184, X - 24, 176]); gem(c, X, 184, 7, p.trim)
  // 臉
  face(c, skin, {iris: '#2c7a4a', brow: '#2a1a18'})
  const hair = tones('#4a3230', '#160c10')
  mirror(c, X, () => { for (let i = 0; i < 3; i++) lock(c, hair, 32 - i * 2, 82, 41 - i, 118 + i * 7, 6, -3) })
  line(c, '#7a2c30', 3, [X - 10, 151], [X + 2, 156, X + 14, 147]); mirror(c, X, () => { lock(c, hair, 0, 139, 30, 141, 5, 9); line(c, INK, 3, [28, 142], [40, 142, 37, 132], [33, 128, 31, 133]) }); part(c, hair[1], 1.4, [X - 5, 158], [X + 5, 158], [X, 173])
  ring(c, INK, 6, X + 15, 112, 14); ring(c, '#e6bf62', 3.4, X + 15, 112, 14); poly(c, 'rgba(255,255,255,.4)', [X + 8, 104], [X + 14, 101], [X + 9, 116]); line(c, '#e6bf62', 1.8, [X + 28, 118], [X + 40, 150, X + 30, 190])
  // 禮帽
  part(c, linear(c, X + 52, 0, X - 52, 0, mix(p.main, '#ffffff', 0.4), p.main, p.dark, mix(p.dark, p.main, 0.3)), 2.6, [X - 41, 80], [X - 44, 44, X - 54, 12], [X, -4, X + 54, 8], [X + 44, 44, X + 41, 80], [X, 92, X - 41, 80]); part(c, linear(c, 0, 0, 0, 20, p.dark, p.main), 1.8, [X - 54, 12], [X, -4, X + 54, 8], [X, 26, X - 54, 12])
  part(c, linear(c, X + 44, 0, X - 44, 0, ...silk), 2, [X - 43, 56], [X, 70, X + 43, 54], [X + 41, 78], [X, 92, X - 41, 80]); curl(c, X - 4, 72, 0.4)
  part(c, linear(c, X + 76, 70, X - 76, 100, mix(p.main, '#ffffff', 0.35), p.main, p.dark), 2.6, [X - 76, 78], [X - 50, 94, X, 92], [X + 50, 92, X + 76, 72], [X + 68, 96, X, 104], [X - 66, 100, X - 76, 78]); band(c, 2, [X - 73, 82], [X - 46, 97, X, 97], [X + 48, 96, X + 73, 77])
  c.save(); c.translate(X + 32, 60); c.rotate(0.28); box(c, INK, -13, -40, 26, 38, 3); box(c, '#fff8ea', -11.4, -38.4, 22.8, 35, 2); poly(c, '#c22f3e', [0, -32], [6, -22], [0, -12], [-6, -22]); c.restore()
  // 手與牌
  for (let i = 0; i < 5; i++) {
    c.save(); c.translate(56, 272); c.rotate(-0.86 + i * 0.36)
    box(c, INK, -22, -98, 44, 66, 5); box(c, linear(c, 20, -96, -20, -34, '#ffffff', '#f0e4cc', '#cbb894'), -19.6, -95.6, 39, 61, 4)
    const red = i % 2 === 0, q = red ? '#c22f3e' : '#241a2a'
    if (red) poly(c, q, [0, -82], [11, -65], [0, -48], [-11, -65]); else { poly(c, q, [0, -82], [18, -62, 9, -57], [3, -56, 2, -60], [6, -48], [-6, -48], [-2, -60], [-3, -56, -9, -57], [-18, -62, 0, -82]) }
    poly(c, q, [-14, -91], [-11, -87], [-14, -83], [-17, -87]); c.restore()
  }
  part(c, linear(c, 90, 250, 40, 306, ...t), 2.2, [40, 306], [48, 280], [84, 284], [98, 306]); part(c, '#fff8ea', 1.8, [42, 288], [50, 274], [86, 278], [88, 292])
  const [hi, mid, lo] = flesh(skin); for (let i = 0; i < 4; i++) part(c, linear(c, 80, 240, 40, 280, hi, mid, lo), 1.6, [38 + i * 10, 272], [35 + i * 10, 256, 42 + i * 10, 250], [50 + i * 10, 254, 48 + i * 10, 274]); part(c, linear(c, 90, 250, 60, 284, hi, mid, lo), 1.6, [42, 270], [70, 262, 88, 268], [92, 280, 72, 282], [44, 282])
  // 骰子與金幣
  for (const [x, y, q] of [[208, 52, 0.3], [226, 96, -0.4]]) { c.save(); c.translate(x, y); c.rotate(q); box(c, INK, -15, -15, 30, 30, 5); box(c, linear(c, 12, -12, -12, 12, '#ffffff', '#e6dcc8', '#a09080'), -13, -13, 26, 26, 4); for (const [a, b] of q > 0 ? [[-6, -6], [6, 6], [0, 0]] : [[-6, -6], [6, 6], [6, -6], [-6, 6]]) oval(c, '#7a1826', a, b, 2.7); c.restore() }
  glow(c, '#ffd050', 12, () => oval(c, gold(c, 44, 60, 20, 90), 34, 74, 14)); ring(c, '#7a4f1c', 1.8, 34, 74, 9.5); poly(c, '#7a4f1c', [34, 67], [39, 74], [34, 81], [29, 74])
}
