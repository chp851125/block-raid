/** 目標規則：仇恨、隨機（可多目標）、全體 */
export type TargetRule =
  | {type: 'aggro'}
  /** perPlayer：每位參戰者增加的目標數，人多時才會打到更多人 */
  | {type: 'random'; count: number; perPlayer?: number}
  | {type: 'all'}

export type Effect =
  /** bombs：其中幾行是炸彈行；messy：每行缺口不同 */
  | {type: 'garbage'; rows: number; bombs?: number; messy?: boolean}
  /** 遮住預覽 */
  | {type: 'blind'; ms: number}
  /** 鎖住暫存 */
  | {type: 'lock'; ms: number}
  /** 命中後回復最大 HP 的比例 */
  | {type: 'drain'; ratio: number}
  | {type: 'aggroReset'}
  /** 永久陣亡點名：時限內消不夠行就永久陣亡 */
  | {type: 'mark'}

export interface MoveDef {
  name: string
  target: TargetRule
  effects: Effect[]
  /** 出手前多久鎖定目標並亮出警告 */
  windup: number
  /** 這招的 CD 倍率 */
  cd?: number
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
