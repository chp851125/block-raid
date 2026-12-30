import {limb, shape, INK} from '../bosses/parts'
import {box, glow, line, linear, mirror, oval, poly, ring, type Ctx} from '../paint'

export const HERO_W = 260
export const HERO_H = 300
const X = 130

/** 配色：主色、暗部、點綴 */
export interface Palette {
  name: string
  main: string
  dark: string
  trim: string
}

const SKIN = '#e2b894'
const metal = (c: Ctx, p: Palette) => linear(c, 60, 80, 200, 280, '#d4d0de', p.main, p.dark)

function torso(c: Ctx, p: Palette, w = 74) {
  shape(c, linear(c, 0, 160, 0, 300, p.main, p.dark), 4, [X - 30, 166], [X - w, 172, X - w - 8, 230], [X - w - 4, 306], [X + w + 4, 306], [X + w + 8, 230], [X + w, 172, X + 30, 166])
}
function face(c: Ctx, skin = SKIN) {
  shape(c, linear(c, 90, 80, 170, 170, skin, '#8d5f48'), 4, [X - 36, 112], [X - 36, 76, X, 74], [X + 36, 76, X + 36, 112], [X + 30, 154, X, 170], [X - 30, 154, X - 36, 112])
  mirror(c, X, () => oval(c, INK, 15, 120, 5, 7))
  line(c, INK, 4, [X - 10, 148], [X, 153, X + 10, 148])
}
function hood(c: Ctx, p: Palette) {
  shape(c, linear(c, 80, 40, 190, 200, p.main, p.dark), 4, [X - 52, 130], [X - 60, 44, X, 38], [X + 60, 44, X + 52, 130], [X + 74, 180, X + 56, 196], [X, 214, X - 56, 196], [X - 74, 180, X - 52, 130])
  poly(c, '#120c16', [X - 36, 124], [X - 38, 66, X, 62], [X + 38, 66, X + 36, 124], [X + 28, 172, X, 178], [X - 28, 172, X - 36, 124])
}
const eyes = (c: Ctx, color: string, y = 118) => mirror(c, X, () => glow(c, color, 12, () => oval(c, color, 15, y, 6, 5)))

