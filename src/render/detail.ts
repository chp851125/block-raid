import {dice, glow, line, linear, mirror, oval, outline, poly, radial, type Ctx, type Point} from './paint'

/** 重畫版立繪共用的細節筆法：細描邊、金屬漸層、寶石、捲葉紋 */
export const INK = '#130b16'
type Fill = string | CanvasGradient
export const part = (c: Ctx, f: Fill, w: number, ...p: Point[]) => { poly(c, f, ...p); c.lineJoin = 'round'; outline(c, INK, w, ...p) }
export const rod = (c: Ctx, col: Fill, w: number, ...p: Point[]) => { c.lineCap = c.lineJoin = 'round'; line(c, INK, w + 4, ...p); line(c, col, w, ...p); c.lineCap = 'butt' }
export const gold = (c: Ctx, x0: number, y0: number, x1: number, y1: number) => linear(c, x0, y0, x1, y1, '#fff0b4', '#d9a83c', '#7a4f1c', '#c2913c', '#4d2f12')
export const iron = (c: Ctx, x0: number, y0: number, x1: number, y1: number) => linear(c, x0, y0, x1, y1, '#aaa4bc', '#5c566e', '#2a2536', '#474157')
export const gem = (c: Ctx, x: number, y: number, r: number, col: string) => {
  oval(c, INK, x, y, r + 4.5); oval(c, '#d9a83c', x, y, r + 3); oval(c, INK, x, y, r + .8)
  glow(c, col, 12, () => oval(c, radial(c, x + r * .3, y - r * .3, r * 1.4, '#fff', col, '#2a0410'), x, y, r))
}
/** 捲葉紋 */
export const curl = (c: Ctx, x: number, y: number, s: number, turn = 0) => {
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s); c.lineCap = 'round'
  for (const [ink, w, o] of [['rgba(20,8,16,.7)', 4.4, 1.2], ['#e6bf62', 2.2, 0]] as const) {
    line(c, ink, w, [0, 26 + o], [2, 8 + o, 14, 4 + o], [26, 1 + o, 25, 11 + o], [23, 19 + o, 16, 14 + o])
    line(c, ink, w, [0, 26 + o], [-2, 8 + o, -14, 4 + o], [-26, 1 + o, -25, 11 + o], [-23, 19 + o, -16, 14 + o])
    line(c, ink, w, [0, 28 + o], [0, -12 + o])
  }
  c.restore()
}

/** 把色碼往另一個顏色混，t 為 0 到 1 */
export function mix(a: string, b: string, t: number) {
  const at = (s: string, i: number) => parseInt(s.slice(i, i + 2), 16)
  return `#${[1, 3, 5].map(i => Math.round(at(a, i) * (1 - t) + at(b, i) * t).toString(16).padStart(2, '0')).join('')}`
}

/** 布料三色：受光、中間、暗部 */
export type Tones = readonly [string, string, string]
export const tones = (main: string, dark: string): Tones => [mix(main, '#ffffff', 0.18), mix(main, dark, 0.5), mix(dark, '#05020a', 0.35)]

