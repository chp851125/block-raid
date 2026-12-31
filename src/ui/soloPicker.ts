import {SPEED} from '../config/balance'
import {boardOf} from '../core/course'
import {placed} from '../core/routeDrill'
import {clock, type SpeedPlan, type SpeedRecord} from '../core/speed'
import {layoutOf} from '../data/layouts'
import {LESSONS} from '../data/lessons'
import {ESCAPES, escapeOf} from '../data/speed'
import {h, scroller} from './dom'
import {gridPicture, layoutPicture} from './portrait'

/** 要練什麼 */
export type StudyPlan = {kind: 'free'} | {kind: 'lesson'; index: number} | {kind: 'drill'; live: boolean} | {kind: 'route'; live: boolean}

/** 單人才有的兩個頁籤目前選了什麼；tab 是 null 代表在看關卡、挑戰或爬塔 */
export interface SoloPick {
  tab: 'speed' | 'study' | null
  speed: SpeedPlan
  study: StudyPlan
}
export const newSoloPick = (): SoloPick => ({tab: null, speed: {kind: 'endless', level: SPEED.starts[0]}, study: {kind: 'free'}})

export interface SoloMenu {
  pick: SoloPick
  best: SpeedRecord
  /** 做完的課 */
  learned: ReadonlySet<number>
  choose(p: Partial<SoloPick>): void
  start(): void
}

export const bestLine = (r: SpeedRecord) => r.lines ? `最佳：${r.level ? `LEVEL ${r.level}・` : ''}${r.lines} 行・撐了 ${clock(r.ms)}` : '還沒有紀錄'
/** 頁籤下的小字 */
export const speedNote = (r: SpeedRecord) => (r.level ? `最高 LEVEL ${r.level}` : '無盡加速・限時逃離')
export const START_LABEL = {speed: '開始挑戰', study: '開始練習'} as const

interface Card {
  name: string
  notes: (string | false | undefined)[]
  on: boolean
  done?: boolean
  pick(): void
}
const card = (c: Card) => {
  const b = h('button', {className: [c.on && 'on', c.done && 'done'].filter(Boolean).join(' '), onclick: c.pick},
    c.name, ...c.notes.map(textContent => !!textContent && h('small', {textContent})), c.done && h('i', {className: 'seal', textContent: '完成'}))
  b.setAttribute('aria-pressed', `${c.on}`)
  return b
}
const group = (title: string, hint: string, cards: Card[]) => [
  h('h3', {textContent: title}), h('p', {className: 'hint', textContent: hint}), h('div', {className: 'grid'}, ...cards.map(card))]

/** 左邊的選項，和關卡用同一個版面 */
export function soloOptions({pick: p, best, learned, choose}: SoloMenu) {
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
  const speed = (plan: SpeedPlan) => ({on: same(p.speed, plan), pick: () => choose({speed: plan})})
  const study = (plan: StudyPlan) => ({on: same(p.study, plan), pick: () => choose({study: plan})})
  const lessons = (route: boolean): Card[] => LESSONS.flatMap((l, index) => (!!l.route === route ? [{name: l.name, notes: [`第 ${index + 1} 課`], done: learned.has(index), ...study({kind: 'lesson', index})}] : []))
  const body = p.tab === 'speed'
    ? [...group('無盡加速', '方塊越落越快，玩到堆滿為止。選一個開始的 LEVEL。', SPEED.starts.map(level => ({name: `LEVEL ${level}`, notes: [], ...speed({kind: 'endless', level})}))),
      ...group('限時逃離', '危險正在逼近，時間內消滿行數才逃得掉。', ESCAPES.map(e => ({
        name: e.name, notes: [`${e.ms / 1000} 秒 ${e.lines} 行・LEVEL ${e.level} 起`, best.escapes[e.id] > 0 && `最短 ${clock(best.escapes[e.id])}`],
        done: best.escapes[e.id] > 0, ...speed({kind: 'escape', id: e.id})})))]
    : [...group('自己練', '沒有 BOSS，也不會失敗。', [{name: '自由練習', notes: ['速度與垃圾行可調，放錯可以復原'], ...study({kind: 'free'})}]),
      ...group('T 轉教學', '從零開始，一步一步來。', lessons(false)),
      ...group('實戰路線', '實戰的方塊一袋七種各一塊。學怎麼用一整袋蓋出洞口，再轉進去。', [...lessons(true),
        {name: '隨機順序', notes: ['順序打散，要用暫存・慢慢想'], ...study({kind: 'route', live: false})},
        {name: '隨機順序', notes: ['會落下、會固定・實戰速度'], ...study({kind: 'route', live: true})}]),
      ...group('隨機洞口', '學會之後自己找洞。', [
        {name: '慢慢想', notes: ['不會自己落下'], ...study({kind: 'drill', live: false})},
        {name: '實戰速度', notes: ['會落下、會固定'], ...study({kind: 'drill', live: true})}])]
  return scroller(h('div', {className: 'solo'}, ...body), p.tab!)
}

