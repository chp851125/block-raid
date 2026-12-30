import {glow, line, linear, mirror, outline, oval, poly, type Ctx, type Point} from '../paint'
import {CX} from './types'

export const INK = '#1c141e'

/** 填色加描邊，立繪的基本筆法 */
export function shape(c: Ctx, fill: string | CanvasGradient, width: number, ...pts: Point[]) {
  poly(c, fill, ...pts)
  c.lineJoin = 'round'
  outline(c, INK, width, ...pts)
}
/** 有描邊的粗線，畫手臂、繩索、木柄 */
export function limb(c: Ctx, color: string | CanvasGradient, width: number, ...pts: Point[]) {
  c.lineCap = c.lineJoin = 'round'
  line(c, INK, width + 9, ...pts)
  line(c, color, width, ...pts)
  c.lineCap = 'butt'
}
/** 及地長袍，w 是下襬半寬 */
export function robe(c: Ctx, light: string, dark: string, top: number, w: number, waist = 78) {
  shape(c, linear(c, 0, top, 0, 720, light, dark), 5,
    [CX - 62, top], [CX - waist - 30, top + 120, CX - waist, top + 210], [CX - w * 0.8, 600, CX - w, 712],
    [CX - w * 0.6, 690, CX - w * 0.4, 718], [CX, 694, CX + w * 0.4, 718], [CX + w * 0.6, 690, CX + w, 712],
    [CX + w * 0.8, 600, CX + waist, top + 210], [CX + waist + 30, top + 120, CX + 62, top])
  for (let i = -2; i <= 2; i++) line(c, 'rgba(0,0,0,.28)', 5, [CX + i * 26, top + 230], [CX + i * 38, 580, CX + i * w * 0.36, 700])
}
/** 骷髏頭，s 為縮放 */
export function skull(c: Ctx, x: number, y: number, s: number) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  shape(c, linear(c, -60, -90, 60, 80, '#f1e5c6', '#94805c'), 5, [-62, -16], [-66, -92, 0, -94], [66, -92, 62, -16], [54, 26], [34, 42], [28, 82], [-28, 82], [-34, 42], [-54, 26])
  mirror(c, 0, () => {
    oval(c, '#140c14', 28, -4, 19, 17, -0.2)
    for (let i = 0; i < 3; i++) line(c, '#54463a', 3, [4 + i * 9, 54], [4 + i * 9, 78])
  })
  poly(c, '#3a2c30', [0, 16], [9, 36], [-9, 36])
  c.restore()
}
/** 發光的眼睛，左右對稱 */
export function eyes(c: Ctx, dx: number, y: number, r: number, core: string, halo: string, x = CX) {
  mirror(c, x, () => glow(c, halo, 28, () => {
    oval(c, halo, dx, y, r * 1.3, r)
    oval(c, core, dx, y, r * 0.75, r * 0.6)
  }))
}
export const steel = (c: Ctx, y0: number, y1: number) => linear(c, 220, y0, 440, y1, '#a29db4', '#5a556a', '#2c2836')
export const gold = (c: Ctx, y0: number, y1: number) => linear(c, 220, y0, 440, y1, '#f5d684', '#c2913c', '#6d4a1e')
