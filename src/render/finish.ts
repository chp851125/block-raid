import type {Ctx} from './paint'

/** 立繪後製：把平塗的向量圖打上月光，做出厚度與輪廓光，表面保持乾淨平滑。 */

export function sheet(w: number, h: number) {
  const cv = document.createElement('canvas')
  cv.width = Math.round(w)
  cv.height = Math.round(h)
  return cv
}

/** 分離式方框模糊跑兩次，接近高斯 */
function blur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  let a = src
  for (let pass = 0; pass < 2; pass++) {
    const mid = new Float32Array(a.length)
    const out = new Float32Array(a.length)
    const k = 1 / (r * 2 + 1)
    for (let y = 0; y < h; y++) {
      let sum = 0
      const row = y * w
      for (let x = -r; x < w; x++) {
        if (x + r < w) sum += a[row + x + r]
        if (x - r - 1 >= 0) sum -= a[row + x - r - 1]
        if (x >= 0) mid[row + x] = sum * k
      }
    }
    for (let x = 0; x < w; x++) {
      let sum = 0
      for (let y = -r; y < h; y++) {
        if (y + r < h) sum += mid[(y + r) * w + x]
        if (y - r - 1 >= 0) sum -= mid[(y - r - 1) * w + x]
        if (y >= 0) out[y * w + x] = sum * k
      }
    }
    a = out
  }
  return a
}

/** 光從右上方的紅月來 */
const LX = 0.62
const LY = -0.78

/**
 * 直接改寫畫布。深色描邊把圖切成一塊塊，每塊中間隆起、邊緣下沉，
 * 再依坡度決定受光或背光。光影用低解析度算，放大後疊回去，速度快又柔和。
 */
export function finish(cv: HTMLCanvasElement, scale: number) {
  const c = cv.getContext('2d')!
  const k = 0.5 / scale
  const w = Math.ceil(cv.width * k)
  const h = Math.ceil(cv.height * k)
  const small = sheet(w, h)
  const s = small.getContext('2d', {willReadFrequently: true})!
  s.drawImage(cv, 0, 0, w, h)
  const img = s.getImageData(0, 0, w, h)
  const px = img.data
  const n = w * h
  const lit = new Float32Array(n)
  const solid = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const p = i * 4
    const a = px[p + 3] / 255
    const lum = px[p] * 0.3 + px[p + 1] * 0.59 + px[p + 2] * 0.11
    solid[i] = a
    lit[i] = a * Math.min(1, Math.max(0, (lum - 20) / 26))
  }
  const near = blur(lit, w, h, 2)
  const far = blur(lit, w, h, 7)
  const edge = blur(solid, w, h, 3)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x
    const p = i * 4
    if (!px[p + 3]) continue
    const l = x ? i - 1 : i
    const r = x < w - 1 ? i + 1 : i
    const u = y ? i - w : i
    const d = y < h - 1 ? i + w : i
    const slope = (f: Float32Array) => -((f[r] - f[l]) * LX + (f[d] - f[u]) * LY)
    const form = slope(near) * 1.5 + slope(far) * 5.5
    // 描邊附近壓暗，越往下越沉
    const shade = form - (1 - near[i]) * 0.3 * lit[i] - 0.16 * (y / h)
    const rim = Math.max(0, slope(edge) * 3.4 - 0.12)
    let [R, G, B, A] = [12, 4, 26, 0]
    if (shade > 0) {
      A = Math.min(0.62, shade * 0.95)
      R = Math.min(255, px[p] * 1.55 + 58)
      G = Math.min(255, px[p + 1] * 1.5 + 44)
      B = Math.min(255, px[p + 2] * 1.42 + 34)
    } else A = Math.min(0.66, -shade * 1.05)
    // 描邊不受光，線條才俐落
    A *= lit[i]
    if (rim > 0) {
      const t = Math.min(0.7, rim) * (0.25 + 0.75 * lit[i])
      R += (255 - R) * t
      G += (158 - G) * t
      B += (112 - B) * t
      A = Math.max(A, t)
    }
    px[p] = R
    px[p + 1] = G
    px[p + 2] = B
    px[p + 3] = A * 255
  }
  s.putImageData(img, 0, 0)
  c.save()
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.globalCompositeOperation = 'source-atop'
  c.imageSmoothingQuality = 'high'
  c.drawImage(small, 0, 0, w, h, 0, 0, w / k, h / k)
  c.restore()
}

/** 畫一層並後製 */
export function finished(w: number, h: number, scale: number, draw: (c: Ctx) => void) {
  const cv = sheet(w * scale, h * scale)
  const c = cv.getContext('2d')!
  c.scale(scale, scale)
  draw(c)
  finish(cv, scale)
  return cv
}
