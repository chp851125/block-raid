import {INK, mix, part, type Tones} from '../detail'
import {line, linear, mirror, oval, poly, type Ctx} from '../paint'

/** 配色：主色、暗部、點綴 */
export interface Palette {
  name: string
  main: string
  dark: string
  trim: string
}
/** 角色中心線 */
export const X = 130
export const flesh = (skin: string): Tones => [mix(skin, '#ffffff', 0.25), skin, mix(skin, '#3a1420', 0.55)]

/** 臉：立體的額頭、顴骨與鼻樑。calm 是垂著眼的溫和表情 */
export function face(c: Ctx, skin: string, {iris = '#3a2430', brow = '#3a2622', calm = false} = {}) {
  const [hi, mid, lo] = flesh(skin)
  mirror(c, X, () => part(c, linear(c, 40, 100, 30, 130, mid, lo), 2, [32, 106], [44, 98, 43, 114], [40, 130, 31, 128]))
  part(c, linear(c, X + 34, 76, X - 34, 160, hi, mid, lo), 2.4, [X - 35, 104], [X - 36, 68, X, 66], [X + 36, 68, X + 35, 104], [X + 34, 134, X + 18, 152], [X, 164, X - 18, 152], [X - 34, 134, X - 35, 104])
  poly(c, 'rgba(70,16,34,.26)', [X - 34, 92], [X - 20, 118, X - 22, 142], [X - 12, 156, X - 6, 160], [X - 30, 148, X - 34, 92])
  mirror(c, X, () => {
    oval(c, 'rgba(70,20,36,.32)', 15, 112, 11, 8)
    if (calm) line(c, INK, 2.8, [6, 112], [14, 118, 24, 110])
    else {
      poly(c, '#fff8ec', [5, 114], [13, 104, 25, 109], [20, 120, 5, 114]); oval(c, iris, 14, 112, 4.2, 5); oval(c, INK, 14, 112, 2.2, 3); oval(c, '#fff', 15.6, 110, 1.4)
      line(c, INK, 2.4, [4, 114], [13, 103, 26, 108])
    }
    line(c, brow, 4.6, [5, calm ? 101 : 103], [15, 92, 28, calm ? 101 : 97])
  })
  part(c, linear(c, X + 8, 0, X - 9, 0, hi, mid, lo), 1.4, [X - 4, 108], [X + 3, 108], [X + 9, 128], [X, 135, X - 8, 129]); line(c, 'rgba(255,245,225,.7)', 2, [X + 2, 110], [X + 3, 126])
}
/** 往後梳或亂翹的頭髮，一束一束 */
export function lock(c: Ctx, [lit, mid, deep]: Tones, x0: number, y0: number, x1: number, y1: number, w: number, bend = 0) {
  const [dx, dy] = [x1 - x0, y1 - y0]
  const n = Math.hypot(dx, dy) || 1
  const [nx, ny] = [(-dy / n) * w, (dx / n) * w]
  const [mx, my] = [(x0 + x1) / 2 + (-dy / n) * bend, (y0 + y1) / 2 + (dx / n) * bend]
  part(c, linear(c, x0 + nx, y0 + ny, x0 - nx, y0 - ny, lit, mid, deep), 1.4, [x0 + nx, y0 + ny], [mx + nx, my + ny, x1, y1], [mx - nx, my - ny, x0 - nx, y0 - ny], [x0 - nx * 0.8 - (dx / n) * w * 1.5, y0 - ny * 0.8 - (dy / n) * w * 1.5, x0 + nx, y0 + ny])
}
