import {VIEW} from '../config/app'
import {sheet} from './finish'
import {cloud} from './noise'
import {box, dice, glow, line, linear, mirror, oval, poly, radial, type Ctx} from './paint'

const {w: W, h: H} = VIEW
const MOON = {x: 1290, y: 230, r: 165}

/** 用雜訊畫一張雲霧，ink 決定每個像素的顏色與濃度 */
function mist(w: number, h: number, ink: (x: number, y: number) => [number, number, number, number]) {
  const cv = sheet(w, h)
  const c = cv.getContext('2d')!
  const img = c.createImageData(w, h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) img.data.set(ink(x, y), (y * w + x) * 4)
  c.putImageData(img, 0, 0)
  return cv
}

/** 尖拱窗，中間一道窗櫺 */
function lancet(c: Ctx, x: number, y: number, w: number, h: number, lit: boolean, wall: string) {
  const pts = [[x - w, y + h], [x - w, y], [x - w, y - w * 1.1, x, y - w * 2], [x + w, y - w * 1.1, x + w, y], [x + w, y + h]]
  if (!lit) return poly(c, 'rgba(0,0,0,.35)', ...pts)
  glow(c, '#ff8a34', 16, () => poly(c, linear(c, 0, y - w * 2, 0, y + h, '#ffe2a0', '#f29a40', '#a8481e'), ...pts))
  line(c, wall, w * 0.32, [x, y - w * 2], [x, y + h])
  line(c, wall, w * 0.26, [x - w, y + h * 0.35], [x + w, y + h * 0.35])
}

/** 一座哥德塔：扶壁、雉堞、尖頂、小角塔。右側受月光。 */
function tower(c: Ctx, x: number, top: number, w: number, color: string, side: string, r: ReturnType<typeof dice>, lights: number) {
  const body = linear(c, x - w, 0, x + w, 0, color, color, side)
  // 往下漸寬的扶壁
  for (const s of [-1, 1]) poly(c, s < 0 ? color : side, [x + s * w * 0.92, top + 50], [x + s * w * 1.3, top + 120], [x + s * w * 1.42, H], [x + s * w * 0.8, H])
  box(c, body, x - w, top, w * 2, H - top)
  // 挑出的雉堞
  poly(c, body, [x - w, top + 24], [x - w * 1.22, top + 6], [x - w * 1.22, top - 8], [x + w * 1.22, top - 8], [x + w * 1.22, top + 6], [x + w, top + 24])
  const teeth = Math.max(3, Math.round(w / 7))
  for (let i = 0; i < teeth; i++) box(c, i > teeth / 2 ? side : color, x - w * 1.22 + (i * w * 2.44) / teeth, top - 17, (w * 2.44) / teeth - 4, 10)
  // 主尖頂帶弧度，旁邊兩支小尖塔
  const roof = w * r.range(2.7, 3.9)
  const spire = (sx: number, sw: number, sh: number, base: number) => {
    poly(c, linear(c, sx - sw, 0, sx + sw, 0, color, color, side), [sx - sw, base], [sx - sw * 0.34, base - sh * 0.42, sx, base - sh], [sx + sw * 0.34, base - sh * 0.42, sx + sw, base])
    line(c, side, 1, [sx, base - sh], [sx + sw * 0.34, base - sh * 0.42, sx + sw, base])
    line(c, color, 2.4, [sx, base - sh - 22], [sx, base - sh + 6])
    line(c, color, 2, [sx - 6, base - sh - 13], [sx + 6, base - sh - 13])
  }
  spire(x, w * 0.98, roof, top - 8)
  for (const s of [-1, 1]) {
    box(c, s < 0 ? color : side, x + s * w * 1.1 - w * 0.17, top - 40, w * 0.34, 60)
    spire(x + s * w * 1.1, w * 0.24, w * 1.25, top - 38)
  }
  // 石縫與橫飾帶
  for (let y = top + 34; y < H; y += 74) {
    line(c, 'rgba(0,0,0,.28)', 3, [x - w, y], [x + w, y])
    line(c, 'rgba(255,190,160,.07)', 1.2, [x - w, y + 3], [x + w, y + 3])
  }
  const cols = w > 36 ? 2 : 1
  for (let j = 0; j < 6; j++) for (let i = 0; i < cols; i++)
    if (r() < 0.8) lancet(c, x + (cols > 1 ? (i - 0.5) * w * 0.86 : 0), top + 58 + j * 74, w * (cols > 1 ? 0.15 : 0.2), 22, r() < lights, color)
}

