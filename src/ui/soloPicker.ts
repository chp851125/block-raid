import {ESCAPE, SPEED, type Difficulty} from '../config/balance'
import {boardOf} from '../core/course'
import {T} from '../core/pieces'
import {placed} from '../core/routeDrill'
import {clock, escapeKey, goalOf, type EscapeGoal, type SpeedPlan, type SpeedRecord} from '../core/speed'
import {layoutOf} from '../data/layouts'
import {LESSONS, type Lesson, type LessonStep} from '../data/lessons'
import {ESCAPES, TRAP_NAMES} from '../data/speed'
import {h, scroller} from './dom'
import {gridPicture, layoutPicture} from './portrait'

/** 要練什麼 */
export type StudyPlan = {kind: 'free'} | {kind: 'lesson'; index: number} | {kind: 'drill'; live: boolean; burst: boolean} | {kind: 'burst'} | {kind: 'route'; live: boolean}

/** 單人才有的兩個頁籤目前選了什麼；tab 是 null 代表在看關卡、挑戰或爬塔 */
export interface SoloPick {
  tab: 'speed' | 'study' | null
  speed: SpeedPlan
  study: StudyPlan
  /** 限時逃離正在看哪個難度 */
  difficulty: Difficulty
}
export const newSoloPick = (): SoloPick => ({tab: null, speed: {kind: 'endless', level: SPEED.starts[0]}, study: {kind: 'free'}, difficulty: 'normal'})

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
/** sub 是大分類底下的小標 */
/** 逃離的目標，選單與挑戰中共用 */
export const escapeRules = (e: EscapeGoal) => [
  e.traps.length ? `每 ${ESCAPE[e.difficulty].every / 1000} 秒來一次干擾：${e.traps.map(t => TRAP_NAMES[t]).join('、')}${e.traps.length > 1 ? '，輪流出現' : ''}。來之前會先預告。` : '途中沒有干擾。']

const group = (title: string, hint: string, cards: Card[], sub = false) => [
  h(sub ? 'h4' : 'h3', {textContent: title}), h('p', {className: 'hint', textContent: hint}), h('div', {className: 'grid'}, ...cards.map(card))]

/** 左邊的選項，和關卡用同一個版面 */
export function soloOptions({pick: p, best, learned, choose}: SoloMenu) {
  const d = p.difficulty
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
  const speed = (plan: SpeedPlan) => ({on: same(p.speed, plan), pick: () => choose({speed: plan})})
  const study = (plan: StudyPlan) => ({on: same(p.study, plan), pick: () => choose({study: plan})})
  const lessons = (track: Lesson['track']): Card[] => LESSONS.flatMap((l, index) => (l.track === track ? [{name: l.name, notes: [`第 ${index + 1} 課`], done: learned.has(index), ...study({kind: 'lesson', index})}] : []))
  const levels = h('div', {className: 'levels'}, h('div', {className: 'bar'}, ...(Object.keys(ESCAPE) as Difficulty[]).map(k => {
    const did = ESCAPES.filter(e => best.escapes[escapeKey(e.id, k)] > 0).length
    // 換難度時，選好的場景跟著換
    const b = h('button', {className: k === d ? 'on' : '', onclick: () => choose({difficulty: k, ...(p.speed.kind === 'escape' && {speed: {...p.speed, difficulty: k}})})}, ESCAPE[k].name, h('small', {textContent: `${did} / ${ESCAPES.length}`}))
    b.setAttribute('aria-pressed', `${k === d}`)
    return b
  })), h('p', {className: 'hint', textContent: `${ESCAPE[d].name}：${ESCAPE[d].note}。`}))
  const body = p.tab === 'speed'
    ? [...group('無盡加速', '方塊越落越快，玩到堆滿為止。選一個開始的 LEVEL。', SPEED.starts.map(level => ({name: `LEVEL ${level}`, notes: [], ...speed({kind: 'endless', level})}))),
      ...group('限時逃離', '危險正在逼近，時間內消滿行數才逃得掉。', ESCAPES.map(({id}) => {
        const e = goalOf(id, d)
        const ms = best.escapes[escapeKey(id, d)]
        return {name: e.name, notes: [`${e.ms / 1000} 秒 ${e.lines} 行`, ms > 0 ? `最短 ${clock(ms)}` : `LEVEL ${e.level} 起`], done: ms > 0, ...speed({kind: 'escape', id, difficulty: d})}
      })).toSpliced(2, 0, levels)]
    : [...group('自己練', '沒有 BOSS，也不會失敗。', [{name: '自由練習', notes: ['速度與垃圾行可調，放錯可以復原'], ...study({kind: 'free'})}]),
      h('h3', {textContent: 'T 轉'}),
      ...group('基本功', '從零開始，學會把 T 轉進洞裡。', lessons(undefined), true),
      ...group('實戰路線', '實戰的方塊一袋七種各一塊。學怎麼用一整袋蓋出洞口，再轉進去。', [...lessons('route'),
        {name: '隨機順序', notes: ['順序打散，要用暫存・慢慢想'], ...study({kind: 'route', live: false})},
        {name: '隨機順序', notes: ['會落下、會固定・實戰速度'], ...study({kind: 'route', live: true})}], true),
      ...group('連發', '先疊好幾個洞口，再把手上和暫存的 T 接連轉進去。', [...lessons('burst'),
        {name: '隨機連發', notes: ['兩到三個洞口・慢慢想'], ...study({kind: 'drill', live: false, burst: true})},
        {name: '隨機連發', notes: ['會落下、會固定・實戰速度'], ...study({kind: 'drill', live: true, burst: true})},
        {name: '自由連發', notes: ['自己疊、自己轉，會數連發'], ...study({kind: 'burst'})}], true),
      ...group('隨機洞口', '學會之後自己找洞。', [
        {name: '慢慢想', notes: ['不會自己落下'], ...study({kind: 'drill', live: false, burst: false})},
        {name: '實戰速度', notes: ['會落下、會固定'], ...study({kind: 'drill', live: true, burst: false})}], true)]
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
  const e = goalOf(plan.id, plan.difficulty)
  const ms = best.escapes[escapeKey(plan.id, plan.difficulty)]
  return [`${e.name}　${ESCAPE[e.difficulty].name}`, [e.intro, `${e.ms / 1000} 秒內消滿 ${e.lines} 行就逃出去。從 LEVEL ${e.level} 開始，每消 ${SPEED.linesPerLevel} 行升 1 級。`, ...escapeRules(e)], [
    record(ms ? `最短時間：${clock(ms)}` : '還沒有逃出來過'),
    ...(e.layout ? [h('div', {className: 'layout'}, layoutPicture(e.layout), h('p', {}, h('b', {textContent: `初始方塊：${layoutOf(e.layout).name}`}), '開場時盤面上已經有方塊。'))] : [])]]
}

