import {box, line, linear, mirror, oval, poly} from '../paint'
import {eyes, gold, INK, limb, shape, steel} from './parts'
import {CX, type BossArt} from './types'

export const warden: BossArt = {
  body(c) {
    mirror(c, CX, () => {
      shape(c, steel(c, 540, 720), 6, [18, 540], [120, 530], [128, 640], [146, 720], [16, 720], [26, 640])
      shape(c, gold(c, 590, 640), 4, [40, 606], [80, 580], [116, 604], [80, 640])
    })
    // 門板一樣的胸甲
    shape(c, steel(c, 260, 580), 7, [CX - 130, 290], [CX, 240, CX + 130, 290], [CX + 162, 430, CX + 126, 570], [CX, 600, CX - 126, 570], [CX - 162, 430, CX - 130, 290])
    for (const x of [-84, -28, 28, 84]) line(c, 'rgba(0,0,0,.4)', 6, [CX + x, 300], [CX + x * 1.06, 570])
    for (const y of [360, 500]) {
      shape(c, '#3d3848', 4, [CX - 142, y - 13], [CX + 142, y - 13], [CX + 142, y + 13], [CX - 142, y + 13])
      for (let i = -3; i <= 3; i++) oval(c, '#c9a868', CX + i * 40, y, 6)
    }
    // 鑰匙孔
    shape(c, gold(c, 390, 470), 5, [CX - 34, 392], [CX + 34, 392], [CX + 40, 470], [CX - 40, 470])
    oval(c, INK, CX, 420, 11)
    poly(c, INK, [CX - 5, 424], [CX + 5, 424], [CX + 10, 456], [CX - 10, 456])
    mirror(c, CX, () => {
      shape(c, steel(c, 230, 380), 6, [96, 300], [120, 220, 210, 250], [262, 310, 236, 380], [170, 350, 104, 366])
      line(c, '#c9a868', 6, [112, 352], [170, 336, 232, 366])
      for (const [x, y] of [[150, 246], [196, 262], [230, 296]]) shape(c, '#cfc9dc', 4, [x - 12, y + 6], [x + 6, y - 44], [x + 15, y + 10])
    })
    // 桶盔
    shape(c, steel(c, 110, 280), 6, [CX - 66, 140], [CX, 96, CX + 66, 140], [CX + 72, 270], [CX, 300, CX - 72, 270])
    box(c, INK, CX - 56, 182, 112, 22, 4)
    box(c, INK, CX - 5, 176, 10, 104, 3)
    mirror(c, CX, () => {
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) oval(c, INK, 22 + i * 14, 226 + j * 15, 3.5)
      shape(c, linear(c, 60, 40, 140, 160, '#e6d9b8', '#7d6a46'), 5, [60, 160], [130, 150, 136, 50], [90, 96, 56, 112])
    })
    line(c, '#c9a868', 5, [CX - 68, 164], [CX, 144, CX + 68, 164])
  },
  front(c) {
    limb(c, '#6a6478', 44, [CX + 210, 360], [CX + 236, 460], [CX + 210, 520])
    limb(c, '#6a6478', 44, [CX - 210, 360], [CX - 250, 440], [CX - 196, 470])
    // 重斧
    limb(c, '#6b4a32', 17, [CX - 190, 724], [CX - 212, 190])
    shape(c, linear(c, 40, 120, 220, 330, '#f2eff8', '#8b86a0', '#403b4e'), 6, [CX - 204, 170], [CX - 270, 150, CX - 312, 90], [CX - 330, 220, CX - 300, 330], [CX - 260, 280, CX - 204, 274])
    shape(c, linear(c, 100, 120, 200, 330, '#c9c4d6', '#4b4659'), 6, [CX - 208, 180], [CX - 170, 180, CX - 142, 140], [CX - 130, 220, CX - 146, 300], [CX - 170, 268, CX - 206, 264])
    shape(c, gold(c, 160, 290), 5, [CX - 226, 160], [CX - 194, 160], [CX - 192, 290], [CX - 222, 290])
    shape(c, steel(c, 440, 500), 5, [CX - 226, 442], [CX - 170, 442], [CX - 170, 500], [CX - 226, 500])
    // 一大串鑰匙
    c.lineWidth = 8
    c.strokeStyle = '#c9a868'
    c.beginPath()
    c.arc(CX + 206, 556, 26, 0, 7)
    c.stroke()
    for (const a of [-0.5, 0, 0.5]) {
      c.save()
      c.translate(CX + 206, 580)
      c.rotate(a)
      box(c, INK, -6, 0, 12, 76, 3)
      box(c, '#d9b45c', -3.5, 0, 7, 72, 2)
      box(c, '#d9b45c', 2, 50, 15, 7)
      box(c, '#d9b45c', 2, 64, 11, 7)
      c.restore()
    }
  },
  glow: c => eyes(c, 30, 193, 8, '#ffe9a0', '#ff7a2a')
}
