import type {Feats} from '../core/feats'
import type {Choice, Progress} from '../core/modes'
import type {Look, Purse} from '../core/shop'

export interface Member {
  id: number
  name: string
  char: string
  purse: Purse
  /** 多人房的隊員按了「準備好了」，開打後歸零 */
  ready?: boolean
}

/** 房間的完整狀態（戰鬥另外傳）；只存在記憶體，房間沒人就消失。 */
export interface RoomState {
  phase: 'lobby' | 'battle' | 'result'
  members: Member[]
  choice: Choice
  progress: Progress
  /** 一趟遠征：一般是一場戰鬥，爬塔是整趟 */
  run: {seed: number; floor: number; /** 這一趟用過技能的人 */ used: number[]}
  /** 上一場每人拿到的金幣 */
  earned: number
  /** 成就只有單人有，多人房是 null */
  feats: Feats | null
  /** 上一場剛達成的成就 */
  fresh: string[]
  /** 房主按了暫停，所有人的盤面與戰鬥都停住 */
  paused: boolean
  /** 打過幾場，用來產生戰鬥代號 */
  rounds: number
}

/** 玩家對房間的要求，一律由房主驗證後執行。next：贏了往下打，輸了重來。 */
export type RoomAction = {a: 'select'; choice: Choice} | {a: 'char'; char: string}
  /** 買東西、選要帶的道具、換外觀 */
  | {a: 'buy'; key: string} | {a: 'equip'; items: string[]} | {a: 'wear'; key: string}
  /** 入座時帶上單人買過的外觀與慣用角色 */
  | {a: 'bring'; owned: string[]; look: Look; char: string}
  | {a: 'pause'; on: boolean}
  /** 隊員表示下一場可以開了；房主要等全員準備好 */
  | {a: 'ready'; on: boolean}
  /** 放棄這場重打；爬塔從最近的起點重來 */
  | {a: 'restart'}
  /** 退出這場戰鬥但留在房間，下一場再參戰 */
  | {a: 'quit'}
  | {a: 'start'} | {a: 'next'} | {a: 'lobby'}
