import {band, curl, folds, gem, gold, INK, part, rod, studs, tones, type Tones} from '../detail'
import {dice, glow, line, linear, mirror, oval, poly, radial, ring, type Ctx} from '../paint'
import {CX, type BossArt} from './types'

const NIGHT = tones('#3a4a8c', '#0a0c26')
const SILK = tones('#e8dcc0', '#6a5a5c')
const SKIN: Tones = ['#e4dcf0', '#a498bc', '#4c4268']
const star = (c: Ctx, x: number, y: number, r: number, col: string | CanvasGradient, n = 4) => poly(c, col, ...Array.from({length: n * 2}, (_, i) => { const a = (i * Math.PI) / n - Math.PI / 2, q = i % 2 ? r * 0.32 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q] }))
/** 斜放的橢圓環，像渾天儀 */
const hoop = (c: Ctx, x: number, y: number, rx: number, ry: number, turn: number, w: number, from = 0, to = 7) => { for (const [ink, k] of [[INK, w + 5], [gold(c, x + rx, y - ry, x - rx, y + ry), w], ['rgba(255,244,190,.7)', w * 0.25]] as const) { c.beginPath(); c.ellipse(x, y, rx, ry, turn, from, to); c.strokeStyle = ink; c.lineWidth = k; c.stroke() } }
const planet = (c: Ctx, x: number, y: number, r: number, lit: string, mid: string, deep: string) => { oval(c, INK, x, y, r + 2.4); oval(c, radial(c, x + r * 0.4, y - r * 0.4, r * 1.7, lit, mid, deep), x, y, r) }
/** 攤開向上的手 */
const palm = (c: Ctx, x: number, y: number, s: number) => { c.save(); c.translate(x, y); c.scale(s, s); for (let i = 0; i < 4; i++) rod(c, linear(c, 0, -34, 0, 0, ...SKIN), 5.6, [-2 + i * 8, -6], [2 + i * 11, -24], [-2 + i * 11, -40]); rod(c, SKIN[1], 5.6, [-10, 0], [-22, -14], [-18, -28]); part(c, linear(c, 14, -14, -10, 14, ...SKIN), 2, [-14, -6], [10, -14, 28, -8], [28, 8, 14, 14], [-10, 14], [-18, 4, -14, -6]); c.restore() }

