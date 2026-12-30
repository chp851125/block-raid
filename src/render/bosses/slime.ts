import {dice, line, linear, mirror, oval, poly, radial} from '../paint'
import {eyes, INK, shape, skull} from './parts'
import {CX, type BossArt} from './types'

export const slime: BossArt = {
  back(c) {
    oval(c, radial(c, CX, 480, 310, 'rgba(120,220,90,.35)', 'rgba(60,140,60,0)'), CX, 480, 310)
    oval(c, INK, CX, 690, 300, 40)
    oval(c, '#3d6b35', CX, 688, 292, 34)
  },
  body(c) {
    const r = dice(12)
    shape(c, linear(c, 0, 220, 0, 720, '#b5e86a', '#5fae4a', '#23573a'), 7, [CX - 70, 270], [CX - 40, 190, CX + 20, 216], [CX + 90, 200, CX + 120, 300], [CX + 210, 380, CX + 220, 520], [CX + 280, 640, CX + 250, 706], [CX, 730, CX - 250, 706], [CX - 280, 640, CX - 214, 510], [CX - 220, 380, CX - 130, 330], [CX - 110, 280, CX - 70, 270])
    // 吞下去的遺物
    c.save()
    c.globalAlpha = 0.6
    skull(c, CX + 118, 590, 0.55)
    line(c, '#d9c9a0', 12, [CX - 170, 640], [CX - 90, 600])
    poly(c, '#8a8fa4', [CX - 120, 520], [CX - 96, 510], [CX - 40, 650], [CX - 62, 660])
    line(c, '#7a5638', 12, [CX - 140, 540], [CX - 80, 516])
    c.restore()
    for (let i = 0; i < 26; i++) {
      const x = r.range(CX - 190, CX + 190)
      const y = r.range(400, 690)
      const s = r.range(5, 17)
      oval(c, 'rgba(220,255,160,.35)', x, y, s)
      oval(c, 'rgba(255,255,230,.7)', x - s * 0.3, y - s * 0.35, s * 0.28)
    }
    poly(c, 'rgba(245,255,210,.55)', [CX - 100, 340], [CX - 150, 380, CX - 158, 460], [CX - 130, 420, CX - 74, 360])
    oval(c, 'rgba(245,255,210,.6)', CX - 150, 496, 10, 16)
    // 嘴
    shape(c, '#17301f', 6, [CX - 100, 470], [CX, 520, CX + 100, 470], [CX + 90, 570, CX, 580], [CX - 90, 570, CX - 100, 470])
    for (let i = 0; i < 6; i++) line(c, '#9bd860', 9, [CX - 74 + i * 30, 492 + Math.sin(i) * 6], [CX - 70 + i * 29, 566 - Math.abs(i - 2.5) * 6])
    mirror(c, CX, () => oval(c, '#17301f', 62, 400, 34, 38))
  },
  front(c) {
    mirror(c, CX, () => {
      shape(c, linear(c, 0, 380, 0, 560, '#a7e064', '#3f8a44'), 6, [186, 520], [220, 430, 266, 400], [306, 390, 296, 440], [280, 520, 236, 590])
      for (const [x, y] of [[262, 392], [290, 404], [304, 430]]) oval(c, '#c4f07e', x, y, 13)
    })
    for (const [x, h] of [[-140, 40], [-60, 64], [70, 50], [160, 70]]) {
      poly(c, '#5fae4a', [CX + x - 13, 690], [CX + x + 13, 690], [CX + x + 9, 690 + h * 0.5], [CX + x, 690 + h * 0.7, CX + x - 9, 690 + h * 0.5])
    }
  },
  glow: c => eyes(c, 62, 402, 15, '#fdffd0', '#e8ff60')
}
