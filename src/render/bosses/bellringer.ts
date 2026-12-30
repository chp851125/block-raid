import {box, glow, line, linear, mirror, oval, poly} from '../paint'
import {gold, INK, limb, robe, shape} from './parts'
import {CX, type BossArt} from './types'

export const bellringer: BossArt = {
  back(c) {
    // 背上的木架與三口小鐘
    limb(c, '#5b3d2a', 16, [CX - 170, 420], [CX - 170, 80])
    limb(c, '#5b3d2a', 16, [CX + 170, 420], [CX + 170, 80])
    limb(c, '#6d4a33', 18, [CX - 214, 92], [CX + 214, 92])
    for (const [x, s] of [[-150, 0.8], [150, 0.8], [0, 0.6]]) {
      const y = 106
      shape(c, gold(c, y, y + 90), 5, [CX + x - 16 * s, y], [CX + x + 16 * s, y], [CX + x + 30 * s, y + 60 * s, CX + x + 44 * s, y + 88 * s], [CX + x - 44 * s, y + 88 * s], [CX + x - 30 * s, y + 60 * s, CX + x - 16 * s, y])
      oval(c, INK, CX + x, y + 94 * s, 9 * s)
    }
  },
  body(c) {
    robe(c, '#58603e', '#1f2418', 320, 190)
    for (const [x, y, s] of [[-70, 600, 20], [54, 540, 16], [90, 650, 22]]) {
      line(c, 'rgba(200,190,130,.5)', 3, [CX + x - s, y - s], [CX + x + s, y - s], [CX + x + s, y + s], [CX + x - s, y + s], [CX + x - s, y - s])
    }
    shape(c, '#3d2a1e', 4, [CX - 92, 500], [CX + 92, 500], [CX + 94, 528], [CX - 94, 528])
    for (let i = -1; i <= 1; i++) shape(c, '#8fae6a', 3, [CX + i * 50 - 11, 530], [CX + i * 50 + 11, 530], [CX + i * 50 + 15, 570], [CX + i * 50 - 15, 570])
    // 兜帽與鳥嘴面具
    shape(c, linear(c, 230, 150, 410, 400, '#6b7448', '#282e1c'), 6, [CX - 88, 270], [CX - 96, 150, CX, 140], [CX + 96, 150, CX + 88, 270], [CX + 130, 350, CX + 110, 390], [CX, 420, CX - 110, 390], [CX - 130, 350, CX - 88, 270])
    poly(c, INK, [CX - 60, 260], [CX - 66, 176, CX, 168], [CX + 66, 176, CX + 60, 260], [CX + 50, 330, CX, 340], [CX - 50, 330, CX - 60, 260])
    shape(c, linear(c, 200, 200, 370, 400, '#e9dcb8', '#8a744e'), 5, [CX - 50, 220], [CX, 184, CX + 50, 220], [CX + 46, 280, CX + 14, 310], [CX - 40, 400, CX - 96, 424], [CX - 70, 340, CX - 46, 296], [CX - 56, 260, CX - 50, 220])
    line(c, '#7a6340', 4, [CX - 30, 300], [CX - 50, 360, CX - 84, 412])
    for (const [x, y] of [[-34, 330], [-50, 360], [-64, 386]]) oval(c, '#5b4a30', CX + x + 14, y, 4)
    mirror(c, CX, () => {
      oval(c, INK, 25, 240, 22)
      oval(c, '#c2913c', 25, 240, 18)
      oval(c, '#1c2a1c', 25, 240, 13)
    })
    shape(c, '#2b2620', 5, [CX - 120, 160], [CX, 128, CX + 120, 160], [CX, 188, CX - 120, 160])
    shape(c, '#38322a', 5, [CX - 62, 152], [CX - 56, 56], [CX, 44, CX + 56, 56], [CX + 62, 152], [CX, 168, CX - 62, 152])
    box(c, '#8f2630', CX - 60, 128, 120, 16, 2)
  },
  front(c) {
    limb(c, '#4a5134', 34, [CX - 100, 380], [CX - 190, 430], [CX - 214, 360])
    limb(c, '#4a5134', 34, [CX + 100, 380], [CX + 180, 450], [CX + 170, 520])
    // 手搖大鐘
    box(c, INK, CX - 230, 280, 32, 76, 5)
    box(c, '#6d4a33', CX - 225, 284, 22, 70, 4)
    shape(c, gold(c, 340, 500), 6, [CX - 240, 352], [CX - 188, 352], [CX - 168, 440, CX - 138, 486], [CX - 290, 486], [CX - 260, 440, CX - 240, 352])
    line(c, '#8a5f24', 6, [CX - 270, 462], [CX - 158, 462])
    oval(c, INK, CX - 214, 496, 17)
    oval(c, '#8a5f24', CX - 214, 494, 12)
    // 香爐
    line(c, '#c9a868', 4, [CX + 170, 530], [CX + 176, 610])
    oval(c, INK, CX + 177, 636, 34, 30)
    oval(c, gold(c, 600, 670), CX + 177, 636, 28, 24)
  },
  glow(c) {
    mirror(c, CX, () => glow(c, '#9aff60', 24, () => oval(c, '#dcff9a', 25, 240, 9)))
    glow(c, '#9aff60', 30, () => {
      oval(c, 'rgba(170,255,110,.55)', CX + 177, 594, 20, 12)
      oval(c, 'rgba(170,255,110,.35)', CX + 190, 560, 26, 14)
      oval(c, 'rgba(170,255,110,.22)', CX + 172, 520, 32, 16)
    })
  }
}
