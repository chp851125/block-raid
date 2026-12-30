import {box, dice, line, linear, outline, oval, poly, radial, type Ctx} from './paint'
import {CELL_COLORS} from './theme'

export const GARBAGE = 8
export const BOMB = 9

type Material = (c: Ctx, z: number, color: string, value: number) => void

const bevel = (c: Ctx, z: number, b: number, hi = 0.42, low = 0.5) => {
  poly(c, `rgba(255,240,210,${hi})`, [0, 0], [z, 0], [z - b, b], [b, b])
  poly(c, `rgba(255,240,210,${hi * 0.4})`, [0, 0], [b, b], [b, z - b], [0, z])
  poly(c, `rgba(0,0,0,${low})`, [0, z], [b, z - b], [z - b, z - b], [z, z])
  poly(c, `rgba(0,0,0,${low * 0.6})`, [z, 0], [z, z], [z - b, z - b], [z - b, b])
}
const fill = (c: Ctx, z: number, f: string | CanvasGradient) => box(c, f, 0, 0, z, z)

/** 六種方塊材質；同一種方塊在每種材質下顏色都相同，只有質感不同 */
const MATERIALS: Record<string, Material> = {
  /** 帶斜面與菱形刻紋的寶石磚 */
  gem(c, z, color, v) {
    fill(c, z, color)
    bevel(c, z, z / 6)
    mark(c, z, v, 'rgba(255,235,190,.5)')
  },
  bone(c, z, color, v) {
    fill(c, z, color)
    fill(c, z, 'rgba(250,236,205,.38)')
    bevel(c, z, z / 11, 0.5, 0.4)
    box(c, 'rgba(40,20,20,.22)', z * 0.2, z * 0.2, z * 0.6, z * 0.6, z * 0.14)
    mark(c, z, v, 'rgba(255,248,226,.85)')
    for (const [x, y] of [[0.13, 0.13], [0.87, 0.13], [0.13, 0.87], [0.87, 0.87]]) oval(c, 'rgba(50,28,22,.55)', x * z, y * z, z * 0.045)
  },
  iron(c, z, color, v) {
    fill(c, z, color)
    fill(c, z, linear(c, 0, 0, z, z, 'rgba(230,230,245,.45)', 'rgba(60,60,80,.35)', 'rgba(10,8,20,.55)'))
    bevel(c, z, z / 9, 0.35, 0.55)
    line(c, 'rgba(255,255,255,.16)', z / 16, [z * 0.15, z * 0.6], [z * 0.6, z * 0.15])
    mark(c, z, v, 'rgba(15,10,20,.55)')
    for (const [x, y] of [[0.19, 0.19], [0.81, 0.19], [0.19, 0.81], [0.81, 0.81]]) {
      oval(c, 'rgba(0,0,0,.6)', x * z, y * z + z * 0.02, z * 0.075)
      oval(c, '#d6d2e0', x * z, y * z, z * 0.055)
    }
  },
  glass(c, z, color, v) {
    fill(c, z, color)
    fill(c, z, radial(c, z * 0.4, z * 0.35, z * 0.8, 'rgba(255,255,255,.55)', 'rgba(255,255,255,.06)', 'rgba(0,0,20,.4)'))
    const lead = '#17111d'
    line(c, lead, z / 16, [z / 2, 0], [z / 2, z])
    line(c, lead, z / 16, [0, z / 2], [z, z / 2])
    poly(c, color, [z / 2, z * 0.18], [z * 0.82, z / 2], [z / 2, z * 0.82], [z * 0.18, z / 2])
    poly(c, 'rgba(255,255,255,.3)', [z / 2, z * 0.18], [z * 0.82, z / 2], [z / 2, z / 2])
    outline(c, lead, z / 16, [z / 2, z * 0.18], [z * 0.82, z / 2], [z / 2, z * 0.82], [z * 0.18, z / 2])
    mark(c, z * 1, v, 'rgba(255,255,255,.55)', 0.62)
  },
  ember(c, z, color, v) {
    fill(c, z, '#1a1016')
    // 底色帶一點本色，在黑底盤面上才看得清楚
    c.globalAlpha = 0.42
    fill(c, z, color)
    c.globalAlpha = 1
    const d = dice(v * 31 + 5)
    c.save()
    c.shadowColor = color
    c.shadowBlur = z / 7
    for (let i = 0; i < 5; i++) line(c, color, z / 11, [d.range(0, z), 0], [d.range(0.2, 0.8) * z, d.range(0.3, 0.7) * z], [d.range(0, z), z])
    line(c, color, z / 9, [0, d.range(0.3, 0.7) * z], [z * 0.5, z * 0.5], [z, d.range(0.3, 0.7) * z])
    c.restore()
    outline(c, color, z / 9, [z * 0.06, z * 0.06], [z * 0.94, z * 0.06], [z * 0.94, z * 0.94], [z * 0.06, z * 0.94])
    box(c, 'rgba(20,10,16,.55)', z * 0.27, z * 0.27, z * 0.46, z * 0.46, z * 0.08)
    mark(c, z, v, '#fff0c8')
  },
  rune(c, z, color, v) {
    fill(c, z, linear(c, 0, 0, 0, z, '#565064', '#2a2634'))
    box(c, color, z * 0.09, z * 0.09, z * 0.82, z * 0.82, z * 0.2)
    box(c, linear(c, 0, 0, 0, z, 'rgba(20,14,28,.35)', 'rgba(20,14,28,.72)'), z * 0.17, z * 0.17, z * 0.66, z * 0.66, z * 0.14)
    bevel(c, z, z / 14, 0.3, 0.5)
    c.save()
    c.shadowColor = color
    c.shadowBlur = z / 4
    mark(c, z, v, '#ffffff', 1.25, 1.6)
    c.restore()
  }
}
export const CELL_STYLES = Object.keys(MATERIALS)