/** 相連的城牆，下面是一排尖拱 */
function wall(c: Ctx, x0: number, x1: number, y: number, color: string) {
  box(c, color, x0, y, x1 - x0, H - y)
  for (let x = x0; x < x1; x += 22) box(c, color, x, y - 11, 13, 12)
  for (let x = x0 + 30; x < x1 - 20; x += 58) poly(c, 'rgba(0,0,0,.3)', [x - 17, y + 96], [x - 17, y + 52], [x - 15, y + 34, x, y + 22], [x + 15, y + 34, x + 17, y + 52], [x + 17, y + 96])
}

/** 紅月下的王城：雲層、三層城堡、石造露台。 */
export function drawBackdrop(c: Ctx) {
  const r = dice(7)
  c.fillStyle = linear(c, 0, 0, 0, H, '#0b0a18', '#241a38', '#4a2436', '#17101a')
  c.fillRect(0, 0, W, H)
  for (let i = 0; i < 240; i++) oval(c, `rgba(255,240,220,${r.range(0.08, 0.6)})`, r.range(0, W), r.range(0, 460), r.range(0.3, 1.4))
  for (let i = 0; i < 9; i++) {
    const [x, y] = [r.range(40, 1050), r.range(30, 260)]
    line(c, 'rgba(255,240,220,.35)', 0.8, [x - 5, y], [x + 5, y])
    line(c, 'rgba(255,240,220,.35)', 0.8, [x, y - 5], [x, y + 5])
  }

  // 月亮：光暈、受光球面、斑駁月海
  const {x: mx, y: my, r: mr} = MOON
  oval(c, radial(c, mx, my, 620, 'rgba(255,120,90,.6)', 'rgba(190,60,70,.24)', 'rgba(120,30,60,.08)', 'rgba(120,30,60,0)'), mx, my, 620)
  glow(c, '#ff8a60', 60, () => oval(c, radial(c, mx - 24, my - 28, mr * 1.25, '#ffe6c0', '#f5a272', '#cc5644', '#8e2c38'), mx, my, mr))
  c.save()
  c.beginPath()
  c.arc(mx, my, mr, 0, 7)
  c.clip()
  c.drawImage(mist(220, 220, (x, y) => {
    const n = cloud(x / 42 + 3, y / 42 + 9)
    return [110, 26, 42, Math.max(0, Math.min(1, (n - 0.47) * 5)) * 105]
  }), mx - mr, my - mr, mr * 2, mr * 2)
  for (const [dx, dy, s] of [[-62, -52, 24], [44, 42, 30], [-32, 72, 15], [72, -58, 17], [-96, 22, 13], [10, -96, 12], [14, -12, 11]]) {
    oval(c, 'rgba(90,20,36,.34)', mx + dx, my + dy, s, s * 0.86)
    line(c, 'rgba(255,220,180,.4)', 2.4, [mx + dx - s * 0.7, my + dy + s * 0.55], [mx + dx, my + dy + s * 1.05, mx + dx + s * 0.75, my + dy + s * 0.5])
  }
  oval(c, radial(c, mx - 60, my - 70, mr * 1.9, 'rgba(60,8,30,0)', 'rgba(60,8,30,.1)', 'rgba(50,6,30,.5)'), mx, my, mr)
  c.restore()

  // 雲層：靠近月亮的邊緣被照紅
  c.imageSmoothingQuality = 'high'
  c.drawImage(mist(480, 200, (x, y) => {
    const n = cloud(x / 88, y / 26 + 4, 6)
    const d = Math.min(1, Math.hypot(x / 0.3 - mx, y / 0.3 - my) / 780)
    const a = Math.max(0, Math.min(1, (n - 0.46) * 4.2)) * (0.35 + 0.65 * (y / 200)) * 0.72
    const lit = (1 - d) * (1 - a * 0.45)
    return [44 + 190 * lit, 30 + 74 * lit, 58 + 40 * lit, a * 255]
  }), 0, 0, W, 667)
  // 掠過月前的蝠群
  for (const [x, y, s] of [[1150, 150, 1], [1186, 128, 0.7], [1122, 186, 0.8], [1210, 172, 0.55], [1408, 120, 0.6], [1080, 142, 0.5]]) mirror(c, x, () =>
    poly(c, '#140a16', [0, y - 3 * s], [7 * s, y - 12 * s, 22 * s, y - 10 * s], [17 * s, y - 5 * s], [15 * s, y + 3 * s], [9 * s, y - 2 * s], [4 * s, y + 6 * s], [0, y + 4 * s]))

  const layers = [
    {color: '#35243f', side: '#5e3446', base: 610, n: 15, w: [15, 30], h: [90, 300], lights: 0.25, haze: 'rgba(120,56,78,.34)'},
    {color: '#20162b', side: '#46273a', base: 690, n: 10, w: [26, 46], h: [120, 350], lights: 0.4, haze: 'rgba(92,44,70,.3)'},
    {color: '#120b1a', side: '#2c1826', base: 780, n: 7, w: [38, 62], h: [130, 340], lights: 0.5, haze: 'rgba(60,28,48,.22)'}
  ]
  layers.forEach((l, k) => {
    wall(c, 0, W, l.base - 26, l.color)
    const spots = Array.from({length: l.n}, (_, i) => ((i + r.range(0.15, 0.85)) * W) / l.n)
    // 中央留低一點，讓盤面與月亮透氣
    for (const x of spots) tower(c, x, l.base - r.range(l.h[0], l.h[1]) * (x > 560 && x < 1120 ? 0.6 : 1), r.range(l.w[0], l.w[1]), l.color, l.side, r, l.lights)
    c.fillStyle = linear(c, 0, l.base - 330, 0, l.base + 60, 'rgba(0,0,0,0)', l.haze)
    c.fillRect(0, l.base - 330, W, H)
    c.drawImage(mist(400, 80, (x, y) => {
      const n = cloud(x / 60 + k * 40, y / 16 + k * 9)
      return [150, 84, 108, Math.max(0, n - 0.42) * 2.6 * Math.sin((y / 80) * Math.PI) * 120]
    }), 0, l.base - 130, W, 250)
  })

  // 石造露台：透視地磚與倒映的月光
  const floor = 792
  c.fillStyle = linear(c, 0, floor, 0, H, '#2a1c2c', '#150e18')
  c.fillRect(0, floor, W, H - floor)
  c.save()
  c.beginPath()
  c.rect(0, floor, W, H - floor)
  c.clip()
  c.save()
  c.translate(mx, floor + 40)
  c.scale(4.2, 0.55)
  oval(c, radial(c, 0, 0, 130, 'rgba(255,122,88,.34)', 'rgba(255,90,80,0)'), 0, 0, 130)
  c.restore()
  for (let i = -26; i <= 26; i++) {
    line(c, 'rgba(5,2,8,.6)', 2.4, [W / 2 + i * 58, floor], [W / 2 + i * 118, H])
    line(c, 'rgba(255,170,140,.08)', 1, [W / 2 + i * 58 + 3, floor], [W / 2 + i * 118 + 4, H])
  }
  for (const y of [floor + 14, floor + 34, floor + 62, floor + 98]) {
    line(c, 'rgba(5,2,8,.6)', 2.4, [0, y], [W, y])
    line(c, 'rgba(255,170,140,.1)', 1, [0, y + 2.4], [W, y + 2.4])
  }
  c.restore()
  // 欄杆：壓頂石、花瓶柱與燭台
  box(c, linear(c, 0, floor - 62, 0, floor - 46, '#54384a', '#21141f'), 0, floor - 62, W, 15)
  box(c, linear(c, 0, floor - 6, 0, floor + 8, '#46303f', '#1a101a'), 0, floor - 6, W, 13)
  for (let x = 14; x < W; x += 36) poly(c, linear(c, x - 9, 0, x + 9, 0, '#160e18', '#23161f', '#523444'), [x - 5, floor - 47], [x + 5, floor - 47], [x + 3, floor - 38, x + 9, floor - 22], [x + 8, floor - 10, x + 5, floor - 6], [x - 5, floor - 6], [x - 8, floor - 10, x - 9, floor - 22], [x - 3, floor - 38, x - 5, floor - 47])
  for (const x of [60, 390, 1090, 1560]) {
    box(c, linear(c, x - 24, 0, x + 24, 0, '#1a111c', '#2b1c28', '#5c3a49'), x - 24, floor - 74, 48, 86)
    box(c, linear(c, x - 30, 0, x + 30, 0, '#281a27', '#6e4856'), x - 30, floor - 84, 60, 12)
    for (const [dx, h] of [[-13, 18], [0, 30], [13, 13]]) {
      box(c, linear(c, x + dx - 5, 0, x + dx + 5, 0, '#8a7458', '#f0dcb4'), x + dx - 5, floor - 84 - h, 10, h, 2)
      glow(c, '#ff9a3c', 26, () => poly(c, '#ffd98a', [x + dx, floor - 104 - h], [x + dx + 6, floor - 90 - h, x + dx, floor - 85 - h], [x + dx - 6, floor - 90 - h, x + dx, floor - 104 - h]))
    }
    oval(c, radial(c, x, floor - 110, 120, 'rgba(255,160,70,.24)', 'rgba(255,120,50,0)'), x, floor - 110, 120)
  }
  c.fillStyle = radial(c, W / 2, H / 2, 1000, 'rgba(0,0,0,0)', 'rgba(0,0,0,.05)', 'rgba(0,0,0,.6)')
  c.fillRect(0, 0, W, H)
}
