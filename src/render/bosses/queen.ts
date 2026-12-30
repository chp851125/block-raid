import {band, curl, folds, gem, gold, INK, part, rod, studs, tones, type Tones} from '../detail'
import {dice, glow, line, linear, mirror, oval, poly, radial, type Ctx, type Point} from '../paint'
import {CX, type BossArt} from './types'

const GOWN = tones('#2f5a4c', '#07140f')
const WINE = tones('#a82844', '#2e0612')
const SKIN: Tones = ['#fbf4f0', '#cfc0cc', '#6e5a78']
const STEM: Tones = ['#8a9a5a', '#44552e', '#161d10']

/** 荊棘藤：沿二次曲線走，兩側長刺 */
function vine(c: Ctx, [x0, y0]: Point, [cx, cy, x1, y1]: Point, w: number, thorns: number) {
  const at = (t: number) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1]
  for (let i = 1; i < thorns; i++) { const t = i / thorns, [x, y] = at(t), [a, b] = at(t + 0.01), n = Math.hypot(a - x, b - y), [dx, dy] = [(a - x) / n, (b - y) / n], s = i % 2 ? 1 : -1, [nx, ny] = [-dy * s, dx * s]
    part(c, linear(c, x, y, x + nx * w * 2.4, y + ny * w * 2.4, STEM[1], '#e8d8a0'), 1.4, [x - dx * w * 0.6, y - dy * w * 0.6], [x + nx * w * 2.3 + dx * w * 0.8, y + ny * w * 2.3 + dy * w * 0.8], [x + dx * w * 0.6, y + dy * w * 0.6]) }
  rod(c, linear(c, x0 + w, y0, x1 - w, y1, ...STEM), w, [x0, y0], [cx, cy, x1, y1]); line(c, 'rgba(220,240,170,.4)', w * 0.2, [x0 - w * 0.2, y0], [cx - w * 0.2, cy, x1 - w * 0.2, y1])
}
const leaf = (c: Ctx, x: number, y: number, s: number, turn: number) => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s); part(c, linear(c, 10, -30, -10, 0, '#7f9a5c', '#3c5a36', '#142012'), 1.6 / s, [0, 0], [-16, -14, 0, -38], [16, -14, 0, 0]); line(c, 'rgba(210,230,160,.55)', 1.2 / s, [0, -2], [0, -30]); c.restore() }
/** 玫瑰：外瓣五片，裡面一圈圈往內捲 */
function rose(c: Ctx, x: number, y: number, r: number, turn = 0) {
  c.save(); c.translate(x, y); c.rotate(turn)
  for (const [n, rad, size, lit, deep] of [[5, 0.62, 0.62, '#e8506a', '#7a1228'], [4, 0.36, 0.5, '#f06a80', '#8c1a32'], [3, 0.16, 0.36, '#ff8a98', '#9c2238']] as const) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rad * 3, [px, py] = [Math.cos(a) * rad * r, Math.sin(a) * rad * r]; oval(c, INK, px, py, r * size + 1.4, r * size * 0.84 + 1.4, a); oval(c, linear(c, px + r * 0.4, py - r * 0.5, px - r * 0.4, py + r * 0.5, lit, '#b82844', deep), px, py, r * size, r * size * 0.84, a) }
  c.lineCap = 'round'; line(c, 'rgba(60,4,20,.8)', r * 0.09, [r * 0.2, -r * 0.12], [0, -r * 0.36, -r * 0.2, -r * 0.06], [-r * 0.12, r * 0.26, r * 0.14, r * 0.12], [r * 0.1, -r * 0.08, -r * 0.04, 0]); c.restore()
}