export function drawCell(c: Ctx, x: number, y: number, z: number, value: number, style = 'gem') {
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.rect(0, 0, z, z)
  c.clip()
  // 垃圾行與炸彈每種材質都長一樣，才不會認錯
  if (value === GARBAGE || value === BOMB) {
    fill(c, z, CELL_COLORS[value])
    bevel(c, z, z / 6)
    if (value === BOMB) drawBomb(c, z / 2, z / 2, z)
    else crack(c, z)
  } else (MATERIALS[style] ?? MATERIALS.gem)(c, z, CELL_COLORS[value], value)
  c.strokeStyle = '#0a0710'
  c.lineWidth = Math.max(1, z / 32) * 2
  c.strokeRect(0, 0, z, z)
  c.restore()
}

/** 每種方塊的刻紋不同，不只靠顏色分辨 */
function mark(c: Ctx, z: number, value: number, ink: string, size = 1, bold = 1) {
  const x = z / 2
  const y = z / 2
  const w = Math.max(1, z / 22) * bold
  const r = z * 0.17 * size
  if (value === 1) outline(c, ink, w, [x, y - r], [x + r, y], [x, y + r], [x - r, y])
  else if (value === 2) outline(c, ink, w, [x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r])
  else if (value === 3) outline(c, ink, w, [x, y - r], [x + r, y + r * 0.8], [x - r, y + r * 0.8])
  else if (value === 4) line(c, ink, w, [x - r, y + r], [x + r, y - r])
  else if (value === 5) line(c, ink, w, [x - r, y - r], [x + r, y + r])
  else if (value === 6) line(c, ink, w, [x + r * 0.6, y - r], [x + r * 0.6, y + r], [x - r, y + r])
  else line(c, ink, w, [x - r * 0.6, y - r], [x - r * 0.6, y + r], [x + r, y + r])
}
function crack(c: Ctx, z: number) {
  const r = z * 0.17
  const m = z / 2
  line(c, 'rgba(0,0,0,.4)', Math.max(1, z / 22), [m - r, m - r], [m, m - r * 0.1], [m - r * 0.4, m + r * 0.4], [m + r * 0.6, m + r])
}
function drawBomb(c: Ctx, x: number, y: number, z: number) {
  oval(c, '#fff4d0', x, y, z * 0.27)
  oval(c, '#d92c18', x, y, z * 0.17)
  box(c, '#fff4d0', x - z * 0.03, y - z * 0.09, z * 0.06, z * 0.18, 1)
}
