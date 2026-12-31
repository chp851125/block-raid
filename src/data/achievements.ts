import type {BattleState, Fighter} from '../core/battle'
import type {Feats} from '../core/feats'
import type {Choice, Progress} from '../core/modes'
import type {Purse} from '../core/shop'
import {escapeKey, type SpeedRecord} from '../core/speed'
import type {Difficulty} from '../config/balance'
import {LORDS} from './bosses'
import {ESCAPES} from './speed'
import {CHAPTERS, CHAPTER_START, STAGES} from './stages'

/** 判斷成就時看得到的東西；last 是剛打完的那一場，平常檢查時沒有 */
export interface FeatView {
  feats: Feats
  progress: Progress
  purse: Purse
  /** 速度挑戰的個人最佳 */
  speed: SpeedRecord
  last: {battle: BattleState; me: Fighter; choice: Choice; won: boolean} | null
}

export interface AchievementDef {
  id: string
  name: string
  desc: string
  coins: number
  goal: number
  /** 目前做到多少，到 goal 就達成 */
  value(v: FeatView): number
  /** 要在一場戰鬥裡做到，不顯示累積進度 */
  once?: boolean
}
export interface FeatGroup {
  name: string
  list: AchievementDef[]
}

type Def = [id: string, name: string, desc: string, coins: number, goal: number, value: AchievementDef['value']]
const saved = (...list: Def[]): AchievementDef[] => list.map(([id, name, desc, coins, goal, value]) => ({id, name, desc, coins, goal, value}))
const single = (...list: Def[]): AchievementDef[] => saved(...list).map(a => ({...a, once: true}))

const chapter = (k: number) => ({progress}: FeatView) => CHAPTERS[k].stages.filter((_, i) => progress.done.includes(CHAPTER_START[k] + i)).length
const beaten = (difficulty: string) => ({feats}: FeatView) => LORDS.filter(b => feats.slain.includes(`${b.id}:${difficulty}`)).length
/** 某個難度逃出了幾個場景 */
const fled = (d: Difficulty) => ({speed}: FeatView) => ESCAPES.filter(e => speed.escapes[escapeKey(e.id, d)]).length
const total = (key: keyof Feats['totals']) => ({feats}: FeatView) => feats.totals[key]
const stat = (key: keyof Fighter['stats']) => ({last}: FeatView) => last?.me.stats[key] ?? 0
/** 打贏而且符合條件 */
const win = (ok: (last: NonNullable<FeatView['last']>) => boolean) => ({last}: FeatView) => +(!!last && last.won && ok(last))

