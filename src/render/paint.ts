/** Canvas 2D 繪圖小工具；所有圖形都由程式畫出來。 */
export type Ctx = CanvasRenderingContext2D
type Fill = string | CanvasGradient
export type Point = number[]

export const linear = (c: Ctx, x0: number, y0: number, x1: number, y1: number, ...stops: string[]) => {
  const g = c.createLinearGradient(x0, y0, x1, y1)
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s))
  return g
}
export const radial = (c: Ctx, x: number, y: number, r: number, ...stops: string[]) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s))
  return g
}

/** 點列：兩個數字是直線、四個是二次曲線、六個是三次曲線 */
export function trace(c: Ctx, pts: Point[], close = true) {
  c.beginPath()
  pts.forEach((p, i) => {
    if (!i) c.moveTo(p[0], p[1])
    else if (p.length === 2) c.lineTo(p[0], p[1])
    else if (p.length === 4) c.quadraticCurveTo(p[0], p[1], p[2], p[3])
    else c.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5])
  })
  if (close) c.closePath()
}
export function poly(c: Ctx, fill: Fill, ...pts: Point[]) {
  trace(c, pts)
  c.fillStyle = fill
  c.fill()
}
export function outline(c: Ctx, stroke: Fill, width: number, ...pts: Point[]) {
  trace(c, pts)
  c.strokeStyle = stroke
  c.lineWidth = width
  c.stroke()
}
export function line(c: Ctx, stroke: Fill, width: number, ...pts: Point[]) {
  trace(c, pts, false)
  c.strokeStyle = stroke
  c.lineWidth = width
  c.stroke()
}
export function oval(c: Ctx, fill: Fill, x: number, y: number, rx: number, ry = rx, turn = 0) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2)
  c.fillStyle = fill
  c.fill()
}
export function ring(c: Ctx, stroke: Fill, width: number, x: number, y: number, r: number, from = 0, to = Math.PI * 2) {
  c.beginPath()
  c.arc(x, y, r, from, to)
  c.strokeStyle = stroke
  c.lineWidth = width
  c.stroke()
}
export function box(c: Ctx, fill: Fill, x: number, y: number, w: number, h: number, r = 0) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fillStyle = fill
  c.fill()
}
export function glow(c: Ctx, color: string, blur: number, draw: () => void) {
  c.save()
  c.shadowColor = color
  c.shadowBlur = blur
  draw()
  c.restore()
}
/** 左右對稱各畫一次，x 以 cx 為中心 */
export function mirror(c: Ctx, cx: number, draw: (side: 1 | -1) => void) {
  for (const s of [1, -1] as const) {
    c.save()
    c.translate(cx, 0)
    c.scale(s, 1)
    draw(s)
    c.restore()
  }
}
/** 固定種子的亂數，圖每次畫都一樣 */
export function dice(seed: number) {
  let s = seed
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647
  return Object.assign(next, {range: (a: number, b: number) => a + next() * (b - a)})
}
