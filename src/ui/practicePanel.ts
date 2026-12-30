import type {LessonRun, SlotDrill} from '../core/course'
import type {Hint} from '../core/path'
import {FreePractice, LOCKS, RISES, SPEEDS, type Training} from '../core/practice'
import {LESSONS} from '../data/lessons'
import {keyName, settings} from '../game/settings'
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
  const cells = {pieces: num('落塊'), lines: num('消行'), quads: num('四行'), tspins: num('T 轉'), perfects: num('全消')}
  const note = h('p', {className: 'hint'})
  const box = h('input', {type: 'checkbox', checked: o.spots})
  box.onchange = () => {
    o.spots = box.checked
    box.blur()
  }
  const spots = h('label', {className: 'check'}, box, '標出盤面上可以 T 轉的位置')
  const root = h('aside', {className: 'panel practice'},
    h('h2', {textContent: '自由練習'}),
    h('p', {className: 'hint', textContent: '沒有 BOSS，也不會失敗。堆滿會自動清空，放錯可以復原。'}),
    h('dl', {className: 'stats'}, ...Object.values(cells).map(c => c.el)),
    pick('落下速度', 'speed', SPEEDS),
    pick('貼地後多久固定', 'lock', LOCKS),
    pick('垃圾行（每行一顆炸彈）', 'rise', RISES),
    spots, note,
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

/* ---------- T 轉教學 ---------- */

const HOW: Record<Hint['key'], (n: number) => string> = {
  cw: n => (n > 1 ? `順時針轉 ${n} 次` : '順時針轉一下'),
  ccw: n => (n > 1 ? `逆時針轉 ${n} 次` : '逆時針轉一下'),
  left: n => `往左 ${n} 格`,
  right: n => `往右 ${n} 格`,
  soft: () => '按住，直到貼底',
  hard: () => '直接到底，固定'
}

/** 接下來的按鍵，第一個是現在要按的 */
function keyList(plan: Hint[] | null) {
  if (!plan) return h('p', {className: 'error', textContent: '這個位置轉不進去了，按「拿回這一塊」再來一次。'})
  return h('ol', {className: 'keys'}, ...plan.map((k, i) =>
    h('li', {className: i ? '' : 'now'}, h('kbd', {textContent: settings.keys[k.key][0] ? keyName(settings.keys[k.key][0]) : '未設定'}), h('span', {textContent: HOW[k.key](k.times)}))))
}

/** 內容有變才重畫，避免按鈕按到一半被換掉 */
function live(sign: () => unknown, draw: () => (Node | false)[]): PracticePanel {
  const root = h('aside', {className: 'panel practice'})
  let shown = ''
  const refresh = () => {
    const now = JSON.stringify(sign())
    if (now === shown) return
    shown = now
    root.replaceChildren(...draw().filter(n => !!n))
  }
  refresh()
  return {root, refresh}
}

export interface CourseActions extends PracticeActions {
  menu(): void
  /** 做完一課；learned 用來在清單上打勾 */
  finished(index: number): void
  lesson(index: number, hints: boolean): void
  drill(live: boolean): void
}

const more = (on: CourseActions) => h('div', {className: 'bar tools'}, tap('課程清單', on.menu), tap('設定', on.settings), tap('回到選關', on.leave))
const say = (textContent: string) => h('p', {className: 'say', textContent})

export function lessonPanel(t: LessonRun, on: CourseActions): PracticePanel {
  const {lesson: l, index} = t
  const total = l.steps.length
  return live(() => [t.step, t.note, t.hints, t.hints && t.plan, settings.keys], () => {
    const head = [h('small', {className: 'hint', textContent: `T 轉教學　第 ${index + 1} 課，共 ${LESSONS.length} 課`}), h('h2', {textContent: l.name})]
    if (t.done) {
      on.finished(index)
      const last = index === LESSONS.length - 1
      const again = tap('不看提示再做一次', () => on.lesson(index, false), t.hints ? 'primary' : '')
      const next = last ? tap('去練隨機洞口', () => on.drill(false), t.hints ? '' : 'primary') : tap('下一課', () => on.lesson(index + 1, true), t.hints ? '' : 'primary')
      return [...head, h('p', {className: 'good', textContent: `成功！T 轉${['', '單消', '雙消', '三消'][l.lines]}`}),
        h('p', {textContent: t.hints ? '趁記得，關掉按鍵提示自己做一次，才會真的學起來。' : '不看提示也做得到，這一課學會了。'}),
        h('div', {className: 'bar'}, ...(t.hints ? [again, next] : [next, again])), more(on)]
    }
    return [...head,
      ...(t.step ? [] : l.idea.map(textContent => h('p', {textContent}))),
      h('h3', {textContent: total > 1 ? `第 ${t.step + 1} 塊，共 ${total} 塊` : '這一塊'}),
      h('p', {textContent: l.steps[t.step].why}),
      t.hints ? keyList(t.plan) : h('p', {className: 'hint', textContent: '把方塊放進金框裡。這次沒有按鍵提示。'}),
      !!t.note && say(t.note),
      h('div', {className: 'bar tools'}, tap('拿回這一塊', () => t.undo()), tap('整課重來', () => t.restart()), tap(t.hints ? '關掉按鍵提示' : '顯示按鍵提示', () => (t.hints = !t.hints))),
      more(on)]
  })
}

export function drillPanel(t: SlotDrill, on: CourseActions): PracticePanel {
  const num = (label: string, v: number) => h('div', {}, h('dt', {textContent: label}), h('dd', {textContent: `${v}`}))
  return live(() => [t.solved, t.streak, t.note, t.hints, t.hints && t.plan, !!t.goal, settings.keys], () => [
    h('h2', {textContent: t.live ? '隨機洞口・實戰速度' : '隨機洞口'}),
    h('dl', {className: 'stats three'}, num('答對', t.solved), num('連續', t.streak), num('最佳連續', t.best)),
    h('h3', {textContent: '找洞的順序'}),
    h('ol', {className: 'look-for'},
      h('li', {textContent: '找一排空三格，而且正中間下面還有一格空。'}),
      h('li', {textContent: '看屋頂蓋在哪一邊。'}),
      h('li', {textContent: 'T 站直、凸的背對屋頂，從另一邊下去，貼底後往屋頂轉。'})),
    t.hints && !!t.goal && keyList(t.plan),
    !!t.note && say(t.note),
    h('div', {className: 'bar tools'}, tap('拿回這一塊', () => t.undo()), !t.hints && tap('看提示', () => (t.hints = true)), tap('重新計算', () => t.restart())),
    more(on)
  ])
}

/** 選要練什麼 */
export function openPractice(learned: Set<number>, on: {free(): void; lesson(index: number, hints: boolean): void; drill(live: boolean): void}) {
  const go = (run: () => void) => () => {
    close()
    run()
  }
  const card = (small: string, name: string, run: () => void, done = false) =>
    h('button', {className: done ? 'done' : '', onclick: go(run)}, h('small', {textContent: small}), name, done && h('i', {className: 'seal', textContent: '完成'}))
  const close: () => void = modal('練習模式', h('div', {className: 'form study-menu'},
    h('h3', {textContent: '自由練習'}),
    h('p', {className: 'hint', textContent: '沒有 BOSS，自己選速度，放錯可以復原。'}),
    h('div', {className: 'bar'}, h('button', {className: 'primary', textContent: '開始自由練習', onclick: go(on.free)})),
    h('h3', {textContent: 'T 轉教學'}),
    h('p', {className: 'hint', textContent: '從零開始，一步一步告訴你放哪裡、按哪個鍵、為什麼。方塊不會自己落下，慢慢來。'}),
    h('div', {className: 'grid'}, ...LESSONS.map((l, i) => card(`第 ${i + 1} 課`, l.name, () => on.lesson(i, true), learned.has(i)))),
    h('h3', {textContent: '隨機洞口'}),
    h('p', {className: 'hint', textContent: '學會之後自己找洞。做錯會告訴你答案。'}),
    h('div', {className: 'grid two'}, card('慢慢想', '不會自己落下', () => on.drill(false)), card('實戰速度', '會落下、會固定', () => on.drill(true)))))
}
