import {box, glow, line, linear, mirror, oval, poly, radial} from '../paint'
import {gold, INK, limb, robe, shape} from './parts'
import {CX, type BossArt} from './types'

const CANDLES = [[-150, 128, 60], [-92, 78, 74], [-32, 54, 84], [32, 54, 84], [92, 78, 74], [150, 128, 60]]

export const nun: BossArt = {
  back(c) {
    // 燭台光輪
    oval(c, radial(c, CX, 220, 250, 'rgba(255,190,90,.4)', 'rgba(255,120,40,0)'), CX, 220, 250)
    c.lineWidth = 17
    c.strokeStyle = INK
    c.beginPath()
    c.arc(CX, 270, 176, Math.PI * 1.1, Math.PI * 1.9)
    c.stroke()
    c.lineWidth = 9
    c.strokeStyle = '#c2913c'
    c.stroke()
    for (const [x, y, h] of CANDLES) {
      box(c, INK, CX + x - 13, y - 3, 26, h + 3, 4)
      box(c, linear(c, CX + x - 10, 0, CX + x + 10, 0, '#fff3d6', '#c9a878'), CX + x - 10, y, 20, h, 4)
      box(c, '#f4e2ba', CX + x - 10, y, 7, h * 0.5, 4)
    }
  },
  body(c) {
    robe(c, '#3a3044', '#120c18', 330, 210)
    shape(c, linear(c, 0, 440, 0, 720, '#8f2630', '#3d0f1a'), 4, [CX - 30, 440], [CX + 30, 440], [CX + 44, 700], [CX, 716], [CX - 44, 700])
    for (const y of [500, 570, 640]) {
      line(c, '#d9b45c', 5, [CX, y - 22], [CX, y + 22])
      line(c, '#d9b45c', 5, [CX - 14, y - 6], [CX + 14, y - 6])
    }
    // 頭紗
    shape(c, linear(c, 200, 130, 440, 460, '#4b3f58', '#17101f'), 6, [CX - 78, 250], [CX - 84, 140, CX, 134], [CX + 84, 140, CX + 78, 250], [CX + 100, 380, CX + 150, 460], [CX + 60, 430, CX, 440], [CX - 60, 430, CX - 150, 460], [CX - 100, 380, CX - 78, 250])
    shape(c, '#e8dfcf', 5, [CX - 56, 236], [CX - 54, 168, CX, 164], [CX + 54, 168, CX + 56, 236], [CX + 64, 330, CX, 372], [CX - 64, 330, CX - 56, 236])
    // 融化的臉
    shape(c, linear(c, 270, 180, 370, 330, '#fbeed2', '#c9a47a'), 4, [CX - 40, 232], [CX - 40, 186, CX, 184], [CX + 40, 186, CX + 40, 232], [CX + 34, 300, CX, 316], [CX - 34, 300, CX - 40, 232])
    mirror(c, CX, () => {
      poly(c, '#2a161c', [7, 236], [20, 222, 34, 232], [20, 246, 7, 236])
      box(c, '#d9b48a', 15, 242, 7, 36, 4)
      box(c, '#d9b48a', 25, 240, 5, 22, 3)
    })
    line(c, '#7a2a34', 5, [CX - 15, 288], [CX, 282, CX + 15, 288])
    line(c, '#d9b45c', 4, [CX - 50, 360], [CX, 440, CX + 50, 360])
    shape(c, gold(c, 410, 460), 4, [CX - 6, 404], [CX + 6, 404], [CX + 6, 418], [CX + 20, 418], [CX + 20, 430], [CX + 6, 430], [CX + 6, 462], [CX - 6, 462], [CX - 6, 430], [CX - 20, 430], [CX - 20, 418], [CX - 6, 418])
  },
  front(c) {
    mirror(c, CX, () => {
      shape(c, linear(c, 60, 380, 220, 520, '#43374f', '#1a1222'), 5, [70, 380], [160, 400, 200, 470], [226, 520, 200, 560], [140, 530, 60, 480])
      shape(c, '#fbeed2', 4, [186, 470], [226, 440], [236, 456], [204, 494])
    })
    shape(c, gold(c, 390, 440), 5, [CX - 262, 432], [CX - 190, 432], [CX - 206, 458], [CX - 246, 458])
    box(c, INK, CX - 242, 342, 32, 92, 5)
    box(c, linear(c, CX - 238, 0, CX - 214, 0, '#fff3d6', '#c9a878'), CX - 239, 345, 26, 88, 4)
    // 滅燭罩
    limb(c, '#c2913c', 7, [CX + 226, 700], [CX + 226, 330])
    shape(c, gold(c, 270, 350), 5, [CX + 226, 262], [CX + 262, 350], [CX + 190, 350])
  },
  glow(c) {
    const flame = (x: number, y: number, s: number) => glow(c, '#ff8a2a', 26, () => {
      poly(c, '#ff9a3c', [x, y - 44 * s], [x + 20 * s, y - 8 * s, x, y + 4 * s], [x - 20 * s, y - 8 * s, x, y - 44 * s])
      poly(c, '#fff2b8', [x, y - 26 * s], [x + 10 * s, y - 5 * s, x, y + s], [x - 10 * s, y - 5 * s, x, y - 26 * s])
    })
    for (const [x, y] of CANDLES) flame(CX + x, y, 0.95)
    flame(CX - 226, 344, 1.4)
    mirror(c, CX, () => glow(c, '#ff5030', 18, () => oval(c, '#ffb070', 20, 234, 6, 4)))
  }
}
