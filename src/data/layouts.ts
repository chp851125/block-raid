export type LayoutId = 'gate' | 'well' | 'stairs' | 'crown' | 'skull' | 'thorns' | 'tomb' | 'rose' | 'organ'

/**
 * 初始方塊：開打時盤面上已經有的方塊，和敵人、招式、關卡規則互不相干，可以任意搭配。
 * rows 由上往下畫，每列 10 格：`.` 是空格，字母是方塊顏色（I O T S Z J L）。
 * 每列至少留一格空，而且空格上方不能被蓋住，才保證清得掉（有測試檢查）。
 */
export interface LayoutDef {
  id: LayoutId
  name: string
  desc: string
  rows: string[]
}

export const LAYOUTS: LayoutDef[] = [
  {id: 'gate', name: '城門', desc: '兩座塔樓夾著四格寬的門洞，適合一路連擊', rows: [
    'L.L....L.L',
    'LLL....LLL',
    'LTL....LTL',
    'LTL....LTL',
    'LLL....LLL',
    'LLL....LLL'
  ]},
  {id: 'well', name: '深井', desc: '中間一口八格深的井，等兩根長條下去', rows: [
    'JJJJ.JJJJJ',
    'JIIJ.JIIIJ',
    'JJJJ.JJJJJ',
    'JIIJ.JIIIJ',
    'JJJJ.JJJJJ',
    'JIIJ.JIIIJ',
    'JJJJ.JJJJJ',
    'JJJJ.JJJJJ'
  ]},
  {id: 'stairs', name: '斷階', desc: '一道缺了底的石階，從低處往上補', rows: [
    '.........S',
    '.......SSL',
    '.....SSLLL',
    '...SSLLLLL',
    '.SSLLLLLLL',
    '.LLLLLLLLL'
  ]},
  {id: 'crown', name: '王冠', desc: '鑲著寶石的王冠，右邊留了一條縫', rows: [
    'O...O...O.',
    'OO.OOO.OO.',
    'OOOOOOOOO.',
    'OZOOIOOZO.',
    'OOOOOOOOO.'
  ]},
  {id: 'skull', name: '骷髏', desc: '一顆瞪著你的骷髏，右邊留了一條縫', rows: [
    '.IIIIIII..',
    'IIIIIIIII.',
    'IZZIIIZZI.',
    'IZZIIIZZI.',
    'IIIIZIIII.',
    'IJIJIJIJI.'
  ]},
  {id: 'thorns', name: '荊棘', desc: '高低不齊的刺叢，先填平才好消', rows: [
    'S........S',
    'S..S...S.S',
    'SS.S...SSS',
    'SSSS..SSSS',
    'SZSSS.SSZS',
    'SSSZS.SZSS'
  ]},
  {id: 'tomb', name: '雙碑', desc: '兩座並排的墓碑，中間空著兩格', rows: [
    '.TT....TT.',
    'TTTT..TTTT',
    'TJJT..TJJT',
    'TTTT..TTTT',
    'TJJT..TJJT',
    'TTTT..TTTT'
  ]},
  {id: 'rose', name: '玫瑰', desc: '一朵開在葉子裡的玫瑰，右邊留了一條縫', rows: [
    '.ZZ.ZZ....',
    'ZZZZZZZ...',
    'ZZOOOZZ.S.',
    'SZZOZZSSS.',
    'SSZZZSSSS.',
    'SSSZSSSSS.'
  ]},
  {id: 'organ', name: '管風琴', desc: '兩排由低到高的音管，中間空著兩格', rows: [
    '...I..I...',
    '..II..II..',
    '..II..II..',
    '.III..III.',
    '.III..III.',
    'IOIO..OIOI',
    'OOOO..OOOO'
  ]}
]

const byId = new Map(LAYOUTS.map(l => [l.id, l]))
export const layoutOf = (id: LayoutId) => byId.get(id)!
