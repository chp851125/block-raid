export type LayoutId = 'gate' | 'well' | 'stairs' | 'crown' | 'skull' | 'thorns' | 'tomb' | 'rose' | 'organ'
  | 'ruins' | 'worms' | 'cave' | 'bridge' | 'tower' | 'web' | 'bell' | 'mask' | 'sinkhole' | 'mirror'

/**
 * 初始方塊：開打時盤面上已經有的方塊，和敵人、招式、關卡規則互不相干，可以任意搭配。
 * rows 由上往下畫，每列 10 格：`.` 是空格，字母是方塊顏色（I O T S Z J L）。
 * 每列至少留一格空，由上往下補就一定清得掉（有測試檢查）。
 * broken 的圖案有被蓋住的空洞，要先清掉上面才挖得到；選關畫面會標成「殘局」。
 */
export interface LayoutDef {
  id: LayoutId
  name: string
  desc: string
  rows: string[]
  broken?: boolean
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
  ]},
  {id: 'ruins', name: '斷垣', desc: '一面到處缺磚的牆，由上往下一行一行補', broken: true, rows: [
    'ZZ.ZZZ.ZZZ',
    'ZZZZZZZZ.Z',
    'Z.ZZ.ZZZZZ',
    'ZZZ.ZZZ.ZZ',
    'ZZZZZ.ZZZZ',
    '.ZZZZZZ.ZZ'
  ]},
  {id: 'worms', name: '蟲蛀棺木', desc: '每一行都被蛀掉一格，位置全都不一樣', broken: true, rows: [
    'LLL.LLLLLL',
    'LLLLLLL.LL',
    'L.LLLLLLLL',
    'LLLLL.LLLL',
    'LLLLLLLL.L',
    'LL.LLLLLLL',
    'LLLLLL.LLL',
    'LLLL.LLLLL'
  ]},
  {id: 'cave', name: '地窖', desc: '入口只有兩格寬，底下整個是空的', broken: true, rows: [
    'JJJJ..JJJJ',
    'J........J',
    'JJ......JJ',
    'JJJ....JJJ',
    'JJJJ.JJJJJ',
    'JJJJ.JJJJJ'
  ]},
  {id: 'bridge', name: '斷橋', desc: '橋面斷了，橋墩之間還藏著空洞', broken: true, rows: [
    'SSSS..SSSS',
    '.SS....SS.',
    '.SS....SS.',
    '.SS....SS.',
    'SSSSSS.SSS'
  ]},
  {id: 'tower', name: '傾塔', desc: '右邊那座塔又高又空，先救命再談攻擊', broken: true, rows: [
    '.......TT.',
    '.......TTT',
    '......TT.T',
    '......T.TT',
    '.....TT.TT',
    '....TTTTTT',
    'T...T.TTTT',
    'TT.TTTTT.T'
  ]},
  {id: 'web', name: '蛛網', desc: '滿地都是洞，看起來很多，其實很薄', broken: true, rows: [
    '.I.I..I.I.',
    '..IIIIII..',
    'II.I..I.II',
    '..IIIIII..',
    '.I.I..I.I.'
  ]},
  {id: 'bell', name: '空心鐘', desc: '一口倒扣的鐘，肚子裡是空的', broken: true, rows: [
    '....OO....',
    '...OOOO...',
    '..OO..OO..',
    '..OO..OO..',
    '.OOO..OOO.',
    'OOOOOOOOO.'
  ]},
  {id: 'mask', name: '鬼臉', desc: '眼睛和嘴巴都是洞，右邊留了一條縫', broken: true, rows: [
    'TTTTTTTTT.',
    'TT..T..TT.',
    'TT..T..TT.',
    'TTTT.TTTT.',
    'TTT...TTT.',
    'TTTTTTTTT.'
  ]},
  {id: 'sinkhole', name: '塌陷', desc: '地面從中間陷下去，邊緣的磚還懸在半空', broken: true, rows: [
    'LL......LL',
    'LLL....LLL',
    '.LL....LL.',
    'LLL.LL.LLL',
    'L.LLLLLL.L',
    'LLLL.LLLLL'
  ]},
  {id: 'mirror', name: '碎鏡', desc: '裂痕交叉的鏡子，每一道縫都要自己補', broken: true, rows: [
    'JJ.JJJJ.JJ',
    'JJJ.JJ.JJJ',
    '.JJJ..JJJ.',
    'JJJ.JJ.JJJ',
    'JJ.JJJJ.JJ'
  ]}
]

const byId = new Map(LAYOUTS.map(l => [l.id, l]))
export const layoutOf = (id: LayoutId) => byId.get(id)!

/** 選關時的稱呼 */
export const layoutTag = (id: LayoutId) => `${layoutOf(id).broken ? '殘局' : '初始方塊'}：${layoutOf(id).name}`
