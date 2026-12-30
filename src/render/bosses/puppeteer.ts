import {band, curl, folds, gem, gold, INK, part, rod, studs, tones, type Tones} from '../detail'
import {glow, line, linear, mirror, oval, poly, radial, type Ctx} from '../paint'
import {CX, type BossArt} from './types'

const TEAL = tones('#2f7a80', '#08222a')
const PLUM = tones('#7a2c5c', '#240a1e')
const BONE: Tones = ['#fff8ea', '#dcc8ac', '#7e6450']
const WOOD: Tones = ['#d8a068', '#8a5432', '#341a10']

/** 手指細長、關節分明的手，手指朝下吊著線 */
const hand = (c: Ctx, x: number, y: number, s: number) => {
  c.save(); c.translate(x, y); c.scale(s, s)
  for (let i = 0; i < 4; i++) { const a = -15 + i * 10; rod(c, linear(c, a + 4, 0, a - 4, 0, ...BONE), 5.4, [a, 6], [a * 1.4, 22], [a * 1.3, 42]); oval(c, 'rgba(110,80,60,.5)', a * 1.4, 22, 3) }
  rod(c, linear(c, 20, 0, 10, 0, ...BONE), 5.4, [14, 0], [26, 10], [24, 24]); part(c, linear(c, 16, -14, -16, 12, ...BONE), 2, [-18, -10], [0, -18, 17, -10], [22, 4, 14, 14], [-16, 14], [-22, 2, -18, -10]); c.restore()
}
/** 吊著的木偶：木關節、鈕扣眼 */
function doll(c: Ctx, x: number, y: number, s: number, tilt: number, cloth: Tones, crown: boolean) {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s)
  const wood = (a: number, b: number) => linear(c, a, 0, b, 0, ...WOOD)
  for (const [k, a, b, d, e] of [[-1, -44, 58, -56, 104], [1, 46, 44, 66, 6]]) { rod(c, wood(12, -12), 9, [k * 20, 16], [a, b]); rod(c, wood(12, -12), 8, [a, b], [d, e]); studs(c, 5, [a, b]); oval(c, INK, d, e, 9); oval(c, WOOD[0], d, e, 7) }
  for (const [k, a, b, d, e] of [[-1, -20, 142, -10, 188], [1, 24, 136, 40, 180]]) { rod(c, wood(12, -12), 10, [k * 12, 88], [a, b]); rod(c, wood(12, -12), 9, [a, b], [d, e]); studs(c, 5, [a, b]); part(c, '#2a1820', 2, [d - 9, e - 4], [d + 9, e - 4], [d + 16 * k + 4, e + 12], [d - 10, e + 12]) }
  folds(c, 7, [-20, 20, 62], [-38, 38, 112], cloth, {seed: 5, rag: 12, w: 1.8}); part(c, linear(c, 26, 0, -26, 80, ...cloth), 2.4, [-24, 8], [0, 2, 24, 8], [18, 44], [23, 74], [0, 82, -23, 74], [-18, 44]); studs(c, 3, [0, 24], [0, 42], [0, 60])
  for (let i = -3; i <= 3; i++) part(c, linear(c, 0, 0, 0, 22, '#fff8ea', '#a8988c'), 1.3, [i * 8 - 6, 2], [i * 8 + 6, 2], [i * 9.5 + 5, 19 - Math.abs(i)], [i * 9.5 - 5, 19 - Math.abs(i)])
  part(c, linear(c, 28, -60, -28, 0, '#ffe4c0', '#d8a878', '#74482c'), 2.4, [-27, -30], [-27, -62, 0, -62], [27, -62, 27, -30], [27, -2, 0, 2], [-27, -2, -27, -30]); for (const k of [-1, 1]) { oval(c, INK, k * 11, -32, 7); oval(c, '#3a2430', k * 11, -32, 5.4); line(c, '#f0dcc0', 1.4, [k * 11 - 3, -35], [k * 11 + 3, -29]); line(c, '#f0dcc0', 1.4, [k * 11 + 3, -35], [k * 11 - 3, -29]); oval(c, 'rgba(220,70,70,.55)', k * 17, -19, 5, 3.6); line(c, 'rgba(70,30,20,.8)', 2, [k * 9, -14], [k * 9, 0]) } line(c, INK, 2.6, [-11, -13], [0, -7, 11, -13])
  if (crown) part(c, gold(c, 20, -80, -20, -54), 2, [-20, -54], [-25, -78], [-9, -66], [0, -86], [9, -66], [25, -78], [20, -54], [0, -60, -20, -54])
  else { part(c, linear(c, 20, -96, -20, -50, ...cloth), 2, [-26, -46], [-24, -78, 12, -104], [10, -76, 26, -46], [0, -58, -26, -46]); studs(c, 5, [12, -104]) }
  c.restore()
}

