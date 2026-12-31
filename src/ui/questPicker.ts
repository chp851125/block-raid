import {DIFFICULTIES, STAGE, TOWER, type Difficulty} from '../config/balance'
import {Battle, createBattle} from '../core/battle'
import {describeMove} from '../core/describe'
import {specOf, startOf, towerStarts, type Choice} from '../core/modes'
import {movesOf} from '../core/pattern'
import {bossOf, LORDS} from '../data/bosses'
import {CHAPTERS, CHAPTER_START, chapterOf, STAGES} from '../data/stages'
import {layoutOf, layoutTag} from '../data/layouts'
import {twistOf} from '../data/twists'
import type {Room} from '../game/room'
import {h, scroller} from './dom'
import {bossPortrait, layoutPicture} from './portrait'
import {soloCard, soloOptions, speedNote, type SoloMenu} from './soloPicker'

const MODES = {stage: '關卡', challenge: 'BOSS 挑戰', tower: '無限爬塔'} as const

/** 大廳的玩法選擇：左邊選項、右邊介紹，每種玩法都用同一個版面。非房主只能看。 */
export function questPicker(room: Room, solo: SoloMenu) {
  const {choice: c, progress} = room.state
  const locked = !room.isHost
  const pick = (choice: Choice) => room.act({a: 'select', choice})
  const side = room.solo ? solo.pick.tab : null
  const first: Record<Choice['mode'], Choice> = {
    stage: {mode: 'stage', stage: progress.stage},
    challenge: {mode: 'challenge', boss: LORDS[0].id, difficulty: 'normal'},
    tower: {mode: 'tower', start: towerStarts(progress.floor).at(-1)}
  }
  const about: Record<Choice['mode'], string> = {
    stage: `完成 ${progress.done.length} / ${STAGES.length}`,
    challenge: `${LORDS.length} 隻・${Object.keys(DIFFICULTIES).length} 種難度`,
    tower: progress.floor >= TOWER.last ? `已登頂・最高 ${progress.floor} 層` : progress.floor ? `最高第 ${progress.floor} 層` : `爬到第 ${TOWER.last} 層`
  }
  const tab = (name: string, note: string, kind: string, on: boolean, props: {disabled?: boolean; onclick(): void}) => {
    const b = h('button', {className: `${kind}${on ? ' on' : ''}`, ...props}, name, h('small', {textContent: note}))
    b.setAttribute('aria-pressed', `${on}`)
    return b
  }
  const tabs = h('div', {className: 'modes'}, ...(Object.keys(MODES) as Choice['mode'][]).map(m =>
    tab(MODES[m], about[m], m, !side && c.mode === m, {disabled: locked, onclick: () => {
      if (side) solo.choose({tab: null})
      if (c.mode !== m) pick(first[m])
    }})),
    ...(room.solo ? [
      tab('速度挑戰', speedNote(solo.best), 'speed', side === 'speed', {onclick: () => solo.choose({tab: 'speed'})}),
      tab('練習模式', '自由練習・T 轉', 'study', side === 'study', {onclick: () => solo.choose({tab: 'study'})})] : []))
  /** 左邊章節目錄、右邊該章的關卡；換章節就選那一章第一個還沒完成的 */
  const stageList = (at: number) => {
    const now = chapterOf(at)
    const {intro, stages} = CHAPTERS[now]
    const from = CHAPTER_START[now]
    const beaten = (k: number) => CHAPTERS[k].stages.map((_, i) => progress.done.includes(CHAPTER_START[k] + i))
    return h('div', {className: 'journey'},
      scroller(h('nav', {className: 'chapters'}, ...CHAPTERS.map((ch, k) => {
        const did = beaten(k)
        const count = did.filter(Boolean).length
        const b = h('button', {className: [k === now && 'on', count === did.length && 'done'].filter(Boolean).join(' '), disabled: locked, onclick: () => k !== now && pick({mode: 'stage', stage: CHAPTER_START[k] + Math.max(0, did.indexOf(false))})},
          h('small', {}, `第 ${k + 1} 章`, h('span', {textContent: count === did.length ? '完成' : `${count} / ${did.length}`})),
          ch.name, h('i', {style: `width:${(count / did.length) * 100}%`}))
        b.setAttribute('aria-pressed', `${k === now}`)
        return b
      })), 'chapters'),
      scroller(h('div', {className: 'stages'}, h('p', {className: 'hint', textContent: intro}), ...stages.map((st, k) => {
        const i = from + k
        const done = progress.done.includes(i)
        const tags = [st.flee && '限時逃離', st.then ? `${st.then.length + 1} 連戰` : !st.flee && bossOf(st.boss).kind === 'boss' && 'BOSS', ...(st.twists ?? []).map(t => twistOf(t).name)].filter(Boolean)
        const b = h('button', {className: [at === i && 'on', done && 'done'].filter(Boolean).join(' '), title: done ? '已完成，可以重玩' : '', disabled: locked, onclick: () => pick({mode: 'stage', stage: i})},
          h('b', {textContent: `${i + 1}`}), h('span', {}, st.name, h('small', {textContent: tags.join('・') || '一般'}), st.layout && h('small', {className: 'preset', textContent: layoutTag(st.layout)})), done && h('i', {className: 'seal', textContent: '完成'}))
        b.setAttribute('aria-pressed', `${at === i}`)
        return b
      })), `stages-${now}`))
  }
  if (side) return h('section', {className: 'quest'}, h('div', {className: 'options'}, tabs, soloOptions(solo)), soloCard(solo))
  const options =
    c.mode === 'stage' ? stageList(c.stage)
    : scroller(c.mode === 'challenge' ? h('div', {},
        h('div', {className: 'grid lords'}, ...LORDS.map(b =>
          h('button', {className: c.boss === b.id ? 'on' : '', disabled: locked, textContent: b.name, onclick: () => pick({...c, boss: b.id})}))),
        h('div', {className: 'bar gap'}, ...(Object.keys(DIFFICULTIES) as Difficulty[]).map(d =>
          h('button', {className: c.difficulty === d ? 'on' : '', disabled: locked, textContent: DIFFICULTIES[d].name, onclick: () => pick({...c, difficulty: d})}))),
        h('p', {className: 'hint', textContent: `${DIFFICULTIES[c.difficulty].name}：${DIFFICULTIES[c.difficulty].note}。`}))
    : h('div', {className: 'note'},
        h('p', {textContent: `一層一層往上打，每 ${TOWER.bossEvery} 層遇到一隻 BOSS，每 ${TOWER.tierEvery} 層敵人多學一階招式。第 ${TOWER.last} 層是塔頂，由${bossOf(TOWER.lastBoss).name}把守。`}),
        h('p', {textContent: '登頂之後還能繼續往上，沒有盡頭，但敵人會越來越硬、出手越來越快。'}),
        h('p', {textContent: '整趟算一局，技能只能用一次。樓層之間可以休息，倒地或陣亡的隊友下一層都會回來。'}),
        h('p', {textContent: `最高紀錄：第 ${progress.floor} 層`}),
        h('h3', {textContent: '從哪一層開始'}),
        h('p', {className: 'hint', textContent: `每通過 ${TOWER.startEvery} 層多一個起點，失敗了從最近的起點接著爬。`}),
        h('div', {className: 'grid lords'}, ...towerStarts(progress.floor).reverse().map(start => {
          const b = h('button', {className: startOf(c) === start ? 'on' : '', disabled: locked, textContent: `第 ${start} 層`, onclick: () => pick({mode: 'tower', start})})
          b.setAttribute('aria-pressed', `${startOf(c) === start}`)
          return b
        }))), c.mode)
  return h('section', {className: 'quest'}, h('div', {className: 'options'}, tabs, options), bossCard(c, room.state.members.length))
}

