import type {BattleState, Fighter, Stats} from '../core/battle'

export interface TitleDef {
  name: string
  desc: string
  /** 有多適合這個人；0 表示不符合。數字大的先分配 */
  fit(f: Fighter, all: Fighter[], s: BattleState): number
}

/** 這一項全隊最高（單人時只看門檻） */
const top = (key: keyof Stats, min: number, score: number) => (f: Fighter, all: Fighter[]) =>
  f.stats[key] >= min && all.every(o => o === f || o.stats[key] < f.stats[key]) ? score : 0
const team = (all: Fighter[]) => all.length > 1

/** 王城敕封的假正經稱號，不傷人。前面靠表現拿，最後幾個人人都能領。 */
export const TITLES: TitleDef[] = [
  {name: '職業抬棺人', desc: '抬了整場，沒有一具真的下葬', fit: top('rescue', 1, 96)},
  {name: '王城首席拆遷戶', desc: '城牆看到都會自己讓開', fit: (f, all) => (team(all) ? top('damage', 1, 92)(f, all) : 0)},
  {name: '閻王退件', desc: '點名時本人不在，公文原封退回', fit: top('escapes', 1, 90)},
  {name: '王城房務總管', desc: '盤面清得像沒人來過', fit: top('perfects', 1, 89)},
  {name: '旋轉門管理員', desc: '任何縫隙，轉一下就進去了', fit: top('tspins', 2, 88)},
  {name: '垃圾分類大師', desc: '可燃、不可燃、會爆炸，分得清清楚楚', fit: top('bombs', 3, 86)},
  {name: '四行詩人', desc: '一次四行，格律工整', fit: top('quads', 3, 84)},
  {name: '連擊成癮者', desc: '停下來會手抖', fit: top('maxCombo', 5, 82)},
  {name: '連環大招承包商', desc: '工程一件接一件，從不延誤', fit: top('maxStreak', 3, 80)},
  {name: '地板鑑賞家', desc: '對石磚紋理有獨到見解', fit: top('downs', 1, 78)},
  {name: '提早下班代表', desc: '出勤紀錄：早退，已核准', fit: f => (f.status === 'dead' ? 77 : 0)},
  {name: '王之眼中釘', desc: '首領臨走前還念著這個名字', fit: (f, all, s) => (team(all) && s.aggro.target === f.id ? 72 : 0)},
  {name: '王城收件窗口', desc: '所有垃圾的指定收件地址', fit: top('garbage', 10, 70)},
  {name: '不倒翁', desc: '隊友躺成一片，只有這位還站著', fit: (f, all) => (team(all) && f.status === 'alive' && !f.stats.downs && all.every(o => o === f || o.stats.downs > 0) ? 94 : 0)},
  {name: '和平主義者', desc: '以德服人，傷害點到為止', fit: (f, all) => (all.length > 2 && all.every(o => o === f || o.stats.damage > f.stats.damage) ? 68 : 0)},
  {name: '砌磚工會理事長', desc: '落塊數量全隊第一，手沒停過', fit: (f, all) => (team(all) ? top('pieces', 20, 64)(f, all) : 0)},
  {name: '沉思者', desc: '每一塊都經過慎重考慮', fit: (f, all) => (team(all) && all.every(o => o === f || o.stats.pieces > f.stats.pieces) ? 62 : 0)},
  {name: '王室精算師', desc: '每塊磚都用在刀口上', fit: (f, all) => (team(all) && f.stats.pieces >= 10 && all.every(o => o === f || o.stats.damage / Math.max(1, o.stats.pieces) < f.stats.damage / f.stats.pieces) ? 60 : 0)},
  {name: '急件處理員', desc: '手速快到書記官來不及記', fit: (f, _all, s) => (s.time > 20_000 && f.stats.pieces / (s.time / 60_000) >= 70 ? 66 : 0)},
  {name: '一塵不染', desc: '今天沒有收到任何包裹', fit: (f, _all, s) => (!f.stats.garbage && s.time > 20_000 ? 58 : 0)},
  {name: '藥水品評師', desc: '帶來的道具一個都沒浪費', fit: f => (f.items.length === 2 && f.items.every(i => !i) ? 56 : 0)},
  {name: '道具保育員', desc: '帶來的道具平安回家', fit: f => (f.items.length && f.items.every(i => i) ? 52 : 0)},
  {name: '技能收藏家', desc: '技能保存完好，附原廠包裝', fit: f => (f.skill ? 50 : 0)},
  {name: '單行道居民', desc: '一次一行，穩健經營', fit: f => (f.stats.lines >= 10 && !f.stats.quads ? 48 : 0)},
  {name: '見習拆彈員', desc: '拆過的炸彈都響了，但方向是對的', fit: f => (f.stats.bombs > 0 ? 46 : 0)},
  {name: '一人成軍', desc: '隊伍會議永遠一致通過', fit: (_f, all) => (team(all) ? 0 : 44)},
  {name: '塔下常客', desc: '門口的守衛已經認得這張臉', fit: (_f, _all, s) => (s.result === 'lost' ? 20 : 0)},
  {name: '準時下班的人', desc: '打完就走，絕不加班', fit: (_f, _all, s) => (s.result === 'won' ? 20 : 0)},
  {name: '盡責的觀眾', desc: '全程在場，表情到位', fit: () => 10},
  {name: '氣氛組組長', desc: '隊伍士氣的無形資產', fit: () => 10},
  {name: '隱形功臣', desc: '帳面上看不出來，大家心裡有數', fit: () => 10},
  {name: '王城榮譽市民', desc: '憑此稱號可免費參觀廢墟', fit: () => 10},
  {name: '磚塊品管員', desc: '每一塊都摸過，確認是方的', fit: () => 10}
]
