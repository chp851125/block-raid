/** D 小調的四個和弦：Dm、B♭、Gm、A（半音，以 D3 為 0） */
const CHORDS = [[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-5, -1, 2]]
const ROOT = 146.83
const hz = (n: number) => ROOT * 2 ** (n / 12)
/** 旋律用和弦音的第幾個，-1 休止；八分音符一格，兩小節一輪 */
const TUNES = [
  [0, -1, 2, -1, 1, -1, 2, -1, 3, -1, 2, 1, -1, 0, -1, -1],
  [2, 1, 0, -1, 3, 2, 1, -1, 4, 3, 2, 3, 1, -1, 2, -1]
]

/** 自動演奏的管風琴配樂：選單緩慢，戰鬥加上鼓與快速琶音，BOSS 狂暴後加快。 */
export class Music {
  private out: GainNode
  private next = 0
  private step = 0
  private scene = 'quiet'

  constructor(private c: AudioContext, to: AudioNode, private hiss: AudioBuffer) {
    this.out = c.createGain()
    // 從無聲淡入；預設值是 1，會讓第一聲特別大
    this.out.gain.value = 0
    this.out.connect(to)
  }

  update(scene: 'menu' | 'battle' | 'quiet', heat: number, volume: number) {
    const t = this.c.currentTime
    this.out.gain.setTargetAtTime(scene === 'quiet' ? 0 : volume * 0.32, t, 0.25)
    if (scene !== this.scene) {
      this.scene = scene
      this.step = 0
      this.next = t + 0.15
    }
    if (scene === 'quiet' || !volume || this.c.state !== 'running') return void (this.next = t + 0.1)
    // 背景分頁回來時從現在接著彈，不要一次補完
    if (this.next < t - 0.2) this.next = t + 0.05
    const eighth = 30 / (scene === 'menu' ? 72 : 124 + Math.min(3, heat) * 10)
    while (this.next < t + 0.18) {
      this.play(scene, this.step++, this.next, eighth)
      this.next += eighth
    }
  }

  private play(scene: 'menu' | 'battle', step: number, t: number, len: number) {
    const chord = CHORDS[Math.floor(step / 8) % 4]
    const beat = step % 8
    if (!beat) for (const n of chord) this.organ(hz(n), t, len * 8.2, scene === 'menu' ? 0.12 : 0.075)
    const tune = TUNES[(Math.floor(step / 32) + (scene === 'battle' ? 1 : 0)) % 2]
    const at = tune[step % 16]
    if (at >= 0) this.pluck(hz(chord[at % 3] + 12 + 12 * Math.floor(at / 3)), t, len * (scene === 'menu' ? 3 : 1.6), scene === 'menu' ? 0.1 : 0.12)
    if (scene === 'menu') return
    if (beat % 2 === 0 || beat === 7) this.bass(hz(chord[0] - 12), t, len * 0.9)
    if (beat === 0 || beat === 4 || beat === 5) this.drum(t, 130, 38, 0.18, 0.5)
    if (beat === 2 || beat === 6) this.snare(t)
  }

  private voice(type: OscillatorType, freq: number, t: number, len: number, vol: number, attack: number, cut: number) {
    const o = this.c.createOscillator()
    const f = this.c.createBiquadFilter()
    const g = this.c.createGain()
    o.type = type
    o.frequency.value = freq
    f.type = 'lowpass'
    f.frequency.value = cut
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(vol, t + attack)
    g.gain.setValueAtTime(vol, t + Math.max(attack, len * 0.4))
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    o.connect(f).connect(g).connect(this.out)
    o.start(t)
    o.stop(t + len + 0.05)
  }
  private organ(freq: number, t: number, len: number, vol: number) {
    this.voice('sawtooth', freq, t, len, vol, 0.12, 700)
    this.voice('sine', freq * 2.003, t, len, vol * 0.7, 0.12, 4000)
    this.voice('sine', freq * 2.996, t, len, vol * 0.3, 0.12, 4000)
  }
  private pluck(freq: number, t: number, len: number, vol: number) {
    this.voice('triangle', freq, t, len, vol, 0.008, 2600)
    this.voice('sine', freq * 2, t, len * 0.6, vol * 0.4, 0.008, 4000)
  }
  private bass(freq: number, t: number, len: number) {
    this.voice('sawtooth', freq, t, len, 0.24, 0.01, 420)
  }
  private drum(t: number, from: number, to: number, len: number, vol: number) {
    const o = this.c.createOscillator()
    const g = this.c.createGain()
    o.frequency.setValueAtTime(from, t)
    o.frequency.exponentialRampToValueAtTime(to, t + len)
    g.gain.setValueAtTime(vol, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    o.connect(g).connect(this.out)
    o.start(t)
    o.stop(t + len + 0.02)
  }
  private snare(t: number) {
    const s = this.c.createBufferSource()
    const f = this.c.createBiquadFilter()
    const g = this.c.createGain()
    s.buffer = this.hiss
    f.type = 'bandpass'
    f.frequency.value = 1500
    g.gain.setValueAtTime(0.32, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13)
    s.connect(f).connect(g).connect(this.out)
    s.start(t, 0, 0.15)
  }
}
