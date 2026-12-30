import {fur, gem, gold, INK, mix, part, rod, steel, studs, tones} from '../detail'
import {line, linear, mirror, oval, type Ctx} from '../paint'
import {face, flesh, lock, X, type Palette} from './common'

/** 裂斧狂徒：交叉雙斧、獸毛披肩與編辮大鬍子 */
export function berserker(c: Ctx, p: Palette) {
  const skin = '#d99f7a'
  const sk = flesh(skin)
  const hair = tones(p.main, p.dark)
  for (const s of [-1, 1]) {
    rod(c, linear(c, X - 60, 0, X + 60, 0, '#b98a58', '#6b4a32', '#3d2618'), 9, [X - s * 34, 304], [X + s * 92, 34])
    c.save(); c.translate(X + s * 86, 50); c.rotate(s * 0.43); c.scale(s, 1)
    part(c, steel(c, 20, -50, 50, 40), 2.4, [4, -26], [26, -30, 38, -50], [62, -4, 38, 44], [26, 22, 4, 18]); line(c, 'rgba(255,255,255,.9)', 2, [40, -44], [58, -4, 40, 38]); line(c, 'rgba(30,20,40,.55)', 2, [16, -22], [30, -4, 16, 14])
    part(c, steel(c, -30, -20, 0, 10), 2.2, [-4, -20], [-34, -10], [-4, 8]); part(c, gold(c, 8, -28, -8, 20), 2, [-8, -28], [8, -28], [8, 20], [-8, 20]); studs(c, 2.2, [0, -18], [0, 9])
    c.restore()
  }
  // 上身肌肉
  part(c, linear(c, X + 80, 170, X - 70, 300, ...sk), 2.6, [X - 34, 160], [X - 88, 170, X - 98, 226], [X - 90, 306], [X + 90, 306], [X + 98, 226], [X + 88, 170, X + 34, 160])
  mirror(c, X, () => {
    line(c, 'rgba(80,24,30,.6)', 3, [4, 240], [40, 256, 68, 226]); line(c, 'rgba(80,24,30,.5)', 2.4, [6, 270], [22, 276, 38, 266]); line(c, 'rgba(80,24,30,.55)', 2.6, [64, 214], [78, 256, 70, 306])
  })
  line(c, 'rgba(80,24,30,.6)', 3, [X, 206], [X, 306]); line(c, '#f3cdb0', 3, [X + 26, 262], [X + 56, 238]); for (let i = 0; i < 3; i++) line(c, '#f3cdb0', 2, [X + 32 + i * 8, 250 - i * 6], [X + 38 + i * 8, 262 - i * 6])
  // 皮帶
  const strap = [[X - 76, 196], [X + 62, 306]]
  line(c, INK, 24, ...strap); line(c, linear(c, X - 60, 0, X + 60, 0, '#6b4632', '#a8744c', '#55342a'), 19, ...strap); line(c, mix(p.main, '#ffffff', 0.1), 6, ...strap); studs(c, 3, [X - 46, 220], [X - 24, 237], [X + 22, 274], [X + 44, 291]); gem(c, X - 1, 256, 9, p.trim)
  // 獸毛披肩與獸牙
  const pelt = tones(mix(p.dark, '#a88660', 0.62), mix(p.dark, '#3a281e', 0.6))
  mirror(c, X, s => { for (let k = 2; k >= 0; k--) fur(c, 34 - k * 3, pelt, 7 + k + s, ...Array.from({length: 8}, (_, i) => [98 - i * 10 - k * 2, 188 - i * 4 + k * 13 + (i ? 0 : 10), 7 - i])) })
  mirror(c, X, () => { for (const [x, y, q] of [[88, 170, 22], [66, 160, 12]]) part(c, linear(c, x, y - 34, x, y, '#fff6dc', '#c9b080', '#6b5238'), 1.8, [x - 8, y + 6], [x - 2, y - 14, x + q, y - 34], [x + q * 0.6 + 4, y - 10, x + 9, y + 4]) })
  // 亂髮、臉、戰紋
  for (const i of [-7, 7, -6, 6, -5, 5, -4, 4, -3, 3, -2, 2, -1, 1, 0]) { const a = i * 0.25; lock(c, hair, X + Math.sin(a) * 28, 104 - Math.cos(a) * 24, X + Math.sin(a * 1.12) * (84 - Math.abs(i % 2) * 14), 104 - Math.cos(a) * (92 - Math.abs(i % 2) * 16), 12, i * 1.6) }
  face(c, skin, {iris: '#b04020', brow: mix(p.main, '#1a0808', 0.35)})
  for (const d of [0, 11]) line(c, mix(p.trim, '#ff4030', 0.25), 5, [X + 12 + d, 82 + d * 0.3], [X + 14 + d, 100]); line(c, mix(p.trim, '#ff4030', 0.25), 5, [X + 14, 124], [X + 20, 142])
  for (const i of [-3, 3, -2, 2, -1, 1, 0]) lock(c, hair, X + i * 10, 82, X + i * 15 + 8, 60 + Math.abs(i) * 7, 7, 4)
  // 鬍子：外側一束束，中間兩條辮子
  for (const i of [-5, 5, -4, 4, -3, 3, -2, 2]) lock(c, hair, X + i * 7.4, 138 - Math.abs(i) * 3.4, X + i * 8.4, 196 - Math.abs(i) * 6, 8, i * 1.5)
  part(c, '#3a1014', 1.8, [X - 17, 146], [X, 139, X + 17, 146], [X + 10, 160, X, 161], [X - 10, 160, X - 17, 146]); line(c, '#fff8e8', 4, [X - 12, 147], [X, 143, X + 12, 147])
  mirror(c, X, () => lock(c, hair, 0, 138, 30, 152, 6, -5)); for (const i of [-1, 1, 0]) lock(c, hair, X + i * 8, 160, X + i * 11, 204, 8, i * 2)
  mirror(c, X, () => { for (let i = 0; i < 4; i++) oval(c, INK, 13 + i * 0.8, 190 + i * 9, 7.4 - i * 0.6, 6.4), oval(c, i % 2 ? hair[1] : hair[0], 13 + i * 0.8, 190 + i * 9, 5.8 - i * 0.6, 4.8); part(c, gold(c, 22, 222, 8, 234), 1.6, [9, 222], [23, 222], [22, 233], [10, 233]) })
}
