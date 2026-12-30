import {glow, line, linear, oval, outline, poly, radial, type Ctx, type Point} from './paint'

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
