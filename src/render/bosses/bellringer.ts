import {band, curl, fist, folds, gem, gold, INK, iron, part, rod, studs, tones} from '../detail'
import {glow, line, linear, mirror, oval, radial, ring, type Ctx} from '../paint'
import {CX, type BossArt} from './types'

const CLOTH = tones('#727c4c', '#1c2214')
const LEATHER = ['#a8744c', '#6b432e', '#2e1a14'] as const
function bell(c: Ctx, x: number, y: number, s: number) {
  c.save(); c.translate(x, y); c.scale(s, s)
  oval(c, INK, 0, 98, 11); oval(c, '#a8763a', 0, 97, 8.4); ring(c, INK, 9, 0, -7, 9); ring(c, '#d9a83c', 4.6, 0, -7, 9)
  part(c, gold(c, 46, 0, -46, 90), 2.8 / Math.sqrt(s), [-17, 6], [0, -8, 17, 6], [26, 56, 48, 82], [52, 92], [0, 104, -52, 92], [-48, 82], [-26, 56, -17, 6]); part(c, linear(c, 40, 0, -40, 0, '#5b3818', '#8a5f24', '#3a2010'), 1.6, [-52, 92], [0, 80, 52, 92], [0, 104, -52, 92])
  line(c, 'rgba(80,44,14,.75)', 2.6, [-22, 40], [0, 48, 22, 40]); line(c, 'rgba(80,44,14,.75)', 2.6, [-34, 66], [0, 76, 34, 66]); line(c, 'rgba(255,250,210,.85)', 4, [14, 14], [20, 44, 32, 66]); c.restore()
}

