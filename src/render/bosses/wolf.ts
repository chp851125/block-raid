import {gem, gold, INK, iron, part, rod, studs, tones, type Tones} from '../detail'
import {dice, glow, line, linear, mirror, oval, poly, radial, ring, type Ctx} from '../paint'
import {CX, type BossArt} from './types'

const PELT = tones('#6d6a8c', '#16121f')
const PALE = tones('#b9b2c8', '#4a4460')
const claw = (c: Ctx, x: number, y: number, h: number, w: number, lean = 0) => part(c, linear(c, x + w, y, x - w, y + h, '#fffbea', '#cdb98c', '#54403a'), 1.8, [x - w, y], [x + w, y], [x + w * 0.8 + lean, y + h * 0.6, x + lean, y + h], [x - w + lean * 0.4, y + h * 0.5, x - w, y])
/** 一撮朝 turn 方向長的毛 */
const tuft = (c: Ctx, x: number, y: number, len: number, turn: number, [lit, mid, deep]: Tones, w = len * 0.3) => {
  c.save(); c.translate(x, y); c.rotate(turn)
  part(c, linear(c, 0, -len * 0.2, 0, len, deep, mid, lit), 1.5, [-w, -len * 0.2], [-w * 1.3, len * 0.45, w * 0.3, len], [w * 1.4, len * 0.4, w, -len * 0.2])
  line(c, 'rgba(8,4,16,.35)', 1.4, [0, 0], [-w * 0.2, len * 0.5, w * 0.2, len * 0.8]); c.restore()
}

