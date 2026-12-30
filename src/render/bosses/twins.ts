import {line, linear, mirror, oval, poly} from '../paint'
import {eyes, gold, INK, limb, shape} from './parts'
import {CX, type BossArt} from './types'

export const twins: BossArt = {
  body(c) {
    shape(c, linear(c, 0, 640, 0, 730, '#6b6070', '#2a2430'), 6, [CX - 180, 650], [CX + 180, 650], [CX + 214, 724], [CX - 214, 724])
    // 一半火岩、一半月石的軀幹
    shape(c, linear(c, 150, 300, 320, 640, '#a05a4a', '#4a1f22'), 6, [CX, 300], [CX - 130, 300, CX - 150, 380], [CX - 120, 520, CX - 130, 650], [CX, 650])
    shape(c, linear(c, 320, 300, 480, 640, '#7f98b8', '#2f3a58'), 6, [CX, 300], [CX + 130, 300, CX + 150, 380], [CX + 120, 520, CX + 130, 650], [CX, 650])
    for (let i = 0; i < 4; i++) {
      line(c, 'rgba(0,0,0,.3)', 5, [CX - 120 + i * 8, 420 + i * 56], [CX - 60, 440 + i * 56, CX - 4, 424 + i * 56])
      line(c, 'rgba(0,0,0,.3)', 5, [CX + 120 - i * 8, 420 + i * 56], [CX + 60, 440 + i * 56, CX + 4, 424 + i * 56])
    }
    shape(c, gold(c, 360, 440), 5, [CX, 350], [CX + 40, 400], [CX, 450], [CX - 40, 400])
    oval(c, '#1c141e', CX, 400, 14)
    // 怒面
    shape(c, linear(c, 130, 90, 320, 320, '#c96f58', '#5d2426'), 6, [CX - 2, 110], [CX - 110, 80, CX - 154, 160], [CX - 180, 220, CX - 140, 280], [CX - 90, 340, CX - 2, 330])
    poly(c, INK, [CX - 134, 172], [CX - 90, 180, CX - 34, 216], [CX - 90, 222, CX - 130, 200])
    line(c, INK, 12, [CX - 146, 150], [CX - 86, 160, CX - 26, 200])
    shape(c, INK, 4, [CX - 120, 280], [CX - 70, 244, CX - 14, 272], [CX - 14, 306], [CX - 70, 286, CX - 112, 306])
    for (let i = 0; i < 4; i++) poly(c, '#f1e5c6', [CX - 106 + i * 23, 270 - i * 2], [CX - 90 + i * 23, 266 - i], [CX - 98 + i * 23, 290])
    // 笑面
    shape(c, linear(c, 320, 90, 510, 320, '#b3c8e2', '#465474'), 6, [CX + 2, 110], [CX + 110, 80, CX + 154, 160], [CX + 180, 220, CX + 140, 280], [CX + 90, 340, CX + 2, 330])
    line(c, INK, 9, [CX + 34, 212], [CX + 82, 160, CX + 134, 204])
    line(c, INK, 7, [CX + 26, 160], [CX + 80, 126, CX + 140, 152])
    shape(c, INK, 4, [CX + 14, 256], [CX + 70, 280, CX + 124, 244], [CX + 100, 322, CX + 14, 306])
    line(c, '#e8f0fa', 9, [CX + 22, 268], [CX + 70, 290, CX + 112, 260])
    // 中縫的金箍與角
    shape(c, gold(c, 80, 340), 4, [CX - 9, 92], [CX + 9, 92], [CX + 9, 338], [CX - 9, 338])
    shape(c, linear(c, 150, 20, 260, 120, '#e6c9a0', '#6d3a2a'), 5, [CX - 120, 104], [CX - 170, 50, CX - 140, 6], [CX - 112, 60, CX - 66, 88])
    shape(c, linear(c, 380, 20, 490, 120, '#e8f0fa', '#5b6c90'), 5, [CX + 120, 104], [CX + 170, 50, CX + 140, 6], [CX + 112, 60, CX + 66, 88])
  },
  front(c) {
    limb(c, '#8f4a3e', 42, [CX - 146, 370], [CX - 244, 420], [CX - 216, 330])
    limb(c, '#6d85a6', 42, [CX + 146, 370], [CX + 244, 430], [CX + 226, 510])
    for (const [x, y, q] of [[CX - 212, 306, '#b8644f'], [CX + 224, 532, '#8fa8c8']] as const) {
      oval(c, INK, x, y, 46, 42)
      oval(c, q, x, y, 40, 36)
      for (let i = 0; i < 3; i++) line(c, 'rgba(0,0,0,.35)', 5, [x - 18 + i * 18, y - 28], [x - 18 + i * 18, y - 2])
    }
  },
  glow(c) {
    eyes(c, 0, 198, 10, '#fff0a0', '#ff5a2a', CX - 82)
    mirror(c, CX, s => s > 0 && eyes(c, 0, 196, 7, '#ffffff', '#7ad0ff', 84))
    eyes(c, 0, 400, 9, '#fff', '#ffcf60')
  }
}
