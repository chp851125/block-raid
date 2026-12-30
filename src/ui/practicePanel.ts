import {FreePractice, LOCKS, RISES, SPEEDS, type Training} from '../core/practice'
import {h, modal} from './dom'

export interface PracticeActions {
  settings(): void
  leave(): void
}

/** 按完就放掉焦點，免得空白鍵又觸發一次按鈕 */
export const tap = (textContent: string, run: () => void, className = '') => {
  const b = h('button', {textContent, className})
  b.onclick = () => {
    b.blur()
    run()
  }
  return b
}

/** 練習時右側的說明面板；refresh 每幀呼叫，內容有變才重畫 */
export interface PracticePanel {
  root: HTMLElement
  refresh(): void
}

const tools = (t: Training, on: PracticeActions) => h('div', {className: 'bar tools'},
  tap('復原一塊', () => t.undo()),
  tap('重新開始', () => t.restart()),
  tap('設定', on.settings),
  tap('回到選關', on.leave))

export function freePanel(t: FreePractice, on: PracticeActions): PracticePanel {
  const o = t.options
  const pick = <K extends 'speed' | 'lock' | 'rise'>(label: string, key: K, list: Record<string, {name: string}>) => {
    const sel = h('select', {}, ...Object.entries(list).map(([value, {name}]) => h('option', {value, textContent: name, selected: o[key] === value})))
    sel.onchange = () => {
      o[key] = sel.value as typeof o[K]
      sel.blur()
    }
    return h('label', {className: 'field'}, h('span', {textContent: label}), sel)
  }
  const num = (label: string) => {
    const dd = h('dd')
    return {el: h('div', {}, h('dt', {textContent: label}), dd), set: (v: number) => (dd.textContent = `${v}`)}
  }
  const cells = {pieces: num('落塊'), lines: num('消行'), quads: num('四行全消'), tspins: num('T 轉')}
  const note = h('p', {className: 'hint'})
  const root = h('aside', {className: 'panel practice'},
    h('h2', {textContent: '自由練習'}),
    h('p', {className: 'hint', textContent: '沒有 BOSS，也不會失敗。堆滿會自動清空，放錯可以復原。'}),
    h('dl', {className: 'stats'}, ...Object.values(cells).map(c => c.el)),
    pick('落下速度', 'speed', SPEEDS),
    pick('貼地後多久固定', 'lock', LOCKS),
    pick('垃圾行（每行一顆炸彈）', 'rise', RISES),
    note,
    tools(t, on))
  let shown = ''
  return {
    root,
    refresh() {
      const sign = JSON.stringify([t.stats, t.wipes])
      if (sign === shown) return
      shown = sign
      for (const k of Object.keys(cells) as (keyof typeof cells)[]) cells[k].set(t.stats[k])
      note.textContent = t.wipes ? `堆滿清空過 ${t.wipes} 次` : ''
    }
  }
}

/** 練習中按 Esc：練習沒有倒數，開著視窗就等於暫停 */
export function practiceMenu(on: PracticeActions) {
  const close = modal('暫停中', h('nav', {className: 'form'},
    tap('繼續', () => close(), 'primary'),
    tap('設定', () => {
      close()
      on.settings()
    }),
    tap('回到選關', () => {
      close()
      on.leave()
    })))
}