function bossCard(c: Choice, party: number) {
  if (c.mode === 'tower') return scroller(h('aside', {}, bossPortrait('king', 230), h('p', {textContent: '塔頂的人說歡迎光臨，但沒有人回來轉達。'})), 'tower-foe')
  const spec = specOf(c, 1, 0)
  const b = new Battle(createBattle('info', 1, spec, Array.from({length: party}, (_, id) => ({id, name: ''}))))
  const {def} = b
  const foes = [def.id, ...(spec.then ?? [])]
  const total = foes.reduce((n, id) => n + b.hpOf(id), 0)
  return scroller(h('aside', {},
    bossPortrait(def.id, 230),
    h('h3', {textContent: spec.flee ? `限時逃離：${def.name}` : `${def.name}　HP ${total.toLocaleString()}`}),
    h('p', {textContent: def.intro}),
    spec.then && h('p', {className: 'foes', textContent: `連戰，HP 是全部加總：${foes.map(id => `${bossOf(id).name} ${b.hpOf(id).toLocaleString()}`).join(' → ')}`}),
    spec.flee && h('div', {className: 'flee'}, h('b', {textContent: `${spec.flee.ms / 1000} 秒內全隊消滿 ${b.fleeLeft()!.total} 行`}), '不用打倒敵人，逃出去就過關。引爆垃圾行也算，狂戰和怒火藥水會讓行數多算。敵人只用基本招式，但會一直追著你打。'),
    spec.twists && h('ul', {className: 'twists'}, ...spec.twists.map(twistOf).map(t => h('li', {}, h('b', {textContent: t.name}), t.desc))),
    spec.layout && h('div', {className: 'layout'}, layoutPicture(spec.layout), h('p', {}, h('b', {textContent: layoutTag(spec.layout)}), `${layoutOf(spec.layout).desc}。${layoutOf(spec.layout).broken ? `敵人會晚 ${STAGE.brokenGrace / 1000} 秒出手，先收拾盤面。` : ''}`)),
    h('ul', {}, ...movesOf(def, b.s.enemy.tier).sort(([, x], [, y]) => Number(y.tier! > 3) - Number(x.tier! > 3)).map(([, m]) =>
      h('li', {className: m.effects.some(e => e.type === 'mark') ? 'deadly' : m.tier! > 3 ? 'signature' : ''}, h('b', {textContent: `${m.omen ? '◆ ' : m.tier === 5 ? '【惡夢】' : m.tier === 4 ? '【困難】' : m.tier ? '★ ' : ''}${m.name}`}), describeMove(b, m))))), `foe-${JSON.stringify(c)}`)
}
