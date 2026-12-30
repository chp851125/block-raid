import {band, curl, fist, folds, gem, gold, INK, iron, part, rod, studs, tones} from '../detail'
import {glow, line, linear, mirror, oval, poly, radial, ring, type Ctx} from '../paint'
import {CX, type BossArt} from './types'
import {candle} from './wisp'

const HABIT = tones('#4c4060', '#140d1c')
const WAX = ['#fff6dc', '#e8c898', '#8a6244'] as const
const HALO = Array.from({length: 9}, (_, i) => { const a = Math.PI * (1.08 + i * 0.105); return [CX + 178 * Math.cos(a), 268 + 178 * Math.sin(a), i === 4 ? 40 : i % 2 ? 46 : 60] })
const cross = (c: Ctx, x: number, y: number, s: number) => part(c, gold(c, x + 14 * s, y - 20 * s, x - 14 * s, y + 24 * s), 1.8, [x - 4 * s, y - 22 * s], [x + 4 * s, y - 22 * s], [x + 5 * s, y - 7 * s], [x + 17 * s, y - 8 * s], [x + 17 * s, y + 2 * s], [x + 5 * s, y + s], [x + 5 * s, y + 28 * s], [x - 5 * s, y + 28 * s], [x - 5 * s, y + s], [x - 17 * s, y + 2 * s], [x - 17 * s, y - 8 * s], [x - 5 * s, y - 7 * s])