/** 一褶一褶的布：上緣從 x0 到 x1，下襬散開。rag 是下襬破爛的程度 */
export function folds(c: Ctx, n: number, [a0, a1, y0]: Point, [b0, b1, y1]: Point, [lit, mid, deep]: Tones, {seed = 3, rag = 0, w = 1.6} = {}) {
  const r = dice(seed)
  for (let i = 0; i < n; i++) {
    const [p, q] = [i / n, (i + 1) / n]
    const [a, a2, b, b2] = [a0 + (a1 - a0) * p, a0 + (a1 - a0) * q, b0 + (b1 - b0) * p, b0 + (b1 - b0) * q]
    const end = y1 + r.range(-rag, rag * 0.4)
    const my = y0 + (y1 - y0) * 0.5
    part(c, linear(c, b, 0, b2, 0, deep, mid, lit, mid, deep), w, [a - 1, y0], [a + (b - a) * 0.75, my, b, end], [b + (b2 - b) * 0.3, end + 5 + rag * 0.5], [b + (b2 - b) * 0.55, end - rag * 0.5], [b2 + 1, end + rag * 0.35], [a2 + (b2 - a2) * 0.75, my, a2 + 1, y0])
  }
}
/** 滾邊 */
export const band = (c: Ctx, w: number, ...p: Point[]) => { c.lineCap = c.lineJoin = 'round'; line(c, INK, w + 3, ...p); line(c, '#d9a83c', w, ...p); line(c, 'rgba(255,240,180,.75)', w * 0.35, ...p); c.lineCap = 'butt' }
export const bone = (c: Ctx, x0: number, y0: number, x1: number, y1: number) => linear(c, x0, y0, x1, y1, '#fff3d4', '#dcc79c', '#97805a', '#5c4838')
export const steel = (c: Ctx, x0: number, y0: number, x1: number, y1: number) => linear(c, x0, y0, x1, y1, '#fbfaff', '#a8a2ba', '#565068', '#8a849c')
export const studs = (c: Ctx, r: number, ...p: Point[]) => p.forEach(([x, y]) => { oval(c, INK, x, y, r + 1.4); oval(c, '#e6bf62', x, y, r); oval(c, '#fff3c0', x + r * 0.25, y - r * 0.3, r * 0.4) })
/** 一撮撮往下的毛 */
export function fur(c: Ctx, len: number, [lit, mid, deep]: Tones, seed: number, ...at: Point[]) {
  const r = dice(seed)
  const w = len * 0.36
  for (const [x, y, lean = 0] of at) part(c, linear(c, 0, y - len * 0.3, 0, y + len, lit, mid, deep), 1.2, [x - w, y - len * 0.3], [x - w * 1.2, y + len * 0.4, x + lean + r.range(-w, w) * 0.6, y + len * r.range(0.8, 1.15)], [x + w * 1.2, y + len * 0.4, x + w, y - len * 0.3])
}
/** 握拳的手，四根手指分開 */
export function fist(c: Ctx, x: number, y: number, s: number, [lit, mid, deep]: Tones, turn = 0) {
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s)
  const g = linear(c, 12, -14, -12, 14, lit, mid, deep)
  part(c, g, 2, [-14, -9], [0, -16, 14, -9], [17, 4, 9, 14], [-9, 14], [-17, 4, -14, -9])
  for (let i = 0; i < 4; i++) part(c, g, 1.6, [-13 + i * 6.6, -7], [-10 + i * 6.6, -13, -6.6 + i * 6.6, -7], [-6 + i * 6.6, 6], [-9.6 + i * 6.6, 11, -13 + i * 6.6, 6])
  part(c, g, 1.6, [-14, 2], [-4, -1, 6, 4], [5, 10, -2, 10], [-14, 10])
  c.restore()
}
/** 哥德式骷髏頭，中心在眼窩之間 */
export function skull(c: Ctx, x: number, y: number, s: number) {
  c.save(); c.translate(x, y); c.scale(s, s)
  part(c, linear(c, 0, 40, 0, 86, '#c4ac80', '#5c4838'), 2.4, [-36, 34], [-32, 70, -18, 84], [0, 92, 18, 84], [32, 70, 36, 34], [20, 56], [-20, 56])
  for (let i = -3; i <= 3; i++) part(c, '#e6d6ae', 1, [i * 6 - 2.7, 55], [i * 6 + 2.7, 55], [i * 6 + 2.2, 68], [i * 6 - 2.2, 68])
  part(c, bone(c, 46, -60, -46, 60), 2.8, [-52, -14], [-58, -78, 0, -80], [58, -78, 52, -14], [56, 8], [44, 26], [27, 32], [22, 53], [-22, 53], [-27, 32], [-44, 26], [-56, 8])
  for (let i = -3; i <= 3; i++) part(c, '#f7ebc8', 1, [i * 6.2 - 2.9, 42], [i * 6.2 + 2.9, 42], [i * 6 + 2.5, 55], [i * 6 - 2.5, 55])
  mirror(c, 0, () => {
    part(c, radial(c, 25, 0, 26, '#4a0c14', '#12060c'), 1.6, [8, 0], [14, -20, 42, -16], [48, 4, 36, 16], [16, 20, 8, 0])
    line(c, 'rgba(70,46,36,.8)', 3, [5, -14], [22, -29, 49, -18]); line(c, 'rgba(255,248,220,.75)', 2.2, [9, -21], [25, -35, 48, -25])
    line(c, 'rgba(70,46,36,.6)', 2.4, [48, 10], [36, 24, 25, 28]); poly(c, INK, [0, 12], [8, 31], [2, 33], [0, 24])
  })
  line(c, 'rgba(50,30,30,.7)', 1.8, [18, -70], [25, -54], [16, -44], [23, -30])
  c.restore()
}
