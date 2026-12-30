import {DIFFICULTIES, TOWER, type Difficulty} from '../config/balance'
import {Battle, createBattle} from '../core/battle'
import {describeMove} from '../core/describe'
import {specOf, type Choice} from '../core/modes'
import {bossOf, LORDS} from '../data/bosses'
import {CHAPTERS, CHAPTER_START, chapterOf, STAGES} from '../data/stages'
import {twistOf} from '../data/twists'
import type {Room} from '../game/room'
import {h} from './dom'
import {bossPortrait} from './portrait'

const MODES = {stage: '關卡', challenge: 'BOSS 挑戰', tower: '無限爬塔'} as const

/** 大廳的玩法選擇：左邊選項、右邊對手介紹。非房主只能看。 */
export function questPicker(room: Room, practice: () => void) {
  const {choice: c, progress} = room.state
  const locked = !room.isHost
  const pick = (choice: Choice) => room.act({a: 'select', choice})
  const first: Record<Choice['mode'], Choice> = {
    stage: {mode: 'stage', stage: progress.stage},
    challenge: {mode: 'challenge', boss: LORDS[0].id, difficulty: 'normal'},
    tower: {mode: 'tower'}
  }
  const tabs = h('div', {className: 'bar'}, ...(Object.keys(MODES) as Choice['mode'][]).map(m =>
    h('button', {className: c.mode === m ? 'on' : '', textContent: MODES[m], disabled: locked, onclick: () => c.mode !== m && pick(first[m])})),
    room.solo && h('button', {className: 'study', textContent: '練習模式', onclick: practice}))
  /** 章節頁籤加該章的關卡；換章節就選那一章第一個還沒完成的 */
  const stageList = (at: number) => {
    const now = chapterOf(at)
    const {intro, stages} = CHAPTERS[now]
    const from = CHAPTER_START[now]
    const left = (k: number) => CHAPTERS[k].stages.findIndex((_, i) => !progress.done.includes(CHAPTER_START[k] + i))
    return h('div', {},
      h('div', {className: 'bar chapters'}, ...CHAPTERS.map((ch, k) =>
        h('button', {className: [k === now && 'on', left(k) < 0 && 'done'].filter(Boolean).join(' '), disabled: locked, onclick: () => k !== now && pick({mode: 'stage', stage: CHAPTER_START[k] + Math.max(0, left(k))})},
          h('small', {textContent: `第 ${k + 1} 章`}), ch.name))),
      h('p', {className: 'hint', textContent: `${intro}　已完成 ${progress.done.length} / ${STAGES.length} 關，完成的可以重玩`}),
      h('div', {className: 'grid'}, ...stages.map((st, k) => {
        const i = from + k
        const done = progress.done.includes(i)
        const tag = st.then ? `・${st.then.length + 1} 連戰` : bossOf(st.boss).kind === 'boss' ? '・BOSS' : ''
        return h('button', {className: [at === i && 'on', done && 'done'].filter(Boolean).join(' '), title: done ? '已完成，可以重玩' : '', disabled: locked, onclick: () => pick({mode: 'stage', stage: i})},
          h('small', {textContent: `第 ${i + 1} 關${tag}`}), st.name, done && h('i', {className: 'seal', textContent: '完成'}))
      })))
  }
  const options =
    c.mode === 'stage' ? stageList(c.stage)
    : c.mode === 'challenge' ? h('div', {},
        h('div', {className: 'grid'}, ...LORDS.map(b =>
          h('button', {className: c.boss === b.id ? 'on' : '', disabled: locked, textContent: b.name, onclick: () => pick({...c, boss: b.id})}))),
        h('div', {className: 'bar gap'}, ...(Object.keys(DIFFICULTIES) as Difficulty[]).map(d =>
          h('button', {className: c.difficulty === d ? 'on' : '', disabled: locked, textContent: DIFFICULTIES[d].name, onclick: () => pick({...c, difficulty: d})}))))
    : h('div', {className: 'note'},
        h('p', {textContent: `一層一層往上打，敵人越來越硬、出手越來越快，每 ${TOWER.bossEvery} 層遇到一隻 BOSS。`}),
        h('p', {textContent: '整趟算一局，技能只能用一次。樓層之間可以休息，倒地或陣亡的隊友下一層都會回來。'}),
        h('p', {textContent: `最高紀錄：第 ${progress.floor} 層`}))
  options.classList.add('scroll')
  return h('section', {className: 'quest'}, h('div', {className: 'options'}, tabs, options), bossCard(c, room.state.members.length))
}

function bossCard(c: Choice, party: number) {
  if (c.mode === 'tower') return h('aside', {className: 'scroll'}, bossPortrait('king', 230), h('p', {textContent: '塔頂的人說歡迎光臨，但沒有人回來轉達。'}))
  const spec = specOf(c, 1, 0)
  const def = bossOf(spec.boss)
  const b = new Battle(createBattle('info', 1, spec, Array.from({length: party}, (_, id) => ({id, name: ''}))))
  return h('aside', {className: 'scroll'},
    bossPortrait(def.id, 230),
    h('h3', {textContent: `${def.name}　HP ${b.s.enemy.maxHp.toLocaleString()}`}),
    h('p', {textContent: def.intro}),
    spec.then && h('p', {className: 'foes', textContent: `打倒後接著登場：${spec.then.map(id => bossOf(id).name).join('、')}`}),
    spec.twists && h('ul', {className: 'twists'}, ...spec.twists.map(twistOf).map(t => h('li', {}, h('b', {textContent: t.name}), t.desc))),
    h('ul', {}, ...Object.values(def.moves).map(m =>
      h('li', {className: m.effects.some(e => e.type === 'mark') ? 'deadly' : ''}, h('b', {textContent: m.name}), describeMove(b, m)))))
}