function aboutStudy(plan: StudyPlan): About {
  if (plan.kind === 'free') return ['自由練習', ['沒有 BOSS，堆滿會自動清空，放錯可以復原。', '落下速度、固定時間與垃圾行都能邊玩邊調，還能標出盤面上可以 T 轉的位置。'], []]
  if (plan.kind === 'burst') return ['自由連發', ['方塊照實戰一袋一袋來。自己疊好兩個以上的洞口，暫存留一塊 T，下一塊 T 來了就接連轉進去。', '會標出現在能 T 轉的位置，也會數你連發了幾次。放錯可以復原，堆滿會清空重來。'], []]
  if (plan.kind === 'drill' && plan.burst) return [`隨機連發・${plan.live ? '實戰速度' : '慢慢想'}`, ['每一題都疊好兩到三個洞口，暫存裡也有一塊 T。從上往下一個接一個轉完。', '洞口的位置和屋頂的方向每題都不同，轉完一個要馬上看下一個。做錯會亮出位置與按法。'], []]
  if (plan.kind === 'drill') return [plan.live ? '隨機洞口・實戰速度' : '隨機洞口・慢慢想', ['每一題都是不同的洞，自己找位置、自己轉進去。', '做錯會亮出位置與按法，做對就換下一題。'], []]
  if (plan.kind === 'route') return [`隨機順序・${plan.live ? '實戰速度' : '慢慢想'}`, ['把實戰路線學到的形狀，用打散的順序蓋出來。先放誰、暫存誰，由你決定。', '放到會卡住的地方會退回來，並告訴你為什麼。', '每一題會隨機左右相反，有的要連蓋兩袋。'], []]
  const l = LESSONS[plan.index]
  // 連發課畫出開始轉之前的樣子
  const spin = l.track === 'burst' ? l.steps.findIndex(s => s.piece === T && !('hold' in s)) : l.steps.length
  const built = l.steps.slice(0, spin).filter((s): s is LessonStep => !('hold' in s))
  return [`第 ${plan.index + 1} 課　${l.name}`, [...l.idea, '方塊不會自己落下，慢慢來。'], l.track ? [gridPicture(built.reduce(placed, boardOf(l.board)))] : []]
}