export const HERO_ART: Record<string, (c: Ctx, p: Palette) => void> = {
  sweeper(c, p) {
    limb(c, '#7a5638', 9, [206, 296], [214, 40])
    shape(c, linear(c, 0, 10, 0, 70, '#c9a868', '#6b4a24'), 4, [204, 52], [226, 52], [244, 4], [186, 4])
    for (let i = 0; i < 4; i++) line(c, '#5b3d1e', 3, [208 + i * 5, 50], [194 + i * 13, 8])
    torso(c, p)
    hood(c, p)
    eyes(c, p.trim)
    for (const [x, y, r] of [[52, 90, 5], [40, 140, 4], [66, 40, 3], [30, 60, 3]]) glow(c, '#ff8a3c', 10, () => oval(c, '#ffb070', x, y, r))
    limb(c, p.main, 22, [X + 60, 200], [210, 240])
    oval(c, '#57505c', 210, 232, 13)
    line(c, p.trim, 5, [X - 40, 206], [X, 224, X + 40, 206])
  },
  berserker(c, p) {
    for (const s of [-1, 1]) {
      limb(c, '#6b4a32', 9, [X + s * 86, 296], [X + s * 96, 96])
      shape(c, linear(c, 0, 60, 0, 160, '#ece9f4', '#6d687e'), 4, [X + s * 92, 92], [X + s * 124, 76, X + s * 126, 60], [X + s * 134, 110, X + s * 120, 156], [X + s * 112, 134, X + s * 90, 134])
    }
    torso(c, {...p, main: '#c08a6a', dark: '#6b3a2c'}, 82)
    line(c, p.main, 15, [X - 70, 184], [X + 60, 296])
    // 髮與鬍
    for (let i = 0; i < 9; i++) shape(c, p.main, 3, [X - 44 + i * 9, 92], [X - 74 + i * 18, 24 + Math.abs(i - 4) * 9], [X - 30 + i * 9, 86])
    face(c, '#d99f7a')
    shape(c, p.main, 4, [X - 36, 126], [X - 10, 142, X, 136], [X + 10, 142, X + 36, 126], [X + 36, 180, X, 204], [X - 36, 180, X - 36, 126])
    line(c, '#fff', 5, [X - 11, 154], [X + 11, 154])
    mirror(c, X, () => {
      line(c, INK, 6, [6, 112], [26, 102])
      for (let i = 0; i < 5; i++) shape(c, i % 2 ? '#8a6f56' : '#6d543f', 3, [38 + i * 12, 170 + i * 3], [52 + i * 13, 146 + i * 7], [58 + i * 10, 200])
      shape(c, '#efe4c6', 3, [88, 176], [112, 146], [102, 192])
    })
    line(c, p.trim, 6, [X + 6, 96], [X + 30, 136])
  },
  knight(c, p) {
    torso(c, p, 84)
    mirror(c, X, () => shape(c, metal(c, p), 4, [40, 176], [66, 146, 104, 166], [112, 206, 96, 226], [70, 206, 42, 212]))
    shape(c, metal(c, p), 4, [X - 42, 92], [X - 40, 48, X, 44], [X + 40, 48, X + 42, 92], [X + 40, 166], [X, 186], [X - 40, 166])
    poly(c, INK, [X - 34, 104], [X, 112, X + 34, 104], [X + 34, 118], [X, 126, X - 34, 118])
    line(c, p.trim, 6, [X, 46], [X, 184])
    shape(c, p.trim, 4, [X - 4, 46], [X - 10, 4, X + 50, 12], [X + 30, 24, X + 12, 48])
    eyes(c, '#bfe8ff', 111)
    // 塔盾
    shape(c, metal(c, p), 5, [14, 132], [70, 112, 128, 132], [128, 250], [70, 316, 14, 250])
    shape(c, p.trim, 4, [71, 150], [86, 190], [116, 196], [86, 210], [71, 268], [56, 210], [26, 196], [56, 190])
  },
  cleric(c, p) {
    torso(c, p)
    shape(c, p.trim, 3, [X - 14, 176], [X + 14, 176], [X + 18, 304], [X - 18, 304])
    face(c)
    shape(c, linear(c, 80, 40, 180, 200, p.main, p.dark), 4, [X - 38, 120], [X - 36, 78, X, 78], [X + 36, 78, X + 38, 120], [X + 38, 160, X + 16, 176], [X + 64, 190, X + 60, 130], [X + 64, 38, X, 36], [X - 64, 38, X - 60, 130], [X - 64, 190, X - 16, 176], [X - 38, 160, X - 38, 120])
    line(c, p.trim, 4, [X - 50, 110], [X - 48, 52, X, 50], [X + 48, 52, X + 50, 110])
    limb(c, '#8a6a34', 8, [44, 300], [44, 74])
    line(c, '#c9a868', 5, [44, 78], [66, 50, 76, 86])
    shape(c, '#c9a868', 4, [60, 90], [92, 90], [100, 104], [52, 104])
    shape(c, 'rgba(255,220,130,.6)', 4, [56, 104], [96, 104], [92, 154], [60, 154])
    shape(c, '#c9a868', 4, [54, 154], [98, 154], [94, 166], [58, 166])
    glow(c, '#ffc850', 26, () => poly(c, '#fff0b0', [76, 112], [88, 134, 76, 148], [64, 134, 76, 112]))
  },
  mage(c, p) {
    torso(c, p)
    face(c, '#c4d2e6')
    shape(c, linear(c, 0, 130, 0, 250, '#f4faff', '#8fb4d8'), 4, [X - 34, 134], [X, 160, X + 34, 134], [X + 34, 200, X, 252], [X - 34, 200, X - 34, 134])
    shape(c, linear(c, 80, 0, 190, 110, p.main, p.dark), 4, [X - 78, 104], [X - 40, 84, X - 34, 80], [X - 20, 30, X + 34, 2], [X + 24, 40, X + 36, 80], [X + 40, 84, X + 78, 104], [X, 122, X - 78, 104])
    line(c, p.trim, 7, [X - 36, 86], [X, 98, X + 37, 86])
    mirror(c, X, () => {
      for (let i = 0; i < 3; i++) poly(c, '#dff4ff', [46 + i * 16, 180 + i * 5], [58 + i * 16, 182 + i * 6], [51 + i * 16, 212 + i * 7])
    })
    // 冰鐘
    line(c, '#bcd6ee', 5, [214, 130], [214, 160])
    shape(c, linear(c, 180, 150, 248, 240, '#f0fbff', '#7ac0ea', '#2f6ea6'), 4, [204, 158], [224, 158], [230, 200, 250, 222], [178, 222], [198, 200, 204, 158])
    glow(c, '#80d8ff', 18, () => oval(c, '#e8faff', 214, 234, 8))
    for (const [x, y] of [[40, 70], [30, 150], [60, 220], [230, 80]]) for (let k = 0; k < 3; k++) line(c, 'rgba(200,240,255,.8)', 2.5, [x - 9 * Math.cos(k), y - 9 * Math.sin(k)], [x + 9 * Math.cos(k), y + 9 * Math.sin(k)])
  },
  gambler(c, p) {
    torso(c, p)
    shape(c, '#efe8dc', 3, [X - 22, 172], [X + 22, 172], [X, 250])
    shape(c, p.trim, 3, [X, 186], [X - 24, 174], [X - 24, 200], [X, 186], [X + 24, 174], [X + 24, 200])
    face(c)
    line(c, INK, 5, [X - 18, 144], [X, 136, X + 18, 144])
    line(c, '#c9a868', 3, [X + 15, 128], [X + 22, 164])
    ring(c, '#c9a868', 4, X + 15, 120, 13)
    shape(c, linear(c, 80, 0, 180, 90, p.main, p.dark), 4, [X - 42, 84], [X - 50, 12], [X - 14, 20], [X, 6], [X + 16, 18], [X + 48, 8], [X + 42, 84])
    shape(c, p.trim, 3, [X - 43, 62], [X + 43, 62], [X + 42, 82], [X - 42, 82])
    shape(c, p.dark, 4, [X - 72, 82], [X, 100, X + 72, 82], [X + 60, 96, X, 108], [X - 60, 96, X - 72, 82])
    for (let i = 0; i < 4; i++) {
      c.save()
      c.translate(56, 260)
      c.rotate(-0.75 + i * 0.36)
      box(c, INK, -20, -86, 40, 60, 5)
      box(c, '#f4ecdc', -17, -83, 34, 54, 4)
      const q = i % 2 ? '#1c141e' : '#c22f3e'
      poly(c, q, [0, -72], [11, -56], [0, -40], [-11, -56])
      c.restore()
    }
    oval(c, SKIN, 58, 254, 16, 13)
  },
  bomber(c, p) {
    // 背後的火藥桶
    shape(c, linear(c, 170, 0, 250, 0, '#8a5636', '#4a2a18'), 4, [178, 96], [240, 96], [252, 170, 240, 246], [178, 246], [168, 170, 178, 96])
    for (const y of [126, 214]) line(c, '#bdb8cc', 7, [174, y], [246, y])
    limb(c, '#c9a878', 5, [212, 96], [206, 62, 230, 52])
    glow(c, '#ffb040', 20, () => oval(c, '#fff0a0', 230, 50, 7))
    torso(c, p)
    line(c, '#3d2a1e', 13, [X - 60, 184], [X + 50, 296])
    for (let i = 0; i < 4; i++) box(c, '#c23b40', X - 50 + i * 26, 192 + i * 26, 13, 32, 3)
    face(c, '#cf9a74')
    for (const [x, y] of [[X - 24, 142], [X + 22, 150], [X + 8, 94]]) oval(c, 'rgba(30,20,20,.45)', x, y, 9, 5, 0.4)
    line(c, '#fff', 7, [X - 13, 150], [X, 156, X + 13, 150])
    for (let i = 0; i < 7; i++) shape(c, '#6b3f24', 3, [X - 36 + i * 10, 84], [X - 58 + i * 19, 40 + (i % 2) * 10], [X - 22 + i * 9, 82])
    line(c, INK, 13, [X - 38, 112], [X + 38, 112])
    mirror(c, X, () => {
      oval(c, INK, 18, 112, 20)
      oval(c, p.trim, 18, 112, 17)
      oval(c, '#1c2e36', 18, 112, 12)
      oval(c, 'rgba(255,255,255,.7)', 14, 107, 4)
    })
  },
  assassin(c, p) {
    c.save()
    c.globalAlpha = 0.28
    for (const d of [-46, 46]) {
      c.save()
      c.translate(d, 6)
      torso(c, p)
      hood(c, p)
      c.restore()
    }
    c.restore()
    torso(c, p)
    hood(c, p)
    shape(c, p.trim, 3, [X - 34, 134], [X, 144, X + 34, 134], [X + 28, 172, X, 180], [X - 28, 172, X - 34, 134])
    eyes(c, '#e8dcff', 116)
    shape(c, p.trim, 4, [X - 30, 196], [X + 30, 190], [X + 100, 214, X + 116, 180], [X + 110, 240, X + 24, 222], [X - 26, 220])
    for (const s of [-1, 1]) {
      c.save()
      c.translate(X + s * 50, 262)
      c.rotate(s * 0.7)
      shape(c, linear(c, -8, 0, 8, 0, '#f4f2fa', '#6d687e'), 3, [-8, 0], [8, 0], [5, -74], [0, -90], [-5, -74])
      box(c, p.trim, -16, -4, 32, 8, 2)
      box(c, '#2a2230', -5, 4, 10, 28, 2)
      c.restore()
    }
  }
}

