import {band, curl, folds, gem, gold, INK, part, rod, studs, tones} from '../detail'
import {dice, glow, line, linear, mirror, oval, poly, radial, ring, type Ctx} from '../paint'
import {CX, type BossArt} from './types'

const VEIL = tones('#a996d4', '#3a2c66')
/** 蠟燭：會流的蠟淚 */
export function candle(c: Ctx, x: number, y: number, w: number, h: number, seed = 1) {
  const r = dice(seed * 77 + 5)
  part(c, linear(c, x + w / 2, 0, x - w / 2, 0, '#fffbe8', '#f0d8a8', '#a8845c'), 2, [x - w / 2, y + 4], [x - w * 0.3, y - 3], [x + w * 0.1, y + 2], [x + w / 2, y - 2], [x + w / 2, y + h], [x - w / 2, y + h])
  for (let i = 0; i < 4; i++) { const a = x - w / 2 + (i + 0.5) * (w / 4), len = h * r.range(0.2, 0.62); line(c, 'rgba(120,84,50,.5)', w * 0.24, [a - 1, y + 5], [a - 1, y + len + 2]); c.lineCap = 'round'; line(c, '#fff3d0', w * 0.17, [a, y + 3], [a, y + len]); c.lineCap = 'butt' }
  line(c, INK, 2.4, [x, y], [x + 1, y - 8])
}

