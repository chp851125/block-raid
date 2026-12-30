import type Phaser from 'phaser'
import type {LockResult} from '../core/engine'
import {label} from './hud'

/** 盤面上方跳出這次消了什麼，T 轉成功才看得出來 */
export function praise(s: Phaser.Scene, {lines, bombs, tspin}: LockResult) {
  const count = ['', '單消', '雙消', '三消'][lines] ?? ''
  const text = [tspin !== 'none' && `T 轉${tspin === 'mini' ? '（小）' : ''}${count}`, lines >= 4 && '四行全消', bombs > 0 && `引爆 ${bombs} 行`].filter(Boolean).join('\n')
  if (!text) return
  const t = label(s, 745, 250, text, 40, tspin !== 'none' ? '#d9a8ff' : lines >= 4 ? '#8fe8f2' : '#ffb060', 0.5).setStroke('#1a0a12', 9).setAlign('center').setDepth(4)
  s.tweens.add({targets: t.setScale(0.6), scale: 1, duration: 180, ease: 'Back.easeOut'})
  s.tweens.add({targets: t, alpha: 0, y: 215, delay: 800, duration: 350, onComplete: () => t.destroy()})
}
