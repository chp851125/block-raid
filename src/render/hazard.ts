import Phaser from 'phaser'
import {VIEW} from '../config/app'
import type {Hazard} from '../data/speed'

const {w: W, h: H} = VIEW
type G = Phaser.GameObjects.Graphics
/** 每個編號固定的亂數，0 到 1；同一塊石頭每一幀才會在同一個地方 */
const at = (n: number) => Math.abs(Math.sin(n * 127.1 + 11.7) * 43758.5453) % 1

function area(g: G, color: number, alpha: number, pts: [number, number][]) {
  g.fillStyle(color, alpha).fillPoints(pts.map(([x, y]) => new Phaser.Math.Vector2(x, y)), true)
}

/** 水面從底下升上來 */
function water(g: G, k: number, t: number) {
  const top = H - 30 - k * (H - 190)
  const wave = (x: number, i: number) => top + i * 16 + Math.sin(x / (90 + i * 30) + t / (520 + i * 160)) * (9 - i * 2)
  for (const [i, color] of [0x2f7f9c, 0x1f5d7c, 0x123a58].entries()) {
    const pts: [number, number][] = [[W, H], [0, H]]
    for (let x = 0; x <= W; x += 32) pts.push([x, wave(x, i)])
    area(g, color, 0.42, pts)
  }
  g.lineStyle(3, 0xbdf0ff, 0.6).beginPath().moveTo(0, wave(0, 0))
  for (let x = 32; x <= W; x += 32) g.lineTo(x, wave(x, 0))
  g.strokePath()
  for (let i = 0; i < 26; i++) {
    const y = H - ((t * (0.04 + at(i) * 0.06) + at(i + 50) * H) % (H - top))
    g.lineStyle(2, 0xbdf0ff, 0.4).strokeCircle(at(i + 90) * W + Math.sin(t / 400 + i) * 6, y, 3 + at(i + 20) * 6)
  }
}

/** 天花板往下塌，石塊與灰塵一直掉 */
function rocks(g: G, k: number, t: number) {
  const shake = Math.sin(t / 37) * 3 * k
  for (const [i, color] of [0x1b1620, 0x2c2530, 0x40363f].entries()) {
    const low = 30 + k * (560 - i * 130)
    const pts: [number, number][] = [[W, 0], [0, 0]]
    for (let x = 0, n = 0; x <= W; x += 64, n++) pts.push([x, low + shake + (at(n + i * 40) - 0.5) * 90])
    area(g, color, 1, pts)
    g.lineStyle(3, 0x7a6a70, 0.5).strokePoints(pts.slice(2).map(([x, y]) => new Phaser.Math.Vector2(x, y)))
  }
  for (let i = 0; i < 10 + k * 22; i++) {
    const y = (t * (0.25 + at(i) * 0.35) + at(i + 30) * H) % H
    const x = at(i + 60 + Math.floor((t * (0.25 + at(i) * 0.35) + at(i + 30) * H) / H) * 7) * W
    const z = 6 + at(i + 9) * 20
    area(g, i % 3 ? 0x4a3f48 : 0x6b5c62, 0.95, [[x - z, y], [x - z * 0.3, y - z * 0.8], [x + z * 0.8, y - z * 0.5], [x + z, y + z * 0.4], [x, y + z * 0.8]])
  }
}

/** 火舌越竄越高 */
function fire(g: G, k: number, t: number) {
  for (const [i, [color, size]] of ([[0x8f1f14, 1], [0xe0601c, 0.72], [0xffc850, 0.4]] as const).entries()) {
    const base = (60 + k * 560) * size
    for (let x = -40, n = 0; x < W + 40; x += 50, n++) {
      const tall = base * (0.7 + 0.3 * Math.sin(t / (170 + at(n) * 160) + n * 1.7 + i)) * (0.75 + at(n + i * 30) * 0.5)
      const lean = Math.sin(t / 420 + n) * 22
      area(g, color, 0.62, [[x - 48, H], [x - 30, H - tall * 0.45], [x + lean, H - tall], [x + 34, H - tall * 0.4], [x + 52, H]])
    }
  }
  for (let i = 0; i < 40; i++) {
    const y = H - ((t * (0.08 + at(i) * 0.14) + at(i + 40) * H) % H)
    g.fillStyle(i % 2 ? 0xffb050 : 0xff7030, 0.8 * (y / H)).fillCircle(at(i + 80) * W + Math.sin(t / 300 + i) * 14, y, 2 + at(i) * 3)
  }
}

/** 荊棘從左右兩邊往中間長 */
function thorns(g: G, k: number, t: number) {
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
    const reach = (60 + k * 560) * (0.72 + at(i + side * 5 + 20) * 0.4)
    const y0 = 60 + i * 98
    const point = (d: number): [number, number] => [side < 0 ? d : W - d, y0 + Math.sin(d / 70 + i * 2 + t / 1500) * 34]
    for (const [color, thick] of [[0x14240f, 17], [0x3c6a2c, 9]] as const) {
      g.lineStyle(thick, color, 1).beginPath().moveTo(...point(0))
      for (let d = 14; d <= reach; d += 14) g.lineTo(...point(d))
      g.strokePath()
    }
    for (let d = 24, n = 0; d < reach; d += 34, n++) {
      const [x, y] = point(d)
      const up = n % 2 ? -1 : 1
      area(g, 0x86b45a, 1, [[x - 6, y], [x + 6, y], [x - side * 8, y + up * 22]])
    }
    const [x, y] = point(reach)
    g.fillStyle(0x8f2636, 1).fillCircle(x, y, 11).fillStyle(0xd8505c, 1).fillCircle(x - 2, y - 2, 6)
  }
}

const DRAW: Record<Hazard, (g: G, k: number, t: number) => void> = {water, rocks, fire, thorns}

/** 限時逃離的危險逼近；k 是時間過了幾成 */
export const drawHazard = (g: G, kind: Hazard, k: number, t: number) => DRAW[kind](g, k, t)

/** 無盡加速：往下衝的光痕，LEVEL 越高越密越快 */
export function drawRush(g: G, level: number, t: number) {
  for (let i = 0; i < 8 + level * 3; i++) {
    const len = 40 + level * 9
    const y = ((t * (0.12 + level * 0.045) * (0.6 + at(i)) + at(i + 70) * H) % (H + len)) - len
    g.fillStyle(i % 3 ? 0xffc060 : 0xff7050, 0.1 + 0.18 * at(i + 33)).fillRect(at(i + 11) * W, y, 3, len)
  }
}
