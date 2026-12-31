import type {LayoutId} from './layouts'
import type {Hazard} from './speed'
import type {OmenId} from './omens'
import type {TwistId} from './twists'

export interface Stage {
  name: string
  boss: string
  /** 連戰：打倒前一隻後依序登場，盤面不重置 */
  then?: string[]
  /** 單人普通的總血量；連戰時依各自的基本血量分配。逃離關是要消的行數 × 100 */
  hp: number
  mul?: {cd?: number; rows?: number}
  twists?: TwistId[]
  /** 初始方塊；不寫就從空盤面開始 */
  layout?: LayoutId
  /** 逃離關：不用打倒敵人，時限內全隊消滿行數就過關。偶爾換口味，不要多 */
  flee?: Flee
}
export interface Flee {
  ms: number
  hazard: Hazard
}
export interface Chapter {
  name: string
  intro: string
  /** 敵人學會到第幾階的進階招式 */
  tier: number
  /** 這一章所有敵人都多會的一招 */
  omen?: OmenId
  stages: Stage[]
}

/** 由易到難，全部一開始就能選。存檔記的是總編號，新關卡只能接在最後面。 */
export const CHAPTERS: Chapter[] = [
  {name: '枯王之城', intro: '每種敵人各見一面。', tier: 0, stages: [
    {name: '荒廢前庭', boss: 'skeleton', hp: 2600},
    {name: '長明走廊', boss: 'wisp', hp: 3100},
    {name: '鐵門', boss: 'warden', hp: 5500, mul: {rows: 0.67}},
    {name: '屋簷', boss: 'gargoyle', hp: 3900},
    {name: '熄燈禮拜堂', boss: 'nun', hp: 7000},
    {name: '王室墓園', boss: 'bats', hp: 4200},
    {name: '雙面迴廊', boss: 'twins', hp: 8000, mul: {rows: 0.67}},
    {name: '地下水道', boss: 'slime', hp: 5400},
    {name: '瘟疫鐘樓', boss: 'bellringer', hp: 10000},
    {name: '鏡廳', boss: 'count', hp: 10500},
    {name: '無頭馬場', boss: 'rider', hp: 7300, mul: {cd: 0.9}},
    {name: '龍骨陳列室', boss: 'dragon', hp: 12000},
    {name: '紡織塔', boss: 'spider', hp: 12500},
    {name: '空蕩音樂廳', boss: 'musician', hp: 13000},
    {name: '深窖', boss: 'alchemist', hp: 13500},
    {name: '無名塚', boss: 'gravedigger', hp: 14000},
    {name: '刑場', boss: 'executioner', hp: 15000},
    {name: '枯王之座', boss: 'king', hp: 18300, mul: {rows: 1.15}}
  ]},
  {name: '血月重臨', intro: '血月升起，每一關多一條規則。', tier: 1, omen: 'mist', stages: [
    {name: '染血前庭', boss: 'skeleton', hp: 6000, twists: ['rubble']},
    {name: '鬼火長廊', boss: 'wisp', hp: 6200, twists: ['haste']},
    {name: '重鑄鐵門', boss: 'warden', hp: 12500, twists: ['armor'], layout: 'gate'},
    {name: '崩落屋簷', boss: 'gargoyle', hp: 6800, twists: ['heavy'], layout: 'ruins'},
    {name: '血月彌撒', boss: 'nun', hp: 13000, twists: ['regen'], layout: 'bell'},
    {name: '蝠影蔽月', boss: 'bats', hp: 7200, twists: ['fury']},
    {name: '回聲迴廊', boss: 'twins', hp: 13500, twists: ['rhythm']},
    {name: '沸騰水道', boss: 'slime', hp: 3000, flee: {ms: 90_000, hazard: 'water'}},
    {name: '倒塌鐘樓', boss: 'bellringer', hp: 14500, twists: ['rubble'], layout: 'stairs'},
    {name: '碎鏡之夜', boss: 'count', hp: 15000, twists: ['rush']},
    {name: '血月馬場', boss: 'rider', hp: 8000, twists: ['fury']},
    {name: '血月龍巢', boss: 'dragon', hp: 20000, twists: ['magazine']}
  ]},
  {name: '地下王陵', intro: '守墓者成群結隊，打倒一隻還有下一隻。', tier: 1, omen: 'cavein', stages: [
    {name: '守墓雙衛', boss: 'skeleton', then: ['gargoyle'], hp: 8200},
    {name: '燭與蝠', boss: 'wisp', then: ['bats'], hp: 8500},
    {name: '陵門', boss: 'gargoyle', then: ['warden'], hp: 14000, layout: 'cave'},
    {name: '沉棺水窖', boss: 'slime', then: ['rider'], hp: 9500, layout: 'worms'},
    {name: '守夜人的班表', boss: 'wisp', then: ['nun'], hp: 14500},
    {name: '陪葬坑', boss: 'skeleton', then: ['bats', 'rider'], hp: 11000, layout: 'tomb'},
    {name: '無聲墓室', boss: 'bats', then: ['musician'], hp: 15500, layout: 'organ'},
    {name: '殉葬禮拜堂', boss: 'nun', then: ['twins'], hp: 16500, layout: 'mask'},
    {name: '毒釀酒窖', boss: 'slime', then: ['alchemist'], hp: 16500},
    {name: '活埋之地', boss: 'skeleton', then: ['wisp', 'gravedigger'], hp: 17500},
    {name: '織骨密室', boss: 'spider', then: ['dragon'], hp: 19000, mul: {rows: 0.75}, layout: 'web'},
    {name: '先王棺前', boss: 'warden', then: ['executioner'], hp: 22000, layout: 'crown'}
  ]},
  {name: '永夜圍城', intro: '天不會亮了。規則一次來兩條。', tier: 2, omen: 'siege', stages: [
    {name: '斷垣崗哨', boss: 'skeleton', hp: 9200, twists: ['rubble', 'haste'], layout: 'ruins'},
    {name: '不滅燭火', boss: 'wisp', hp: 9500, twists: ['regen', 'fury']},
    {name: '墜石如雨', boss: 'gargoyle', hp: 4000, twists: ['rush'], flee: {ms: 110_000, hazard: 'rocks'}},
    {name: '鐵壁', boss: 'warden', hp: 15500, mul: {rows: 0.75}, twists: ['armor', 'rubble'], layout: 'bridge'},
    {name: '蝠潮', boss: 'bats', hp: 10200, twists: ['rhythm', 'haste']},
    {name: '哭笑難分', boss: 'twins', hp: 14500, mul: {rows: 0.85}, twists: ['fury', 'magazine'], layout: 'mask'},
    {name: '永夜鐘聲', boss: 'bellringer', hp: 17000, twists: ['rhythm', 'rush']},
    {name: '血債', boss: 'count', hp: 17500, twists: ['armor', 'magazine'], layout: 'mirror'},
    {name: '蛛網封城', boss: 'spider', hp: 18000, twists: ['heavy', 'rubble'], layout: 'well'},
    {name: '安魂曲', boss: 'musician', hp: 17500, mul: {rows: 0.85}, twists: ['rhythm', 'fury'], layout: 'organ'},
    {name: '火藥煉金', boss: 'alchemist', hp: 18000, mul: {rows: 0.85}, twists: ['magazine', 'regen']},
    {name: '永夜龍吟', boss: 'dragon', hp: 22500, twists: ['armor', 'fury']}
  ]},
  {name: '王朝終焉', intro: '規則與連戰一起上。王座前沒有人排隊。', tier: 2, omen: 'oath', stages: [
    {name: '最後的衛隊', boss: 'skeleton', then: ['wisp', 'gargoyle'], hp: 11500, twists: ['haste']},
    {name: '死亡行軍', boss: 'bats', then: ['slime', 'rider'], hp: 12500, twists: ['fury']},
    {name: '雙重城門', boss: 'warden', then: ['twins'], hp: 18500, twists: ['armor'], layout: 'cave'},
    {name: '末日彌撒', boss: 'nun', then: ['bellringer'], hp: 19000, twists: ['rhythm'], layout: 'bell'},
    {name: '鏡中龍影', boss: 'count', then: ['dragon'], hp: 20000, twists: ['rush']},
    {name: '絲與弦', boss: 'spider', then: ['musician'], hp: 20000, mul: {rows: 0.85}, twists: ['magazine']},
    {name: '王室藥庫', boss: 'alchemist', hp: 4500, twists: ['rush'], flee: {ms: 115_000, hazard: 'fire'}},
    {name: '萬人塚', boss: 'gravedigger', hp: 19500, twists: ['rubble', 'regen'], layout: 'skull'},
    {name: '斷頭台', boss: 'rider', then: ['executioner'], hp: 21000, mul: {rows: 0.75}, twists: ['fury'], layout: 'tower'},
    {name: '亂葬崗', boss: 'gravedigger', then: ['executioner'], hp: 20500, twists: ['armor']},
    {name: '御前會議', boss: 'nun', then: ['count', 'musician'], hp: 24000, twists: ['rhythm'], layout: 'crown'},
    {name: '王朝終焉', boss: 'executioner', then: ['king'], hp: 28000, twists: ['fury']}
  ]},
  {name: '荊棘之庭', intro: '枯王倒了，王后的花園開始往外長。', tier: 3, omen: 'vines', stages: [
    {name: '倒刺花徑', boss: 'skeleton', hp: 12000, twists: ['seal'], layout: 'thorns'},
    {name: '月下狼嚎', boss: 'wolf', hp: 18500},
    {name: '濃霧溫室', boss: 'wisp', hp: 12400, mul: {rows: 0.75}, twists: ['fog'], layout: 'web'},
    {name: '王后的劇場', boss: 'puppeteer', hp: 19500},
    {name: '毒藤沼澤', boss: 'slime', hp: 5000, mul: {rows: 0.85}, twists: ['rush'], flee: {ms: 125_000, hazard: 'thorns'}},
    {name: '觀星露台', boss: 'astrologer', hp: 20500},
    {name: '藤蔓城門', boss: 'warden', hp: 18500, mul: {rows: 0.75}, twists: ['seal'], layout: 'gate'},
    {name: '蝠巢花棚', boss: 'bats', then: ['wolf'], hp: 21000},
    {name: '花粉彌撒', boss: 'nun', hp: 21000, twists: ['fog'], layout: 'bell'},
    {name: '石像花壇', boss: 'gargoyle', then: ['twins'], hp: 21500, layout: 'rose'},
    {name: '琉璃花房', boss: 'count', hp: 22500, mul: {rows: 0.75}, twists: ['glass'], layout: 'mirror'},
    {name: '初見王后', boss: 'queen', hp: 30000}
  ]},
  {name: '無星之夜', intro: '占者說今晚看不到星星，因為都掉下來了。', tier: 3, omen: 'meteor', stages: [
    {name: '熄滅的燈塔', boss: 'wisp', then: ['skeleton', 'bats'], hp: 14500, twists: ['fog'], layout: 'tower'},
    {name: '狼群過境', boss: 'wolf', hp: 21500, twists: ['fury', 'rubble']},
    {name: '提線走廊', boss: 'puppeteer', hp: 22000, twists: ['heavy']},
    {name: '碎星平原', boss: 'gargoyle', then: ['rider'], hp: 14500, mul: {rows: 0.9}, twists: ['glass'], layout: 'sinkhole'},
    {name: '啞鐘', boss: 'bellringer', hp: 22000, mul: {rows: 0.72, cd: 1.2}, twists: ['seal', 'rhythm']},
    {name: '墜星坑', boss: 'astrologer', hp: 23000, mul: {rows: 0.85}, twists: ['magazine', 'rubble'], layout: 'well'},
    {name: '無光蛛網', boss: 'spider', hp: 21000, mul: {rows: 0.75}, twists: ['fog', 'armor'], layout: 'web'},
    {name: '空王座之舞', boss: 'puppeteer', then: ['musician'], hp: 25000, mul: {rows: 0.85}, twists: ['rhythm']},
    {name: '月蝕獵場', boss: 'wolf', then: ['count'], hp: 25500, twists: ['haste'], layout: 'worms'},
    {name: '骨與星塵', boss: 'dragon', then: ['astrologer'], hp: 26500, mul: {rows: 0.75}, twists: ['glass'], layout: 'cave'},
    {name: '點名冊', boss: 'gravedigger', hp: 26000, twists: ['fog', 'regen'], layout: 'tomb'},
    {name: '群星墜落', boss: 'astrologer', hp: 31000, mul: {rows: 0.6, cd: 1.6}, twists: ['fury', 'seal']}
  ]},
  {name: '永不凋零', intro: '最後十關。花園的盡頭，兩張王座都坐滿了。', tier: 3, omen: 'finale', stages: [
    {name: '枯骨花圃', boss: 'skeleton', then: ['gargoyle', 'rider'], hp: 17000, mul: {rows: 0.8, cd: 1.12}, twists: ['seal', 'rubble'], layout: 'skull'},
    {name: '狼與鐵門', boss: 'warden', then: ['wolf'], hp: 25500, twists: ['rush'], layout: 'bridge'},
    {name: '殘燭獨幕劇', boss: 'nun', then: ['puppeteer'], hp: 25000, mul: {rows: 0.8}, twists: ['fog'], layout: 'mask'},
    {name: '煉金花肥', boss: 'alchemist', hp: 26000, mul: {rows: 0.62}, twists: ['glass', 'magazine']},
    {name: '龍巢開花', boss: 'dragon', then: ['wolf'], hp: 28000, twists: ['fury'], layout: 'sinkhole'},
    {name: '最後的演出', boss: 'musician', then: ['puppeteer'], hp: 26500, mul: {rows: 0.65, cd: 1.42}, twists: ['seal']},
    {name: '織命者', boss: 'spider', then: ['astrologer'], hp: 24500, mul: {rows: 0.9}, twists: ['armor']},
    {name: '枯王歸來', boss: 'king', hp: 32000, mul: {rows: 0.55}, twists: ['glass', 'rubble'], layout: 'ruins'},
    {name: '刑場玫瑰', boss: 'executioner', then: ['gravedigger'], hp: 33000, twists: ['fog'], layout: 'rose'},
    {name: '永不凋零', boss: 'king', then: ['queen'], hp: 40000, mul: {rows: 0.72, cd: 1.4}, twists: ['fury']}
  ]}
]

export const STAGES: Stage[] = CHAPTERS.flatMap(c => c.stages)

/** 每章第一關的總編號 */
export const CHAPTER_START = CHAPTERS.map((_, i) => CHAPTERS.slice(0, i).reduce((n, c) => n + c.stages.length, 0))
export const chapterOf = (stage: number) => CHAPTER_START.findLastIndex(from => stage >= from)
