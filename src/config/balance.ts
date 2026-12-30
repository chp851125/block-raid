/** 戰鬥數值。BOSS 個別數值在 src/data/bosses。 */
export const DAMAGE = {
  line: [0, 100, 300, 500, 800],
  tspin: [120, 500, 900, 1300],
  mini: [40, 200, 400, 500],
  /** 每炸掉一行，以及連鎖時每多一行的加成 */
  bomb: 130,
  bombChain: 25,
  /** 全消另外扣敵人總血量的這個比例，不受任何倍率影響 */
  perfect: 0.2,
  /** 每段 Combo 加成與上限 */
  combo: 40,
  comboMax: 20,
  /** 連續大招（四行或 T-Spin 消行）倍率：第二次起生效 */
  streakBase: 1.25,
  streakStep: 0.05,
  streakMax: 1.6
}

/** 整體節奏：乘在每隻 BOSS 的 HP 與攻擊 CD 上 */
export const PACE = {
  hp: 1,
  cd: 0.92,
  /** 每次攻擊的垃圾行倍率 */
  rows: 1,
  /** 人少時沒有隊友分攤攻擊，CD 放慢；人多時輸出高，CD 加快。索引 0 是 1 人 */
  party: [1.3, 1.05, 0.92, 0.85, 0.8, 0.76]
}

/** 開戰倒數 */
export const COUNTDOWN_MS = 3000

export const DIFFICULTIES = {
  easy: {name: '簡單', hp: 0.7, cd: 1.3, rows: 0.75, coins: 0.7, markRows: 4, markMs: 18_000},
  normal: {name: '普通', hp: 1, cd: 1, rows: 1, coins: 1, markRows: 6, markMs: 20_000},
  hard: {name: '困難', hp: 1.4, cd: 0.85, rows: 1.15, coins: 1.6, markRows: 8, markMs: 24_000},
  nightmare: {name: '惡夢', hp: 1.9, cd: 0.7, rows: 1.5, coins: 2.4, markRows: 10, markMs: 26_000}
} as const
export type Difficulty = keyof typeof DIFFICULTIES

/** 無限爬塔的成長曲線 */
export const TOWER = {
  bossEvery: 5,
  hpBase: 0.75,
  hpStep: 0.035,
  cdStep: 0.008,
  cdMin: 0.5,
  rowsStep: 0.014,
  rowsMax: 1.6,
  coinStep: 0.03
}

/** 角色技能 */
export const SKILL = {
  sweepRows: 2,
  rageMs: 10_000,
  ragePower: 2,
  shieldMs: 15_000,
  supportRows: 3,
  freezeMs: 6000,
  swapPieces: 3,
  mineRows: 4,
  veilMs: 8000
}

/** 道具 */
export const ITEM = {
  broomRows: 1,
  hourglassMs: 4000,
  potionHits: 5,
  potionPower: 1.5,
  incenseMs: 10_000
}

/** 關卡規則，說明在 src/data/twists.ts */
export const TWIST = {
  rubbleRows: 5,
  hasteCd: 0.8,
  armorSmall: 0.5,
  armorBig: 1.3,
  /** 多久沒受傷開始回血，以及每秒回復最大 HP 的比例 */
  regenMs: 6000,
  regenRatio: 0.01,
  furyMs: 30_000,
  furyStep: 0.05,
  furyMin: 0.6,
  heavy: 3,
  magazineRows: 1.3,
  rhythmLow: 0.7,
  rhythmHigh: 1.5,
  fogPreview: 1,
  glassPower: 1.3,
  glassRows: 1.3,
  /** 每條規則多給的金幣比例 */
  coins: 0.2
}
