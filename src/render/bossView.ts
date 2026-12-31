import Phaser from 'phaser'
import {settings} from '../game/settings'
import {BOSS_ART, BOSS_H, BOSS_W} from './bosses'
import {label} from './hud'
import {finished} from './finish'
import {oval, radial, type Ctx} from './paint'
import {paintTexture, RES} from './textures'

const LAYERS = ['back', 'body', 'front', 'glow'] as const

/** BOSS 立繪：待機、出手、受傷、狂暴動作 */
export class BossView {
  root: Phaser.GameObjects.Container
  private art: Phaser.GameObjects.Container
  private layers: Partial<Record<(typeof LAYERS)[number], Phaser.GameObjects.Image>> = {}
  private aura: Phaser.GameObjects.Image
  private last = 0
  /** 結界的光罩、反刺的尖環 */
  private shell: Phaser.GameObjects.Ellipse
  private spikes: Phaser.GameObjects.Star
  private dead = false
  private wild = false
  /** 階段帶來的紅光強度，狂亂結束後要還原 */
  private rage = 0

  constructor(private scene: Phaser.Scene, readonly x: number, readonly y: number, id: string) {
    const def = BOSS_ART[id] ?? BOSS_ART.skeleton
    // 立繪比較寬：縮到右側空間放得下，並墊在面板後面才不會蓋住預覽
    this.root = scene.add.container(x, y).setDepth(-1).setScale(0.88)
    paintTexture(scene, 'aura', 512, 512, c => oval(c, radial(c, 256, 256, 256, 'rgba(255,60,40,.55)', 'rgba(200,20,40,.22)', 'rgba(160,0,30,0)'), 256, 256, 256))
    this.aura = scene.add.image(0, -20, 'aura').setDisplaySize(870, 870).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD)
    this.root.add(this.aura)
    if (!def.floats) this.root.add(scene.add.ellipse(0, 342, 440, 50, 0x000000, 0.55))
    this.art = scene.add.container()
    this.root.add(this.art)
    for (const k of LAYERS) {
      const draw = def[k]
      if (!draw) continue
      const im = scene.add.image(0, 0, this.paint(k, draw)).setDisplaySize(BOSS_W, BOSS_H)
      this.layers[k] = im
      this.art.add(im)
    }
    this.spikes = scene.add.star(0, 20, 32, 285, 312).setStrokeStyle(4, 0x7ddc6a, 0.75).setVisible(false)
    this.shell = scene.add.ellipse(0, 20, 580, 690, 0x58b8ff, 0.16).setStrokeStyle(5, 0xa8e4ff, 0.9).setVisible(false)
    this.root.add([this.spikes, this.shell])
    scene.tweens.add({targets: this.shell, alpha: 0.55, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'})
    scene.tweens.add({targets: this.spikes, angle: 360, duration: 24_000, repeat: -1})
    this.layers.glow?.setBlendMode(Phaser.BlendModes.ADD)
    const idle = (o: object | undefined, props: object, duration: number) =>
      o && scene.tweens.add({targets: o, ...props, duration, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'})
    if (def.floats) idle(this.art, {y: -22}, 1900)
    else idle(this.art, {scaleY: 1.014, y: -5}, 1700)
    idle(this.layers.back, {scaleX: (this.layers.back?.scaleX ?? 1) * 1.04, angle: 0.8}, 2300)
    idle(this.layers.front, {y: -7, angle: -0.8}, 1500)
    idle(this.layers.glow, {alpha: 0.45}, 900)
  }

  /** 魔力層會發光，不打光；其他層先後製再交給 Phaser */
  private paint(k: (typeof LAYERS)[number], draw: (c: Ctx) => void) {
    if (k === 'glow') return paintTexture(this.scene, 'boss-glow', BOSS_W, BOSS_H, draw)
    const lit = finished(BOSS_W, BOSS_H, Math.min(1.5, RES), draw)
    return paintTexture(this.scene, `boss-${k}`, BOSS_W, BOSS_H, c => c.drawImage(lit, 0, 0, BOSS_W, BOSS_H))
  }

  attack() {
    if (this.dead) return
    this.scene.tweens.add({targets: this.root, x: this.x - 70, duration: 130, yoyo: true, ease: 'Back.easeIn'})
    this.scene.tweens.add({targets: this.root, angle: -4, duration: 130, yoyo: true})
  }

  /** 身上正在作用的進階招式 */
  empower({ward, thorns, frenzy}: {ward: boolean; thorns: boolean; frenzy: boolean}) {
    this.shell.setVisible(ward && !this.dead)
    this.spikes.setVisible(thorns && !this.dead)
    this.aura.setTint(frenzy ? 0xffc040 : 0xffffff)
    if (frenzy && this.aura.alpha < 0.8) this.aura.setAlpha(0.8)
    else if (!frenzy && this.wild) this.aura.setAlpha(this.rage)
    this.wild = frenzy
  }

  hurt(amount: number) {
    const s = this.scene
    // 小傷害太密集時只跳數字
    if (s.time.now - this.last > 120 && !this.dead) {
      this.last = s.time.now
      for (const k of LAYERS) this.layers[k]?.setTintFill(0xffe6d0)
      s.time.delayedCall(60, () => LAYERS.forEach(k => this.layers[k]?.clearTint()))
      s.tweens.add({targets: this.root, x: this.x + Math.min(26, 6 + amount / 60), duration: 50, yoyo: true})
    }
    const big = amount >= 600
    const t = label(s, this.x + Phaser.Math.Between(-110, 110), this.y - Phaser.Math.Between(60, 200), amount.toLocaleString(), big ? 54 : amount >= 300 ? 38 : 28, big ? '#ffd45e' : '#fff0d8', 0.5)
    t.setStroke('#3a0c14', 6)
    s.tweens.add({targets: t, y: t.y - 90, alpha: 0, scale: big ? 1.3 : 1, duration: big ? 1300 : 900, ease: 'Quad.easeOut', onComplete: () => t.destroy()})
  }

  /** 全消一擊：整隻被打退 */
  stagger() {
    if (this.dead) return
    const s = this.scene
    for (const k of LAYERS) this.layers[k]?.setTintFill(0xffe08a)
    s.time.delayedCall(110, () => LAYERS.forEach(k => this.layers[k]?.clearTint()))
    s.tweens.add({targets: this.root, x: this.x + 90, angle: 7, duration: 110, yoyo: true, hold: 160, ease: 'Cubic.easeOut', onComplete: () => this.root.setPosition(this.x, this.y).setAngle(0)})
  }

  enrage(level: number) {
    this.rage = Math.min(1, level * 0.6)
    this.scene.tweens.add({targets: this.aura, alpha: this.rage, duration: 500})
    if (settings.shake) this.scene.cameras.main.shake(350, 0.004 * settings.shake)
  }

  die() {
    if (this.dead) return
    this.dead = true
    this.scene.tweens.add({targets: this.root, alpha: 0, y: this.y + 130, angle: 8, duration: 1500, ease: 'Quad.easeIn'})
  }

  destroy() {
    this.scene.tweens.killTweensOf([this.root, this.art, this.aura, this.shell, this.spikes, ...Object.values(this.layers)])
    this.root.destroy()
  }
}
