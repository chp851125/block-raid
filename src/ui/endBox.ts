import {h, hotkey, ui} from './dom'

export interface EndBox {
  won: boolean
  /** 上面的小字，例如挑戰名稱 */
  small: string
  title: string
  lines: string[]
  stats?: [label: string, value: string][]
  /** 破紀錄之類的好消息 */
  best?: string
  /** 額外的區塊，例如剛達成的成就 */
  extra?: HTMLElement | false
  /** 第一個是主要按鈕（Enter），最後一個是離開（Esc），中間的是數字鍵 */
  actions: [label: string, run: () => void][]
}

/** 一局結束：畫面中央跳出結算，一定要選下一步。回傳關閉的函式 */
export function endBox(o: EndBox) {
  const box = h('section', {className: `panel end-box ${o.won ? 'yes' : 'no'}`, tabIndex: -1},
    h('small', {textContent: o.small}),
    h('h2', {className: o.won ? 'won' : 'lost', textContent: o.title}),
    ...o.lines.map(textContent => h('p', {textContent})),
    o.stats && h('dl', {className: 'stats'}, ...o.stats.map(([k, v]) => h('div', {}, h('dt', {textContent: k}), h('dd', {textContent: v})))),
    !!o.best && h('p', {className: 'best', textContent: o.best}),
    o.extra,
    h('nav', {}, ...o.actions.map(([textContent, run], i) => hotkey(!i ? 'Enter' : i === o.actions.length - 1 ? 'Escape' : `Digit${i + 1}`, h('button', {className: i ? '' : 'primary', textContent, onclick: () => {
      close()
      run()
    }})))))
  const root = h('div', {className: 'modal finish'}, box)
  const close = () => root.remove()
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-label', o.title)
  ui().append(root)
  // 焦點放在視窗而不是按鈕，玩到一半還在按的空白鍵才不會直接選下去
  box.focus()
  return close
}
