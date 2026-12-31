import {FLEE_LINE, TOWER} from '../config/balance'
import {placeOf, startOf} from '../core/modes'
import {results, type ResultRow} from '../core/results'
import {characterOf} from '../data/characters'
import {STAGES} from '../data/stages'
import type {Room} from '../game/room'
import {h} from './dom'
import {freshFeats} from './featsPanel'
import {heroPortrait} from './portrait'
import {shopButton} from './screens'

function card({fighter: f, share, mvp, title}: ResultRow, room: Room) {
  const s = f.stats
  const skin = room.state.members.find(m => m.id === f.id)?.purse.look.skins[f.char]
  const cell = (label: string, value: string | number) => h('div', {}, h('dt', {textContent: label}), h('dd', {textContent: `${value}`}))
  return h('li', {className: mvp ? 'mvp' : ''},
    mvp && h('span', {className: 'crown', textContent: 'MVP'}),
    heroPortrait(f.char, skin, 156),
    h('b', {className: 'who', textContent: f.name + (f.id === room.me && !room.solo ? '（你）' : '')}),
    h('small', {textContent: characterOf(f.char).name}),
    h('strong', {className: 'epithet', textContent: `「${title.name}」`}),
    h('p', {className: 'hint', textContent: title.desc}),
    h('div', {className: 'share'}, h('i', {style: `width:${share}%`}), h('span', {textContent: room.client.state?.flee ? `推進 ${Math.round(s.damage / FLEE_LINE)} 行（${share}%）` : `傷害 ${s.damage.toLocaleString()}（${share}%）`})),
    h('dl', {}, cell('最大連擊', s.maxCombo), cell('T-Spin', s.tspins), cell('全消', s.perfects), cell('救援行數', s.rescue), cell('倒地', s.downs), cell('消行', s.lines), cell('引爆', s.bombs)))
}

export function resultScreen(room: Room, shop: () => void) {
  const b = room.client.state!
  const won = b.result === 'won'
  const top = won && room.state.choice.mode === 'tower' && room.state.run.floor === TOWER.last
  const sec = Math.max(0, Math.floor(b.time / 1000))
  return h('main', {className: 'panel lobby result'},
    h('header', {},
      h('h2', {className: won ? 'won' : 'lost', textContent: b.flee ? (won ? '逃離成功' : '沒逃出來') : top ? '登頂成功' : won ? '討伐成功' : '遠征失敗'}),
      h('p', {textContent: `${placeOf(room.state.choice, room.state.run.floor)}　${Math.floor(sec / 60)} 分 ${sec % 60} 秒　每人獲得 ${room.state.earned} 金幣`})),
    top && h('p', {className: 'summit', textContent: `你打穿了枯王之塔的第 ${TOWER.last} 層。上面還有路，但沒有人畫過地圖。`}),
    freshFeats(room.state.fresh),
    h('ul', {className: 'cards'}, ...results(b).map(r => card(r, room))),
    h('footer', {}, shopButton(room, shop), room.isHost
      ? h('div', {className: 'bar'},
          h('button', {textContent: '回到大廳', onclick: () => room.act({a: 'lobby'})}),
          h('button', {className: 'primary', textContent: nextLabel(room), onclick: () => room.act({a: 'next'})}))
      : h('p', {textContent: '等待房主…'})))
}

function nextLabel(room: Room) {
  const {choice: c, run} = room.state
  const won = room.client.state!.result === 'won'
  if (c.mode === 'tower') return won ? `${run.floor === TOWER.last ? '繼續往上：' : '前往'}第 ${run.floor + 1} 層` : `從第 ${startOf(c)} 層再來`
  return won && c.mode === 'stage' && c.stage < STAGES.length - 1 ? '下一關' : '再打一次'
}
