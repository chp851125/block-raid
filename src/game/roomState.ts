import type {EnemySpec} from '../core/battle'

export interface Member {
  id: number
  name: string
}

/** 房間的完整狀態（戰鬥另外傳）；只存在記憶體，房間沒人就消失。 */
export interface RoomState {
  phase: 'lobby' | 'battle' | 'result'
  members: Member[]
  select: EnemySpec
  /** 打過幾場，用來產生戰鬥代號 */
  rounds: number
}

/** 玩家對房間的要求，一律由房主驗證後執行 */
export type RoomAction = {a: 'select'; spec: EnemySpec} | {a: 'start'} | {a: 'lobby'}
