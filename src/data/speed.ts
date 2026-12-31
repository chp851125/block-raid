import type {LayoutId} from './layouts'

/** 限時逃離的危險，決定背景怎麼逼近 */
export type Hazard = 'water' | 'rocks' | 'fire' | 'thorns' | 'frost' | 'poison' | 'eclipse' | 'ruin'

/** 逃離途中的干擾：湧上垃圾行、落石、看不到落點、鎖暫存、方塊變重、塞難放的方塊、看不到下一塊 */
export type Trap = 'rise' | 'rocks' | 'haze' | 'lock' | 'weight' | 'jam' | 'blind'
export const TRAP_NAMES: Record<Trap, string> = {
  rise: '垃圾行湧上來',
  rocks: '落石',
  haze: '看不到落點',
  lock: '暫存被鎖住',
  weight: '方塊變重',
  jam: '塞進難放的方塊',
  blind: '看不到下一塊'
}

/** 限時逃離：時間內消滿行數就逃出去。id 寫在存檔裡，不能改也不能重複。 */
export interface EscapeDef {
  id: string
  name: string
  intro: string
  hazard: Hazard
  /** 簡單難度開始的 LEVEL、行數與時限；其他難度由 src/config/balance.ts 的 ESCAPE 換算 */
  level: number
  lines: number
  ms: number
  /** 普通只有第一種干擾，困難前兩種，惡夢三種輪流 */
  traps: readonly [Trap, Trap, Trap]
  layout?: LayoutId
  won: string
  lost: string
}

/** 由易到難 */
export const ESCAPES: EscapeDef[] = [
  {id: 'flood', name: '淹水地道', intro: '水從地底湧上來了，趕快往上爬。', hazard: 'water', traps: ['rise', 'weight', 'lock'], level: 3, lines: 12, ms: 75_000, won: '你爬出了地道，鞋子還是濕的。', lost: '水淹過了頭頂。'},
  {id: 'cavein', name: '崩塌墓道', intro: '天花板一塊一塊往下掉，沒有人記得修。', hazard: 'rocks', traps: ['rocks', 'haze', 'rise'], level: 5, lines: 20, ms: 90_000, won: '最後一塊石頭落在你背後。', lost: '墓道多了一位住戶。'},
  {id: 'library', name: '燃燒的書庫', intro: '有人在書庫點了蠟燭，現在整座都是蠟燭。', hazard: 'fire', traps: ['haze', 'rise', 'blind'], level: 7, lines: 30, ms: 110_000, won: '你衝出火場，還順手帶了一本書。', lost: '書庫燒完了，你也是。'},
  {id: 'garden', name: '荊棘合攏', intro: '王后的花園不喜歡客人離開。', hazard: 'thorns', traps: ['lock', 'jam', 'rocks'], level: 9, lines: 40, ms: 130_000, layout: 'thorns', won: '你鑽過最後一道縫，外套留給了花園。', lost: '花園又多了一尊雕像。'},
  {id: 'frost', name: '冰封長廊', intro: '地板結冰了，方塊滑得比你還快。', hazard: 'frost', traps: ['weight', 'lock', 'haze'], level: 9, lines: 40, ms: 125_000, won: '你滑出了長廊，姿勢不太好看。', lost: '長廊多了一座冰雕，表情很生動。'},
  {id: 'poison', name: '毒霧酒窖', intro: '酒窖的年份很好，空氣的年份不太好。', hazard: 'poison', traps: ['jam', 'haze', 'rise'], level: 10, lines: 45, ms: 130_000, won: '你憋著一口氣衝了出來。', lost: '你在酒窖裡睡著了，和那些酒一起陳年。'},
  {id: 'eclipse', name: '月蝕塔頂', intro: '月亮正在熄滅，樓梯只剩記憶中的樣子。', hazard: 'eclipse', traps: ['blind', 'haze', 'rocks'], level: 11, lines: 50, ms: 140_000, won: '最後一絲月光照著你走下樓。', lost: '天黑了，而且沒有人記得開燈。'},
  {id: 'ruin', name: '王城陷落', intro: '整座王城一起垮下來，這次真的沒有人要修。', hazard: 'ruin', traps: ['rocks', 'rise', 'weight'], level: 12, lines: 60, ms: 160_000, layout: 'crown', won: '你回頭看，王城已經是一片塵土。', lost: '王城陷落，你也在裡面。'}
]

const byId = new Map(ESCAPES.map(e => [e.id, e]))
export const escapeOf = (id: string) => byId.get(id)!
