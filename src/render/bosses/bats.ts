import {line, linear, mirror, oval, poly, radial, type Ctx} from '../paint'
import {eyes, INK, shape} from './parts'
import {CX, type BossArt} from './types'

function bat(c: Ctx, x: number, y: number, s: number, tilt: number, color: string, dark: string) {
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.scale(s, s)
  mirror(c, 0, () => {
    shape(c, linear(c, 20, -60, 200, 80, color, dark), 5, [18, -10], [70, -90, 150, -84], [190, -60, 226, 10], [186, 0, 172, 40], [140, 10, 118, 52], [90, 20, 60, 50], [40, 30, 18, 34])
    line(c, INK, 4, [20, -4], [80, -50, 150, -82])
    line(c, INK, 3, [150, -82], [160, -20, 172, 38])
    line(c, INK, 3, [150, -82], [126, -20, 118, 50])
    poly(c, INK, [14, -40], [42, -88], [46, -30])
    poly(c, '#a85a78', [22, -44], [38, -70], [40, -36])
  })
  oval(c, INK, 0, 10, 45, 55)
  oval(c, linear(c, 0, -40, 0, 60, color, dark), 0, 10, 40, 50)
  oval(c, INK, 0, -26, 38, 34)
  oval(c, color, 0, -26, 33, 29)
  poly(c, '#5d1226', [-14, -12], [14, -12], [0, 4])
  poly(c, '#fff', [-11, -12], [-3, -12], [-7, 2])
  poly(c, '#fff', [11, -12], [3, -12], [7, 2])
  c.restore()
}

export const bats: BossArt = {
  floats: true,
  back(c) {
    oval(c, radial(c, CX, 400, 300, 'rgba(120,70,170,.4)', 'rgba(60,30,90,0)'), CX, 400, 300)
    bat(c, 130, 170, 0.5, -0.3, '#5b4a78', '#231a34')
    bat(c, 520, 150, 0.55, 0.35, '#5b4a78', '#231a34')
    bat(c, 540, 610, 0.5, 0.2, '#544470', '#1f172e')
    bat(c, 110, 600, 0.55, -0.25, '#544470', '#1f172e')
  },
  body: c => bat(c, CX, 380, 1.32, 0, '#8466ae', '#2f2148'),
  front(c) {
    bat(c, 170, 250, 0.62, -0.18, '#74589c', '#2a1e42')
    bat(c, 490, 500, 0.68, 0.22, '#74589c', '#2a1e42')
    bat(c, 200, 540, 0.6, 0.12, '#6b5292', '#281c3e')
  },
  glow(c) {
    eyes(c, 17, 342, 8, '#fff0b0', '#ff4a50')
    for (const [x, y] of [[170, 232], [490, 480], [200, 522]]) eyes(c, 8, y, 4.5, '#fff0b0', '#ff4a50', x)
    for (const [x, y] of [[130, 156], [520, 136], [540, 596], [110, 586]]) eyes(c, 7, y, 3.5, '#fff0b0', '#ff4a50', x)
  }
}