/** 燭火幽魂：頭頂一叢融蠟，雙手捧著燭台 */
export const wisp: BossArt = {
  floats: true,
  back(c) {
    oval(c, radial(c, CX, 330, 300, 'rgba(255,196,96,.45)', 'rgba(255,120,60,.14)', 'rgba(255,90,40,0)'), CX, 330, 300)
    c.globalAlpha = 0.6; folds(c, 9, [CX - 90, CX + 90, 330], [CX - 210, CX + 210, 670], tones('#6d5aa8', '#241a48'), {seed: 31, rag: 56}); c.globalAlpha = 1
  },
  body(c) {
    c.globalAlpha = 0.94
    folds(c, 13, [CX - 76, CX + 76, 300], [CX - 158, CX + 158, 640], VEIL, {seed: 8, rag: 64})
    folds(c, 11, [CX - 70, CX + 70, 290], [CX - 142, CX + 142, 450], VEIL, {seed: 21, rag: 30})
    c.globalAlpha = 1
    band(c, 4, [CX - 96, 326], [CX, 380, CX + 96, 326]); gem(c, CX, 352, 11, '#ff9a3c'); studs(c, 3, [CX - 52, 342], [CX + 52, 342], [CX - 28, 350], [CX + 28, 350])
    // 兜帽
    part(c, linear(c, CX + 110, 110, CX - 110, 320, ...VEIL), 3, [CX - 92, 278], [CX - 122, 150, CX - 40, 108], [CX, 90, CX + 40, 108], [CX + 122, 150, CX + 92, 278], [CX + 84, 322, CX, 348], [CX - 84, 322, CX - 92, 278])
    for (const [a, b, d, e] of [[-96, 230, -68, 150], [-86, 290, -78, 250], [96, 230, 66, 148], [88, 290, 78, 250], [-20, 118, -50, 150], [28, 118, 54, 146]]) line(c, 'rgba(26,14,60,.55)', 3, [CX + a, b], [CX + (a + d) / 2 + 4, (b + e) / 2, CX + d, e])
    part(c, radial(c, CX, 230, 100, '#3a2458', '#0e0820'), 3, [CX - 64, 266], [CX - 76, 158, CX, 142], [CX + 76, 158, CX + 64, 266], [CX + 50, 306, CX, 320], [CX - 50, 306, CX - 64, 266])
    band(c, 4.4, [CX - 65, 267], [CX - 78, 157, CX, 140], [CX + 78, 157, CX + 65, 267], [CX + 51, 308, CX, 322], [CX - 51, 308, CX - 65, 267])
    // 帽影裡的臉：凹陷的頰與哭喪的嘴
    part(c, linear(c, CX + 40, 170, CX - 40, 300, '#d8ccf4', '#8272b8', '#3a2c66'), 2, [CX - 44, 210], [CX - 40, 168, CX, 166], [CX + 40, 168, CX + 44, 210], [CX + 36, 270, CX, 302], [CX - 36, 270, CX - 44, 210])
    mirror(c, CX, () => { part(c, '#150c2a', 1.8, [8, 218], [20, 194, 38, 206], [38, 232, 22, 236], [8, 234, 8, 218]); line(c, 'rgba(40,24,80,.7)', 3, [8, 200], [22, 186, 40, 196]); poly(c, 'rgba(40,24,80,.4)', [36, 236], [24, 254, 18, 282], [36, 262, 36, 236]) })
    part(c, '#150c2a', 1.8, [CX - 13, 262], [CX, 248, CX + 13, 262], [CX + 10, 288, CX, 291], [CX - 10, 288, CX - 13, 262]); poly(c, 'rgba(30,18,64,.7)', [CX - 3, 232], [CX + 3, 232], [CX + 6, 243], [CX - 6, 243])
    // 頭頂蠟燭叢與王冠般的蠟座
    for (const [x, y, w, h] of [[-52, 88, 17, 46], [52, 84, 17, 50], [-29, 66, 21, 62], [30, 62, 21, 66], [0, 56, 27, 70]]) candle(c, CX + x, y, w, h, x + 90)
    part(c, gold(c, CX + 74, 110, CX - 74, 146), 2.4, [CX - 72, 118], [CX - 48, 128], [CX - 36, 108], [CX - 18, 126], [CX, 104], [CX + 18, 126], [CX + 36, 108], [CX + 48, 128], [CX + 72, 118], [CX + 62, 150], [CX, 134, CX - 62, 150]); gem(c, CX, 126, 6, '#ff9a3c')
  },
  front(c) {
    mirror(c, CX, s => {
      folds(c, 5, [70, 112, 330], [116, 222, 430], VEIL, {seed: 40 + s, rag: 34})
      part(c, linear(c, 230, 330, 100, 420, ...VEIL), 2.6, [74, 324], [130, 330, 186, 372], [212, 366], [232, 396], [180, 436, 92, 386])
      // 修長的幽靈手指
      for (let i = 0; i < 4; i++) rod(c, linear(c, 0, 350, 0, 400, '#e6dcfa', '#8272b8'), 6, [204 + i * 7, 392 - i * 3], [212 + i * 7, 372], [204 + i * 6, 354])
      // 燭台
      rod(c, gold(c, 224, 0, 208, 0), 8, [215, 420], [215, 348]); part(c, gold(c, 250, 330, 180, 356), 2.4, [172, 330], [215, 342, 258, 330], [248, 352, 215, 356], [182, 352, 172, 330]); curl(c, 215, 392, 0.7); studs(c, 5, [215, 424])
      ring(c, '#d9a83c', 3, 268, 344, 9)
      candle(c, 215, 254, 32, 80, 3 + s)
    })
  },
  glow(c) {
    const flame = (x: number, y: number, s: number) => glow(c, '#ff8a2a', 36, () => {
      poly(c, '#ff9a3c', [x, y - 74 * s], [x + 10 * s, y - 44 * s, x + 24 * s, y - 26 * s], [x + 28 * s, y + 4 * s, x, y + 8 * s], [x - 28 * s, y + 4 * s, x - 22 * s, y - 24 * s], [x - 8 * s, y - 40 * s, x, y - 74 * s])
      poly(c, '#fff2b8', [x, y - 44 * s], [x + 17 * s, y - 10 * s, x, y + 4 * s], [x - 17 * s, y - 10 * s, x, y - 44 * s])
    })
    for (const [x, y, s] of [[-52, 80, 0.4], [52, 76, 0.4], [-29, 58, 0.48], [30, 54, 0.48], [0, 48, 0.62], [-215, 246, 0.9], [215, 246, 0.9]]) flame(CX + x, y, s)
    mirror(c, CX, () => glow(c, '#ffb04a', 24, () => { oval(c, '#ffd070', 23, 217, 9, 8); oval(c, '#fffbe0', 23, 217, 4) }))
  }
}
