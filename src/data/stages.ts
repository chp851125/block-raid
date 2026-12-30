import type {TwistId} from './twists'

export interface Stage {
  name: string
  boss: string
  /** 連戰：打倒前一隻後依序登場，盤面不重置 */
  then?: string[]
  mul?: {hp?: number; cd?: number; rows?: number}
  twists?: TwistId[]
}
export interface Chapter {
  name: string
  intro: string
  stages: Stage[]
}

/** 由易到難，全部一開始就能選。存檔記的是總編號，新關卡只能接在最後面。 */
export const CHAPTERS: Chapter[] = [
  {name: '枯王之城', intro: '每種敵人各見一面。', stages: [
    {name: '荒廢前庭', boss: 'skeleton'},
    {name: '長明走廊', boss: 'wisp'},
    {name: '鐵門', boss: 'warden', mul: {hp: 0.7, rows: 0.67}},
    {name: '屋簷', boss: 'gargoyle'},
    {name: '熄燈禮拜堂', boss: 'nun', mul: {hp: 0.8}},
    {name: '王室墓園', boss: 'bats'},
    {name: '雙面迴廊', boss: 'twins', mul: {hp: 0.8, rows: 0.67}},
    {name: '地下水道', boss: 'slime', mul: {hp: 1.15}},
    {name: '瘟疫鐘樓', boss: 'bellringer'},
    {name: '鏡廳', boss: 'count'},
    {name: '無頭馬場', boss: 'rider', mul: {hp: 1.35, cd: 0.9}},
    {name: '龍骨陳列室', boss: 'dragon'},
    {name: '紡織塔', boss: 'spider'},
    {name: '空蕩音樂廳', boss: 'musician'},
    {name: '深窖', boss: 'alchemist'},
    {name: '無名塚', boss: 'gravedigger'},
    {name: '刑場', boss: 'executioner'},
    {name: '枯王之座', boss: 'king', mul: {rows: 1.15}}
  ]},
  {name: '血月重臨', intro: '血月升起，每一關多一條規則。', stages: [
    {name: '染血前庭', boss: 'skeleton', mul: {hp: 1.6}, twists: ['rubble']},
    {name: '鬼火長廊', boss: 'wisp', mul: {hp: 1.4}, twists: ['haste']},
    {name: '重鑄鐵門', boss: 'warden', mul: {hp: 0.75}, twists: ['armor']},
    {name: '崩落屋簷', boss: 'gargoyle', mul: {hp: 1.4}, twists: ['heavy']},
    {name: '血月彌撒', boss: 'nun', mul: {hp: 0.8}, twists: ['regen']},
    {name: '蝠影蔽月', boss: 'bats', mul: {hp: 1.5}, twists: ['fury']},
    {name: '回聲迴廊', boss: 'twins', mul: {hp: 0.8}, twists: ['rhythm']},
    {name: '沸騰水道', boss: 'slime', mul: {hp: 1}, twists: ['magazine']},
    {name: '倒塌鐘樓', boss: 'bellringer', mul: {hp: 0.9}, twists: ['rubble']},
    {name: '碎鏡之夜', boss: 'count', mul: {hp: 0.75}, twists: ['heavy']},
    {name: '血月馬場', boss: 'rider', mul: {hp: 1.1}, twists: ['fury']},
    {name: '血月龍巢', boss: 'dragon', mul: {hp: 0.9}, twists: ['magazine']}
  ]},
  {name: '地下王陵', intro: '守墓者成群結隊，打倒一隻還有下一隻。', stages: [
    {name: '守墓雙衛', boss: 'skeleton', then: ['gargoyle']},
    {name: '燭與蝠', boss: 'wisp', then: ['bats']},
    {name: '陵門', boss: 'gargoyle', then: ['warden'], mul: {hp: 0.65}},
    {name: '沉棺水窖', boss: 'slime', then: ['rider'], mul: {hp: 0.8}},
    {name: '守夜人的班表', boss: 'wisp', then: ['nun'], mul: {hp: 0.65}},
    {name: '陪葬坑', boss: 'skeleton', then: ['bats', 'rider'], mul: {hp: 0.75}},
    {name: '無聲墓室', boss: 'bats', then: ['musician'], mul: {hp: 0.6}},
    {name: '殉葬禮拜堂', boss: 'nun', then: ['twins'], mul: {hp: 0.5}},
    {name: '毒釀酒窖', boss: 'slime', then: ['alchemist'], mul: {hp: 0.5}},
    {name: '活埋之地', boss: 'skeleton', then: ['wisp', 'gravedigger'], mul: {hp: 0.6}},
    {name: '織骨密室', boss: 'spider', then: ['dragon'], mul: {hp: 0.45}},
    {name: '先王棺前', boss: 'warden', then: ['executioner'], mul: {hp: 0.5}}
  ]},
  {name: '永夜圍城', intro: '天不會亮了。規則一次來兩條。', stages: [
    {name: '斷垣崗哨', boss: 'skeleton', mul: {hp: 2}, twists: ['rubble', 'haste']},
    {name: '不滅燭火', boss: 'wisp', mul: {hp: 1.5}, twists: ['regen', 'fury']},
    {name: '墜石如雨', boss: 'gargoyle', mul: {hp: 1.5}, twists: ['heavy', 'magazine']},
    {name: '鐵壁', boss: 'warden', mul: {hp: 0.75}, twists: ['armor', 'rubble']},
    {name: '蝠潮', boss: 'bats', mul: {hp: 1.5}, twists: ['rhythm', 'haste']},
    {name: '哭笑難分', boss: 'twins', mul: {hp: 0.6}, twists: ['fury', 'magazine']},
    {name: '永夜鐘聲', boss: 'bellringer', mul: {hp: 0.8}, twists: ['rhythm', 'heavy']},
    {name: '血債', boss: 'count', mul: {hp: 0.65}, twists: ['armor', 'magazine']},
    {name: '蛛網封城', boss: 'spider', mul: {hp: 0.65}, twists: ['heavy', 'rubble']},
    {name: '安魂曲', boss: 'musician', mul: {hp: 0.8}, twists: ['rhythm', 'fury']},
    {name: '火藥煉金', boss: 'alchemist', mul: {hp: 0.75}, twists: ['magazine', 'regen']},
    {name: '永夜龍吟', boss: 'dragon', mul: {hp: 0.65}, twists: ['armor', 'fury']}
  ]},
  {name: '王朝終焉', intro: '規則與連戰一起上。王座前沒有人排隊。', stages: [
    {name: '最後的衛隊', boss: 'skeleton', then: ['wisp', 'gargoyle'], mul: {hp: 0.9}, twists: ['haste']},
    {name: '死亡行軍', boss: 'bats', then: ['slime', 'rider'], mul: {hp: 0.65}, twists: ['fury']},
    {name: '雙重城門', boss: 'warden', then: ['twins'], mul: {hp: 0.42}, twists: ['armor']},
    {name: '末日彌撒', boss: 'nun', then: ['bellringer'], mul: {hp: 0.5}, twists: ['rhythm']},
    {name: '鏡中龍影', boss: 'count', then: ['dragon'], mul: {hp: 0.42}, twists: ['heavy']},
    {name: '絲與弦', boss: 'spider', then: ['musician'], mul: {hp: 0.4}, twists: ['magazine']},
    {name: '王室藥庫', boss: 'alchemist', then: ['slime'], mul: {hp: 0.55}, twists: ['magazine', 'rubble']},
    {name: '萬人塚', boss: 'gravedigger', mul: {hp: 0.75}, twists: ['rubble', 'regen']},
    {name: '斷頭台', boss: 'rider', then: ['executioner'], mul: {hp: 0.45}, twists: ['fury']},
    {name: '亂葬崗', boss: 'gravedigger', then: ['executioner'], mul: {hp: 0.36}, twists: ['armor']},
    {name: '御前會議', boss: 'nun', then: ['count', 'musician'], mul: {hp: 0.33}, twists: ['rhythm']},
    {name: '王朝終焉', boss: 'executioner', then: ['king'], mul: {hp: 0.42}, twists: ['fury']}
  ]},
  {name: '荊棘之庭', intro: '枯王倒了，王后的花園開始往外長。', stages: [
    {name: '倒刺花徑', boss: 'skeleton', mul: {hp: 1.9}, twists: ['seal']},
    {name: '月下狼嚎', boss: 'wolf'},
    {name: '濃霧溫室', boss: 'wisp', mul: {hp: 1.7}, twists: ['fog']},
    {name: '王后的劇場', boss: 'puppeteer'},
    {name: '毒藤沼澤', boss: 'slime', mul: {hp: 1.05}, twists: ['glass']},
    {name: '觀星露台', boss: 'astrologer'},
    {name: '藤蔓城門', boss: 'warden', mul: {hp: 0.85}, twists: ['seal']},
    {name: '蝠巢花棚', boss: 'bats', then: ['wolf'], mul: {hp: 0.65}},
    {name: '花粉彌撒', boss: 'nun', mul: {hp: 0.85}, twists: ['fog']},
    {name: '石像花壇', boss: 'gargoyle', then: ['twins'], mul: {hp: 0.6}},
    {name: '琉璃花房', boss: 'count', mul: {hp: 0.9}, twists: ['glass']},
    {name: '初見王后', boss: 'queen', mul: {hp: 0.7}}
  ]},
  {name: '無星之夜', intro: '占者說今晚看不到星星，因為都掉下來了。', stages: [
    {name: '熄滅的燈塔', boss: 'wisp', then: ['skeleton', 'bats'], mul: {hp: 0.85}, twists: ['fog']},
    {name: '狼群過境', boss: 'wolf', mul: {hp: 0.85}, twists: ['fury', 'rubble']},
    {name: '提線走廊', boss: 'puppeteer', mul: {hp: 0.8}, twists: ['heavy']},
    {name: '碎星平原', boss: 'gargoyle', then: ['rider'], mul: {hp: 0.75}, twists: ['glass']},
    {name: '啞鐘', boss: 'bellringer', mul: {hp: 0.85}, twists: ['seal', 'rhythm']},
    {name: '墜星坑', boss: 'astrologer', mul: {hp: 0.75}, twists: ['magazine', 'rubble']},
    {name: '無光蛛網', boss: 'spider', mul: {hp: 0.65}, twists: ['fog', 'armor']},
    {name: '空王座之舞', boss: 'puppeteer', then: ['musician'], mul: {hp: 0.45}, twists: ['rhythm']},
    {name: '月蝕獵場', boss: 'wolf', then: ['count'], mul: {hp: 0.5}, twists: ['haste']},
    {name: '骨與星塵', boss: 'dragon', then: ['astrologer'], mul: {hp: 0.42}, twists: ['glass']},
    {name: '點名冊', boss: 'gravedigger', mul: {hp: 0.5}, twists: ['fog', 'regen']},
    {name: '群星墜落', boss: 'astrologer', mul: {hp: 0.48}, twists: ['fury', 'seal']}
  ]},
  {name: '永不凋零', intro: '最後十關。花園的盡頭，兩張王座都坐滿了。', stages: [
    {name: '枯骨花圃', boss: 'skeleton', then: ['gargoyle', 'rider'], mul: {hp: 0.7}, twists: ['seal', 'rubble']},
    {name: '狼與鐵門', boss: 'warden', then: ['wolf'], mul: {hp: 0.58}, twists: ['heavy']},
    {name: '殘燭獨幕劇', boss: 'nun', then: ['puppeteer'], mul: {hp: 0.45}, twists: ['fog']},
    {name: '煉金花肥', boss: 'alchemist', mul: {hp: 0.48}, twists: ['glass', 'magazine']},
    {name: '龍巢開花', boss: 'dragon', then: ['wolf'], mul: {hp: 0.45}, twists: ['fury']},
    {name: '最後的演出', boss: 'musician', then: ['puppeteer'], mul: {hp: 0.31}, twists: ['seal']},
    {name: '織命者', boss: 'spider', then: ['astrologer'], mul: {hp: 0.4}, twists: ['armor']},
    {name: '枯王歸來', boss: 'king', mul: {hp: 0.5}, twists: ['glass', 'rubble']},
    {name: '刑場玫瑰', boss: 'executioner', then: ['gravedigger'], mul: {hp: 0.36}, twists: ['fog']},
    {name: '永不凋零', boss: 'king', then: ['queen'], mul: {hp: 0.35}, twists: ['fury']}
  ]}
]

export const STAGES: Stage[] = CHAPTERS.flatMap(c => c.stages)

/** 每章第一關的總編號 */
export const CHAPTER_START = CHAPTERS.map((_, i) => CHAPTERS.slice(0, i).reduce((n, c) => n + c.stages.length, 0))
export const chapterOf = (stage: number) => CHAPTER_START.findLastIndex(from => stage >= from)