/** 新增成就：在這裡加一筆即可。id 寫在存檔裡，不能改也不能重複。 */
export const FEAT_GROUPS: FeatGroup[] = [
  {name: '征途', list: saved(
    ['first', '報到完畢', '完成任何一關', 30, 1, v => v.progress.done.length],
    ['stage10', '熟門熟路', '完成 10 關', 80, 10, v => v.progress.done.length],
    ['stage33', '半座王城', '完成 33 關', 200, 33, v => v.progress.done.length],
    ['chapter1', '枯王退位', '完成第 1 章全部關卡', 150, CHAPTERS[0].stages.length, chapter(0)],
    ['chapter2', '月落', '完成第 2 章全部關卡', 180, CHAPTERS[1].stages.length, chapter(1)],
    ['chapter3', '守墓人放假', '完成第 3 章全部關卡', 210, CHAPTERS[2].stages.length, chapter(2)],
    ['chapter4', '天亮了', '完成第 4 章全部關卡', 240, CHAPTERS[3].stages.length, chapter(3)],
    ['chapter5', '改朝換代', '完成第 5 章全部關卡', 300, CHAPTERS[4].stages.length, chapter(4)],
    ['chapter6', '園丁', '完成第 6 章全部關卡', 320, CHAPTERS[5].stages.length, chapter(5)],
    ['chapter7', '許願從缺', '完成第 7 章全部關卡', 340, CHAPTERS[6].stages.length, chapter(6)],
    ['chapter8', '花謝了', '完成第 8 章全部關卡', 400, CHAPTERS[7].stages.length, chapter(7)],
    ['stageAll', '王城地圖繪製員', '完成所有關卡', 1000, STAGES.length, v => v.progress.done.length]
  )},
  {name: '挑戰與爬塔', list: saved(
    ['easyAll', '禮貌性拜訪', `在簡單難度打倒全部 ${LORDS.length} 隻 BOSS`, 120, LORDS.length, beaten('easy')],
    ['normalAll', '逐戶拜訪', `在普通難度打倒全部 ${LORDS.length} 隻 BOSS`, 250, LORDS.length, beaten('normal')],
    ['hard1', '自找麻煩', '在困難難度打倒任何一隻 BOSS', 100, 1, beaten('hard')],
    ['hardAll', '麻煩本人', `在困難難度打倒全部 ${LORDS.length} 隻 BOSS`, 400, LORDS.length, beaten('hard')],
    ['night1', '夢遊', '在惡夢難度打倒任何一隻 BOSS', 200, 1, beaten('nightmare')],
    ['nightAll', '失眠冠軍', `在惡夢難度打倒全部 ${LORDS.length} 隻 BOSS`, 800, LORDS.length, beaten('nightmare')],
    ['floor5', '爬樓梯運動', '無限爬塔通過第 5 層', 60, 5, v => v.progress.floor],
    ['floor10', '沒有電梯', '無限爬塔通過第 10 層', 120, 10, v => v.progress.floor],
    ['floor20', '空氣稀薄', '無限爬塔通過第 20 層', 250, 20, v => v.progress.floor],
    ['floor40', '雲上住戶', '無限爬塔通過第 40 層', 500, 40, v => v.progress.floor],
    ['floor60', '月亮鄰居', '無限爬塔通過第 60 層', 700, 60, v => v.progress.floor],
    ['floor80', '忘記怎麼下樓', '無限爬塔通過第 80 層', 1000, 80, v => v.progress.floor],
    ['floor100', '塔頂沒有人', '無限爬塔通過第 100 層', 1500, 100, v => v.progress.floor]
  )},
  {name: '速度挑戰', list: saved(
    ['flee1', '先跑再說', '在簡單難度逃出任何一個場景', 30, 1, fled('easy')],
    ['fleeEasy', '逃生路線圖', `在簡單難度逃出全部 ${ESCAPES.length} 個場景`, 100, ESCAPES.length, fled('easy')],
    ['fleeNormal', '跑得比屋頂快', `在普通難度逃出全部 ${ESCAPES.length} 個場景`, 200, ESCAPES.length, fled('normal')],
    ['fleeHard1', '走樓梯比較快', '在困難難度逃出任何一個場景', 100, 1, fled('hard')],
    ['fleeHard', '保險公司拒保', `在困難難度逃出全部 ${ESCAPES.length} 個場景`, 400, ESCAPES.length, fled('hard')],
    ['fleeNight1', '夢裡也在跑', '在惡夢難度逃出任何一個場景', 200, 1, fled('nightmare')],
    ['fleeNight', '災難繞道而行', `在惡夢難度逃出全部 ${ESCAPES.length} 個場景`, 800, ESCAPES.length, fled('nightmare')],
    ['rush10', '手比腦快', '無盡加速升到 LEVEL 10', 80, 10, v => v.speed.level],
    ['rush15', '腦還沒跟上', '無盡加速升到 LEVEL 15', 150, 15, v => v.speed.level],
    ['rush20', '殘影', '無盡加速升到 LEVEL 20', 300, 20, v => v.speed.level],
    ['rushLines100', '百行不停', '無盡加速一次消滿 100 行', 120, 100, v => v.speed.lines],
    ['rushLines200', '煞車從缺', '無盡加速一次消滿 200 行', 350, 200, v => v.speed.lines]
  )},
  {name: '單場表現', list: single(
    ['quad3', '四四方方', '一場戰鬥打出 3 次四行', 60, 3, stat('quads')],
    ['quad8', '長條信徒', '一場戰鬥打出 8 次四行', 150, 8, stat('quads')],
    ['spin1', '轉得進去', '一場戰鬥打出 1 次 T 轉', 50, 1, stat('tspins')],
    ['spin5', '旋轉門股東', '一場戰鬥打出 5 次 T 轉', 180, 5, stat('tspins')],
    ['combo5', '停不下來', '連擊達到 5', 50, 5, stat('maxCombo')],
    ['combo10', '真的停不下來', '連擊達到 10', 200, 10, stat('maxCombo')],
    ['streak4', '大招四連發', '連續打出 4 次四行或 T 轉消行', 120, 4, stat('maxStreak')],
    ['perfect1', '退房檢查', '一場戰鬥打出 1 次全消', 150, 1, stat('perfects')],
    ['bomb20', '拆彈不用剪線', '一場戰鬥引爆 20 行炸彈', 80, 20, stat('bombs')],
    ['escape', '查無此人', '從永久陣亡點名中脫身', 80, 1, stat('escapes')],
    ['speed', '趕下一場', '在 60 秒內打贏（逃離關不算）', 100, 1, win(l => !l.battle.flee && l.battle.time <= 60_000)],
    ['noSkill', '空手道', '不用技能與道具打贏一隻 BOSS', 120, 1, win(l => LORDS.some(b => b.id === l.battle.enemy.boss) && l.me.skill && l.me.items.every(i => i))],
    ['late', '加班之王', '單場戰鬥超過 5 分鐘還打贏', 100, 1, win(l => l.battle.time >= 300_000)]
  )},
  {name: '日積月累', list: saved(
    ['win10', '老面孔', '打贏 10 場', 60, 10, total('wins')],
    ['win50', '常勝軍', '打贏 50 場', 200, 50, total('wins')],
    ['win200', '王城惡鄰', '打贏 200 場', 500, 200, total('wins')],
    ['lose10', '屢敗屢戰', '輸掉 10 場還繼續打', 80, 10, total('losses')],
    ['lines500', '清潔隊員', '累積清掉 500 行', 80, 500, total('lines')],
    ['lines5000', '清潔隊長', '累積清掉 5,000 行', 400, 5000, total('lines')],
    ['bombs300', '爆破執照', '累積引爆 300 行炸彈', 120, 300, total('bombs')],
    ['quads100', '百條大業', '累積打出 100 次四行', 250, 100, total('quads')],
    ['spins100', '陀螺', '累積打出 100 次 T 轉', 300, 100, total('tspins')],
    ['perfects10', '樣品屋', '累積打出 10 次全消', 300, 10, total('perfects')],
    ['damage1m', '百萬傷害', '累積造成 1,000,000 點傷害', 400, 1_000_000, total('damage')]
  )},
  {name: '收藏', list: saved(
    ['look1', '門面要顧', '買下第一件外觀', 30, 1, v => v.purse.owned.length],
    ['look10', '王城時尚', '擁有 10 件外觀', 150, 10, v => v.purse.owned.length],
    ['item20', '藥水當水喝', '累積用掉 20 個道具', 100, 20, total('items')],
    ['skill50', '技能不留過夜', '累積使用 50 次技能', 120, 50, total('skills')]
  )}
]

export const ACHIEVEMENTS: AchievementDef[] = FEAT_GROUPS.flatMap(g => g.list)
const byId = new Map(ACHIEVEMENTS.map(a => [a.id, a]))
export const achievementOf = (id: string) => byId.get(id)
