/** 可重現的雲霧雜訊，0 到 1 */
const hash = (x: number, y: number) => {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295
}
function value(x: number, y: number) {
  const X = Math.floor(x)
  const Y = Math.floor(y)
  const fx = x - X
  const fy = y - Y
  const u = fx * fx * (3 - 2 * fx)
  const v = fy * fy * (3 - 2 * fy)
  const a = hash(X, Y)
  const b = hash(X + 1, Y)
  const c = hash(X, Y + 1)
  const d = hash(X + 1, Y + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
export function cloud(x: number, y: number, octaves = 5) {
  let sum = 0
  let amp = 0.5
  for (let i = 0; i < octaves; i++) {
    sum += value(x, y) * amp
    x = x * 2.03 + 17
    y = y * 2.03 + 31
    amp /= 2
  }
  return sum / (1 - 0.5 ** octaves)
}
