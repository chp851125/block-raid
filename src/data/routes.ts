import {I, J, L, O, S, T, Z} from '../core/pieces'
import type {Lesson, LessonStep} from './lessons'

/**
 * 實戰路線：用一整袋七塊蓋出 T 轉洞口。順序就是示範時的出塊順序，最後一塊一定是 T。
 * 每一塊都要能直直落下到位，隨機順序練習才會用同一份資料（有測試檢查）。
 */
export const ROUTES: (Lesson & {steps: LessonStep[]})[] = [
  {
    id: 'first-bag',
    name: '第一袋就 T 轉',
    track: 'route',
    idea: [
      '方塊是一袋一袋出的：每一袋七種各一塊，順序打散，發完才換下一袋。所以七塊之內一定會來一塊 T。',
      '這條路線用掉其他六塊蓋出洞口，T 收尾。只要記住誰要先放：長條要在 O 和 Z 前面，L 要在 S 前面，J 隨時可以放。',
      'T 太早來就按暫存留著。留著 T 之後就沒辦法再調換別的塊了。'
    ],
    board: [],
    steps: [
      {piece: I, goal: {rot: 0, x: 0, up: 2}, why: '長條躺平靠左當地基。第 5 欄從現在起不能放東西，那是 T 尖端要插進去的位置。'},
      {piece: O, goal: {rot: 0, x: 0, up: 3}, why: 'O 疊在長條左半邊，把左邊填滿。'},
      {piece: Z, goal: {rot: 1, x: 1, up: 4}, why: 'Z 站直靠著 O，上半截往右伸出去一格，那就是屋頂。'},
      {piece: J, goal: {rot: 3, x: 5, up: 3}, why: 'J 站直，勾朝左。洞口的右牆就有了，中間剛好留下 T 的空間。'},
      {piece: L, goal: {rot: 1, x: 6, up: 3}, why: 'L 背靠背貼著 J，勾朝右。'},
      {piece: S, goal: {rot: 1, x: 7, up: 3}, why: 'S 站直卡進 L 的勾上，最右邊補滿，下面兩行只差 T。'},
      {piece: T, goal: {rot: 2, x: 3, up: 3}, why: '屋頂在左邊，所以 T 從右邊下去，貼底後往左轉進去。'}
    ],
    lines: 2
  },
  {
    id: 'first-bag-alt',
    name: 'O 比長條先來',
    track: 'route',
    idea: [
      '上一課的 O 要疊在長條上。O 先來怎麼辦？改蓋這一套：O 直接放地上，長條擺中間。',
      '要先放的是：長條要在 Z 和 S 前面，O 要在 L 前面。',
      '開局先看前兩三塊的順序，再決定蓋哪一套。左右相反也可以蓋，這時 J 換成 L、S 換成 Z。'
    ],
    board: [],
    steps: [
      {piece: O, goal: {rot: 0, x: 0, up: 2}, why: 'O 先來，直接放最左邊。'},
      {piece: I, goal: {rot: 0, x: 3, up: 2}, why: '長條躺平，和 O 之間留一格給 Z。第 8 欄是 T 尖端的位置，從現在起不要放東西。'},
      {piece: Z, goal: {rot: 1, x: 1, up: 3}, why: 'Z 站直，下面那一腳剛好塞進留下的一格。'},
      {piece: S, goal: {rot: 0, x: 4, up: 3}, why: 'S 躺在長條上，右上角伸出去蓋在洞口上方，這次由它當屋頂。'},
      {piece: J, goal: {rot: 3, x: 8, up: 3}, why: 'J 站在最右邊當牆，勾朝左。'},
      {piece: L, goal: {rot: 1, x: -1, up: 5}, why: 'L 用不到，站在左邊的 O 上面，別擋到洞口就好。'},
      {piece: T, goal: {rot: 2, x: 6, up: 3}, why: '屋頂在左邊，T 從右邊下去再轉。'}
    ],
    lines: 2
  },
  {
    id: 'second-bag',
    name: '第二袋接著轉',
    track: 'route',
    idea: [
      '第一課轉完會剩下這個樣子。不用清乾淨，直接在上面蓋第二個洞口。',
      '這次洞口在右邊，屋頂也在右邊。S 要最早放，J 和長條要在 L 前面。',
      '每一袋都轉一次，傷害會吃到連續大招的加成。'
    ],
    board: ['...#......', '####..###.'],
    steps: [
      {piece: S, goal: {rot: 1, x: 3, up: 3}, why: 'S 站直塞進中間的凹洞，先把地面整理好。第 7 欄留給 T 的尖端。'},
      {piece: O, goal: {rot: 0, x: 0, up: 3}, why: 'O 放最左邊，把低的地方補起來。'},
      {piece: Z, goal: {rot: 1, x: 1, up: 4}, why: 'Z 站直，剛好卡在 O 和凸起來的那一格中間。'},
      {piece: I, goal: {rot: 1, x: 7, up: 4}, why: '長條站在最右邊，一次補滿四格深。'},
      {piece: J, goal: {rot: 3, x: 7, up: 4}, why: 'J 靠著長條站直，勾朝左，洞口的右牆完成。'},
      {piece: L, goal: {rot: 2, x: 7, up: 6}, why: 'L 倒過來蓋在 J 和長條上，垂下來的那一格就是屋頂。'},
      {piece: T, goal: {rot: 2, x: 5, up: 4}, why: '屋頂在右邊，T 從左邊下去，貼底後往右轉。'}
    ],
    lines: 2
  },
  {
    id: 'midgame',
    name: '中盤：凹洞變洞口',
    track: 'route',
    idea: [
      '打到一半盤面不會是空的。先找最深的那一欄，把它當成 T 尖端的位置，兩邊往上補。',
      '補的順序永遠一樣：先補兩側到齊高，再蓋屋頂，最後放 T。',
      '好處是 T 轉完那一欄還是通的，下面的行可以接著挖。'
    ],
    board: ['##......##', '###..#####', '####.#####'],
    steps: [
      {piece: S, goal: {rot: 1, x: 1, up: 4}, why: '最深的是第 5 欄。S 站直貼著左邊的階梯，不要蓋到第 5 欄。'},
      {piece: J, goal: {rot: 3, x: 5, up: 5}, why: 'J 站在右邊，勾朝左，洞口的右牆完成。'},
      {piece: I, goal: {rot: 1, x: 5, up: 6}, why: '長條站進 J 右邊剩下的一格深溝。'},
      {piece: O, goal: {rot: 0, x: 0, up: 5}, why: 'O 補左邊的平台。'},
      {piece: Z, goal: {rot: 0, x: 1, up: 6}, why: 'Z 躺平，右端伸出去一格當屋頂。'},
      {piece: L, goal: {rot: 1, x: 7, up: 6}, why: '右邊最後一個缺口用 L 補上，那一行才消得掉。'},
      {piece: T, goal: {rot: 2, x: 3, up: 5}, why: '屋頂在左邊，T 從右邊下去再轉。'}
    ],
    lines: 2
  }
]

/** 隨機順序練習用的路線：代號依序接著蓋，要從空盤面開始 */
export const CHAINS: string[][] = [['first-bag', 'second-bag'], ['first-bag-alt']]
