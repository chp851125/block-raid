import type Phaser from 'phaser'
import type {LockResult} from '../core/engine'
import {label} from './hud'

/** 連擊越高顏色越燙 */
const HEAT = ['#ffe0a0', '#ffc060', '#ff9a40', '#ff6a50', '#ff5a9a', '#d98aff']

/** 盤面上方跳出這次消了什麼；連擊時連擊數最大，下面才是消行或引爆 */
export function praise(s: Phaser.Scene, {lines, bombs, tspin, perfect}: LockResult, combo: number) {
  const count = ['', '單消', '雙消', '三消'][lines] ?? ''
  const what = [tspin !== 'none' && `T 轉${tspin === 'mini' ? '（小）' : ''}${count}`, lines >= 4 && '四行', bombs > 0 && `引爆 ${bombs} 行`].filter(Boolean).join('\n')
  const rows: [text: string, size: number, color: string][] = []
  if (perfect) rows.push(['全消！', 118, '#ffe9a0'])
  if (combo > 0) rows.push([`${combo} 連擊`, Math.min(88, 50 + combo * 4), HEAT[Math.min(HEAT.length - 1, Math.floor((combo - 1) / 2))]])
  if (what) rows.push([what, combo > 0 || perfect ? 32 : 40, tspin !== 'none' ? '#d9a8ff' : lines >= 4 ? '#8fe8f2' : '#ffb060'])
  if (!rows.length) return
  // 連續消行時新的直接蓋掉舊的，才不會疊字
  const old = s.children.getByName('praise')
  if (old) s.tweens.killTweensOf(old), old.destroy()
  const box = s.add.container(745, 250).setName('praise').setDepth(4)
  let y = 0
  for (const [text, size, color] of rows) {
    const t = label(s, 0, y, text, size, color, 0.5).setOrigin(0.5, 0).setStroke('#1a0a12', 10).setAlign('center')
    box.add(t)
    y += t.height - 6
  }
  for (const t of box.list as Phaser.GameObjects.Text[]) t.y -= y / 2
  s.tweens.add({targets: box.setScale(0.6), scale: 1, duration: 180, ease: 'Back.easeOut'})
  s.tweens.add({targets: box, alpha: 0, y: 215, delay: perfect ? 1500 : 800, duration: 350, onComplete: () => box.destroy()})
}
