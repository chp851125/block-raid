import type {LessonRun, SlotDrill} from '../core/course'
import type {Hint} from '../core/path'
import {T, type Piece} from '../core/pieces'
import type {RouteDrill} from '../core/routeDrill'
import {FreePractice, LOCKS, RISES, SPEEDS} from '../core/practice'
import {LESSONS} from '../data/lessons'
import {keyName, settings} from '../game/settings'
import {h, modal} from './dom'
import {endBox} from './endBox'
import {gridPicture, pieceIcon} from './portrait'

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

const tools = (t: FreePractice, on: PracticeActions) => h('div', {className: 'bar tools'},
  tap('復原一塊', () => t.undo()),
  tap('重新開始', () => t.restart()),
  tap('設定', on.settings),
  tap('回到選關', on.leave))

/** burst 是「自由連發」：同一個練習場，只是說明不同 */
export function freePanel(t: FreePractice, on: PracticeActions, burst = false): PracticePanel {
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
  const cells = {pieces: num('落塊'), lines: num('消行'), quads: num('四行'), tspins: num('T 轉'), bursts: num('連發'), perfects: num('全消')}
  const note = h('p', {className: 'hint'})
  const box = h('input', {type: 'checkbox', checked: o.spots})
  box.onchange = () => {
    o.spots = box.checked
    box.blur()
  }
  const spots = h('label', {className: 'check'}, box, '標出盤面上可以 T 轉的位置')
  const root = h('aside', {className: 'panel practice'},
    h('h2', {textContent: burst ? '自由連發' : '自由練習'}),
    h('p', {className: 'hint', textContent: burst ? '先疊好兩個以上的 T 洞口，暫存留一塊 T，等下一塊 T 來了接連轉進去。接連兩塊都 T 轉消行就算一次連發。' : '沒有 BOSS，也不會失敗。堆滿會自動清空，放錯可以復原。'}),
    h('dl', {className: 'stats three'}, ...Object.values(cells).map(c => c.el)),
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
  hard: () => '直接到底，固定',
  hold: () => '先暫存，等一下再放'
}

/** 接下來的按鍵，第一個是現在要按的 */
function keyList(plan: Hint[] | null) {
  if (!plan) return h('p', {className: 'error', textContent: '這個位置轉不進去了，按「拿回這一塊」再來一次。'})
  return h('ol', {className: 'keys'}, ...plan.map((k, i) =>
    h('li', {className: i ? '' : 'now'}, h('kbd', {textContent: settings.keys[k.key][0] ? keyName(settings.keys[k.key][0]) : '未設定'}), h('span', {textContent: HOW[k.key](k.times)}))))
}

/** 一袋七塊的順序，標出現在是第幾塊 */
const bagStrip = (pieces: Piece[], now: number) => h('ol', {className: 'bag'}, ...pieces.map((p, i) => h('li', {className: i === now ? 'now' : i < now ? 'past' : ''}, pieceIcon(p))))

/** 內容有變才重畫，避免按鈕按到一半被換掉 */
export function live(sign: () => unknown, draw: () => (Node | false)[]): PracticePanel {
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
  lesson(index: number, hints: boolean): void
  drill(live: boolean, burst?: boolean): void
  route(live: boolean): void
}

const more = (on: CourseActions) => h('div', {className: 'bar tools'}, tap('設定', on.settings), tap('回到課程清單', on.leave))
const say = (textContent: string) => h('p', {className: 'say', textContent})

export function lessonPanel(t: LessonRun, on: CourseActions): PracticePanel {
  const {lesson: l, index} = t
  const total = l.steps.length
  const track = l.track === 'burst' ? 'T 轉連發' : l.track === 'route' ? '實戰路線' : 'T 轉教學'
  return live(() => [t.step, t.note, t.hints, t.hints && t.plan, settings.keys], () => {
    const bag = Math.floor((t.dealt - 1) / 7) * 7
    const now = l.steps[t.step]
    const head = [h('small', {className: 'hint', textContent: `${track}　第 ${index + 1} 課，共 ${LESSONS.length} 課`}), h('h2', {textContent: l.name})]
    if (t.done) return [...head, h('p', {className: 'good', textContent: '完成'})]
    return [...head,
      ...(t.step ? [] : l.idea.map(textContent => h('p', {textContent}))),
      !!l.track && bagStrip(t.deal.slice(bag, bag + 7), t.dealt - 1 - bag),
      h('h3', {textContent: total > 1 ? `第 ${t.step + 1} 步，共 ${total} 步` : '這一塊'}),
      h('p', {textContent: now.why}),
      t.hints ? keyList(t.plan) : h('p', {className: 'hint', textContent: 'hold' in now ? '這一步要用暫存。這次沒有按鍵提示。' : '把方塊放進金框裡。這次沒有按鍵提示。'}),
      !!t.note && say(t.note),
      h('div', {className: 'bar tools'}, tap('拿回這一塊', () => t.undo()), tap('整課重來', () => t.restart()), tap(t.hints ? '關掉按鍵提示' : '顯示按鍵提示', () => (t.hints = !t.hints))),
      more(on)]
  })
}

/** 做完一課，中央的結算 */
export function lessonEnd({lesson: l, index, hints}: LessonRun, on: CourseActions) {
  const again: [string, () => void] = ['不看提示再做一次', () => on.lesson(index, false)]
  const next: [string, () => void] = index === LESSONS.length - 1 ? ['去練隨機連發', () => on.drill(false, true)] : ['下一課', () => on.lesson(index + 1, true)]
  return endBox({
    won: true,
    small: `第 ${index + 1} 課　${l.name}`,
    title: l.track === 'burst' ? `${['', '', '兩', '三'][l.steps.filter(s => s.piece === T && !('hold' in s)).length]}連發！` : `T 轉${['', '單消', '雙消', '三消'][l.lines]}！`,
    lines: [hints ? '趁記得，關掉按鍵提示自己做一次，才會真的學起來。' : '不看提示也做得到，這一課學會了。'],
    actions: [...(hints ? [again, next] : [next, again]), ['回到課程清單', on.leave]]
  })
}

export function drillPanel(t: SlotDrill, on: CourseActions): PracticePanel {
  const num = (label: string, v: number) => h('div', {}, h('dt', {textContent: label}), h('dd', {textContent: `${v}`}))
  return live(() => [t.solved, t.streak, t.done, t.note, t.hints, t.hints && t.plan, !!t.engine.active, settings.keys], () => [
    h('h2', {textContent: `${t.burst ? '隨機連發' : '隨機洞口'}${t.live ? '・實戰速度' : ''}`}),
    h('dl', {className: 'stats three'}, num('答對', t.solved), num('連續', t.streak), num('最佳連續', t.best)),
    h('h3', {textContent: t.burst ? '連發的順序' : '找洞的順序'}),
    t.burst ? h('ol', {className: 'look-for'},
      h('li', {textContent: '從最上面的洞口開始，看屋頂在哪一邊，轉進去。'}),
      h('li', {textContent: '消掉之後下面的洞口會露出來，屋頂可能換邊。'}),
      h('li', {textContent: '來的不是 T，就按暫存把留著的 T 換出來。'})) : h('ol', {className: 'look-for'},
      h('li', {textContent: '找一排空三格，而且正中間下面還有一格空。'}),
      h('li', {textContent: '看屋頂蓋在哪一邊。'}),
      h('li', {textContent: 'T 站直、凸的背對屋頂，從另一邊下去，貼底後往屋頂轉。'})),
    t.burst && h('p', {textContent: `這一題 ${t.slots.length} 個洞口，已經轉了 ${t.done} 個。`}),
    t.hints && !!t.engine.active && keyList(t.plan),
    !!t.note && say(t.note),
    h('div', {className: 'bar tools'}, tap('拿回這一塊', () => t.undo()), !t.hints && tap('看提示', () => (t.hints = true)), tap('重新計算', () => t.restart())),
    more(on)
  ])
}

export function routePanel(t: RouteDrill, on: CourseActions): PracticePanel {
  return live(() => [t.solved, t.stage, t.dealt, t.note, t.hints, t.hints && t.plan, settings.keys], () => {
    const bag = Math.floor((t.dealt - 1) / 7)
    const count = t.stages.length
    return [
      h('h2', {textContent: `隨機順序${t.live ? '・實戰速度' : ''}`}),
      h('div', {className: 'layout'}, gridPicture(t.shape), h('p', {}, h('b', {textContent: `蓋成這個形狀${count > 1 ? `（第 ${Math.min(t.stage + 1, count)} 袋，共 ${count} 袋）` : ''}`}), `順序不限，拼得起來就對，T 最後再轉進去。已完成 ${t.solved} 題。`)),
      h('h3', {textContent: '這一袋的順序'}),
      bagStrip(t.order.slice(bag * 7, bag * 7 + 7), (t.dealt - 1) % 7),
      h('p', {className: 'hint', textContent: '暫存一次只能留一塊。這裡只出蓋得出來的順序；實戰大約一半的開局可以，湊不成就照平常打。'}),
      t.hints && keyList(t.plan),
      !!t.note && say(t.note),
      h('div', {className: 'bar tools'}, tap('拿回這一塊', () => t.undo()), tap(t.hints ? '關掉提示' : '看提示', () => (t.hints = !t.hints)), tap('換一題', () => t.skip())),
      more(on)]
  })
}
