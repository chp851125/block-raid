import type {LayoutId} from './layouts'

/** 限時逃離的危險，決定背景怎麼逼近 */
export type Hazard = 'water' | 'rocks' | 'fire' | 'thorns'

/** 限時逃離：時間內消滿行數就逃出去。id 寫在存檔裡，不能改也不能重複。 */
export interface EscapeDef {
  id: string
  name: string
  intro: string
  hazard: Hazard
  /** 開始的 LEVEL */
  level: number
  lines: number
  ms: number
  layout?: LayoutId
  won: string
  lost: string
}

export const ESCAPES: EscapeDef[] = [
  {id: 'flood', name: '淹水地道', intro: '水從地底湧上來了，趕快往上爬。', hazard: 'water', level: 3, lines: 12, ms: 75_000, won: '你爬出了地道，鞋子還是濕的。', lost: '水淹過了頭頂。'},
  {id: 'cavein', name: '崩塌墓道', intro: '天花板一塊一塊往下掉，沒有人記得修。', hazard: 'rocks', level: 5, lines: 20, ms: 90_000, won: '最後一塊石頭落在你背後。', lost: '墓道多了一位住戶。'},
  {id: 'library', name: '燃燒的書庫', intro: '有人在書庫點了蠟燭，現在整座都是蠟燭。', hazard: 'fire', level: 7, lines: 30, ms: 110_000, won: '你衝出火場，還順手帶了一本書。', lost: '書庫燒完了，你也是。'},
  {id: 'garden', name: '荊棘合攏', intro: '王后的花園不喜歡客人離開。', hazard: 'thorns', level: 9, lines: 40, ms: 130_000, layout: 'thorns', won: '你鑽過最後一道縫，外套留給了花園。', lost: '花園又多了一尊雕像。'}
]

const byId = new Map(ESCAPES.map(e => [e.id, e]))
export const escapeOf = (id: string) => byId.get(id)!
