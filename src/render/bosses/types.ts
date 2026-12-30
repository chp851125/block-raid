import type {Ctx} from '../paint'

/** BOSS 畫布：中心線 x=320，腳底 y=720 */
export const BOSS_W = 640
export const BOSS_H = 760
export const CX = 320

type Layer = (c: Ctx) => void
export interface BossArt {
  /** 披風、翅膀等，擺動較慢 */
  back?: Layer
  body: Layer
  /** 武器、手臂，出手時會往前揮 */
  front?: Layer
  /** 眼睛與魔力，會忽明忽暗，狂暴時變亮 */
  glow?: Layer
  /** 漂浮的 BOSS 不畫腳下的影子 */
  floats?: boolean
}