/** 每個角色三套配色，第一套是預設 */
export const PALETTES: Record<string, Palette[]> = {
  sweeper: [{name: '爐灰', main: '#7d7480', dark: '#2c2630', trim: '#ff9a4a'}, {name: '墓苔', main: '#64805a', dark: '#1f2c20', trim: '#d8f070'}, {name: '殘燭', main: '#a85a40', dark: '#3d1a18', trim: '#ffe08a'}],
  berserker: [{name: '怒紅', main: '#b0402c', dark: '#4a1614', trim: '#e8d0a0'}, {name: '霜狼', main: '#8fa8bc', dark: '#36465a', trim: '#e05060'}, {name: '黑鬃', main: '#3d3440', dark: '#17121a', trim: '#d9a83c'}],
  knight: [{name: '鐵幕', main: '#7a7690', dark: '#2e2a3c', trim: '#c23b40'}, {name: '王衛', main: '#b8924a', dark: '#4d3618', trim: '#4a70c0'}, {name: '翠盾', main: '#4f8470', dark: '#1c342e', trim: '#e6cf80'}],
  cleric: [{name: '晨禱', main: '#e0d4b8', dark: '#7d6848', trim: '#d9a83c'}, {name: '夜禱', main: '#4c5690', dark: '#1c2044', trim: '#e6cf80'}, {name: '血誓', main: '#983440', dark: '#38101c', trim: '#f0dcb0'}],
  mage: [{name: '霜藍', main: '#4a88c0', dark: '#1a3358', trim: '#e0f4ff'}, {name: '極夜', main: '#5c4a9c', dark: '#211840', trim: '#90e0f0'}, {name: '雪原', main: '#c8d8e6', dark: '#5f7690', trim: '#4a70c0'}],
  gambler: [{name: '賭桌', main: '#3f7a52', dark: '#16301f', trim: '#c22f3e'}, {name: '紫宴', main: '#74448c', dark: '#2c1638', trim: '#e6c050'}, {name: '孤注', main: '#443c4c', dark: '#18141c', trim: '#e87030'}],
  bomber: [{name: '火藥', main: '#c08a3c', dark: '#4d3014', trim: '#c9a868'}, {name: '礦坑', main: '#5f7078', dark: '#242e34', trim: '#f0a030'}, {name: '煙火', main: '#a84470', dark: '#401428', trim: '#70d8e0'}],
  assassin: [{name: '無影', main: '#4a3f5c', dark: '#16111e', trim: '#8b3a4a'}, {name: '月下', main: '#4a6a8c', dark: '#16242e', trim: '#c8d8e6'}, {name: '毒牙', main: '#44603c', dark: '#141e14', trim: '#b8d840'}]
}

export function drawHero(c: Ctx, id: string, skin = 0) {
  const p = PALETTES[id] ?? PALETTES.sweeper
  const at = HERO_ART[id] ? id : 'sweeper'
  HERO_ART[at](c, p[skin] ?? p[0])
}
