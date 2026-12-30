import {band, fist, folds, gem, gold, INK, mix, part, rod, studs, tones, type Tones} from '../detail'
import {dice, glow, line, linear, mirror, oval, poly, radial, ring, type Ctx} from '../paint'
import {CX, type BossArt} from './types'

const COAT = tones('#7d6a44', '#241b12')
const COPPER: Tones = ['#ffc896', '#b8683a', '#4a2014']
const LEATHER = ['#a8744c', '#6b432e', '#2e1a14'] as const
const HAIR: Tones = ['#ffffff', '#ccc0b4', '#756a70']
const SKIN: Tones = ['#ffdcb4', '#cc9468', '#6b3a2c']
const tuft = (c: Ctx, x0: number, y0: number, x1: number, y1: number, w: number, bend: number) => { const n = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / n, ny = (x1 - x0) / n, mx = (x0 + x1) / 2 + nx * bend, my = (y0 + y1) / 2 + ny * bend; part(c, linear(c, x0 + nx * w, y0 + ny * w, x0 - nx * w, y0 - ny * w, ...HAIR), 1.7, [x0 + nx * w, y0 + ny * w], [mx + nx * w, my + ny * w, x1, y1], [mx - nx * w, my - ny * w, x0 - nx * w, y0 - ny * w], [x0 - (x1 - x0) / n * w, y0 - (y1 - y0) / n * w, x0 + nx * w, y0 + ny * w]) }
function flask(c: Ctx, x: number, y: number, s: number, hi: string, lo: string) {
  c.save(); c.translate(x, y); c.scale(s, s)
  part(c, 'rgba(214,238,240,.3)', 3, [-14, -92], [14, -92], [14, -44], [60, 18, 62, 30], [60, 50, 0, 50], [-60, 50, -62, 30], [-60, 18, -14, -44])
  part(c, linear(c, 40, -20, -40, 48, mix(hi, '#ffffff', 0.45), hi, lo), 1.4, [-32, -10], [-14, -20, 0, -11], [16, -2, 32, -12], [54, 22, 55, 29], [52, 43, 0, 43], [-52, 43, -55, 29], [-54, 22, -32, -10]); const r = dice(Math.round(x)); for (let i = 0; i < 9; i++) { const q = r.range(2, 6); oval(c, 'rgba(255,255,230,.55)', r.range(-36, 36), r.range(4, 36), q); }
  part(c, gold(c, 18, -100, -18, -88), 1.8, [-18, -98], [18, -98], [18, -88], [-18, -88]); line(c, 'rgba(255,255,255,.9)', 4, [20, -24], [40, 2, 46, 20]); line(c, 'rgba(255,255,255,.7)', 3, [8, -80], [8, -48]); for (let i = 0; i < 3; i++) line(c, 'rgba(30,20,20,.6)', 1.6, [-46 + i * 5, 24 - i * 11], [-36 + i * 5, 24 - i * 11]); c.restore()
}

