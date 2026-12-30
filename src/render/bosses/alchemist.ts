import {box, glow, line, linear, mirror, oval, poly} from '../paint'
import {gold, INK, limb, robe, shape} from './parts'
import {CX, type BossArt} from './types'

export const alchemist: BossArt = {
  back(c) {
    // 背著的蒸餾爐
    shape(c, linear(c, 160, 180, 300, 480, '#a8643c', '#4a2418'), 6, [CX - 190, 230], [CX - 130, 170, CX - 70, 230], [CX - 50, 380, CX - 90, 470], [CX - 170, 470], [CX - 210, 380, CX - 190, 230])
    for (const y of [270, 400]) line(c, '#d9a45c', 8, [CX - 202, y], [CX - 130, y + 18, CX - 60, y])
    limb(c, '#b8743c', 15, [CX - 130, 180], [CX - 130, 70], [CX + 60, 40, CX + 150, 120])
    limb(c, '#b8743c', 15, [CX + 150, 120], [CX + 170, 260])
    shape(c, '#c9844c', 4, [CX - 152, 96], [CX - 108, 96], [CX - 108, 122], [CX - 152, 122])
  },
  body(c) {
    robe(c, '#6a5a3c', '#2a2016', 300, 170)
    // 皮圍裙
    shape(c, linear(c, 0, 380, 0, 680, '#8a5636', '#3d2216'), 5, [CX - 54, 360], [CX + 54, 360], [CX + 90, 440], [CX + 100, 660], [CX, 684, CX - 100, 660], [CX - 90, 440])
    for (const [x, y, r, q] of [[-40, 520, 17, '#2a1810'], [36, 600, 22, '#2a1810'], [50, 470, 11, '#7ad050'], [-54, 620, 13, '#7ad050']] as const) oval(c, q, CX + x, y, r, r * 0.7)
    shape(c, '#3d2a1e', 4, [CX - 100, 440], [CX + 100, 440], [CX + 102, 466], [CX - 102, 466])
    for (const [i, q] of ['#e0503c', '#58c0e8', '#b060e0', '#70d060'].entries()) {
      const x = CX - 75 + i * 50
      box(c, INK, x - 13, 452, 26, 46, 7)
      box(c, q, x - 9, 466, 18, 28, 5)
      box(c, '#c9a878', x - 7, 446, 14, 11, 2)
    }
    // 頭：蓬髮、護目鏡、大鬍子
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.02 + i * 0.12)
      shape(c, '#d9d0c4', 4, [CX + 52 * Math.cos(a - 0.2), 214 + 58 * Math.sin(a - 0.2)], [CX + 118 * Math.cos(a), 206 + 118 * Math.sin(a)], [CX + 52 * Math.cos(a + 0.2), 214 + 58 * Math.sin(a + 0.2)])
    }
    shape(c, linear(c, 260, 150, 380, 320, '#e0b890', '#8f6444'), 5, [CX - 60, 210], [CX - 58, 150, CX, 148], [CX + 58, 150, CX + 60, 210], [CX + 56, 290, CX, 316], [CX - 56, 290, CX - 60, 210])
    shape(c, linear(c, 0, 260, 0, 420, '#efe8dc', '#9c9184'), 5, [CX - 60, 246], [CX - 30, 274, CX, 262], [CX + 30, 274, CX + 60, 246], [CX + 74, 340, CX + 30, 380], [CX + 14, 360], [CX, 420], [CX - 16, 362], [CX - 34, 384], [CX - 74, 340, CX - 60, 246])
    shape(c, '#5b1a20', 4, [CX - 32, 288], [CX, 298, CX + 32, 288], [CX + 18, 318, CX, 320], [CX - 18, 318, CX - 32, 288])
    line(c, '#fff', 6, [CX - 24, 295], [CX, 303, CX + 24, 295])
    box(c, INK, CX - 68, 196, 136, 18, 4)
    mirror(c, CX, () => {
      oval(c, INK, 30, 208, 33)
      oval(c, gold(c, 180, 240), 30, 208, 28)
      oval(c, '#17301f', 30, 208, 20)
    })
    shape(c, linear(c, 0, 234, 0, 270, '#eec8a0', '#a87450'), 4, [CX - 11, 226], [CX + 11, 226], [CX + 17, 258], [CX, 266, CX - 17, 258])
  },
  front(c) {
    limb(c, '#5b4c32', 34, [CX - 100, 380], [CX - 196, 410], [CX - 204, 300])
    limb(c, '#5b4c32', 34, [CX + 100, 380], [CX + 190, 430], [CX + 206, 350])
    const flask = (x: number, y: number, s: number, q: string, d: string) => {
      shape(c, 'rgba(220,240,235,.35)', 6, [x - 15 * s, y - 90 * s], [x + 15 * s, y - 90 * s], [x + 15 * s, y - 40 * s], [x + 58 * s, y + 30 * s], [x + 50 * s, y + 46 * s, x, y + 46 * s], [x - 50 * s, y + 46 * s, x - 58 * s, y + 30 * s], [x - 15 * s, y - 40 * s])
      poly(c, linear(c, 0, y - 20 * s, 0, y + 46 * s, q, d), [x - 28 * s, y - 12 * s], [x, y - 22 * s, x + 28 * s, y - 12 * s], [x + 50 * s, y + 28 * s], [x + 44 * s, y + 40 * s, x, y + 40 * s], [x - 44 * s, y + 40 * s, x - 50 * s, y + 28 * s])
      line(c, 'rgba(255,255,255,.7)', 5, [x - 22 * s, y - 10 * s], [x - 42 * s, y + 22 * s])
    }
    flask(CX - 206, 236, 1.05, '#ff9a4a', '#c02a1c')
    flask(CX + 210, 286, 0.95, '#a8f070', '#2c8a4a')
  },
  glow(c) {
    mirror(c, CX, () => glow(c, '#80ff60', 22, () => oval(c, '#d0ffa0', 30, 208, 11)))
    glow(c, '#ff7a30', 26, () => {
      for (const [x, y, r] of [[-214, 130, 9], [-196, 104, 6], [-220, 84, 4]]) oval(c, 'rgba(255,170,90,.8)', CX + x, y, r)
      oval(c, 'rgba(255,150,70,.4)', CX - 206, 254, 38, 22)
      oval(c, 'rgba(255,140,60,.5)', CX - 130, 440, 22, 14)
    })
    glow(c, '#80ff60', 22, () => {
      for (const [x, y, r] of [[206, 184, 8], [220, 160, 5], [204, 140, 4]]) oval(c, 'rgba(170,255,120,.8)', CX + x, y, r)
    })
  }
}
