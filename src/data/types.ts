/** 目標規則：仇恨、隨機（可多目標）、全體 */
export type TargetRule =
  | {type: 'aggro'}
  /** perPlayer：每位參戰者增加的目標數，人多時才會打到更多人 */
  | {type: 'random'; count: number; perPlayer?: number}
  | {type: 'all'}
  /** 對自己施展，不攻擊任何人 */
  | {type: 'self'}

/** 架式的弱點：四行或 T 轉、連擊、引爆炸彈 */
export type Weakness = 'big' | 'combo' | 'bomb'

export type Effect =
  /** 每行都是炸彈行，炸彈位置逐行隨機 */
  | {type: 'garbage'; rows: number}
  /** 遮住預覽 */
  | {type: 'blind'; ms: number}
  /** 鎖住暫存 */
  | {type: 'lock'; ms: number}
  /** 看不到落點的影子 */
  | {type: 'haze'; ms: number}
  /** 重壓：方塊自然落下變快 */
  | {type: 'weight'; ms: number}
  /** 塞牌：接下來幾塊全變成 S 或 Z */
  | {type: 'jam'; pieces: number}
  /** 落石：幾個不同的欄位頂端各多一格石塊 */
  | {type: 'rocks'; count: number}
  /** 詛咒：時限內自己沒消滿 lines 行，就收 rows 行垃圾 */
  | {type: 'curse'; lines: number; ms: number; rows: number}
  /** 架式：只怕某一種打法，其他打法傷害減半 */
  | {type: 'stance'; want: Weakness; ms: number}
  /** 命中後回復最大 HP 的比例 */
  | {type: 'drain'; ratio: number}
  | {type: 'aggroReset'}
  /** 永久陣亡點名：時限內消不夠行就永久陣亡 */
  | {type: 'mark'}
  /** 結界：傷害大減，全隊消滿幾行就打破，時間到也會消失 */
  | {type: 'ward'; lines: number}
  /** 反刺：期間內一次只消 1 行的人會多收 1 行垃圾 */
  | {type: 'thorns'; ms: number}
  /** 狂亂：期間內出手變快 */
  | {type: 'frenzy'; ms: number}
  /** 回復最大 HP 的比例，不必命中 */
  | {type: 'mend'; ratio: number}

export interface MoveDef {
  name: string
  target: TargetRule
  effects: Effect[]
  /** 出手前多久鎖定目標並亮出警告 */
  windup: number
  /** 這招的 CD 倍率 */
  cd?: number
  /** 進階招式：敵人的階級到了才會用，並自動穿插進每個階段。4 是困難專屬、5 是惡夢專屬 */
  tier?: 1 | 2 | 3 | 4 | 5
  /** 這一章的異象，不屬於任何一隻敵人 */
  omen?: boolean
  /** 蓄力中全隊消滿幾行就能打斷（單人的行數，人多會增加） */
  breakable?: number
}

export interface PhaseDef {
  /** HP 比例降到多少以下進入 */
  at: number
  name?: string
  /** 固定順序，或依權重隨機 */
  pattern: {type: 'sequence'; moves: string[]} | {type: 'random'; weights: Record<string, number>}
  cd?: number
  power?: number
  /** 進入時立刻使用的招式 */
  enter?: string
}

export interface BossDef {
  id: string
  name: string
  kind: 'minion' | 'boss'
  /** 圖鑑與開場的一句話 */
  intro: string
  hp: number
  /** 覆寫人數倍率（索引 0 是 1 人） */
  hpMult?: number[]
  /** 攻擊 CD（毫秒） */
  cd: number
  /** 單體（含隨機）與全體攻擊的垃圾行倍率 */
  power?: {single?: number; all?: number}
  /** 覆寫每多一人增加的救援行數 */
  rescuePerAlly?: number
  aggro?: {decay?: number; switchRatio?: number}
  moves: Record<string, MoveDef>
  phases: PhaseDef[]
  coins: number
}