/** 蝕星占者：蒙著眼，額上的第三隻眼看著你 */
export const astrologer: BossArt = {
  floats: true,
  back(c) {
    oval(c, radial(c, CX, 260, 318, 'rgba(90,120,255,.4)', 'rgba(60,60,190,.16)', 'rgba(40,30,120,0)'), CX, 260, 318)
    const r = dice(33); for (let i = 0; i < 46; i++) { const a = r.range(0, 6.28), q = r.range(120, 300); star(c, CX + Math.cos(a) * q, 260 + Math.sin(a) * q * 0.84, r.range(3, 9), 'rgba(226,232,255,.8)') }
    // 星盤光輪：刻度與十二宮
    hoop(c, CX, 232, 214, 214, 0, 13); hoop(c, CX, 232, 172, 172, 0, 5); for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.283, q = i % 4 ? 200 : 190; line(c, i % 4 ? 'rgba(236,200,110,.6)' : '#f0cc70', i % 4 ? 1.6 : 3, [CX + Math.cos(a) * 206, 232 + Math.sin(a) * 206], [CX + Math.cos(a) * q, 232 + Math.sin(a) * q]) }
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 + 0.26, [x, y] = [CX + Math.cos(a) * 214, 232 + Math.sin(a) * 214]; oval(c, INK, x, y, 15); oval(c, gold(c, x + 12, y - 12, x - 12, y + 12), x, y, 13); oval(c, '#141a44', x, y, 9); star(c, x, y, 7.4, '#cfe0ff', i % 2 ? 4 : 5) }
    c.globalAlpha = 0.9; folds(c, 13, [CX - 84, CX + 84, 340], [CX - 226, CX + 226, 690], tones('#2c3468', '#080a1e'), {seed: 19, rag: 60}); c.globalAlpha = 1
  },
  body(c) {
    // 星空長袍，下襬散成夜色
    folds(c, 15, [CX - 66, CX + 66, 400], [CX - 168, CX + 168, 684], NIGHT, {seed: 7, rag: 66})
    const r = dice(9); for (let i = 0; i < 40; i++) { const t = r(), x = CX + r.range(-1, 1) * (62 + t * 92); star(c, x, 430 + t * 190, r.range(3, 7.5), t > 0.5 ? 'rgba(180,206,255,.85)' : 'rgba(255,232,170,.9)') }
    // 星座連線
    for (const p of [[[-110, 560], [-84, 516], [-50, 536], [-36, 494]], [[40, 500], [66, 540], [100, 524], [118, 582]]]) { line(c, 'rgba(200,216,255,.55)', 1.6, ...p.map(([a, b]) => [CX + a, b])); for (const [a, b] of p) star(c, CX + a, b, 9, '#fff6d8') }
    // 聖帶：月相
    part(c, linear(c, CX + 34, 400, CX - 34, 650, ...SILK), 2.6, [CX - 27, 380], [CX + 27, 380], [CX + 36, 640], [CX, 668], [CX - 36, 640]); line(c, '#b8862e', 2.6, [CX - 20, 390], [CX - 28, 636], [CX, 657], [CX + 28, 636], [CX + 20, 390]); for (let i = 0; i < 5; i++) { const y = 424 + i * 46, q = 13; oval(c, INK, CX, y, q + 2); oval(c, '#1c2250', CX, y, q); c.save(); c.beginPath(); c.arc(CX, y, q, 0, 7); c.clip(); oval(c, '#f0cc70', CX, y, q); oval(c, '#1c2250', CX + (i - 2) * 11 + (i === 2 ? 40 : 0), y, q); c.restore() }
    // 披肩
    folds(c, 13, [CX - 62, CX + 62, 306], [CX - 142, CX + 142, 430], tones('#5468b8', '#121640'), {seed: 3, rag: 16}); part(c, linear(c, CX + 140, 296, CX - 140, 390, '#7a8cd8', '#38478c', '#10143a'), 2.8, [CX - 54, 300], [CX - 146, 306, CX - 150, 376], [CX - 76, 366, CX, 408], [CX + 76, 366, CX + 150, 376], [CX + 146, 306, CX + 54, 300]); band(c, 4, [CX - 148, 374], [CX - 76, 364, CX, 405], [CX + 76, 364, CX + 148, 374]); mirror(c, CX, () => { curl(c, 88, 346, 0.85, 0.3); star(c, 44, 356, 10, '#f5d684') }); gem(c, CX, 372, 14, '#6a9cff')
    // 垂在兩側的銀髮
    mirror(c, CX, () => { for (let i = 0; i < 5; i++) part(c, linear(c, 80, 170, 34, 470, '#f4f0ff', '#a8a0c4', '#4a4268'), 1.7, [36 + i * 4, 190 + i * 7], [78 + i * 5, 260, 56 + i * 9, 350], [48 + i * 9, 420, 64 + i * 8, 486 - i * 22], [36 + i * 6, 420, 38 + i * 6, 340], [44, 260, 32, 210]) })
    // 臉、蒙眼布
    part(c, linear(c, CX + 14, 0, CX - 14, 0, ...SKIN), 2, [CX - 16, 280], [CX + 16, 280], [CX + 22, 316], [CX, 330, CX - 22, 316]); part(c, linear(c, CX + 46, 150, CX - 46, 300, ...SKIN), 2.8, [CX - 46, 206], [CX - 46, 148, CX, 146], [CX + 46, 148, CX + 46, 206], [CX + 42, 252, CX + 18, 280], [CX, 296, CX - 18, 280], [CX - 42, 252, CX - 46, 206]); part(c, linear(c, CX + 7, 0, CX - 7, 0, ...SKIN), 1.3, [CX - 3, 228], [CX + 3, 228], [CX + 7, 246], [CX, 251, CX - 7, 246]); part(c, '#4c3a78', 1.6, [CX - 13, 265], [CX - 5, 260, CX, 262], [CX + 5, 260, CX + 13, 265], [CX, 275, CX - 13, 265])
    part(c, linear(c, CX + 50, 200, CX - 50, 236, ...SILK), 2.6, [CX - 49, 200], [CX, 216, CX + 49, 200], [CX + 48, 226], [CX, 242, CX - 48, 226]); for (let i = 0; i < 3; i++) line(c, 'rgba(90,70,80,.5)', 1.8, [CX - 44 + i * 6, 208 + i * 5], [CX, 224 + i * 4, CX + 44 - i * 5, 207 + i * 6]); mirror(c, CX, () => { line(c, 'rgba(120,20,40,.75)', 4, [22, 232], [23, 258]); oval(c, 'rgba(150,30,50,.5)', 22, 226, 11, 6) })
    // 第三隻眼
    part(c, linear(c, 0, 158, 0, 196, '#f0e8ff', '#7a6ca4'), 2, [CX - 25, 178], [CX, 150, CX + 25, 178], [CX, 204, CX - 25, 178]); part(c, '#0c0a24', 1.6, [CX - 19, 178], [CX, 157, CX + 19, 178], [CX, 197, CX - 19, 178])
    // 新月高冠
    part(c, linear(c, CX + 50, 40, CX - 50, 170, '#7a8cd8', '#38478c', '#10143a'), 3, [CX - 50, 170], [CX - 58, 110, CX - 32, 66], [CX, 50, CX + 32, 66], [CX + 58, 110, CX + 50, 170], [CX + 28, 146, CX, 144], [CX - 28, 146, CX - 50, 170]); band(c, 5, [CX - 51, 168], [CX - 28, 145, CX, 143], [CX + 28, 145, CX + 51, 168]); band(c, 3.4, [CX - 40, 88], [CX, 74, CX + 40, 88]); star(c, CX, 112, 17, '#f5d684', 4); mirror(c, CX, () => { star(c, 27, 118, 8, '#cfe0ff'); studs(c, 3.6, [44, 140]) })
    part(c, gold(c, CX + 60, 0, CX - 60, 70), 2.8, [CX - 62, 4], [CX - 52, 64, CX, 66], [CX + 52, 64, CX + 62, 4], [CX + 78, 90, CX, 94], [CX - 78, 90, CX - 62, 4]); star(c, CX, 34, 17, INK, 5); star(c, CX, 34, 13, '#fff0b4', 5); gem(c, CX, 80, 6, '#6a9cff')
  },
  front(c) {
    // 寬袖雙手，托著日與月
    mirror(c, CX, s => {
      folds(c, 6, [84, 134, 350], [128, 246, 540], NIGHT, {seed: 60 + s, rag: 30}); part(c, linear(c, 236, 360, 90, 470, '#7a8cd8', '#38478c', '#10143a'), 2.8, [84, 346], [152, 346, 206, 398], [246, 420], [244, 462], [160, 470, 92, 420]); band(c, 5, [204, 397], [246, 421], [243, 463]); part(c, linear(c, 236, 400, 200, 456, '#1c1a40', '#060614'), 1.6, [210, 406], [241, 426], [238, 454], [214, 440, 210, 406]); for (const [x, y] of [[132, 384], [164, 412], [126, 420]]) star(c, x, y, 8, '#f5d684'); palm(c, 226, 402, 1.12)
    })
    // 右手黑日、左手新月
    const [sx, sy, mx, my] = [CX + 236, 312, CX - 236, 312]
    for (let i = 0; i < 12; i++) { c.save(); c.translate(sx, sy); c.rotate((i * Math.PI) / 6); part(c, gold(c, 6, -60, -6, -30), 1.6, [-8, -32], [i % 2 ? 0 : 5, i % 2 ? -50 : -62], [8, -32]); c.restore() } planet(c, sx, sy, 34, '#4a3a78', '#150e30', '#05030e'); ring(c, '#f5d684', 3, sx, sy, 34)
    planet(c, mx, my, 36, '#fffbe6', '#d8d0e8', '#7a74a4'); for (const [x, y, q] of [[-12, -8, 7], [10, 12, 9], [14, -14, 5], [-16, 14, 5]]) oval(c, 'rgba(90,80,130,.4)', mx + x, my + y, q, q * 0.85); c.save(); c.beginPath(); c.arc(mx, my, 37, 0, 7); c.clip(); oval(c, 'rgba(16,14,48,.86)', mx + 22, my - 8, 34); c.restore()
    // 渾天儀的環與行星
    hoop(c, CX, 470, 262, 50, -0.12, 7, 0.12, 3.02); planet(c, CX - 188, 524, 17, '#ffd0a0', '#c86a3c', '#4a1c14'); planet(c, CX + 70, 512, 13, '#c0fff0', '#3c9c98', '#0e3438'); planet(c, CX + 212, 474, 20, '#f0c0ff', '#8a4cb0', '#2a1040'); c.save(); c.translate(CX + 212, 474); c.rotate(-0.4); for (const [ink, w] of [[INK, 6], ['#f0d490', 3]] as const) { c.beginPath(); c.ellipse(0, 0, 33, 8, 0, -0.35, 3.5); c.strokeStyle = ink; c.lineWidth = w; c.stroke() } c.restore()
  },
  glow(c) {
    glow(c, '#60a0ff', 34, () => { oval(c, '#9cc4ff', CX, 177, 10, 13); oval(c, '#ffffff', CX, 177, 3, 9) }); glow(c, '#ffb040', 34, () => ring(c, 'rgba(255,200,110,.85)', 4, CX + 236, 312, 35)); glow(c, '#a0c0ff', 34, () => oval(c, 'rgba(190,210,255,.35)', CX - 246, 316, 24)); glow(c, '#80a8ff', 20, () => { star(c, CX, 112, 14, 'rgba(255,230,170,.7)'); oval(c, 'rgba(140,180,255,.6)', CX, 372, 8) })
  }
}
