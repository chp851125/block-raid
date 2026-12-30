import {box, glow, line, linear, mirror, oval, outline, poly, ring, type Ctx} from './paint'

/** 邊框圖四周比盤面多出的寬度 */
export const PAD = 22

type Border = (c: Ctx, w: number, h: number) => void
const GOLD = '#a3824e'
const edge = (c: Ctx, w: number, h: number, color: string, width: number, at = 8) =>
  outline(c, color, width, [PAD - at, PAD - at], [PAD + w + at, PAD - at], [PAD + w + at, PAD + h + at], [PAD - at, PAD + h + at])

/** 六種盤面邊框；只畫在盤面外圍，不遮住格子 */
const BORDERS: Record<string, Border> = {
  plain(c, w, h) {
    edge(c, w, h, GOLD, 2, 10)
    edge(c, w, h, 'rgba(163,130,78,.35)', 1, 5)
  },
  thorn(c, w, h) {
    edge(c, w, h, '#0d1a10', 9)
    edge(c, w, h, '#4c7a44', 5)
    const spike = (x: number, y: number, dx: number, dy: number) => poly(c, '#86b468', [x - dy * 5, y - dx * 5], [x + dx * 10, y + dy * 10], [x + dy * 5, y + dx * 5])
    for (let i = 0, y = 30; y < h; y += 34, i++) {
      spike(PAD - 10, y, i % 2 ? -1 : -0.8, 0.3)
      spike(PAD + w + 10, y + 14, i % 2 ? 1 : 0.8, -0.3)
    }
    for (let x = 40; x < w; x += 40) spike(PAD + x, PAD + h + 9, 0.2, 1)
    for (const [x, y] of [[PAD - 8, PAD - 6], [PAD + w + 8, PAD - 6], [PAD - 8, PAD + h + 6], [PAD + w + 8, PAD + h + 6]]) {
      for (let k = 0; k < 5; k++) oval(c, '#7a1626', x + 7 * Math.cos(k * 1.257), y + 7 * Math.sin(k * 1.257), 6)
      oval(c, '#e0405a', x, y, 5)
    }
  },
  bones(c, w, h) {
    const bone = (x0: number, y0: number, x1: number, y1: number) => {
      const s = x0 === x1 ? [4, 0] : [0, 4]
      for (const [col, k] of [['#1c141e', 3], ['#e6d9b6', 0]] as const) {
        line(c, col, 7 + k * 2, [x0, y0], [x1, y1])
        for (const [x, y] of [[x0, y0], [x1, y1]]) for (const d of [-1, 1]) oval(c, col, x + s[0] * d, y + s[1] * d, 5 + k)
      }
    }
    for (let i = 0; i < 6; i++) {
      const y = PAD + 14 + (i * h) / 6
      bone(PAD - 10, y, PAD - 10, y + h / 6 - 26)
      bone(PAD + w + 10, y, PAD + w + 10, y + h / 6 - 26)
    }
    for (let i = 0; i < 3; i++) for (const y of [PAD - 9, PAD + h + 9]) bone(PAD + 14 + (i * w) / 3, y, PAD - 14 + ((i + 1) * w) / 3, y)
  },
  candle(c, w, h) {
    edge(c, w, h, '#3a2418', 7)
    edge(c, w, h, '#c2913c', 3)
    for (const y of [0.25, 0.55, 0.85]) mirror(c, PAD + w / 2, () => {
      const x = w / 2 + 11
      box(c, '#c2913c', x - 9, PAD + h * y, 19, 6, 2)
      box(c, '#f4e2ba', x - 5, PAD + h * y - 28, 11, 28, 2)
      glow(c, '#ff9a3c', 14, () => poly(c, '#ffe08a', [x, PAD + h * y - 48], [x + 7, PAD + h * y - 34, x, PAD + h * y - 29], [x - 7, PAD + h * y - 34, x, PAD + h * y - 48]))
    })
  },
  chain(c, w, h) {
    edge(c, w, h, '#17131c', 12)
    const link = (x: number, y: number, up: boolean) => {
      c.beginPath()
      c.ellipse(x, y, up ? 5 : 9, up ? 9 : 5, 0, 0, 7)
      c.lineWidth = 3.5
      c.strokeStyle = '#b4aec4'
      c.stroke()
    }
    for (let y = PAD; y < PAD + h; y += 14) link(PAD - 9, y, true), link(PAD + w + 9, y, true)
    for (let x = PAD; x < PAD + w; x += 14) link(x, PAD - 9, false), link(x, PAD + h + 9, false)
    for (const x of [PAD - 9, PAD + w + 9]) {
      box(c, '#17131c', x - 13, PAD + h - 14, 26, 28, 4)
      box(c, '#c2913c', x - 10, PAD + h - 11, 20, 22, 3)
      oval(c, '#17131c', x, PAD + h - 2, 4)
    }
  },
  crown(c, w, h) {
    edge(c, w, h, '#4d2a12', 11)
    outline(c, linear(c, 0, 0, w, h, '#fff0b0', '#c2913c', '#7a4f1c', '#f5d684'), 6, [PAD - 8, PAD - 8], [PAD + w + 8, PAD - 8], [PAD + w + 8, PAD + h + 8], [PAD - 8, PAD + h + 8])
    const x = PAD + w / 2
    poly(c, '#4d2a12', [x - 48, 21], [x - 54, -1], [x - 25, 9], [x, -5], [x + 25, 9], [x + 54, -1], [x + 48, 21])
    poly(c, linear(c, 0, 0, 0, 20, '#fff0b0', '#b07a2c'), [x - 43, 18], [x - 48, 5], [x - 23, 13], [x, 0], [x + 23, 13], [x + 48, 5], [x + 43, 18])
    oval(c, '#e0354a', x, 13, 5)
    for (const cx of [PAD - 8, PAD + w + 8]) for (const cy of [PAD - 8, PAD + h + 8, PAD + h / 2]) {
      oval(c, '#4d2a12', cx, cy, 12)
      ring(c, '#f5d684', 3, cx, cy, 9)
      oval(c, cy === PAD + h / 2 ? '#4a90d8' : '#e0354a', cx, cy, 6)
    }
  }
}
export const FRAME_STYLES = Object.keys(BORDERS)

export function drawFrame(c: Ctx, w: number, h: number, style: string) {
  box(c, 'rgba(20,16,26,.92)', PAD - 10, PAD - 10, w + 20, h + 20)
  ;(BORDERS[style] ?? BORDERS.plain)(c, w, h)
}
