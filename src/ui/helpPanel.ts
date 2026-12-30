import {KEY_LABELS, keyName, settings, type KeyAction} from '../game/settings'
import {h, modal} from './dom'

const RULES: [string, string][] = [
  ['攻擊', '消行就會傷害敵人。四行、T-Spin、連擊和連續大招的傷害更高。'],
  ['垃圾行', '敵人會往你的盤面底部送垃圾行，每行都藏著一顆炸彈。消一行可以抵銷一行待收的垃圾，傷害照算。'],
  ['炸彈', '落下的方塊碰到炸彈格才會引爆，清掉那一行。上下相鄰的炸彈行，炸彈在同一欄才會一起爆；不同欄的要再壓一次。引爆也算傷害和連擊。'],
  ['倒地與救援', '堆到頂就倒地。隊友一起消滿指定行數就能救你回來，依倒地順序一次救一位。單人堆滿就失敗。'],
  ['永久陣亡', '被點名的人要在時限內消夠行數才能脫身，否則本場無法復活。護盾擋得住。'],
  ['仇恨', '有些敵人專打傷害最高的人；想換人，另一位的仇恨要超過一成才會轉移。'],
  ['關卡規則', '第 2 章之後的關卡有特殊規則或連戰，開打前寫在右邊，戰鬥中列在「接下來」下方。連戰時打倒一隻會換下一隻，盤面不會重置。'],
  ['成就', '單人遠征才有。達成時自動發金幣，可以到商店換道具和外觀；進度在選關畫面右上角看。'],
  ['T 轉', '用 T 方塊轉進卡住的洞再消行，傷害特別高。按住往下讓 T 貼地，再按旋轉鍵；貼地後有 0.8 秒可以轉。單人的練習模式有一步一步的教學。'],
  ['暫停', '按 Esc 暫停。多人時由房主決定，所有人一起停。'],
  ['技能與道具', '技能每局一次，爬塔整趟算一局。道具每場帶兩個。兩者清掉的行不算傷害和救援。']
]

export function openHelp() {
  modal('玩法說明', h('div', {className: 'settings'},
    h('section', {}, ...RULES.flatMap(([t, d]) => [h('h3', {textContent: t}), h('p', {textContent: d})])),
    h('section', {}, h('h3', {textContent: '按鍵（可在設定裡更改）'}),
      ...(Object.keys(KEY_LABELS) as KeyAction[]).map(a =>
        h('div', {className: 'row'}, h('span', {textContent: KEY_LABELS[a]}), h('b', {textContent: settings.keys[a].map(keyName).join('、') || '未設定'}))))))
}