/** 蝕燭修女：燭台光輪，臉像蠟一樣往下融 */
export const nun: BossArt = {
  back(c) {
    oval(c, radial(c, CX, 220, 260, 'rgba(255,196,96,.45)', 'rgba(255,120,40,0)'), CX, 220, 260)
    for (const [x, y] of HALO) line(c, INK, 7, [CX, 268], [x, y]), line(c, '#8a5f24', 3.6, [CX, 268], [x, y])
    ring(c, INK, 20, CX, 268, 170, Math.PI * 1.04, Math.PI * 1.96); ring(c, gold(c, CX + 150, 100, CX - 150, 300), 13, CX, 268, 170, Math.PI * 1.05, Math.PI * 1.95); ring(c, 'rgba(90,50,20,.7)', 2, CX, 268, 170, Math.PI * 1.05, Math.PI * 1.95); ring(c, INK, 9, CX, 268, 138, Math.PI * 1.04, Math.PI * 1.96); ring(c, '#c2913c', 5, CX, 268, 138, Math.PI * 1.05, Math.PI * 1.95)
    HALO.forEach(([x, y, h], i) => { part(c, gold(c, x + 16, y - 8, x - 16, y + 8), 2, [x - 16, y - 8], [x + 16, y - 8], [x + 9, y + 8], [x - 9, y + 8]); candle(c, x, y - 6 - h, 20, h, i + 2) })
  },
  body(c) {
    folds(c, 17, [CX - 70, CX + 70, 350], [CX - 216, CX + 216, 716], HABIT, {seed: 11, rag: 8})
    band(c, 5, [CX - 214, 700], [CX - 100, 722, CX, 716], [CX + 100, 722, CX + 214, 700])
    // 聖帶
    part(c, linear(c, CX + 44, 440, CX - 44, 716, '#d04a58', '#8f2434', '#3d0c18'), 2.6, [CX - 32, 420], [CX + 32, 420], [CX + 52, 706], [CX, 722], [CX - 52, 706]); line(c, '#e6bf62', 2.6, [CX - 25, 430], [CX - 43, 700], [CX, 713], [CX + 43, 700], [CX + 25, 430]); for (const [y, s] of [[486, 0.8], [566, 0.95], [652, 1.1]]) cross(c, CX, y, s); curl(c, CX, 530, 0.6); curl(c, CX, 614, 0.7)
    // 肩上的披紗
    folds(c, 13, [CX - 72, CX + 72, 300], [CX - 164, CX + 164, 470], tones('#5b4c70', '#1a1222'), {seed: 5, rag: 14}); band(c, 4, [CX - 164, 470], [CX - 80, 494, CX, 488], [CX + 80, 494, CX + 164, 470])
    // 頭巾
    part(c, linear(c, CX + 110, 130, CX - 100, 400, '#7a688e', '#3d3150', '#140d1c'), 3, [CX - 74, 246], [CX - 90, 140, CX, 128], [CX + 90, 140, CX + 74, 246], [CX + 84, 330, CX + 132, 408], [CX + 60, 396, CX, 408], [CX - 60, 396, CX - 132, 408], [CX - 84, 330, CX - 74, 246]); for (const [a, b, d, e] of [[-76, 260, -110, 396], [-62, 300, -78, 398], [76, 260, 110, 396], [62, 300, 78, 398]]) line(c, 'rgba(8,3,14,.6)', 3, [CX + a, b], [CX + (a + d) / 2 + 6, (b + e) / 2, CX + d, e])
    band(c, 5, [CX - 74, 250], [CX - 90, 142, CX, 130], [CX + 90, 142, CX + 74, 250]); gem(c, CX, 134, 9, '#ff9a3c')
    part(c, linear(c, CX + 60, 170, CX - 60, 380, '#fffaf0', '#d8ccc0', '#7d7080'), 2.6, [CX - 56, 234], [CX - 58, 162, CX, 158], [CX + 58, 162, CX + 56, 234], [CX + 70, 320, CX + 40, 360], [CX, 392, CX - 40, 360], [CX - 70, 320, CX - 56, 234]); for (let i = -3; i <= 3; i++) line(c, 'rgba(60,44,70,.4)', 2, [CX + i * 12, 320], [CX + i * 15, 350, CX + i * 11, 374])
    // 蠟臉：眼窩下垂、蠟淚
    part(c, linear(c, CX + 40, 180, CX - 40, 320, ...WAX), 2.4, [CX - 42, 226], [CX - 42, 178, CX, 176], [CX + 42, 178, CX + 42, 226], [CX + 40, 292, CX + 22, 312], [CX + 18, 340], [CX + 10, 346, CX + 8, 322], [CX, 332, CX - 10, 324], [CX - 14, 352], [CX - 24, 352, CX - 24, 312], [CX - 40, 292, CX - 42, 226])
    mirror(c, CX, () => { part(c, '#1c0a10', 1.8, [7, 238], [18, 214, 36, 226], [38, 246, 26, 252], [10, 250, 7, 238]); line(c, 'rgba(110,64,40,.7)', 3, [6, 216], [22, 198, 40, 216]); part(c, linear(c, 0, 248, 0, 300, '#fff0cc', '#c99a6a'), 1.4, [14, 250], [22, 250], [22, 282], [18, 294, 14, 282]); part(c, linear(c, 0, 246, 0, 276, '#fff0cc', '#c99a6a'), 1.2, [26, 248], [32, 246], [32, 264], [29, 274, 26, 264]) })
    line(c, 'rgba(110,64,40,.7)', 2.4, [CX + 3, 236], [CX + 8, 262], [CX - 4, 266]); part(c, '#5b1420', 1.8, [CX - 16, 292], [CX - 6, 284, CX, 288], [CX + 6, 284, CX + 17, 290], [CX, 302, CX - 16, 292])
    // 念珠
    for (let i = 0; i <= 18; i++) { const t = i / 18, x = CX - 60 + t * 120, y = 366 + Math.sin(t * Math.PI) * 78; oval(c, INK, x, y, 6.4); oval(c, i % 6 ? '#8a5a3c' : '#e6bf62', x, y, 4.8) } cross(c, CX, 470, 0.9)
  },
  front(c) {
    // 寬袖
    mirror(c, CX, s => {
      folds(c, 6, [80, 140, 390], [128, 238, 580], HABIT, {seed: 50 + s, rag: 10}); part(c, linear(c, 226, 390, 80, 500, '#7a688e', '#3d3150', '#140d1c'), 2.8, [80, 382], [150, 378, 208, 440], [242, 476], [232, 520], [160, 500, 86, 450]); band(c, 5, [208, 438], [242, 478], [231, 520]); part(c, linear(c, 230, 440, 190, 500, '#2a1c38', '#0c0712'), 1.6, [212, 446], [238, 478], [230, 508], [214, 480, 212, 446])
    })
    fist(c, CX - 230, 462, 1.3, WAX, 0.4)
    part(c, gold(c, CX - 186, 420, CX - 270, 460), 2.6, [CX - 272, 420], [CX - 226, 436, CX - 180, 420], [CX - 194, 448, CX - 226, 452], [CX - 258, 448, CX - 272, 420]); candle(c, CX - 226, 320, 34, 106, 9); studs(c, 3, [CX - 256, 434], [CX - 226, 442], [CX - 196, 434])
    // 滅燭長桿
    rod(c, linear(c, CX + 222, 0, CX + 236, 0, '#7a4f1c', '#e6bf62', '#7a4f1c'), 9, [CX + 229, 716], [CX + 229, 330]); for (const y of [350, 560, 690]) studs(c, 7, [CX + 229, y]); line(c, INK, 9, [CX + 229, 340], [CX + 232, 230, CX + 268, 236]); line(c, '#d9a83c', 5, [CX + 229, 340], [CX + 232, 230, CX + 268, 236]); part(c, iron(c, CX + 296, 240, CX + 240, 320), 2.6, [CX + 268, 226], [CX + 280, 270, CX + 298, 312], [CX + 268, 326, CX + 238, 312], [CX + 256, 270, CX + 268, 226]); band(c, 3, [CX + 240, 308], [CX + 268, 320, CX + 296, 308]); fist(c, CX + 230, 470, 1.3, WAX, -0.1)
  },
  glow(c) {
    const flame = (x: number, y: number, s: number) => glow(c, '#ff8a2a', 26, () => { poly(c, '#ff9a3c', [x, y - 46 * s], [x + 6 * s, y - 28 * s, x + 16 * s, y - 16 * s], [x + 18 * s, y + 4 * s, x, y + 5 * s], [x - 18 * s, y + 4 * s, x - 14 * s, y - 16 * s], [x - 5 * s, y - 28 * s, x, y - 46 * s]); poly(c, '#fff2b8', [x, y - 27 * s], [x + 11 * s, y - 6 * s, x, y + 2 * s], [x - 11 * s, y - 6 * s, x, y - 27 * s]) })
    for (const [x, y, h] of HALO) flame(x, y - 12 - h, 0.95)
    flame(CX - 226, 312, 1.5); mirror(c, CX, () => glow(c, '#ff5030', 20, () => { oval(c, '#ff9a60', 22, 236, 7, 6); oval(c, '#fff0d0', 22, 236, 3) }))
  }
}
