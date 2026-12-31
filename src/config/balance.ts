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

/** tier 是會用到第幾階的招式 */
export const DIFFICULTIES = {
  easy: {name: '簡單', tier: 0, note: '只有基本招式', hp: 0.7, cd: 1.3, rows: 0.75, coins: 0.7, markRows: 4, markMs: 18_000},
  normal: {name: '普通', tier: 1, note: '多會第一階的進階招式', hp: 1, cd: 1, rows: 1, coins: 1, markRows: 6, markMs: 20_000},
  hard: {name: '困難', tier: 4, note: '進階招式全會，外加一招困難專屬；換階段時一定先放專屬招', hp: 1.3, cd: 0.88, rows: 1.1, coins: 1.6, markRows: 8, markMs: 24_000},
  nightmare: {name: '惡夢', tier: 5, note: '困難的招式全會，再加一招惡夢專屬，血量剩兩成時進入最後階段「不死不休」', hp: 1.6, cd: 0.8, rows: 1.25, coins: 2.4, markRows: 10, markMs: 26_000}
} as const
export type Difficulty = keyof typeof DIFFICULTIES

/** 關卡成長：從第 from 關（從 0 算）到最後一關，出手越來越快、垃圾行越來越多。血量寫在每一關。 */
export const STAGE = {
  from: 18,
  /** 一進第 2 章就先快多少，到最後一關總共快多少 */
  cdStart: 0.08,
  cd: 0.3,
  rows: 0.15,
  /** 每一章多給的金幣比例 */
  coins: 0.1,
  /** 殘局：敵人晚一點出手、垃圾行少一點，讓人有時間收拾 */
  brokenGrace: 10_000,
  brokenRows: 0.8
}

/** 進階招式的效果 */
export const FEAT = {
  /** 結界存在時剩多少傷害，以及最久撐多久 */
  wardPower: 0.25,
  wardMs: 25_000,
  frenzyCd: 0.7,
  /** 惡夢的最後階段：剩多少血進入、出手再快多少 */
  lastAt: 0.2,
  lastCd: 0.88,
  /** 架式：打中弱點與沒打中的傷害倍率 */
  stanceHit: 1.5,
  stanceMiss: 0.5,
  /** 重壓：方塊自然落下快幾倍 */
  weight: 3,
  /** 每多一人，結界與打斷需要的行數多幾成 */
  perAlly: 0.7
}

/** 無限爬塔的成長曲線 */
export const TOWER = {
  bossEvery: 5,
  hpBase: 0.75,
  hpStep: 0.035,
  /** BOSS 樓層另外加的血量與出手速度 */
  bossHp: 1.3,
  bossCd: 0.88,
  cdStep: 0.009,
  cdMin: 0.5,
  /** 每幾層讓敵人多學一階招式 */
  tierEvery: 12,
  rowsStep: 0.01,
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

/** 速度挑戰與「加速」規則共用的速度表 */
export const SPEED = {
  /** LEVEL 1 到 20 每落一格要幾毫秒；第 1 級和實戰一樣 */
  gravity: [800, 720, 640, 560, 490, 425, 365, 310, 260, 215, 178, 146, 118, 95, 76, 60, 46, 34, 24, 16],
  linesPerLevel: 10,
  /** 從第幾級之後，每級固定時間縮短多少，以及下限 */
  lockFrom: 10,
  lockStep: 35,
  lockMin: 450,
  countdown: 3000,
  /** 可以從哪些 LEVEL 開始 */
  starts: [1, 5, 10, 15]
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
  /** 加速：每消幾行升一級，最高幾級 */
  rushLines: 8,
  rushMax: 12,
  magazineRows: 1.3,
  rhythmLow: 0.7,
  rhythmHigh: 1.5,
  glassPower: 1.3,
  glassRows: 1.3,
  /** 每條規則多給的金幣比例 */
  coins: 0.2
}
