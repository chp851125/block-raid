import {band, fist, fur, gem, gold, INK, iron, mix, part, rod, studs, tones} from '../detail'
import {box, dice, glow, line, linear, mirror, oval, radial, ring, type Ctx} from '../paint'
import {face, flesh, lock, X, type Palette} from './common'

/** 爆破工匠：護目鏡、炸藥彈帶、火藥桶與點著的炸彈 */
export function bomber(c: Ctx, p: Palette) {
  const t = tones(p.main, p.dark)
  const skin = '#d49a72'
  const r = dice(8)
  const spark = (x: number, y: number, n: number) => { for (let i = 0; i < n; i++) { const a = r.range(0, 6.28), d = r.range(8, 19); glow(c, '#ffb040', 6, () => line(c, '#ffe28a', 1.8, [x + Math.cos(a) * 5, y + Math.sin(a) * 5], [x + Math.cos(a) * d, y + Math.sin(a) * d])) } glow(c, '#ffb040', 16, () => oval(c, '#fffbe0', x, y, 6)) }
  // 背後火藥桶：一片片桶板
  for (let i = 0; i < 5; i++) { const a = 170 + i * 16, b = i - 2; part(c, linear(c, a, 0, a + 17, 0, '#5b3422', '#a8683e', '#6b3f28'), 1.6, [a, 84], [a + 17, 84], [a + 17 + b * 4 + 3, 160, a + 17, 246], [a, 246], [a + b * 4 - 3, 160, a, 84]) }
  for (const y of [104, 216]) { line(c, INK, 12, [165, y], [210, y + 9, 257, y]); line(c, iron(c, 260, y, 165, y), 8, [166, y], [210, y + 9, 256, y]); studs(c, 2, [182, y + 4], [210, y + 5], [238, y + 4]) }
  oval(c, INK, 210, 84, 41, 10); oval(c, '#7a4a2e', 210, 83, 37, 7.4); rod(c, '#d8bc88', 4, [212, 84], [206, 52, 230, 44]); spark(230, 42, 9)
  // 工作服與皮圍裙
  part(c, linear(c, X + 80, 170, X - 80, 300, ...t), 2.6, [X - 34, 162], [X - 82, 170, X - 90, 226], [X - 90, 306], [X + 88, 306], [X + 88, 226], [X + 80, 170, X + 34, 162])
  part(c, linear(c, X + 40, 200, X - 40, 306, '#9a6844', '#6b432e', '#38211a'), 2.2, [X - 36, 206], [X + 36, 206], [X + 54, 250, X + 58, 306], [X - 58, 306], [X - 54, 250, X - 36, 206]); line(c, 'rgba(255,220,170,.5)', 1.6, [X - 31, 212], [X + 31, 212]); mirror(c, X, () => { line(c, INK, 12, [32, 210], [40, 166]); line(c, '#8a5a3c', 8, [32, 210], [40, 166]); studs(c, 3, [32, 212]) })
  // 炸藥彈帶
  line(c, INK, 20, [X - 74, 184], [X + 56, 306]); line(c, linear(c, 60, 180, 190, 300, '#6b4632', '#3a241a'), 15, [X - 74, 184], [X + 56, 306])
  for (let i = 0; i < 5; i++) { c.save(); c.translate(X - 56 + i * 25, 201 + i * 23.5); c.rotate(-0.2); box(c, INK, -8.5, -21, 17, 42, 4); box(c, linear(c, 7, 0, -7, 0, '#ff8a70', '#c8343a', '#5b1220'), -6.6, -19, 13.2, 38, 3); box(c, '#e8d4a4', -6.6, -5, 13.2, 9); line(c, '#d8bc88', 2, [0, -20], [3, -29, 8, -28]); c.restore() }
  // 毛領
  fur(c, 24, tones('#c8a884', '#5b4230'), 5, ...Array.from({length: 13}, (_, i) => [X - 54 + i * 9, 176 - Math.abs(i - 6) * -1.4]))
  // 臉
  const hair = tones('#a85c34', '#3a1a12')
  for (const i of [-6, 6, -5, 5, -4, 4, -3, 3, -2, 2, -1, 1, 0]) { const a = i * 0.24; lock(c, hair, X + Math.sin(a) * 28, 96 - Math.cos(a) * 18, X + Math.sin(a) * (66 + (i & 1) * 12), 92 - Math.cos(a) * (62 + (i & 1) * 14), 11, i * 2) }
  face(c, skin, {iris: '#7a4a1c', brow: '#5b2a18'})
  for (const [x, y, a, b] of [[-24, 134, 9, 5], [23, 140, 8, 5], [-6, 88, 11, 4]]) oval(c, 'rgba(26,16,18,.42)', X + x, y, a, b, 0.4)
  part(c, '#3a1014', 2, [X - 19, 140], [X, 146, X + 20, 137], [X + 14, 157, X, 158], [X - 13, 157, X - 19, 140]); part(c, '#fffaf0', 1.2, [X - 16, 142], [X, 148, X + 17, 140], [X + 14, 149, X, 152], [X - 13, 150, X - 16, 142]); for (const d of [-7, 1, 9]) line(c, 'rgba(60,30,40,.5)', 1.2, [X + d, 144], [X + d, 152])
  for (const i of [-2, 2, -1, 1, 0]) lock(c, hair, X + i * 11, 70, X + i * 15 + 7, 44 + Math.abs(i) * 6, 8, 5)
  // 護目鏡：黃銅框推到眼前
  line(c, INK, 13, [X - 38, 104], [X, 98, X + 38, 104]); line(c, '#6b4632', 9, [X - 38, 104], [X, 98, X + 38, 104])
  mirror(c, X, s => { oval(c, INK, 18, 108, 20); oval(c, gold(c, 34, 92, 2, 124), 18, 108, 18); oval(c, INK, 18, 108, 13); oval(c, radial(c, 18 + s * 4, 102, 16, mix(p.trim, '#ffffff', 0.55), mix(p.trim, '#204050', 0.5), '#101c26'), 18, 108, 11.6); line(c, 'rgba(255,255,255,.85)', 3, [18 + s * 3 - 4, 101], [18 + s * 3 + 2, 99]); studs(c, 1.6, [18, 92.5], [33.5, 108], [18, 123.5]) }); band(c, 3, [X - 3, 106], [X + 3, 106])
  // 手上的炸彈
  part(c, linear(c, 96, 220, 40, 290, ...t), 2.2, [X - 88, 208], [X - 60, 214, X - 56, 250], [70, 296], [34, 284], [X - 92, 250, X - 88, 208]); fist(c, 52, 280, 1.05, tones('#a8744c', '#4a2c1e'), 0.2)
  oval(c, INK, 50, 240, 31); oval(c, radial(c, 60, 228, 40, '#8a849c', '#3a3448', '#15101c'), 50, 240, 29); ring(c, 'rgba(255,255,255,.35)', 3, 50, 240, 22, -1.2, -0.2); part(c, iron(c, 66, 200, 44, 216), 1.8, [48, 206], [64, 210], [61, 221], [44, 217]); rod(c, '#d8bc88', 3.4, [57, 208], [60, 192, 44, 186]); spark(42, 184, 10)
  gem(c, X, 172, 6, '#ff8a30')
  const [hi] = flesh(skin); line(c, hi, 1.6, [X + 8, 82], [X + 22, 84])
}