/** 吞月魔狼：背後是咬缺一角的月亮，頸上掛著掙斷的鐵鍊 */
export const wolf: BossArt = {
  back(c) {
    // 被咬掉一塊的紅月
    const [mx, my, mr] = [CX, 236, 224]
    oval(c, radial(c, mx, my, 310, 'rgba(255,120,80,.4)', 'rgba(255,90,60,.16)', 'rgba(200,30,40,0)'), mx, my, 310)
    c.save(); c.beginPath(); c.rect(0, 0, 640, 760); for (const [x, y, r] of [[512, 74, 60], [546, 176, 46], [424, 18, 40]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7) } c.clip('evenodd')
    oval(c, INK, mx, my, mr + 3); oval(c, radial(c, mx + 60, my - 70, 330, '#ffe6c0', '#eda47c', '#a8434a', '#4a1428'), mx, my, mr)
    for (const [x, y, r] of [[-130, -60, 34], [-86, 60, 22], [-168, 40, 18], [120, 90, 30], [160, 10, 20], [-60, -150, 26], [40, -176, 16], [150, -90, 14]]) { oval(c, 'rgba(110,34,48,.5)', mx + x, my + y, r, r * 0.86); oval(c, 'rgba(255,214,176,.35)', mx + x - 3, my + y + 4, r * 0.8, r * 0.66) } c.restore()
    // 尾巴
    const r = dice(8)
    for (let i = 0; i <= 26; i++) { const t = i / 26, x = CX + 120 + Math.sin(t * 2.1) * 158, y = 654 - t * 250; for (const s of [-1, 1]) tuft(c, x, y, (40 + Math.sin(t * 3.1) * 44) * r.range(0.85, 1.1), Math.PI + s * (0.75 - t * 0.4) + 0.25 - t * 0.6, t > 0.82 ? PALE : PELT) }
    // 後腿
    mirror(c, CX, () => { part(c, linear(c, 220, 480, 90, 700, ...PELT), 3, [80, 520], [150, 440, 212, 520], [246, 590, 206, 676], [150, 716, 90, 690]); for (let i = 0; i < 9; i++) tuft(c, 196 + Math.sin(i / 3) * 24, 500 + i * 20, 38, -0.7 + i * 0.06, PELT); part(c, linear(c, 0, 676, 0, 722, ...PELT), 2.6, [120, 700], [130, 676, 176, 676], [234, 680, 240, 716], [118, 720]); for (let i = 0; i < 3; i++) claw(c, 172 + i * 26, 700, 26, 7, 6) })
  },
  body(c) {
    // 胸腹
    part(c, linear(c, CX + 160, 360, CX - 160, 690, ...PELT), 3.2, [CX - 150, 380], [CX - 176, 520, CX - 96, 668], [CX, 706, CX + 96, 668], [CX + 176, 520, CX + 150, 380])
    const r = dice(21)
    // 由下往上畫，上排蓋住下排的毛根
    for (let k = 7; k >= 0; k--) for (let i = -5; i <= 5; i++) { const w = 1 - Math.max(0, k - 3) * 0.08; tuft(c, CX + (i + (k % 2) * 0.5) * 25 * w + r.range(-7, 7), 410 + k * 28 - Math.abs(i) * 6 + r.range(-8, 8), r.range(56, 76), -i * 0.09 + r.range(-0.12, 0.12), Math.abs(i) < 2 + (k % 2) ? PALE : PELT, 14) }
    // 舊傷疤
    for (const [a, b, d, e] of [[-70, 560, -30, 640], [-50, 552, -8, 634]]) { line(c, '#2a0c16', 7, [CX + a, b], [CX + (a + d) / 2 + 8, (b + e) / 2, CX + d, e]); line(c, '#c4505c', 3, [CX + a, b], [CX + (a + d) / 2 + 8, (b + e) / 2, CX + d, e]) }
    // 三圈鬃毛，由外往內
    for (const [rad, len, n, col] of [[132, 92, 30, PELT], [104, 82, 26, tones('#565274', '#100c1a')], [84, 62, 24, PELT]] as const) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; tuft(c, CX + Math.sin(-a) * rad * 1.04, 252 + Math.cos(a) * rad, len * r.range(0.82, 1.14), a + r.range(-0.1, 0.1), col) }
    // 耳朵
    mirror(c, CX, () => { part(c, linear(c, 124, 30, 30, 190, ...PELT), 3, [28, 168], [34, 90, 82, 14], [126, 84, 122, 196]); part(c, linear(c, 0, 50, 0, 180, '#c4707c', '#5b2434', '#1c0a14'), 1.8, [50, 160], [54, 100, 82, 50], [108, 104, 104, 182]); for (let i = 0; i < 3; i++) tuft(c, 58 + i * 13, 176 - i * 2, 46 - i * 5, Math.PI + 0.12, PALE) ; line(c, INK, 5, [116, 104], [103, 112], [118, 122]) })
    // 下顎與血盆大口
    part(c, linear(c, CX + 50, 320, CX - 50, 424, ...PELT), 3, [CX - 62, 300], [CX - 58, 380, CX - 34, 416], [CX, 436, CX + 34, 416], [CX + 58, 380, CX + 62, 300]); part(c, radial(c, CX, 356, 60, '#ff8a50', '#a01c2c', '#2a0610'), 2.6, [CX - 48, 316], [CX - 44, 372, CX - 26, 398], [CX, 410, CX + 26, 398], [CX + 44, 372, CX + 48, 316]); part(c, linear(c, 0, 360, 0, 404, '#f08a92', '#a83448'), 1.8, [CX - 22, 366], [CX, 354, CX + 22, 366], [CX + 22, 396, CX, 402], [CX - 22, 396, CX - 22, 366]); line(c, 'rgba(90,10,30,.6)', 2, [CX, 364], [CX, 396]); for (const [x, h, w] of [[-34, -34, 7], [34, -34, 7], [-20, -18, 4.6], [20, -18, 4.6], [-8, -14, 4], [8, -14, 4]]) claw(c, CX + x, 398 - Math.abs(x) * 0.42, h, w)
    // 頭
    part(c, linear(c, CX + 110, 130, CX - 110, 340, '#9a94b4', '#5a5474', '#1c1628'), 3.2, [CX - 62, 142], [CX, 108, CX + 62, 142], [CX + 108, 180, CX + 104, 222], [CX + 142, 262], [CX + 106, 266], [CX + 116, 298], [CX + 74, 296], [CX + 60, 330], [CX + 30, 344, CX, 336], [CX - 30, 344, CX - 60, 330], [CX - 74, 296], [CX - 116, 298], [CX - 106, 266], [CX - 142, 262], [CX - 104, 222], [CX - 108, 180, CX - 62, 142])
    for (let i = 0; i < 5; i++) mirror(c, CX, () => tuft(c, 8 + i * 13, 134 + i * 7, 40, -0.12 - i * 0.12, PELT))
    // 長吻
    part(c, linear(c, CX + 50, 190, CX - 50, 340, '#d8d0e4', '#8b84a4', '#3a3450'), 2.6, [CX - 26, 190], [CX, 180, CX + 26, 190], [CX + 34, 250], [CX + 60, 300, CX + 54, 326], [CX + 28, 344, CX, 330], [CX - 28, 344, CX - 54, 326], [CX - 60, 300, CX - 34, 250])
    for (let i = 0; i < 3; i++) mirror(c, CX, () => { line(c, 'rgba(20,10,30,.6)', 2.6, [6, 254 + i * 11], [20, 246 + i * 11, 34 + i * 4, 258 + i * 12]) }); line(c, 'rgba(255,255,255,.5)', 3, [CX + 3, 196], [CX + 5, 246])
    part(c, linear(c, CX + 24, 276, CX - 24, 312, '#6b6080', '#1c1424', '#08040c'), 2.4, [CX - 27, 284], [CX, 270, CX + 27, 284], [CX + 22, 306, CX, 314], [CX - 22, 306, CX - 27, 284]); mirror(c, CX, () => { oval(c, '#000', 13, 294, 6, 4.4, 0.4); oval(c, 'rgba(255,255,255,.6)', 12, 281, 6, 2); for (const [x, y] of [[30, 312], [40, 306], [38, 320]]) oval(c, INK, x, y, 1.8) }); line(c, INK, 3, [CX, 312], [CX, 330])
    mirror(c, CX, () => { claw(c, 44, 326, 46, 8, -3); claw(c, 27, 334, 20, 5); claw(c, 12, 332, 15, 4.6); claw(c, 56, 318, 20, 5, -2)
      // 眼窩與壓低的眉
      part(c, '#12060e', 2, [24, 232], [44, 200, 86, 194], [78, 226, 46, 238]); part(c, linear(c, 90, 160, 20, 220, '#a8a2c0', '#4a4462', '#1c1628'), 2.4, [14, 222], [28, 178, 94, 166], [100, 184], [60, 192, 26, 230]); for (let i = 0; i < 3; i++) tuft(c, 100 + i * 9, 262 + i * 6, 34, -0.9 + i * 0.2, PALE) })
    // 橫過左眼的疤
    line(c, '#2a0c16', 7, [CX - 86, 150], [CX - 62, 200], [CX - 70, 262]); line(c, '#d8606c', 3, [CX - 86, 150], [CX - 62, 200], [CX - 70, 262])
  },
  front(c) {
    // 鐵項圈與掙斷的鐵鍊
    for (const [ink, w] of [[INK, 34], [iron(c, CX + 130, 400, CX - 130, 470), 28]] as const) line(c, ink, w, [CX - 128, 404], [CX, 510, CX + 128, 404]); line(c, gold(c, CX + 120, 0, CX - 120, 0), 3, [CX - 122, 394], [CX, 496, CX + 122, 394]); line(c, gold(c, CX + 120, 0, CX - 120, 0), 3, [CX - 130, 416], [CX, 522, CX + 130, 416]); for (const [x, y] of [[-96, 428], [-56, 448], [56, 448], [96, 428]]) { part(c, linear(c, CX + x + 8, 0, CX + x - 8, 0, '#fbfaff', '#8a849c', '#3a3448'), 1.8, [CX + x - 9, y + 4], [CX + x, y + 38], [CX + x + 9, y + 4]); studs(c, 4, [CX + x, y]) } gem(c, CX, 458, 14, '#ff5a3c')
    // 前腳
    mirror(c, CX, s => {
      part(c, linear(c, 220, 380, 110, 640, ...PELT), 3.2, [108, 400], [176, 350, 214, 430], [232, 500, 206, 570], [196, 620, 204, 678], [118, 678], [126, 610, 116, 560], [96, 480, 108, 400])
      const f = dice(40 + s)
      for (let k = 6; k >= 0; k--) for (let i = 0; i < 4; i++) if (k < 5 || i % 3 === 0) tuft(c, 124 + i * 23 + (k % 2) * 9 + f.range(-5, 5), 396 + k * 31 + f.range(-7, 7), f.range(52, 70), 0.22 - i * 0.17 + f.range(-0.1, 0.1), i > 1 ? PALE : PELT, 14)
      // 肩頭一圈毛，蓋住最上排的毛根
      for (let i = 0; i < 9; i++) { const a = -1.9 + i * 0.42; tuft(c, 158 - Math.sin(a) * 26, 392 + Math.cos(a) * 18, f.range(50, 64), a, i > 6 ? PELT : i % 2 ? PALE : PELT, 15) }
      line(c, 'rgba(8,4,16,.5)', 3, [150, 590], [158, 630, 154, 668])
      part(c, linear(c, 200, 660, 110, 722, ...PELT), 3, [98, 712], [94, 666, 150, 656], [226, 652, 234, 712], [230, 724], [100, 724]); for (let i = 0; i < 4; i++) { part(c, linear(c, 0, 672, 0, 720, '#9a94b4', '#4a4462', '#1c1628'), 2, [100 + i * 32, 716], [98 + i * 32, 676, 116 + i * 32, 674], [136 + i * 32, 676, 132 + i * 32, 716]); claw(c, 116 + i * 32, 702, 32, 9, 3) }
      // 腳鐐
      if (s > 0) { for (const [ink, w] of [[INK, 25], [iron(c, 210, 630, 116, 650), 19]] as const) line(c, ink, w, [114, 634], [160, 652, 208, 634]); studs(c, 4, [138, 643], [186, 643]) }
    })
    for (let i = 0; i < 5; i++) { const [x, y] = [CX + 214 + i * 13, 646 + Math.sin(i * 0.9) * 14 + i * 9]; for (const [ink, w] of [[INK, 9], [i % 2 ? '#8a8598' : '#d0cadc', 4.6]] as const) { c.beginPath(); c.ellipse(x, y, i % 2 ? 11 : 9, i % 2 ? 4 : 7, 0.5, 0, 7); c.strokeStyle = ink; c.lineWidth = w; c.stroke() } }
    rod(c, '#8a8598', 4, [CX - 6, 482], [CX - 6, 500]); ring(c, INK, 9, CX - 6, 510, 11); ring(c, '#d0cadc', 4.6, CX - 6, 510, 11); ring(c, INK, 9, CX - 2, 532, 10, 0.4, 5.4); ring(c, '#8a8598', 4.6, CX - 2, 532, 10, 0.4, 5.4)
  },
  glow(c) {
    mirror(c, CX, () => glow(c, '#ffb030', 30, () => { poly(c, '#ffc040', [34, 226], [50, 204, 80, 200], [72, 224, 48, 232]); oval(c, '#fff8d8', 58, 215, 5, 8, 0.3) }))
    glow(c, '#ff5a30', 34, () => oval(c, 'rgba(255,120,70,.5)', CX, 350, 26, 14))
  }
}
