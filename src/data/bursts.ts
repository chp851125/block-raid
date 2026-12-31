import {I, J, L, O, S, T, Z} from '../core/pieces'
import type {Lesson} from './lessons'

/**
 * T 轉連發：先不急著轉，疊好兩三個洞口，再把手上的 T 和暫存的 T 接連轉進去。
 * 蓋法是用程式窮舉後挑出來的：每一塊都能直直落下，轉完沒有空洞。
 */
export const BURSTS: Lesson[] = [
  {
    id: 'burst-hold',
    name: '手上一塊、暫存一塊',
    track: 'burst',
    held: T,
    idea: [
      '實戰高手常常不急著轉：先疊好兩個洞口、暫存留一塊 T，等下一塊 T 來了再一口氣轉兩次。',
      '兩次之間只隔一個暫存鍵，傷害會吃到連續大招的加成，敵人來不及反應。',
      '這裡兩個洞口上下疊在同一欄。上面那個消掉，屋頂剛好掉下來變成下面那個的屋頂。'
    ],
    board: ['...##.....', '#...######', '##.#######', '#...######', '##.#######'],
    steps: [
      {piece: T, goal: {rot: 2, x: 1, up: 5}, why: '第一發：用手上的 T，屋頂在右邊，從左邊下去往右轉。'},
      {piece: I, hold: true, why: '來的不是 T 也沒關係，按暫存把留著的 T 換出來。'},
      {piece: T, goal: {rot: 2, x: 1, up: 3}, why: '第二發：洞口形狀一樣，只是低了兩格，同樣的動作再做一次。'}
    ],
    lines: 2
  },
  {
    id: 'burst-shift',
    name: '兩個洞口錯開',
    track: 'burst',
    held: T,
    idea: [
      '兩個洞口不一定在同一欄。上面的先轉，消掉之後下面的才會露出來。',
      '這次第一發的屋頂在左邊，第二發的屋頂在右邊，轉的方向會相反。轉之前先看清楚屋頂。'
    ],
    board: ['######....', '#####....#', '######.###', '######...#', '#######.##'],
    steps: [
      {piece: Z, goal: {rot: 1, x: 7, up: 6}, why: 'Z 站直補滿右邊，它同時也是第二發的屋頂。'},
      {piece: T, goal: {rot: 2, x: 5, up: 5}, why: '第一發：屋頂在左邊，從右邊下去往左轉。'},
      {piece: S, hold: true, why: '按暫存，換出留著的 T。'},
      {piece: T, goal: {rot: 2, x: 6, up: 3}, why: '第二發：現在換成右邊有屋頂，從左邊下去往右轉。'}
    ],
    lines: 2
  },
  {
    id: 'burst-tower',
    name: '有洞口先不轉，再蓋一層',
    track: 'burst',
    held: T,
    idea: [
      '盤面上已經有一個洞口，T 也有了。先別轉：把 T 留在暫存，用這一袋的其他六塊在上面再蓋一個。',
      '訣竅是 T 的尖端那一欄一直空著，兩邊的方塊往洞口上方伸出去，新的洞口就會疊在正上方。',
      '等這一袋的 T 來了，兩塊 T 一起用。'
    ],
    board: ['........##', '........##', '#...######', '##.#######'],
    steps: [
      {piece: L, goal: {rot: 1, x: -1, up: 5}, why: 'L 站在最左邊，勾往右伸到洞口上面。第 3 欄從頭到尾都不能放。'},
      {piece: I, goal: {rot: 0, x: 3, up: 4}, why: '長條躺平，左端也伸到洞口上面，只留第 3 欄通著。'},
      {piece: S, goal: {rot: 1, x: 5, up: 5}, why: 'S 站直，下面那一腳補滿長條右邊的一格。'},
      {piece: J, goal: {rot: 3, x: 4, up: 6}, why: 'J 靠著 S 站直，第二個洞口的右牆完成。'},
      {piece: O, goal: {rot: 0, x: 3, up: 6}, why: 'O 有一半伸到洞口上面，這就是兩次共用的屋頂。'},
      {piece: Z, goal: {rot: 0, x: 6, up: 6}, why: 'Z 用不到，躺在右邊，別擋到洞口就好。'},
      {piece: T, goal: {rot: 2, x: 1, up: 5}, why: '第一發：屋頂在右邊，從左邊下去往右轉。'},
      {piece: Z, hold: true, why: '按暫存，換出留了一整袋的 T。'},
      {piece: T, goal: {rot: 2, x: 1, up: 3}, why: '第二發：同一個位置，再低兩格。'}
    ],
    lines: 2
  },
  {
    id: 'burst-open',
    name: '從零開始，兩袋兩連發',
    track: 'burst',
    idea: [
      '實戰的完整流程：第一袋的 T 一來就暫存，用兩袋剩下的十二塊蓋好兩個洞口，第二袋的 T 來了就連轉兩次。',
      '兩個洞口一個在左、一個在右。先蓋的在下面，會被蓋住，等上面消掉才輪到它。',
      '轉完還會剩下整齊的地基，可以接著往上疊下一輪。'
    ],
    board: [],
    steps: [
      {piece: I, goal: {rot: 0, x: 0, up: 2}, why: '長條躺平靠左。第 5 欄是下面那個洞口的尖端，先空著。'},
      {piece: O, goal: {rot: 0, x: 8, up: 2}, why: 'O 放最右邊。'},
      {piece: S, goal: {rot: 0, x: 1, up: 3}, why: 'S 躺在長條上，右上角伸到洞口上面。'},
      {piece: T, hold: true, why: 'T 來了，直接暫存。從現在起它就留在那裡，不拿出來。'},
      {piece: L, goal: {rot: 0, x: 5, up: 2}, why: 'L 躺平塞在中間，下面的洞口成形。'},
      {piece: J, goal: {rot: 2, x: 2, up: 5}, why: 'J 倒過來蓋在 S 上，往洞口上方再伸出去一格。'},
      {piece: Z, goal: {rot: 1, x: -1, up: 4}, why: 'Z 站直塞進最左邊的凹槽，第一袋用完。'},
      {piece: S, goal: {rot: 1, x: 4, up: 4}, why: '第二袋。S 站直貼著 J，下面的洞口完全蓋住了。沒關係，等一下會再打開。'},
      {piece: J, goal: {rot: 3, x: 8, up: 5}, why: 'J 站在最右邊，勾朝左。上面的洞口尖端在第 8 欄。'},
      {piece: I, goal: {rot: 1, x: -2, up: 7}, why: '長條站在最左邊，補滿那一欄。'},
      {piece: L, goal: {rot: 0, x: 1, up: 6}, why: 'L 躺平疊在左邊，它突出來的那一格是第二發的屋頂。'},
      {piece: O, goal: {rot: 0, x: 1, up: 7}, why: 'O 補平左邊。'},
      {piece: Z, goal: {rot: 1, x: 7, up: 7}, why: 'Z 站在右邊，左下那一格伸出去，就是第一發的屋頂。'},
      {piece: T, goal: {rot: 2, x: 6, up: 5}, why: '第一發：屋頂在右邊，從左邊下去往右轉。'},
      {piece: L, hold: true, why: '第三袋的第一塊。按暫存，換出留著的 T。'},
      {piece: T, goal: {rot: 2, x: 3, up: 3}, why: '第二發：下面的洞口打開了，這次屋頂在左邊。'}
    ],
    lines: 2
  },
  {
    id: 'burst-three',
    name: '三連發',
    track: 'burst',
    held: T,
    idea: [
      '一袋的最後一塊和下一袋的第一塊有可能都是 T，再加上暫存的一塊，最多可以連轉三次。',
      '所以洞口可以多留幾個：已經有兩層就再疊第三層，之後每來一塊 T 就轉一個，不用每次重蓋。',
      '疊高了比較危險。敵人快出手、或待收的垃圾行很多時，先轉掉一個降低高度。'
    ],
    board: ['##........', '######...#', '#######.##', '######...#', '#######.##'],
    steps: [
      {piece: L, goal: {rot: 1, x: -1, up: 8}, why: 'L 站在最左邊的磚上，勾朝右。第 8 欄留給 T 的尖端。'},
      {piece: I, goal: {rot: 0, x: 3, up: 6}, why: '長條躺平，右端伸到洞口上面。'},
      {piece: J, goal: {rot: 3, x: 8, up: 7}, why: 'J 站在最右邊，勾往左伸，第 8 欄只剩一格寬。'},
      {piece: Z, goal: {rot: 3, x: 2, up: 7}, why: 'Z 站直，補滿長條左邊的一格。'},
      {piece: S, goal: {rot: 0, x: 4, up: 7}, why: 'S 躺平，右上角伸出去，就是三次共用的屋頂。'},
      {piece: O, goal: {rot: 0, x: 1, up: 8}, why: 'O 放左邊，別擋到洞口就好。'},
      {piece: T, goal: {rot: 2, x: 6, up: 7}, why: '第一發：這一袋的 T。屋頂在左邊，從右邊下去往左轉。'},
      {piece: T, goal: {rot: 2, x: 6, up: 5}, why: '第二發：下一袋第一塊又是 T，直接接著轉。'},
      {piece: O, hold: true, why: '這塊不是 T，按暫存把留著的換出來。'},
      {piece: T, goal: {rot: 2, x: 6, up: 3}, why: '第三發，收工！'}
    ],
    lines: 2
  }
]
