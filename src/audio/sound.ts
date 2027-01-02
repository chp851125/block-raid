import type {Notice} from '../core/battle'
import type {Fx} from '../core/engine'
import {settings} from '../game/settings'
import {Music} from './music'

/** 連擊音階（半音數），一輪五階，最高爬到第幾次連擊 */
const CLIMB = [0, 3, 5, 7, 10]
const CLIMB_MAX = 13

/** 所有聲音都用 Web Audio 即時合成，沒有任何音檔。 */
class Sound {
  private ctx: AudioContext | null = null
  private out!: GainNode
  private hiss!: AudioBuffer
  private music: Music | null = null
  private last = new Map<string, number>()

  /** 瀏覽器要等使用者操作後才准出聲 */
  unlock() {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext())
      const limit = c.createDynamicsCompressor()
      limit.connect(c.destination)
      this.out = c.createGain()
      this.out.gain.value = settings.sfx * 0.6
      this.out.connect(limit)
      this.hiss = c.createBuffer(1, c.sampleRate, c.sampleRate)
      const d = this.hiss.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
      this.music = new Music(c, limit, this.hiss)
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {})
  }

  /** 每幀呼叫：更新音量與音樂情境。heat 是 BOSS 階段 */
  update(scene: 'menu' | 'battle' | 'quiet', heat = 0) {
    if (!this.ctx) return
    this.out.gain.value = settings.sfx * 0.6
    this.music!.update(scene, heat, settings.music)
  }

  private tone(freq: number, len: number, o: {to?: number; type?: OscillatorType; vol?: number; at?: number} = {}) {
    const c = this.ctx!
    const t = c.currentTime + (o.at ?? 0)
    const osc = c.createOscillator()
    const g = c.createGain()
    osc.type = o.type ?? 'triangle'
    osc.frequency.setValueAtTime(freq, t)
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + len)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(o.vol ?? 0.3, t + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    osc.connect(g).connect(this.out)
    osc.start(t)
    osc.stop(t + len + 0.02)
  }
  private noise(len: number, from: number, to: number, vol = 0.4, at = 0) {
    const c = this.ctx!
    const t = c.currentTime + at
    const src = c.createBufferSource()
    const f = c.createBiquadFilter()
    const g = c.createGain()
    src.buffer = this.hiss
    f.type = 'lowpass'
    f.frequency.setValueAtTime(from, t)
    f.frequency.exponentialRampToValueAtTime(to, t + len)
    g.gain.setValueAtTime(vol, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    src.connect(f).connect(g).connect(this.out)
    src.start(t, Math.random() * 0.3, len + 0.02)
  }
  /** 鐘聲：幾個不和諧的泛音疊起來 */
  private bell(freq: number, len: number, vol = 0.3, at = 0) {
    for (const [k, v] of [[1, 1], [2.01, 0.6], [2.76, 0.45], [5.4, 0.2]]) this.tone(freq * k, len / Math.sqrt(k), {type: 'sine', vol: vol * v, at})
  }

  /** 同一種聲音太密集時略過，避免爆音 */
  private busy(key: string, gap: number) {
    const now = this.ctx!.currentTime
    if (now - (this.last.get(key) ?? -9) < gap) return true
    this.last.set(key, now)
    return false
  }
  private get off() {
    return !this.ctx || this.ctx.state !== 'running' || !settings.sfx
  }

  fx(e: Fx) {
    if (this.off) return
    if (e.t === 'move') this.busy('move', 0.03) || this.tone(520, 0.03, {type: 'square', vol: 0.05})
    else if (e.t === 'rotate') this.tone(660, 0.05, {to: 880, vol: 0.12})
    else if (e.t === 'hold') this.tone(440, 0.1, {to: 660, vol: 0.18})
    else if (e.t === 'land') this.tone(180, 0.05, {vol: 0.12})
    else if (e.t === 'hard') this.tone(150, 0.12, {to: 50, vol: 0.45}), this.noise(0.06, 1800, 300, 0.2)
    else if (e.t === 'rise' || e.t === 'rocks') this.noise(0.28, 240, 70, 0.6), this.tone(70, 0.25, {to: 45, type: 'sawtooth', vol: 0.2})
    else if (e.t === 'sweep') this.noise(0.35, 600, 5000, 0.18)
    else if (e.t === 'clear') {
      const {lines, bombs, tspin} = e.result
      if (bombs) this.noise(0.5, 2600, 60, 0.7), this.tone(110, 0.45, {to: 32, vol: 0.6})
      const big = lines >= 4 || (tspin !== 'none' && lines > 0)
      const chord = [294, 349, 440, 587].slice(0, Math.max(1, Math.min(4, lines + (tspin !== 'none' ? 1 : 0))))
      if (lines) chord.forEach((f, i) => this.tone(f * (big ? 2 : 1), big ? 0.5 : 0.24, {vol: 0.22, at: i * 0.045}))
      if (big) this.bell(587, 0.9, 0.2, 0.1)
      if (e.combo > 0) this.chain(e.combo)
      if (e.result.perfect) this.perfect()
    }
  }

  /** 連擊：每多一次就沿五聲音階往上一階，疊的聲部也越來越多 */
  private chain(n: number) {
    const step = Math.min(n, CLIMB_MAX) - 1
    const f = 294 * 2 ** ((CLIMB[step % CLIMB.length] + 12 * Math.floor(step / CLIMB.length)) / 12)
    const vol = 0.2 + step * 0.006
    this.tone(f, 0.22, {vol, at: 0.05})
    this.tone(f * 1.5, 0.28, {vol, at: 0.13})
    if (n >= 3) this.tone(f * 2, 0.32, {vol: vol * 0.8, at: 0.21})
    if (n >= 6) this.tone(f, 0.4, {type: 'sawtooth', vol: 0.07, at: 0.05})
    if (n >= 9) this.bell(f, 1, 0.16, 0.21)
    if (n >= CLIMB_MAX) this.noise(0.5, 900, 7000, 0.14, 0.05)
  }

  /** 全消：一路往上的亮音，最後敲鐘 */
  private perfect() {
    ;[587, 740, 880, 1175, 1480, 1760].forEach((f, i) => this.tone(f, 0.6, {vol: 0.18, at: 0.12 + i * 0.07}))
    this.noise(0.9, 500, 8000, 0.2, 0.1)
    for (const [f, at] of [[294, 0.1], [587, 0.56], [880, 0.62]]) this.bell(f, 2, 0.26, at)
  }

  notice(n: Notice, me: number) {
    if (this.off) return
    if (n.n === 'damage') {
      this.busy('hit', 0.06) || this.noise(0.1, 900 + n.amount - n.bonus, 200, 0.16)
      // 全消一擊：光彈飛過去（perfectStrike 的時間），命中時轟一聲
      if (n.bonus) this.noise(0.3, 600, 6000, 0.2, 0.38), this.noise(0.8, 3000, 50, 0.75, 0.68), this.tone(130, 0.8, {to: 36, vol: 0.6, at: 0.68})
    }
    else if (n.n === 'attack') this.noise(0.25, 1400, 120, n.targets.includes(me) ? 0.5 : 0.16)
    else if (n.n === 'phase') this.tone(90, 0.9, {to: 45, type: 'sawtooth', vol: 0.4}), this.noise(0.9, 700, 80, 0.4)
    else if (n.n === 'mark') for (const at of [0, 0.45, 0.9]) this.bell(n.who === me ? 196 : 147, 1.2, n.who === me ? 0.4 : 0.16, at)
    else if (n.n === 'unmark' || (n.n === 'lifted' && n.who === me) || n.n === 'revive') [440, 587, 740, 880].forEach((f, i) => this.tone(f, 0.3, {vol: 0.2, at: i * 0.07}))
    else if (n.n === 'down') [330, 262, 196].forEach((f, i) => this.tone(f, 0.3, {vol: 0.24, at: i * 0.12}))
    else if (n.n === 'cursed' && n.who === me) this.bell(123, 1.4, 0.35)
    else if (n.n === 'dead') this.bell(98, 2.4, 0.5)
    else if (n.n === 'block') this.bell(880, 0.5, 0.25), this.noise(0.12, 5000, 900, 0.3)
    else if (n.n === 'broke' || n.n === 'shatter') this.noise(0.3, 7000, 700, 0.35), [880, 1175, 1760].forEach((f, i) => this.tone(f, 0.25, {vol: 0.16, at: i * 0.05}))
    else if (n.n === 'skill') [294, 440, 587, 880].forEach((f, i) => this.tone(f, 0.26, {type: 'sawtooth', vol: 0.09, at: i * 0.04}))
    else if (n.n === 'item' && n.who === me) this.tone(700, 0.18, {to: 1200, vol: 0.18})
  }

  levelUp() {
    if (this.off) return
    ;[440, 660, 880].forEach((f, i) => this.tone(f, 0.2, {type: 'square', vol: 0.07, at: i * 0.06}))
  }

  end(won: boolean) {
    if (this.off) return
    if (won) [294, 370, 440, 587, 740, 880].forEach((f, i) => this.tone(f, 0.7, {vol: 0.2, at: i * 0.11}))
    else [294, 277, 220, 147].forEach((f, i) => this.bell(f, 1, 0.22, i * 0.28))
  }
}

export const sound = new Sound()
