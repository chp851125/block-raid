import {box, line, linear, outline, poly, type Ctx} from './paint'

const INK = '#0a0710'

/** 雕花金框：斜光金邊、內細線、四角捲葉與菱石 */
export function drawBorder(c: Ctx, x: number, y: number, w: number, h: number) {
  c.save()
  c.translate(x, y)
  const rect = (o: number) => [[o, o], [w - o, o], [w - o, h - o], [o, h - o]]
  outline(c, INK, 6, ...rect(2))
  outline(c, linear(c, w, 0, 0, h, '#fff0b8', '#c2913c', '#6d4a1e', '#c2913c', '#5d3f1a'), 3, ...rect(2))
  outline(c, 'rgba(217,168,60,.5)', 1, ...rect(8))
  // 小面板的角飾跟著縮小，太小就只留菱石，才不會擠到文字
  const short = Math.min(w, h)
  const k = Math.min(1, Math.max(0.5, short / 170))
  for (const [cx, sx] of [[0, 1], [w, -1]]) for (const [cy, sy] of [[0, 1], [h, -1]]) {
    c.save()
    c.translate(cx, cy)
    c.scale(sx * k, sy * k)
    c.lineCap = 'round'
    if (short > 80) for (const [ink, width] of [[INK, 5], ['#d9a83c', 2.4]] as const) {
      line(c, ink, width, [4, 36], [6, 20, 15, 15], [20, 6, 36, 4])
      line(c, ink, width, [12, 30], [18, 28, 17, 21])
      line(c, ink, width, [30, 12], [28, 18, 21, 17])
    }
    poly(c, INK, [3, -8], [14, 3], [3, 14], [-8, 3])
    poly(c, '#f5d684', [3, -5], [11, 3], [3, 11], [-5, 3])
    poly(c, '#b23a40', [3, -1.5], [7.5, 3], [3, 7.5], [-1.5, 3])
    c.restore()
  }
  c.restore()
}

/** 完整面板：暗紫底、菱格暗紋加上金框；四周要留 PANEL_PAD */
export const PANEL_PAD = 10
export function drawPanel(c: Ctx, x: number, y: number, w: number, h: number) {
  box(c, linear(c, 0, y, 0, y + h, '#2b2036', '#1a1322', '#110c17'), x, y, w, h, 4)
  c.save()
  c.beginPath()
  c.rect(x + 6, y + 6, w - 12, h - 12)
  c.clip()
  for (let j = 0; j * 22 < h + 22; j++) for (let i = 0; i * 22 < w + 22; i++) {
    const px = x + i * 22 + (j % 2) * 11
    const py = y + j * 22
    outline(c, 'rgba(217,168,60,.055)', 1, [px, py - 7], [px + 7, py], [px, py + 7], [px - 7, py])
  }
  c.restore()
  drawBorder(c, x, y, w, h)
}

/** 切角按鈕的金框，做成九宮格圖給 CSS 用；底色由 CSS 漸層負責，才不會有接縫 */
export function drawButton(c: Ctx, w: number, h: number) {
  const n = 9
  const cut = (o: number) => [[n, o], [w - n, o], [w - o, n], [w - o, h - n], [w - n, h - o], [n, h - o], [o, h - n], [o, n]]
  outline(c, '#d0a04a', 2, ...cut(1))
  outline(c, 'rgba(245,214,132,.28)', 1, ...cut(5))
}
