import {VIEW} from '../config/app'
import {box, dice, glow, linear, oval, poly, radial, type Ctx} from './paint'

/** 紅月下的王城：遠近三層尖塔、燈火、霧。 */
export function drawBackdrop(c: Ctx) {
  const {w: W, h: H} = VIEW
  const r = dice(7)
  c.fillStyle = linear(c, 0, 0, 0, H, '#0b0a18', '#241a38', '#4a2436', '#17101a')
  c.fillRect(0, 0, W, H)
  for (let i = 0; i < 140; i++) oval(c, `rgba(255,240,220,${r.range(0.1, 0.55)})`, r.range(0, W), r.range(0, 420), r.range(0.4, 1.5))
  oval(c, radial(c, 1290, 230, 480, 'rgba(255,110,90,.55)', 'rgba(180,50,70,.2)', 'rgba(120,30,60,0)'), 1290, 230, 480)
  oval(c, radial(c, 1270, 210, 200, '#ffd9b0', '#e8815c', '#b8443e'), 1290, 230, 165)
  for (const [x, y, s] of [[1230, 180, 26], [1330, 270, 34], [1260, 300, 16], [1360, 170, 18]]) oval(c, 'rgba(140,40,50,.22)', x, y, s, s * 0.8)
  const layers: [string, number, number][] = [['#2c2036', 620, 16], ['#1d1526', 700, 12], ['#110c18', 780, 9]]
  for (const [color, base, n] of layers) {
    for (let i = 0; i < n; i++) {
      const x = ((i + r.range(0.1, 0.9)) * W) / n
      const w = r.range(26, 56)
      const h = r.range(120, 380)
      const top = base - h
      poly(c, color, [x - w, H], [x - w, top], [x - w - 8, top], [x - w - 8, top - 12], [x, top - w * 3.2], [x + w + 8, top - 12], [x + w + 8, top], [x + w, top], [x + w, H])
      box(c, color, x - 1.5, top - w * 3.2 - 26, 3, 30)
      for (let j = 0; j < 5; j++) if (r() < 0.45) glow(c, '#ff9a3c', 8, () => box(c, 'rgba(255,170,80,.7)', x - 5 + (r() < 0.5 ? -14 : 12), top + 24 + j * 40, 9, 18, 5))
    }
    c.fillStyle = color
    c.fillRect(0, base + 40, W, H)
  }
  for (let i = 0; i < 46; i++) {
    c.save()
    c.translate(r.range(0, W), r.range(600, 890))
    c.scale(4, 1)
    oval(c, radial(c, 0, 0, 60, 'rgba(150,90,110,.13)', 'rgba(150,90,110,0)'), 0, 0, 60)
    c.restore()
  }
  c.fillStyle = radial(c, W / 2, H / 2, 1000, 'rgba(0,0,0,0)', 'rgba(0,0,0,.05)', 'rgba(0,0,0,.55)')
  c.fillRect(0, 0, W, H)
}