/** 荊棘王后：枯王死後才開花，裙襬底下全是根 */
export const queen: BossArt = {
  back(c) {
    // 荊棘拱門
    oval(c, radial(c, CX, 250, 300, 'rgba(220,40,80,.32)', 'rgba(160,20,60,.1)', 'rgba(120,0,40,0)'), CX, 250, 300)
    mirror(c, CX, () => {
      vine(c, [276, 724], [330, 300, 196, 92], 15, 17); vine(c, [196, 92], [120, 0, 16, 30], 12, 9); vine(c, [230, 724], [250, 470, 300, 300], 10, 12); vine(c, [300, 300], [312, 150, 230, 40], 8, 10); vine(c, [250, 520], [150, 330, 226, 180], 8, 11); vine(c, [226, 180], [250, 110, 150, 60], 7, 8)
      for (const [x, y, s, q] of [[296, 420, 1, 1.3], [288, 520, 1.1, 0.9], [264, 210, 1, -0.6], [180, 60, 1, -0.9], [300, 260, 0.9, 1.2], [214, 320, 0.9, -1], [250, 610, 1.1, -0.8], [110, 34, 0.9, 0.3], [274, 110, 0.9, 0.9]]) leaf(c, x, y, s, q)
      rose(c, 272, 160, 27, 0.4); rose(c, 292, 356, 23, 1.2); rose(c, 142, 48, 23, 2); rose(c, 262, 586, 21, 0.9)
    }); rose(c, CX, 46, 30)
    // 披風
    folds(c, 17, [CX - 84, CX + 84, 300], [CX - 250, CX + 250, 716], WINE, {seed: 17, rag: 10})
  },
  body(c) {
    // 大裙襬：外層墨綠、中間露出酒紅襯裙
    folds(c, 19, [CX - 56, CX + 56, 470], [CX - 218, CX + 218, 718], GOWN, {seed: 6, rag: 6}); folds(c, 9, [CX - 24, CX + 24, 480], [CX - 86, CX + 86, 714], WINE, {seed: 9, rag: 4})
    mirror(c, CX, () => { band(c, 4, [25, 484], [44, 600, 88, 712]); for (let i = 0; i < 5; i++) curl(c, 58 + i * 17, 556 + i * 34, 0.55 + i * 0.05, -0.35); vine(c, [36, 500], [110, 590, 204, 700], 6, 13); for (const [x, y, q] of [[80, 566, 1.4], [120, 616, 0.4], [160, 664, 1.7]]) leaf(c, x, y, 0.75, q); rose(c, 104, 596, 15, 0.5); rose(c, 178, 676, 18, 1.4) })
    for (const [y, s] of [[560, 0.7], [620, 0.9], [682, 1.05]]) curl(c, CX, y, s)
    // 裙下的根
    const r = dice(4)
    for (let i = 0; i < 9; i++) { const x = CX - 200 + i * 50; rod(c, linear(c, x + 6, 0, x - 6, 0, ...STEM), 7, [x, 706], [x + r.range(-20, 20), 724, x + r.range(-34, 34), 726]) }
    // 馬甲
    part(c, linear(c, CX + 80, 320, CX - 80, 500, '#4f8a72', '#24483c', '#07140f'), 3, [CX - 62, 316], [CX - 92, 362, CX - 66, 410], [CX - 40, 446, CX - 58, 486], [CX, 516, CX + 58, 486], [CX + 40, 446, CX + 66, 410], [CX + 92, 362, CX + 62, 316], [CX, 356, CX - 62, 316]); for (const x of [-34, -17, 0, 17, 34]) line(c, 'rgba(4,14,10,.6)', 2.2, [CX + x * 1.3, 356 + Math.abs(x) * -0.5], [CX + x * 0.8, 440, CX + x * 1.1, 496])
    mirror(c, CX, () => { part(c, linear(c, 76, 330, 4, 400, '#6fae90', '#2f5a4c', '#0d2019'), 2.2, [2, 358], [40, 322, 72, 346], [80, 384, 40, 400], [12, 402, 2, 384]); curl(c, 40, 366, 0.72, 0.2); for (let i = 0; i < 4; i++) line(c, '#e6bf62', 1.8, [2, 412 + i * 18], [13, 420 + i * 18]) }); for (let i = 0; i < 4; i++) studs(c, 2.8, [CX - 14, 420 + i * 18], [CX + 14, 420 + i * 18]); band(c, 4, [CX - 58, 484], [CX, 514, CX + 58, 484]); rose(c, CX, 502, 17, 0.3)
    // 頸與鎖骨
    part(c, linear(c, CX + 60, 280, CX - 60, 360, ...SKIN), 2.2, [CX - 18, 270], [CX + 18, 270], [CX + 22, 304], [CX + 66, 318], [CX, 366, CX - 66, 318], [CX - 22, 304]); mirror(c, CX, () => line(c, 'rgba(90,60,90,.5)', 2.2, [8, 324], [28, 316, 50, 322])); line(c, INK, 5, [CX - 34, 312], [CX, 346, CX + 34, 312]); line(c, '#d9a83c', 2.4, [CX - 34, 312], [CX, 346, CX + 34, 312]); gem(c, CX, 334, 8, '#ff3a5c')
    // 花瓣高領
    mirror(c, CX, () => { for (const [x, y, q, s] of [[82, 300, 1.12, 1.24], [74, 288, 0.84, 1.42], [60, 280, 0.56, 1.5]]) { c.save(); c.translate(x - 12, y + 12); c.rotate(q); c.scale(s, s); part(c, linear(c, 22, -90, -20, 0, '#d84a62', '#8c1c34', '#2e0612'), 2, [-12, 0], [-34, -50, -6, -92], [0, -84], [10, -94], [36, -46, 14, 0]); line(c, 'rgba(255,170,180,.4)', 1.4, [0, -6], [0, -70]); line(c, 'rgba(255,170,180,.28)', 1.2, [6, -6], [16, -44, 9, -78]); c.restore() } })
    // 長髮
    mirror(c, CX, () => { for (let i = 0; i < 6; i++) part(c, linear(c, 90, 140, 30, 420, '#6a5870', '#2a1c30', '#0a0610'), 1.8, [32 + i * 5, 160 + i * 6], [86 + i * 4, 230, 58 + i * 9, 300 + i * 10], [50 + i * 9, 370, 72 + i * 7, 430 - i * 12], [40 + i * 5, 380, 40 + i * 6, 300], [48, 240, 30, 190]) })
    // 臉
    part(c, linear(c, CX + 46, 150, CX - 46, 300, ...SKIN), 2.8, [CX - 46, 204], [CX - 46, 146, CX, 144], [CX + 46, 146, CX + 46, 204], [CX + 42, 250, CX + 18, 278], [CX, 294, CX - 18, 278], [CX - 42, 250, CX - 46, 204])
    mirror(c, CX, () => { part(c, '#1c0a18', 1.8, [7, 220], [22, 200, 42, 206], [36, 226, 7, 220]); line(c, INK, 4, [5, 217], [22, 196, 48, 202]); line(c, INK, 3.4, [8, 200], [24, 184, 42, 188]); poly(c, 'rgba(110,60,100,.32)', [42, 226], [30, 246, 18, 276], [36, 254, 42, 226]); for (const [x, y] of [[24, 228], [26, 240]]) line(c, 'rgba(160,20,50,.8)', 2, [x, y], [x + 1, y + 9]) })
    part(c, linear(c, CX + 7, 0, CX - 7, 0, ...SKIN), 1.3, [CX - 3, 220], [CX + 3, 220], [CX + 7, 240], [CX, 245, CX - 7, 240]); part(c, '#9c1434', 1.8, [CX - 16, 260], [CX - 6, 253, CX, 256], [CX + 6, 253, CX + 16, 258], [CX, 274, CX - 16, 260]); line(c, '#3a0614', 1.6, [CX - 14, 260], [CX, 263, CX + 14, 258])
    // 中分的髮際
    part(c, linear(c, CX + 60, 110, CX - 60, 230, '#7a6680', '#2a1c30', '#0a0610'), 2.6, [CX - 50, 228], [CX - 70, 118, CX, 112], [CX + 70, 118, CX + 50, 228], [CX + 46, 176, CX, 152], [CX - 46, 176, CX - 50, 228]); mirror(c, CX, () => { for (const x of [16, 30, 42]) line(c, 'rgba(230,200,240,.3)', 1.8, [x * 0.4, 146], [x, 142, x + 8, 190]) })
    // 荊棘金冠
    part(c, gold(c, CX + 70, 40, CX - 70, 150), 2.8, [CX - 58, 148], [CX - 86, 84], [CX - 56, 108], [CX - 58, 44], [CX - 30, 98], [CX - 22, 20], [CX, 82], [CX + 22, 20], [CX + 30, 98], [CX + 58, 44], [CX + 56, 108], [CX + 86, 84], [CX + 58, 148], [CX, 122, CX - 58, 148]); mirror(c, CX, () => { vine(c, [60, 136], [30, 112, 2, 120], 5, 6); gem(c, 41, 116, 5, '#ff3a5c'); studs(c, 3, [22, 26], [58, 50], [84, 88]) }); rose(c, CX, 112, 19)
  },
  front(c) {
    // 手臂：長手套與泡袖
    const glove = tones('#7c1c34', '#22040e')
    for (const s of [-1, 1]) { const [ex, ey, hx, hy] = s < 0 ? [CX - 158, 440, CX - 178, 340] : [CX + 156, 452, CX + 92, 520]; rod(c, linear(c, ex, ey - 40, CX + s * 80, ey, ...SKIN), 20, [CX + s * 88, 350], [ex, ey]); rod(c, linear(c, hx + 14, 0, hx - 14, 0, ...glove), 19, [CX + s * 134, 414], [ex, ey], [hx, hy]); band(c, 3, [CX + s * 122, 424], [CX + s * 142, 402]) }
    mirror(c, CX, () => { folds(c, 5, [58, 96, 312], [70, 140, 394], WINE, {seed: 31, rag: 6}); part(c, linear(c, 134, 310, 60, 390, '#4f8a72', '#24483c', '#07140f'), 2.6, [56, 316], [92, 288, 128, 324], [148, 360, 124, 376], [92, 350, 66, 366]); curl(c, 100, 330, 0.7, 0.3); band(c, 3.4, [66, 364], [92, 350, 126, 375]) })
    // 玫瑰權杖
    const x = CX - 184
    rod(c, linear(c, x + 6, 0, x - 6, 0, ...STEM), 11, [x, 722], [x + 6, 460, x, 176]); for (let i = 0; i < 13; i++) { const y = 210 + i * 38, s = i % 2 ? 1 : -1; if (Math.abs(y - 336) > 24) part(c, linear(c, x, y, x + s * 24, y, STEM[1], '#f0e0a8'), 1.6, [x + s * 4, y - 7], [x + s * 25, y - 9], [x + s * 5, y + 9]) } for (const y of [250, 480, 640]) { part(c, gold(c, x + 12, y, x - 12, y + 16), 2, [x - 9, y], [x + 11, y], [x + 11, y + 14], [x - 9, y + 14]) } leaf(c, x + 4, 196, 1.3, 1.1); leaf(c, x - 4, 196, 1.3, -1.1); leaf(c, x + 6, 420, 1, 1); leaf(c, x - 2, 560, 1, -1.1); for (let i = -2; i <= 2; i++) leaf(c, x + i * 9, 164, 0.95, Math.PI + i * -0.55); rose(c, x, 122, 50, 0.3)
    for (let i = 0; i < 4; i++) rod(c, glove[i > 1 ? 1 : 0], 7, [x - 12, 322 + i * 10], [x + 15, 319 + i * 10])
    // 垂著的手，指尖滴血
    for (let i = 0; i < 4; i++) rod(c, linear(c, 0, 520, 0, 566, ...glove), 6, [CX + 84 + i * 6, 522], [CX + 72 + i * 7, 546], [CX + 74 + i * 6, 566 - i * 2]); part(c, linear(c, 0, 566, 0, 600, '#ff5a70', '#8c1226'), 1.2, [CX + 76, 572], [CX + 83, 590, CX + 76, 596], [CX + 69, 590, CX + 76, 572])
  },
  glow(c) {
    mirror(c, CX, () => glow(c, '#ff3060', 24, () => { oval(c, '#ff6a88', 25, 213, 8, 6); oval(c, '#fff0f0', 25, 213, 3.2) }))
    glow(c, '#ff2050', 40, () => { oval(c, 'rgba(255,90,120,.45)', CX - 184, 122, 26); oval(c, 'rgba(255,120,140,.5)', CX, 112, 9) })
    const r = dice(12); for (let i = 0; i < 14; i++) { const [x, y] = [r.range(40, 600), r.range(120, 640)]; glow(c, '#ff4070', 12, () => poly(c, 'rgba(255,110,140,.75)', [x, y - 7], [x + 8, y - 3, x, y + 7], [x - 8, y - 3, x, y - 7])) }
  }
}
