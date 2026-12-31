import Phaser from 'phaser'
import {settings} from '../game/settings'
import {label} from './hud'

interface Point {
  x: number
  y: number
}
/** 聚光與飛行各多久；音效照這個時間配 */
export const STRIKE_MS = {charge: 380, fly: 300}

/** 全消一擊：盤面聚光，光彈飛向 BOSS，命中時炸開並跳出獨立的傷害。閃光與震動照設定。 */
export function perfectStrike(s: Phaser.Scene, from: Point, to: Point, title: string, amount: string, onHit: () => void) {
  const glow = Phaser.BlendModes.ADD
  const k = settings.flash / 2
  const add = <T extends Phaser.GameObjects.Shape | Phaser.GameObjects.Star>(o: T) => o.setBlendMode(glow).setDepth(6)
  const orb = add(s.add.star(from.x, from.y, 8, 26, 62, 0xffe08a)).setScale(0.1)
  const core = add(s.add.circle(from.x, from.y, 30, 0xffffff)).setScale(0.1)
  s.tweens.add({targets: [orb, core], scale: 1, duration: STRIKE_MS.charge, ease: 'Back.easeOut'})
  s.tweens.add({targets: orb, angle: 540, duration: STRIKE_MS.charge + STRIKE_MS.fly})
  // 四周的光被吸進來
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2
    const dot = add(s.add.circle(from.x + Math.cos(a) * 230, from.y + Math.sin(a) * 230, 7, 0xffd870))
    s.tweens.add({targets: dot, x: from.x, y: from.y, scale: 0.3, duration: STRIKE_MS.charge, ease: 'Quad.easeIn', onComplete: () => dot.destroy()})
  }
  let last = 0
  s.tweens.add({
    targets: [orb, core], x: to.x, y: to.y, delay: STRIKE_MS.charge, duration: STRIKE_MS.fly, ease: 'Quad.easeIn',
    onUpdate: () => {
      if (s.time.now - last < 14) return
      last = s.time.now
      const tail = add(s.add.circle(orb.x, orb.y, 26, 0xffb840, 0.7))
      s.tweens.add({targets: tail, scale: 0.1, alpha: 0, duration: 380, onComplete: () => tail.destroy()})
    }
  })
  s.time.delayedCall(STRIKE_MS.charge + STRIKE_MS.fly, () => {
    orb.destroy()
    core.destroy()
    onHit()
    if (settings.shake) s.cameras.main.shake(380, 0.006 * settings.shake)
    if (k) for (let i = 0; i < 3; i++) {
      const ring = add(s.add.circle(to.x, to.y, 60)).setStrokeStyle(14 - i * 4, 0xffe08a, 0.9 * k)
      s.tweens.add({targets: ring, scale: 4 + i * 1.6, alpha: 0, duration: 600 + i * 220, ease: 'Cubic.easeOut', onComplete: () => ring.destroy()})
    }
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2
      const far = Phaser.Math.Between(140, 380)
      const bit = add(s.add.star(to.x, to.y, 4, 4, Phaser.Math.Between(12, 24), i % 3 ? 0xffd870 : 0xffffff))
      s.tweens.add({targets: bit, x: to.x + Math.cos(a) * far, y: to.y + Math.sin(a) * far, angle: 200, scale: 0.2, alpha: 0, duration: Phaser.Math.Between(500, 1000), ease: 'Cubic.easeOut', onComplete: () => bit.destroy()})
    }
    const box = s.add.container(to.x, to.y - 40, [
      label(s, 0, -66, title, 40, '#ffe9a0', 0.5).setStroke('#3a1a0c', 10),
      label(s, 0, 10, amount, 96, '#ffd45e', 0.5).setStroke('#3a0c14', 14)
    ]).setDepth(7)
    s.tweens.add({targets: box.setScale(1.9), scale: 1, duration: 200, ease: 'Cubic.easeIn'})
    s.tweens.add({targets: box, alpha: 0, y: box.y - 70, delay: 1700, duration: 450, onComplete: () => box.destroy()})
  })
}