/** 瘟疫鐘匠：鳥嘴面具、背著鐘架，搖著喪鐘 */
export const bellringer: BossArt = {
  back(c) {
    for (const x of [-172, 172]) rod(c, linear(c, CX + x - 9, 0, CX + x + 9, 0, ...LEATHER), 15, [CX + x, 440], [CX + x, 66]); mirror(c, CX, () => { rod(c, LEATHER[1], 10, [172, 150], [112, 84]); part(c, gold(c, 190, 40, 156, 74), 2, [156, 66], [172, 30], [188, 66]) })
    rod(c, linear(c, 0, 74, 0, 96, ...LEATHER), 20, [CX - 222, 84], [CX + 222, 84]); for (const x of [-216, -172, -80, 80, 172, 216]) part(c, iron(c, 0, 70, 0, 100), 1.8, [CX + x - 6, 70], [CX + x + 6, 70], [CX + x + 6, 98], [CX + x - 6, 98])
    for (const [x, s] of [[-126, 0.82], [126, 0.82], [-216, 0.55], [216, 0.55]]) bell(c, CX + x, 116, s)
  },
  body(c) {
    folds(c, 15, [CX - 76, CX + 76, 340], [CX - 196, CX + 196, 716], CLOTH, {seed: 9, rag: 14})
    for (const [x, y, s, q] of [[-104, 620, 24, 0.2], [96, 654, 26, -0.15], [60, 560, 18, 0.3]]) { c.save(); c.translate(CX + x, y); c.rotate(q); part(c, linear(c, s, -s, -s, s, '#a8a070', '#6b6440', '#38341f'), 2, [-s, -s], [s, -s * 0.9], [s * 0.9, s], [-s, s * 0.9]); for (let i = -2; i <= 2; i++) { line(c, '#e0d8a8', 2, [i * s * 0.4, -s - 4], [i * s * 0.4, -s + 5]); line(c, '#e0d8a8', 2, [i * s * 0.4, s - 6], [i * s * 0.4, s + 3]) } c.restore() }
    // 皮外套前襟
    part(c, linear(c, CX + 60, 400, CX - 60, 700, ...LEATHER), 2.8, [CX - 40, 380], [CX + 40, 380], [CX + 66, 520], [CX + 74, 704], [CX, 690], [CX - 74, 704], [CX - 66, 520]); line(c, INK, 3, [CX, 390], [CX, 690]); for (let i = 0; i < 6; i++) { line(c, '#d8bc88', 3, [CX - 13, 416 + i * 44], [CX + 13, 428 + i * 44]); line(c, '#d8bc88', 3, [CX + 13, 416 + i * 44], [CX - 13, 428 + i * 44]) }
    // 腰帶藥瓶
    part(c, linear(c, 0, 500, 0, 534, ...LEATHER), 2.6, [CX - 96, 500], [CX, 516, CX + 96, 500], [CX + 100, 528], [CX, 546, CX - 100, 528]); part(c, gold(c, CX + 20, 500, CX - 20, 544), 2.2, [CX - 21, 506], [CX + 21, 506], [CX + 21, 544], [CX - 21, 544]); part(c, INK, 1, [CX - 10, 515], [CX + 10, 515], [CX + 10, 535], [CX - 10, 535])
    for (const [x, q] of [[-76, '#a8e860'], [-46, '#e0a040'], [48, '#70d0c0'], [78, '#c060d0']] as const) { part(c, linear(c, CX + x + 12, 530, CX + x - 12, 580, '#ffffff', q, '#1c2a1c'), 2, [CX + x - 6, 534], [CX + x + 6, 534], [CX + x + 6, 546], [CX + x + 14, 558, CX + x + 11, 580], [CX + x - 11, 580], [CX + x - 14, 558, CX + x - 6, 546]); part(c, LEATHER[0], 1.6, [CX + x - 7, 524], [CX + x + 7, 524], [CX + x + 5, 536], [CX + x - 5, 536]) }
    // 披肩
    folds(c, 13, [CX - 74, CX + 74, 308], [CX - 168, CX + 168, 432], CLOTH, {seed: 33, rag: 20}); studs(c, 4, [CX - 40, 356], [CX + 40, 356]); rod(c, '#d9a83c', 3, [CX - 40, 356], [CX, 386, CX + 40, 356])
    // 兜帽
    part(c, linear(c, CX + 96, 150, CX - 96, 380, ...CLOTH), 3, [CX - 84, 262], [CX - 94, 150, CX, 142], [CX + 94, 150, CX + 84, 262], [CX + 104, 324, CX + 74, 352], [CX, 376, CX - 74, 352], [CX - 104, 324, CX - 84, 262]); part(c, linear(c, 0, 170, 0, 340, '#0c0f08', '#262c1a'), 2.6, [CX - 62, 250], [CX - 66, 176, CX, 170], [CX + 66, 176, CX + 62, 250], [CX + 58, 326, CX, 340], [CX - 58, 326, CX - 62, 250])
    // 鳥嘴面具：皮革縫線、黃銅鏡框
    part(c, linear(c, CX + 50, 190, CX - 50, 330, '#f4e8c8', '#b89a68', '#5b4630'), 2.8, [CX - 52, 224], [CX, 176, CX + 52, 224], [CX + 52, 282, CX + 22, 312], [CX - 6, 324], [CX - 46, 300, CX - 52, 224])
    part(c, linear(c, CX + 10, 270, CX - 80, 420, '#fff6dc', '#c9ac78', '#6b5236', '#4a3626'), 2.8, [CX - 30, 268], [CX, 254, CX + 24, 270], [CX + 28, 320, CX - 14, 364], [CX - 52, 412, CX - 116, 440], [CX - 78, 380, CX - 60, 340], [CX - 46, 300, CX - 30, 268]); line(c, 'rgba(60,36,20,.8)', 3, [CX + 12, 296], [CX - 14, 356, CX - 104, 432]); for (let i = 0; i < 6; i++) line(c, '#5b3c22', 2.4, [CX - 6 - i * 13, 318 + i * 15], [CX + 5 - i * 13, 330 + i * 15]); oval(c, INK, CX - 34, 324, 5, 3, -0.8); line(c, 'rgba(255,255,240,.8)', 3, [CX - 26, 278], [CX - 44, 330, CX - 74, 386])
    mirror(c, CX, () => { oval(c, INK, 27, 240, 24); oval(c, gold(c, 46, 222, 8, 262), 27, 240, 22); oval(c, INK, 27, 240, 16); oval(c, radial(c, 32, 234, 18, '#5a7a40', '#1c3018', '#0a120a'), 27, 240, 14.4); studs(c, 2, [27, 220.6], [46.4, 240], [27, 259.4], [7.6, 240]) }); band(c, 3, [CX - 6, 238], [CX, 234, CX + 6, 238])
    // 寬簷高帽
    part(c, linear(c, CX + 60, 40, CX - 60, 170, '#5b5044', '#2e2820', '#120f0c'), 3, [CX - 58, 162], [CX - 60, 100, CX - 50, 56], [CX, 40, CX + 52, 58], [CX + 60, 100, CX + 58, 162]); part(c, linear(c, CX + 60, 0, CX - 60, 0, '#d04a58', '#8f2434', '#3d0c18'), 2, [CX - 59, 134], [CX, 150, CX + 59, 134], [CX + 58, 156], [CX, 172, CX - 58, 156]); part(c, gold(c, CX + 20, 130, CX - 20, 166), 2, [CX - 18, 138], [CX + 18, 138], [CX + 18, 168], [CX - 18, 168]); gem(c, CX, 153, 6, '#9aff60')
    part(c, linear(c, CX + 130, 150, CX - 130, 200, '#6b5f50', '#38302a', '#15110e'), 3, [CX - 130, 176], [CX - 70, 148, CX - 58, 158], [CX, 176, CX + 58, 158], [CX + 70, 148, CX + 130, 170], [CX + 70, 206, CX, 200], [CX - 70, 208, CX - 130, 176])
  },
  front(c) {
    mirror(c, CX, s => { part(c, linear(c, 200, 360, 90, 460, ...CLOTH), 2.8, [84, 372], [130, 350, 190, s > 0 ? 452 : 420], [204, s > 0 ? 486 : 450], [168, s > 0 ? 506 : 478], [116, 470, 84, 430]) })
    // 搖鐘的左手
    rod(c, linear(c, CX - 180, 0, CX - 230, 0, ...CLOTH), 30, [CX - 186, 452], [CX - 214, 392]); band(c, 5, [CX - 232, 404], [CX - 196, 396]); rod(c, linear(c, CX - 222, 0, CX - 206, 0, ...LEATHER), 14, [CX - 216, 316], [CX - 214, 396]); studs(c, 8, [CX - 216, 308]); bell(c, CX - 214, 402, 1.2); curl(c, CX - 212, 448, 0.85); fist(c, CX - 215, 366, 1.45, LEATHER, 0.05)
    // 右手香爐
    rod(c, linear(c, CX + 200, 0, CX + 160, 0, ...CLOTH), 28, [CX + 184, 484], [CX + 178, 522]); fist(c, CX + 178, 530, 1.35, LEATHER, 0.1)
    for (const d of [-22, 0, 22]) for (let i = 0; i < 6; i++) { const t = i / 6; ring(c, INK, 4.4, CX + 180 + d * t, 552 + i * 9, 4.4); ring(c, '#d9a83c', 2.2, CX + 180 + d * t, 552 + i * 9, 4.4) }
    const [x, y] = [CX + 180, 640]; part(c, gold(c, x + 34, y - 30, x - 34, y), 2.4, [x - 32, y - 6], [x - 24, y - 34, x, y - 42], [x + 24, y - 34, x + 32, y - 6]); part(c, gold(c, x + 38, y - 6, x - 38, y + 40), 2.4, [x - 38, y - 6], [x + 38, y - 6], [x + 34, y + 34, x, y + 38], [x - 34, y + 34, x - 38, y - 6]); part(c, gold(c, x + 20, y + 34, x - 20, y + 48), 2, [x - 14, y + 36], [x + 14, y + 36], [x + 20, y + 48], [x - 20, y + 48]); for (const d of [-18, 0, 18]) oval(c, INK, x + d, y - 18, 4, 6); curl(c, x, y + 12, 0.6); studs(c, 4, [x, y - 44])
  },
  glow(c) {
    mirror(c, CX, () => glow(c, '#9aff60', 26, () => { oval(c, '#b4ff70', 27, 240, 10); oval(c, '#fbffe0', 27, 240, 4) }))
    glow(c, '#9aff60', 34, () => { for (const [x, y, a, b, o] of [[180, 612, 26, 14, 0.5], [198, 574, 30, 17, 0.36], [170, 532, 36, 19, 0.24], [204, 486, 40, 20, 0.14]]) oval(c, `rgba(170,255,110,${o})`, CX + x, y, a, b) })
  }
}