/** 深窖煉金師：背著銅製蒸餾爐，兩手都是會爆的瓶子 */
export const alchemist: BossArt = {
  back(c) {
    // 蒸餾爐
    const x = CX - 134
    rod(c, linear(c, 0, 40, 0, 70, ...COPPER), 15, [x, 176], [x, 74], [x + 4, 40, x + 40, 44], [CX + 60, 48, CX + 150, 128], [CX + 176, 160, CX + 176, 280]); for (const [a, b] of [[x, 120], [x + 60, 45], [CX + 40, 62], [CX + 150, 128], [CX + 176, 220]]) { oval(c, INK, a, b, 14); oval(c, gold(c, a + 10, b - 10, a - 10, b + 10), a, b, 11.5) }
    part(c, linear(c, x + 80, 170, x - 80, 470, ...COPPER), 3.2, [x - 34, 190], [x, 158, x + 34, 190], [x + 40, 216, x + 78, 262], [x + 96, 380, x + 54, 476], [x - 54, 476], [x - 96, 380, x - 78, 262], [x - 40, 216, x - 34, 190])
    for (const y of [252, 396]) { band(c, 7, [x - 78, y], [x, y + 24, x + 78, y]); studs(c, 4, [x - 60, y + 7], [x - 30, y + 13], [x + 30, y + 13], [x + 60, y + 7]) } line(c, 'rgba(255,240,210,.7)', 6, [x + 52, 276], [x + 66, 330, x + 54, 380])
    // 壓力表
    oval(c, INK, x - 46, 322, 25); oval(c, gold(c, x - 30, 300, x - 64, 344), x - 46, 322, 23); oval(c, '#fff6e0', x - 46, 322, 17); for (let i = 0; i < 7; i++) { const a = 2.5 + i * 0.7; line(c, INK, 1.8, [x - 46 + 12 * Math.cos(a), 322 + 12 * Math.sin(a)], [x - 46 + 16 * Math.cos(a), 322 + 16 * Math.sin(a)]) } line(c, '#c0263c', 3, [x - 46, 322], [x - 35, 312]); part(c, gold(c, x + 24, 60, x - 24, 90), 2, [x - 20, 70], [x + 20, 70], [x + 20, 88], [x - 20, 88])
  },
  body(c) {
    folds(c, 13, [CX - 74, CX + 74, 340], [CX - 176, CX + 176, 716], COAT, {seed: 17, rag: 10})
    mirror(c, CX, () => { part(c, linear(c, 90, 700, 20, 724, ...LEATHER), 2.4, [22, 700], [80, 700], [104, 722], [18, 722]) })
    // 皮圍裙與焦痕
    part(c, linear(c, CX + 90, 380, CX - 90, 690, '#b87c50', '#7a4a32', '#38201a'), 3, [CX - 52, 366], [CX + 52, 366], [CX + 60, 420, CX + 88, 446], [CX + 114, 560, CX + 104, 674], [CX, 700, CX - 104, 674], [CX - 114, 560, CX - 88, 446], [CX - 60, 420, CX - 52, 366]); line(c, '#e0c090', 2, [CX - 44, 374], [CX + 44, 374], [CX + 54, 424, CX + 80, 450], [CX + 104, 560, CX + 95, 666], [CX, 690, CX - 95, 666], [CX - 104, 560, CX - 80, 450], [CX - 54, 424, CX - 44, 374])
    for (const [a, b, r, q] of [[-52, 560, 22, '#2a1612'], [58, 640, 26, '#2a1612'], [-28, 640, 13, '#7ad050'], [30, 556, 11, '#e07a30'], [66, 580, 7, '#7ad050']] as const) { oval(c, 'rgba(30,12,8,.55)', CX + a, b, r + 5, (r + 5) * 0.7); oval(c, q, CX + a, b, r, r * 0.66); oval(c, 'rgba(255,255,230,.3)', CX + a + r * 0.3, b - r * 0.2, r * 0.3, r * 0.16) }
    part(c, linear(c, CX + 40, 580, CX - 20, 670, '#8f5e40', '#5b3626'), 2.2, [CX - 22, 590], [CX + 40, 592], [CX + 36, 648], [CX + 8, 660, CX - 18, 646]); line(c, '#e0c090', 1.8, [CX - 16, 596], [CX + 34, 598]); rod(c, '#c9c4d6', 4, [CX - 8, 604], [CX - 14, 566]); rod(c, '#d8a060', 5, [CX + 8, 604], [CX + 10, 560]); rod(c, '#c9c4d6', 4, [CX + 24, 604], [CX + 32, 572])
    // 試管腰帶
    part(c, linear(c, 0, 446, 0, 480, ...LEATHER), 2.6, [CX - 100, 446], [CX, 466, CX + 100, 446], [CX + 104, 472], [CX, 494, CX - 104, 472]); part(c, gold(c, CX + 18, 452, CX - 18, 490), 2, [CX - 18, 454], [CX + 18, 454], [CX + 18, 490], [CX - 18, 490]); studs(c, 5, [CX, 472])
    for (const [d, q] of [[-84, '#e0503c'], [-60, '#58c0e8'], [-36, '#e0c040'], [36, '#b060e0'], [60, '#70d060'], [84, '#e070a0']] as const) { const y = 440 + (1 - Math.abs(d) / 100) * 14; part(c, linear(c, CX + d + 9, 0, CX + d - 9, 0, '#ffffff', q, mix(q, '#100814', 0.6)), 2, [CX + d - 9, y], [CX + d + 9, y], [CX + d + 9, y + 38], [CX + d, y + 54, CX + d - 9, y + 38]); part(c, LEATHER[0], 1.6, [CX + d - 7, y - 8], [CX + d + 7, y - 8], [CX + d + 6, y + 4], [CX + d - 6, y + 4]); line(c, INK, 4, [CX + d - 12, y + 20], [CX + d + 12, y + 20]) }
    // 外套領與肩
    mirror(c, CX, () => { part(c, linear(c, 150, 310, 60, 420, ...COAT), 2.8, [44, 310], [110, 290, 146, 330], [160, 380, 132, 404], [90, 400, 60, 360]); part(c, linear(c, 90, 310, 20, 420, '#b09a68', '#665434', '#2a2014'), 2.4, [34, 306], [78, 312], [90, 350], [70, 354], [54, 400], [40, 360, 34, 306]); band(c, 3, [92, 394], [120, 400, 144, 376]) })
    // 炸開的白髮
    for (const i of [-6, 6, -5, 5, -4, 4, -3, 3, -2, 2, -1, 1, 0]) { const a = i * 0.27; tuft(c, CX + Math.sin(a) * 44, 206 - Math.cos(a) * 36, CX + Math.sin(a * 1.1) * (124 - (i & 1) * 18), 200 - Math.cos(a) * (124 - (i & 1) * 22), 17, i * 3) }
    mirror(c, CX, () => { part(c, linear(c, 80, 200, 50, 250, ...SKIN), 2.2, [54, 208], [78, 196, 78, 220], [74, 248, 54, 244]) })
    part(c, linear(c, CX + 58, 140, CX - 58, 320, ...SKIN), 2.8, [CX - 58, 206], [CX - 58, 138, CX, 136], [CX + 58, 138, CX + 58, 206], [CX + 56, 280, CX, 312], [CX - 56, 280, CX - 58, 206]); for (const [a, b] of [[158, 24], [170, 32]]) line(c, 'rgba(90,40,30,.5)', 2.2, [CX - b, a], [CX, a - 8, CX + b, a]); oval(c, 'rgba(26,14,16,.4)', CX + 40, 256, 14, 7, 0.5); oval(c, 'rgba(26,14,16,.35)', CX - 30, 160, 12, 6, -0.4)
    // 大鬍子
    for (const i of [-6, 6, -5, 5, -4, 4, -3, 3, -2, 2, -1, 1, 0]) tuft(c, CX + i * 9.6, 280 - Math.abs(i) * 6, CX + i * 13, 424 - Math.abs(i) * 19, 15, i * 3)
    part(c, '#4a1018', 2.4, [CX - 36, 280], [CX, 292, CX + 36, 280], [CX + 24, 320, CX, 322], [CX - 24, 320, CX - 36, 280]); part(c, '#fffaf0', 1.4, [CX - 31, 283], [CX, 294, CX + 31, 283], [CX + 26, 297], [CX, 306, CX - 26, 297]); for (const d of [-18, -6, 6, 18]) line(c, 'rgba(90,50,50,.5)', 1.5, [CX + d, 287], [CX + d, 303]); part(c, '#d05a68', 1.4, [CX - 13, 317], [CX, 306, CX + 13, 317], [CX, 322, CX - 13, 317])
    mirror(c, CX, () => { tuft(c, 5, 268, 66, 288, 13, -14); tuft(c, 5, 262, 48, 258, 8, -8) })
    // 護目鏡
    line(c, INK, 20, [CX - 62, 204], [CX, 194, CX + 62, 204]); line(c, LEATHER[1], 15, [CX - 62, 204], [CX, 194, CX + 62, 204])
    mirror(c, CX, s => { oval(c, INK, 31, 208, 35); oval(c, gold(c, 56, 180, 6, 236), 31, 208, 32.5); oval(c, 'rgba(70,40,16,.7)', 31, 208, 26); oval(c, INK, 31, 208, 23); oval(c, radial(c, 31 + s * 6, 200, 28, '#78a850', '#244a28', '#0a160e'), 31, 208, 21); for (let i = 0; i < 6; i++) studs(c, 2.6, [31 + 28.6 * Math.cos(i * 1.047), 208 + 28.6 * Math.sin(i * 1.047)]) }); band(c, 5, [CX - 4, 204], [CX + 4, 204])
    part(c, linear(c, CX + 18, 226, CX - 18, 268, '#ffd0b0', '#d88868', '#7a3a30'), 2.2, [CX - 9, 224], [CX + 9, 224], [CX + 24, 252, CX + 12, 264], [CX, 272, CX - 12, 264], [CX - 24, 252, CX - 9, 224]); oval(c, 'rgba(255,255,240,.8)', CX + 7, 246, 4.4, 3)
    mirror(c, CX, () => tuft(c, 14, 172, 66, 158, 9, -9)); gem(c, CX, 354, 8, '#ff7a30')
  },
  front(c) {
    for (const [s, ex, ey, hx, hy] of [[-1, 198, 420, 206, 328], [1, 192, 440, 210, 366]]) { c.save(); c.translate(CX, 0); c.scale(s, 1); rod(c, linear(c, 200, 340, 120, 440, ...COAT), 34, [124, 372], [ex, ey]); rod(c, linear(c, 226, 340, 180, 430, ...COAT), 29, [ex, ey], [hx, hy + 20]); part(c, linear(c, hx + 22, 0, hx - 22, 0, ...LEATHER), 2.4, [hx - 22, hy + 4], [hx + 22, hy + 4], [hx + 25, hy + 32], [hx - 25, hy + 32]); band(c, 3, [hx - 23, hy + 28], [hx + 23, hy + 28]); studs(c, 3, [hx, hy + 16]); c.restore() }
    flask(c, CX - 206, 262, 1.18, '#ff9a4a', '#b0241c'); flask(c, CX + 212, 306, 1.06, '#a8f070', '#247a48'); fist(c, CX - 206, 322, 1.5, LEATHER, 0.05); fist(c, CX + 212, 362, 1.45, LEATHER, -0.05)
  },
  glow(c) {
    mirror(c, CX, () => glow(c, '#80ff60', 24, () => { oval(c, '#b4ff78', 31, 208, 11); oval(c, '#fbffe0', 31, 208, 4.6) }))
    glow(c, '#ff7a30', 28, () => { for (const [x, y, r] of [[-216, 130, 10], [-196, 104, 7], [-222, 80, 5], [-204, 60, 3]]) { ring(c, 'rgba(255,190,110,.95)', 2.4, CX + x, y, r); oval(c, 'rgba(255,170,90,.45)', CX + x, y, r) } oval(c, 'rgba(255,150,70,.45)', CX - 206, 288, 46, 24) })
    glow(c, '#80ff60', 24, () => { for (const [x, y, r] of [[206, 188, 9], [224, 164, 6], [208, 142, 5]]) { ring(c, 'rgba(180,255,130,.95)', 2.4, CX + x, y, r); oval(c, 'rgba(170,255,120,.4)', CX + x, y, r) } oval(c, 'rgba(140,255,110,.35)', CX + 212, 330, 42, 20) })
    glow(c, '#ff8030', 20, () => poly(c, 'rgba(255,170,80,.6)', [CX - 158, 452], [CX - 134, 420, CX - 110, 452], [CX - 134, 470, CX - 158, 452]))
  }
}
