import {glow, line, linear, mirror, oval, poly} from '../paint'
import {gold, INK, limb, shape} from './parts'
import {CX, type BossArt} from './types'

export const spider: BossArt = {
  back(c) {
    // 蛛網
    for (let i = 0; i < 12; i++) line(c, 'rgba(220,210,240,.28)', 2, [CX, 300], [CX + 310 * Math.cos((i * Math.PI) / 6), 300 + 290 * Math.sin((i * Math.PI) / 6)])
    for (let k = 1; k <= 5; k++) for (let i = 0; i < 12; i++) {
      const p = (a: number, r: number) => [CX + r * Math.cos((a * Math.PI) / 6), 300 + r * 0.94 * Math.sin((a * Math.PI) / 6)]
      const m = p(i + 0.5, k * 50)
      line(c, 'rgba(220,210,240,.24)', 2, p(i, k * 58), [...m, ...p(i + 1, k * 58)])
    }
    // 後面的腳
    mirror(c, CX, () => {
      limb(c, '#4a2f5c', 15, [90, 540], [190, 330], [262, 200])
      limb(c, '#4a2f5c', 15, [96, 560], [236, 420], [300, 480])
    })
  },
  body(c) {
    // 腹部
    oval(c, INK, CX, 590, 164, 126)
    oval(c, linear(c, 200, 470, 440, 720, '#7d4a96', '#2a1538'), CX, 590, 157, 119)
    poly(c, '#d8323e', [CX, 520], [CX + 42, 560], [CX + 9, 590], [CX + 42, 640], [CX, 668], [CX - 42, 640], [CX - 9, 590], [CX - 42, 560])
    for (const [x, y] of [[-100, 560], [100, 560], [-86, 640], [86, 640]]) oval(c, 'rgba(240,200,255,.28)', CX + x, y, 13, 20)
    // 上半身
    shape(c, linear(c, 250, 290, 390, 500, '#5d3a72', '#241232'), 6, [CX - 50, 300], [CX - 86, 330, CX - 58, 400], [CX - 40, 440, CX - 76, 500], [CX, 520, CX + 76, 500], [CX + 40, 440, CX + 58, 400], [CX + 86, 330, CX + 50, 300])
    for (let i = 0; i < 4; i++) line(c, 'rgba(230,200,250,.35)', 3, [CX - 48, 340 + i * 38], [CX, 360 + i * 38, CX + 48, 340 + i * 38])
    // 高領
    mirror(c, CX, () => shape(c, linear(c, 20, 200, 120, 320, '#8a5aa4', '#321a44'), 5, [22, 320], [64, 260, 112, 206], [118, 270, 70, 336]))
    // 臉
    shape(c, linear(c, 270, 160, 370, 310, '#e9dcee', '#a58ab6'), 5, [CX - 48, 220], [CX - 46, 168, CX, 166], [CX + 46, 168, CX + 48, 220], [CX + 38, 280, CX, 306], [CX - 38, 280, CX - 48, 220])
    mirror(c, CX, () => {
      poly(c, INK, [9, 240], [26, 224, 42, 228], [30, 248, 9, 240])
      oval(c, INK, 14, 212, 6)
      oval(c, INK, 28, 200, 5)
    })
    poly(c, '#6c1630', [CX - 13, 276], [CX, 270, CX + 13, 276], [CX, 288, CX - 13, 276])
    // 髮與后冠
    shape(c, linear(c, 0, 120, 0, 330, '#3a2348', '#150a1e'), 5, [CX - 52, 240], [CX - 72, 140, CX, 136], [CX + 72, 140, CX + 52, 240], [CX + 44, 184, CX, 180], [CX - 44, 184, CX - 52, 240])
    shape(c, gold(c, 60, 170), 5, [CX - 52, 160], [CX - 66, 90], [CX - 30, 126], [CX - 18, 60], [CX, 116], [CX + 18, 60], [CX + 30, 126], [CX + 66, 90], [CX + 52, 160], [CX, 142, CX - 52, 160])
  },
  front(c) {
    mirror(c, CX, () => {
      limb(c, '#6b4484', 17, [110, 560], [226, 520], [250, 716])
      limb(c, '#6b4484', 17, [86, 510], [260, 300], [306, 600])
      for (const [x, y] of [[226, 520], [260, 300]]) oval(c, '#a878c4', x, y, 9)
      // 織針
      limb(c, '#cbb4d6', 13, [62, 350], [130, 400], [92, 440])
      line(c, INK, 9, [66, 480], [150, 370])
      line(c, '#e9e4f0', 4, [66, 480], [150, 370])
    })
    line(c, 'rgba(240,235,250,.8)', 2, [CX - 92, 440], [CX, 500, CX + 92, 440])
    line(c, 'rgba(240,235,250,.6)', 2, [CX - 88, 450], [CX, 530, CX + 88, 450])
  },
  glow(c) {
    mirror(c, CX, () => glow(c, '#ff40a0', 20, () => {
      oval(c, '#ffc0e0', 27, 236, 6)
      oval(c, '#ffc0e0', 14, 212, 3.5)
      oval(c, '#ffc0e0', 28, 200, 3)
    }))
    glow(c, '#ff4050', 24, () => poly(c, 'rgba(255,110,120,.55)', [CX, 530], [CX + 30, 560], [CX, 590], [CX - 30, 560]))
  }
}
