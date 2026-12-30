/** 可序列化的亂數：狀態只有一個整數，房主交接後能接著同一串亂數。 */
export interface RngState {
  s: number
}

export function rand(r: RngState): number {
  r.s = (r.s + 0x6d2b79f5) | 0
  let t = Math.imul(r.s ^ (r.s >>> 15), 1 | r.s)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export const randInt = (r: RngState, n: number) => Math.floor(rand(r) * n)

export function shuffle<T>(r: RngState, list: readonly T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(r, i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export const newSeed = () => crypto.getRandomValues(new Int32Array(1))[0]
