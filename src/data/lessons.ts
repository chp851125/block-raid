import {J, L, O, S, T, type Piece} from '../core/pieces'
import {BURSTS} from './bursts'
import {ROUTES} from './routes'

export interface LessonStep {
  piece: Piece
  /** 目標位置；up 是方塊外框上緣離盤面底部幾格 */
  goal: {rot: number; x: number; up: number}
  /** 為什麼放這裡 */
  why: string
}
/** 這一步不放，按暫存；暫存裡有東西就會換出來 */
export interface HoldStep {
  piece: Piece
  hold: true
  why: string
}
export type AnyStep = LessonStep | HoldStep
export interface Lesson {
  id: string
  name: string
  /** 基本功之後的分類。route：用一整袋七塊蓋洞口；burst：疊好幾個洞口，留著 T 連續轉 */
  track?: 'route' | 'burst'
  /** 一開始就已經暫存著的方塊 */
  held?: Piece
  /** 開頭的思路說明 */
  idea: string[]
  /** 由上往下，貼齊盤面底部；# 是磚 */
  board: string[]
  steps: AnyStep[]
  /** 每次 T 要消幾行 */
  lines: number
}

/** 基本功，由淺入深 */
const BASICS: Lesson[] = [
  {
    id: 'enter',
    name: '把 T 轉進洞裡',
    idea: [
      '洞的形狀就是倒過來的 T：一排空三格，正中間再往下空一格。',
      '左上方有兩塊磚蓋住洞口的一邊，叫做「屋頂」。因為有屋頂，T 不能直接掉進去，要先下到旁邊，再轉進屋頂底下。',
      '口訣：站直、貼底、轉進去。'
    ],
    board: ['##........', '#...######', '##.#######'],
    steps: [{piece: T, goal: {rot: 2, x: 1, up: 3}, why: '先讓 T 站直、凸的那邊背對屋頂，沿著開口貼到最底，最後一轉就會卡進去。'}],
    lines: 2
  },
  {
    id: 'mirror',
    name: '屋頂在右邊',
    idea: ['只是左右相反。屋頂在哪一邊，T 就從另一邊的開口下去，再往屋頂底下轉。', '這次屋頂在右邊，所以改用逆時針。'],
    board: ['........##', '######...#', '#######.##'],
    steps: [{piece: T, goal: {rot: 2, x: 6, up: 3}, why: '站直時凸的那邊朝左，一樣背對屋頂。'}],
    lines: 2
  },
  {
    id: 'single',
    name: '最下面沒滿也可以',
    idea: ['底下那一行右邊缺了一格，不會消掉，但上面那行照樣消，這叫 T 轉單消。', '消得比較少，傷害還是比普通消一行高很多。趕時間時不必等到完美。'],
    board: ['##........', '#...######', '##.######.'],
    steps: [{piece: T, goal: {rot: 2, x: 1, up: 3}, why: '動作和第一課完全一樣，只看洞口的形狀，不用管旁邊的缺角。'}],
    lines: 1
  },
  {
    id: 'roof',
    name: '自己蓋屋頂',
    idea: ['實戰中很少有現成的屋頂。常見的是「一排空三格、中間再深一格」的凹槽，只差一塊屋頂。', '屋頂只要蓋住三格的其中一邊就好。另一邊一定要留開口，不然 T 下不去。'],
    board: ['#...######', '##.#######'],
    steps: [
      {piece: O, goal: {rot: 0, x: 0, up: 4}, why: 'O 有一半站在左邊的磚上，另一半懸空，剛好當屋頂。'},
      {piece: T, goal: {rot: 2, x: 1, up: 3}, why: '屋頂好了，接下來就是第一課的動作。'}
    ],
    lines: 2
  },
  {
    id: 'hook',
    name: '用 J 或 L 蓋屋頂',
    idea: ['J 和 L 有一個勾，站在牆邊時，勾會伸出去變成屋頂。', '想一想：屋頂在右邊用 J，在左邊用 L。'],
    board: ['######...#', '#######.##'],
    steps: [
      {piece: J, goal: {rot: 3, x: 8, up: 5}, why: 'J 站在最右邊的磚上，底部的勾往左伸出去蓋住洞口。'},
      {piece: T, goal: {rot: 2, x: 6, up: 3}, why: '屋頂在右邊，從左邊的開口下去，往右轉進去。'}
    ],
    lines: 2
  },
  {
    id: 'build',
    name: '從頭堆出洞口',
    idea: ['順序是：先堆好洞的兩邊，再蓋屋頂，最後放 T。', '心裡先決定 T 的尖端要插在哪一欄，那一欄就不要放東西。這次選左邊數來第 3 欄。'],
    board: ['......####', '...#######'],
    steps: [
      {piece: L, goal: {rot: 1, x: -1, up: 3}, why: '先堆左邊：最下面占兩格，上面只占一格，自然留出 T 左手的空間。'},
      {piece: O, goal: {rot: 0, x: 4, up: 3}, why: '再補右邊，第二行就只剩中間三格是空的。'},
      {piece: S, goal: {rot: 1, x: -1, up: 5}, why: '站直的 S 靠牆放，右半邊伸出去蓋成屋頂。'},
      {piece: T, goal: {rot: 2, x: 1, up: 3}, why: '洞口完成，收尾！'}
    ],
    lines: 2
  },
  {
    id: 'triple',
    name: '進階：T 轉三消',
    idea: ['這次的洞是直的，T 要站著塞進更深的地方。畫面上看起來過不去，但旋轉時方塊會自動找附近的空位擠進去。', '關鍵是先平躺滑到屋頂底下，再轉。這招比較難，前面幾課熟了再練。'],
    board: ['###.......', '##........', '##.#######', '##..######', '##.#######'],
    steps: [{piece: T, goal: {rot: 1, x: 1, up: 3}, why: '平躺貼底，往左滑進屋頂下面，再順時針一轉，會直接掉進深處。'}],
    lines: 3
  }
]

/** 基本功在前，再來是實戰路線與連發 */
export const LESSONS: Lesson[] = [...BASICS, ...ROUTES, ...BURSTS]