/** 右邊的說明 */
export function soloCard({pick: p, best}: SoloMenu) {
  const [title, lines, extra] = p.tab === 'speed' ? aboutSpeed(p.speed, best) : aboutStudy(p.study)
  return scroller(h('aside', {className: 'about'}, h('h3', {textContent: title}), ...lines.map(textContent => h('p', {textContent})), ...extra), `solo-${JSON.stringify(p)}`)
}

type About = [title: string, lines: string[], extra: Node[]]

function aboutSpeed(plan: SpeedPlan, best: SpeedRecord): About {
  const record = (textContent: string) => h('p', {className: 'best', textContent})
  if (plan.kind === 'endless') return [`無盡加速　從 LEVEL ${plan.level} 開始`,
    ['沒有 BOSS，也沒有垃圾行，只有越來越快的方塊。', `每消 ${SPEED.linesPerLevel} 行升 1 級，最高 LEVEL ${SPEED.gravity.length}。堆滿就結束。`], [record(bestLine(best))]]
  const e = escapeOf(plan.id)
  const ms = best.escapes[e.id]
  return [e.name, [e.intro, `${e.ms / 1000} 秒內消滿 ${e.lines} 行就逃出去。從 LEVEL ${e.level} 開始，每消 ${SPEED.linesPerLevel} 行升 1 級。`], [
    record(ms ? `最短時間：${clock(ms)}` : '還沒有逃出來過'),
    ...(e.layout ? [h('div', {className: 'layout'}, layoutPicture(e.layout), h('p', {}, h('b', {textContent: `初始方塊：${layoutOf(e.layout).name}`}), '開場時盤面上已經有方塊。'))] : [])]]
}

function aboutStudy(plan: StudyPlan): About {
  if (plan.kind === 'free') return ['自由練習', ['沒有 BOSS，堆滿會自動清空，放錯可以復原。', '落下速度、固定時間與垃圾行都能邊玩邊調，還能標出盤面上可以 T 轉的位置。'], []]
  if (plan.kind === 'drill') return [plan.live ? '隨機洞口・實戰速度' : '隨機洞口・慢慢想', ['每一題都是不同的洞，自己找位置、自己轉進去。', '做錯會亮出位置與按法，做對就換下一題。'], []]
  if (plan.kind === 'route') return [`隨機順序・${plan.live ? '實戰速度' : '慢慢想'}`, ['把實戰路線學到的形狀，用打散的順序蓋出來。先放誰、暫存誰，由你決定。', '放到會卡住的地方會退回來，並告訴你為什麼。', '每一題會隨機左右相反，有的要連蓋兩袋。'], []]
  const l = LESSONS[plan.index]
  return [`第 ${plan.index + 1} 課　${l.name}`, [...l.idea, '方塊不會自己落下，慢慢來。'], l.route ? [gridPicture([...l.steps].reduce((g, s) => placed(g, s), boardOf(l.board)))] : []]
}
