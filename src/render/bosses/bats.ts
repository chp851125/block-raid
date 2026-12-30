import {fur, gem, INK, mix, part, rod, tones, type Tones} from '../detail'
import {glow, line, linear, mirror, oval, poly, radial, type Ctx} from '../paint'
import {CX, type BossArt} from './types'

function bat(c: Ctx, x: number, y: number, s: number, tilt: number, color: string, dark: string, chief = false) {
  const t: Tones = tones(color, dark)
  const skin = tones(mix(color, '#b04468', 0.45), dark)
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s)
  mirror(c, 0, () => {
    // 膜翼：四根指骨撐開
    const tips = [[156, -92], [232, 8], [180, 66], [116, 78], [58, 60]]
    for (let i = 0; i < 4; i++) { const [a, b] = [tips[i], tips[i + 1]], q = [(a[0] + b[0]) / 2 - 14, (a[1] + b[1]) / 2 - 18]; part(c, linear(c, a[0], a[1], 20, 0, ...skin), 2.4, i ? [92, -46] : [20, -8], ...(i ? [] : [[92, -46]]), a, [...q, ...b], ...(i === 3 ? [[24, 30]] : [])); line(c, 'rgba(12,4,24,.35)', 2, [(a[0] + 92) / 2, (a[1] - 46) / 2], [(q[0] + 92) / 2, (q[1] - 46) / 2, (b[0] + 92) / 2, (b[1] - 46) / 2]) }
    for (const p of tips) rod(c, t[1], 4, [92, -46], [(92 + p[0]) / 2 + 6, (-46 + p[1]) / 2 - 8, ...p])
    rod(c, linear(c, 90, -50, 10, 0, ...t), 10, [18, -2], [48, -38, 92, -46]); part(c, '#f4e8cc', 1.8, [88, -50], [94, -74], [100, -48])
    // 腳
    rod(c, t[1], 6, [16, 58], [20, 76]); for (let i = 0; i < 3; i++) part(c, '#f4e8cc', 1.2, [12 + i * 6, 74], [17 + i * 6, 74], [13 + i * 7, 90])
  })
  part(c, linear(c, 40, -30, -40, 70, ...t), 2.8, [-38, -14], [0, -40, 38, -14], [50, 40, 0, 72], [-50, 40, -38, -14])
  for (let k = 0; k < 4; k++) fur(c, 20, k % 2 ? t : tones(mix(color, '#ffffff', 0.12), dark), 5 + k, ...Array.from({length: 7 - k}, (_, i) => [(i - (6 - k) / 2) * 11, -4 + k * 15]))
  // 耳與臉
  mirror(c, 0, () => { part(c, linear(c, 50, -100, 10, -40, ...t), 2.6, [6, -52], [18, -92, 46, -118], [58, -76, 36, -34]); part(c, linear(c, 0, -100, 0, -44, '#d8688c', '#5b1a3a'), 1.6, [16, -54], [26, -84, 43, -102], [47, -74, 33, -44]) })
  part(c, linear(c, 36, -70, -36, 4, ...t), 2.8, [-38, -32], [-36, -64, 0, -64], [36, -64, 38, -32], [32, -2, 0, 6], [-32, -2, -38, -32]); fur(c, 13, t, 9, [-20, -58], [-10, -61], [0, -62], [10, -61], [20, -58])
  mirror(c, 0, () => { poly(c, INK, [4, -30], [16, -46, 32, -42], [28, -24, 4, -30]); line(c, t[2], 4, [2, -37], [16, -54, 34, -50]) })
  part(c, linear(c, 10, -26, -10, -12, '#e88aa4', '#7a2a4a'), 1.6, [-9, -22], [-5, -30], [0, -25], [5, -30], [9, -22], [0, -12]); part(c, '#3a0a1c', 1.8, [-17, -9], [0, -14, 17, -9], [10, 5, 0, 5], [-10, 5, -17, -9]); for (const d of [-10, 10]) poly(c, '#fffaf0', [d - 4, -10], [d + 4, -10], [d, 7])
  if (chief) gem(c, 0, 16, 9, '#ff3050')
  c.restore()
}

/** 墓園蝠群：一隻蝠王帶著一群小的 */
export const bats: BossArt = {
  floats: true,
  back(c) {
    oval(c, radial(c, CX, 390, 300, 'rgba(130,70,180,.42)', 'rgba(60,30,90,0)'), CX, 390, 300)
    for (const [x, y, s, q] of [[126, 150, 0.48, -0.3], [520, 140, 0.52, 0.35], [536, 630, 0.48, 0.2], [112, 640, 0.52, -0.25]]) bat(c, x, y, s, q, '#5b4a78', '#1c142c')
  },
  body: c => bat(c, CX, 380, 1.34, 0, '#8a62b8', '#2a1a44', true),
  front(c) {
    for (const [x, y, s, q] of [[158, 262, 0.58, -0.2], [496, 512, 0.64, 0.22], [186, 560, 0.56, 0.14]]) bat(c, x, y, s, q, '#74589c', '#261a3e')
  },
  glow(c) {
    const pair = (x: number, y: number, s: number, tilt: number) => { c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s); mirror(c, 0, () => glow(c, '#ff4a50', 22, () => { oval(c, '#ff6a50', 19, -34, 8, 6, -0.3); oval(c, '#fff0b0', 19, -34, 3.6) })); c.restore() }
    pair(CX, 380, 1.34, 0); for (const [x, y, s, q] of [[158, 262, 0.58, -0.2], [496, 512, 0.64, 0.22], [186, 560, 0.56, 0.14], [126, 150, 0.48, -0.3], [520, 140, 0.52, 0.35], [536, 630, 0.48, 0.2], [112, 640, 0.52, -0.25]]) pair(x, y, s, q)
  }
}
