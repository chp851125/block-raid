import {box, dice, glow, line, linear, mirror, oval, outline, poly, radial} from '../paint'
import {CX, type BossArt} from './types'

export const wisp: BossArt = {
  floats: true,
  back(c) {
    const r = dice(31)
    oval(c, radial(c, CX, 340, 300, 'rgba(255,190,90,.42)', 'rgba(255,120,60,.14)', 'rgba(255,90,40,0)'), CX, 340, 300)
    for (let i = 0; i < 7; i++) {
      const x = CX + (i - 3) * 44
      poly(c, `rgba(${110 + i * 8},90,150,.5)`, [x - 34, 380], [x - 50, 520, x + r.range(-60, 60), r.range(620, 720)], [x + 30, 520, x + 34, 380])
    }
  },
  body(c) {
    // 半透明的長袍
    poly(c, linear(c, 0, 180, 0, 680, '#cdbfe6', '#8574b4', 'rgba(70,50,110,.12)'), [CX - 80, 250], [CX - 180, 330, CX - 170, 480], [CX - 180, 600, CX - 120, 680], [CX - 80, 610, CX - 50, 660], [CX, 730, CX + 20, 640], [CX + 60, 590, CX + 110, 690], [CX + 176, 580, CX + 168, 470], [CX + 180, 330, CX + 80, 250])
    for (let i = 0; i < 6; i++) line(c, 'rgba(60,40,100,.3)', 5, [CX - 90 + i * 36, 340], [CX - 110 + i * 44, 480, CX - 100 + i * 40, 600])
    // 兜帽
    poly(c, linear(c, 220, 110, 420, 320, '#e4d9f6', '#7a68a8'), [CX - 96, 290], [CX - 118, 130, CX, 96], [CX + 118, 130, CX + 96, 290], [CX + 50, 324, CX, 324], [CX - 50, 324, CX - 96, 290])
    outline(c, '#3f3262', 5, [CX - 96, 290], [CX - 118, 130, CX, 96], [CX + 118, 130, CX + 96, 290], [CX + 50, 324, CX, 324], [CX - 50, 324, CX - 96, 290])
    poly(c, '#1c1430', [CX - 64, 276], [CX - 76, 160, CX, 146], [CX + 76, 160, CX + 64, 276], [CX, 312, CX - 64, 276])
    poly(c, '#5d2030', [CX - 22, 266], [CX, 256, CX + 22, 266], [CX, 292, CX - 22, 266])
    // 頭頂融化的蠟燭
    box(c, linear(c, 296, 0, 344, 0, '#fff3d6', '#cfae7c'), CX - 22, 44, 44, 66, 6)
    for (const [x, h] of [[-22, 34], [-6, 20], [12, 44]]) box(c, '#f2dcae', CX + x, 90, 11, h, 6)
  },
  front(c) {
    mirror(c, CX, () => {
      line(c, '#3f3262', 34, [128, 380], [200, 420, 214, 356])
      line(c, '#b3a2da', 26, [128, 380], [200, 420, 214, 356])
      poly(c, linear(c, 180, 340, 250, 370, '#e0b85c', '#6d4a20'), [176, 344], [254, 344], [236, 372], [194, 372])
      box(c, linear(c, 200, 0, 232, 0, '#fff3d6', '#cfae7c'), 199, 262, 32, 82, 5)
      box(c, '#f2dcae', 199, 262, 9, 50, 5)
      box(c, '#f2dcae', 220, 262, 8, 34, 5)
    })
  },
  glow(c) {
    const flame = (x: number, y: number, s: number) =>
      glow(c, '#ff8a2a', 36, () => {
        poly(c, '#ff9a3c', [x, y - 70 * s], [x + 34 * s, y - 14 * s, x, y + 6 * s], [x - 34 * s, y - 14 * s, x, y - 70 * s])
        poly(c, '#fff2b8', [x, y - 40 * s], [x + 16 * s, y - 8 * s, x, y + 2 * s], [x - 16 * s, y - 8 * s, x, y - 40 * s])
      })
    flame(CX, 44, 0.62)
    flame(CX - 215, 262, 0.85)
    flame(CX + 215, 262, 0.85)
    mirror(c, CX, () => glow(c, '#ffb04a', 24, () => oval(c, '#ffe08a', 28, 218, 13, 9, -0.3)))
  }
}
