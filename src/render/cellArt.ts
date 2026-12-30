import {box, line, outline, oval, poly, type Ctx} from './paint'
import {CELL_COLORS} from './theme'

export const GARBAGE = 8
export const BOMB = 9

/** 帶斜面與菱形刻紋的寶石磚 */
export function drawCell(c: Ctx, x: number, y: number, z: number, value: number) {
  const b = z / 6
  const X = x + z
  const Y = y + z
  c.save()
  c.fillStyle = CELL_COLORS[value]
  c.fillRect(x, y, z, z)
  poly(c, 'rgba(255,240,210,.42)', [x, y], [X, y], [X - b, y + b], [x + b, y + b])
  poly(c, 'rgba(255,240,210,.16)', [x, y], [x + b, y + b], [x + b, Y - b], [x, Y])
  poly(c, 'rgba(0,0,0,.5)', [x, Y], [x + b, Y - b], [X - b, Y - b], [X, Y])
  poly(c, 'rgba(0,0,0,.3)', [X, y], [X, Y], [X - b, Y - b], [X - b, y + b])
  if (value === BOMB) drawBomb(c, x + z / 2, y + z / 2, z)
  else drawMark(c, x + z / 2, y + z / 2, z, value)
  c.strokeStyle = '#0a0710'
  c.lineWidth = Math.max(1, z / 32)
  c.strokeRect(x, y, z, z)
  c.restore()
}

/** 每種方塊的刻紋不同，不只靠顏色分辨 */
function drawMark(c: Ctx, x: number, y: number, z: number, value: number) {
  const ink = 'rgba(255,235,190,.5)'
  const w = Math.max(1, z / 22)
  const r = z * 0.17
  if (value === 1) outline(c, ink, w, [x, y - r], [x + r, y], [x, y + r], [x - r, y])
  else if (value === 2) outline(c, ink, w, [x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r])
  else if (value === 3) outline(c, ink, w, [x, y - r], [x + r, y + r * 0.8], [x - r, y + r * 0.8])
  else if (value === 4) line(c, ink, w, [x - r, y + r], [x + r, y - r])
  else if (value === 5) line(c, ink, w, [x - r, y - r], [x + r, y + r])
  else if (value === 6) line(c, ink, w, [x + r * 0.6, y - r], [x + r * 0.6, y + r], [x - r, y + r])
  else if (value === 7) line(c, ink, w, [x - r * 0.6, y - r], [x - r * 0.6, y + r], [x + r, y + r])
  else line(c, 'rgba(0,0,0,.4)', w, [x - r, y - r], [x, y - r * 0.1], [x - r * 0.4, y + r * 0.4], [x + r * 0.6, y + r])
}

function drawBomb(c: Ctx, x: number, y: number, z: number) {
  oval(c, '#fff4d0', x, y, z * 0.27)
  oval(c, '#d92c18', x, y, z * 0.17)
  box(c, '#fff4d0', x - z * 0.03, y - z * 0.09, z * 0.06, z * 0.18, 1)
}