/** 懸絲偶師：笑臉面具、菱格戲服，雙手各吊一具木偶 */
export const puppeteer: BossArt = {
  back(c) {
    // 戲台布幕
    part(c, linear(c, 0, 30, 0, 720, '#3a1024', '#1c0814'), 3, [CX - 226, 30], [CX + 226, 30], [CX + 226, 716], [CX - 226, 716]); mirror(c, CX, s => { folds(c, 8, [110, 300, 34], [196, 306, 716], PLUM, {seed: 14 + s, rag: 6}); for (const [ink, w] of [[INK, 14], [gold(c, 300, 0, 170, 0), 9]] as const) line(c, ink, w, [168, 424], [240, 446, 306, 420]); part(c, gold(c, 200, 430, 170, 480), 2, [170, 430], [188, 430], [194, 476], [164, 476]) })
    for (let i = 0; i < 7; i++) { const x = CX - 264 + i * 88; part(c, linear(c, 0, 20, 0, 120, '#c04a80', '#7a2c5c', '#2a0c20'), 2.6, [x - 46, 26], [x + 46, 26], [x + 44, 110, x, 118], [x - 44, 110, x - 46, 26]); band(c, 3.4, [x - 43, 60], [x - 36, 104, x, 112], [x + 36, 104, x + 43, 60]); studs(c, 5, [x, 122]) } part(c, gold(c, 0, 8, 0, 34), 3, [8, 10], [632, 10], [632, 32], [8, 32]); for (let i = 0; i < 12; i++) studs(c, 3.4, [34 + i * 52, 21])
    oval(c, radial(c, CX, 300, 210, 'rgba(255,220,170,.36)', 'rgba(255,200,150,0)'), CX, 300, 210)
  },
  body(c) {
    // 高蹺般的細腿
    mirror(c, CX, s => { const cloth = s > 0 ? TEAL : PLUM; part(c, linear(c, 58, 500, 6, 680, ...cloth), 2.6, [4, 500], [62, 500], [58, 600, 46, 676], [18, 676], [10, 600, 4, 500]); for (let i = 0; i < 4; i++) part(c, i % 2 ? '#e8d4a8' : '#1c0f1c', 1.4, [32, 526 + i * 36], [44 - i * 2, 545 + i * 36], [32, 564 + i * 36], [20 + i, 545 + i * 36]); part(c, linear(c, 60, 670, 10, 722, '#5a4458', '#22141f', '#0a060a'), 2.6, [16, 672], [50, 672], [56, 700], [98, 700, 104, 682], [110, 716, 84, 722], [12, 722]); band(c, 3, [16, 678], [50, 678]); studs(c, 6, [104, 682]) })
    // 菱格戲服
    mirror(c, CX, s => folds(c, 5, [6, 76, 440], [10, 150, 590], s > 0 ? PLUM : TEAL, {seed: 22 + s, rag: 22})); const torso = [[CX - 74, 300], [CX, 282, CX + 74, 300], [CX + 88, 360, CX + 56, 450], [CX, 474, CX - 56, 450], [CX - 88, 360, CX - 74, 300]]
    part(c, linear(c, CX + 80, 290, CX - 80, 460, '#58a4a8', '#2a686e', '#0a2a32'), 3, ...torso); c.save(); c.beginPath(); c.moveTo(CX - 72, 302); c.quadraticCurveTo(CX, 286, CX + 72, 302); c.quadraticCurveTo(CX + 85, 360, CX + 54, 447); c.quadraticCurveTo(CX, 470, CX - 54, 447); c.quadraticCurveTo(CX - 85, 360, CX - 72, 302); c.clip()
    for (let j = 0; j < 6; j++) for (let i = -3; i <= 3; i++) { const [x, y] = [CX + i * 34 + (j % 2) * 17, 296 + j * 32]; part(c, linear(c, x + 14, y - 20, x - 14, y + 20, ...((i + j) % 3 ? PLUM : (['#fff0c8', '#d9b878', '#7a5a34'] as const))), 1.4, [x, y - 31], [x + 16, y], [x, y + 31], [x - 16, y]) } c.restore(); studs(c, 6, [CX, 350], [CX, 384], [CX, 418]); part(c, linear(c, 0, 444, 0, 476, '#4a2c30', '#180c10'), 2.6, [CX - 62, 442], [CX, 462, CX + 62, 442], [CX + 64, 466], [CX, 488, CX - 64, 466]); part(c, gold(c, CX + 20, 450, CX - 20, 492), 2.2, [CX - 20, 456], [CX + 20, 456], [CX + 16, 490], [CX - 16, 490]); curl(c, CX, 476, 0.5)
    // 三層荷葉領
    for (const [n, w, y, l] of [[11, 118, 312, 40], [10, 98, 300, 34], [9, 78, 290, 28]]) for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * 2 - 1, x = CX + t * w, q = y - Math.abs(t) * 12; c.save(); c.translate(x, q); c.rotate(-t * 0.7); part(c, linear(c, 12, 0, -12, l, '#ffffff', '#e0d2c4', '#8a7478'), 1.6, [-10, -6], [10, -6], [17, l * 0.7], [0, l * 1.25, -17, l * 0.7]); line(c, '#b03a68', 2, [-15, l * 0.72], [0, l * 1.18, 15, l * 0.72]); c.restore() }
    // 三角小丑帽
    part(c, linear(c, CX + 60, 60, CX - 60, 190, ...PLUM), 3, [CX - 58, 184], [CX - 70, 110, CX - 124, 112], [CX - 168, 120, CX - 172, 176], [CX - 196, 60, CX - 96, 58], [CX - 40, 62, CX, 100], [CX, 170]); part(c, linear(c, CX + 170, 60, CX, 190, ...TEAL), 3, [CX + 58, 184], [CX + 70, 110, CX + 124, 112], [CX + 168, 120, CX + 172, 176], [CX + 196, 60, CX + 96, 58], [CX + 40, 62, CX, 100], [CX, 170]); part(c, linear(c, CX + 40, 20, CX - 40, 150, '#fff0c8', '#d9b878', '#7a5a34'), 3, [CX - 44, 160], [CX - 42, 90, CX - 8, 46], [CX + 6, 30, CX + 30, 34], [CX + 14, 60, CX + 28, 90], [CX + 44, 120, CX + 44, 160]); for (const [x, y] of [[-172, 182], [172, 182], [32, 38]]) { oval(c, INK, CX + x, y, 14); oval(c, gold(c, CX + x + 10, y - 10, CX + x - 10, y + 10), CX + x, y, 12); line(c, INK, 2.6, [CX + x - 7, y + 4], [CX + x + 7, y + 4]); oval(c, INK, CX + x, y + 5, 2.6) }
    // 笑臉面具：半邊彩繪
    part(c, linear(c, CX + 54, 150, CX - 54, 300, ...BONE), 3, [CX - 52, 194], [CX - 52, 146, CX, 144], [CX + 52, 146, CX + 52, 194], [CX + 54, 244, CX + 24, 278], [CX, 298, CX - 24, 278], [CX - 54, 244, CX - 52, 194]); part(c, 'rgba(160,44,96,.82)', 1, [CX + 8, 214], [CX + 26, 160], [CX + 46, 212], [CX + 28, 262]); part(c, 'rgba(38,110,118,.82)', 1, [CX - 8, 214], [CX - 26, 160], [CX - 46, 212], [CX - 28, 262])
    mirror(c, CX, () => { part(c, '#14080f', 2, [9, 216], [26, 190, 45, 210], [28, 206, 9, 216]); part(c, '#14080f', 1.6, [10, 216], [28, 204, 44, 212], [32, 228, 10, 216]); line(c, INK, 3.4, [9, 192], [26, 172, 44, 186]) }); part(c, linear(c, CX + 8, 0, CX - 8, 0, ...BONE), 1.4, [CX - 4, 208], [CX + 4, 208], [CX + 10, 236], [CX, 244, CX - 10, 236]); part(c, '#1c060e', 2.4, [CX - 38, 240], [CX - 20, 254, CX, 254], [CX + 20, 254, CX + 38, 240], [CX + 30, 276, CX, 280], [CX - 30, 276, CX - 38, 240]); for (let i = -4; i <= 4; i++) part(c, '#fff8e4', 1, [CX + i * 7 - 3.2, 254 - Math.abs(i) * 1.6], [CX + i * 7 + 3.2, 254 - Math.abs(i) * 1.6], [CX + i * 7 + 2.6, 270 - Math.abs(i) * 2.4], [CX + i * 7 - 2.6, 270 - Math.abs(i) * 2.4]); line(c, INK, 2, [CX + 38, 240], [CX + 45, 234]); line(c, INK, 2, [CX - 38, 240], [CX - 45, 234]); band(c, 4, [CX - 50, 168], [CX, 140, CX + 50, 168]); gem(c, CX, 154, 7, '#50e8e0')
  },
  front(c) {
    // 高舉的雙臂與控制木架
    mirror(c, CX, s => {
      const cloth = s > 0 ? PLUM : TEAL
      rod(c, linear(c, 190, 280, 90, 360, ...cloth), 32, [82, 328], [168, 336]); rod(c, linear(c, 230, 230, 170, 340, ...cloth), 26, [168, 336], [214, 254]); part(c, linear(c, 0, 220, 0, 262, '#ffffff', '#b8a49c'), 2, [186, 246], [214, 222, 244, 244], [246, 268], [216, 252, 184, 270]); studs(c, 6, [168, 336])
      part(c, linear(c, 130, 296, 66, 370, ...cloth), 2.6, [62, 310], [96, 284, 128, 310], [140, 350, 108, 366], [80, 356, 62, 310]); band(c, 3.4, [76, 350], [104, 366, 130, 342])
      rod(c, linear(c, 0, 264, 0, 280, ...WOOD), 10, [156, 262], [290, 282]); rod(c, linear(c, 236, 0, 212, 0, ...WOOD), 9, [232, 238], [214, 306]); studs(c, 5, [223, 272]); hand(c, 220, 216, 1.12)
    })
    // 懸絲
    const threads: number[][] = [[30, 284, 29, 574], [97, 306, 99, 398], [164, 264, 156, 488], [610, 284, 611, 480], [543, 306, 547, 384], [476, 264, 501, 588]]
    doll(c, 92, 480, 0.98, 0.08, TEAL, true); doll(c, 546, 484, 0.98, -0.1, PLUM, false)
    for (const [a, b, d, e] of threads) { line(c, 'rgba(10,4,12,.5)', 3.4, [a, b], [d, e]); line(c, 'rgba(255,250,235,.9)', 1.5, [a, b], [d, e]) }
  },
  glow(c) {
    mirror(c, CX, () => glow(c, '#50f0e8', 24, () => { oval(c, '#8cfff4', 27, 214, 8, 5); oval(c, '#ffffff', 27, 214, 3) }))
    for (const [x, y] of [[82, 448], [103, 449], [534, 454], [555, 452]]) glow(c, '#50f0e8', 14, () => oval(c, 'rgba(140,255,244,.8)', x, y, 3.4))
    glow(c, '#50f0e8', 12, () => { for (const [x, y] of [[CX - 288, 284], [CX - 158, 264], [CX + 288, 284], [CX + 158, 264]]) poly(c, 'rgba(140,255,244,.7)', [x, y - 6], [x + 5, y], [x, y + 6], [x - 5, y]) })
  }
}
