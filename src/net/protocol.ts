/** 訊息格式有不相容的改動時加一，避免新舊版本混在同一房。 */
export const PROTOCOL = 15

export interface RosterEntry {
  /** 加入順序，永不重複；房主離開時由數字最小的人接手 */
  id: number
  peer: string
  name: string
}

/** 房間管理訊息。term 是第幾任房主，越大越新。 */
export type RoomMsg =
  | {t: 'who'}
  /** 房主每秒宣告一次，兼作心跳；rid 是房間的唯一碼 */
  | {t: 'host'; rid: string; since: number; term: number; by: number}
  | {t: 'join'; v: number; name: string}
  | {t: 'welcome'; id: number}
  | {t: 'reject'; why: 'full' | 'version'}
  | {t: 'roster'; term: number; next: number; players: RosterEntry[]}
  /** 玩家心跳 */
  | {t: 'hb'}
  /** 回覆搶先接手的人：原房主還在 */
  | {t: 'still'; term: number}
  | {t: 'bye'}
